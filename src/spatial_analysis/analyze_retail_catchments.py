import os
import sys
from pathlib import Path

from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.types import DoubleType

from sedona.spark import SedonaContext


# ============================================================
# 1. PROJECT PATHS AND CONFIGURATION
# ============================================================

PROJECT_DIR = Path.cwd()

GPS_FILE = PROJECT_DIR / "data" / "processed" / "gps_with_geometry.csv"
STORES_FILE = PROJECT_DIR / "data" / "processed" / "stores_with_geometry.csv"

OUTPUT_DIR = PROJECT_DIR / "data" / "processed"

DETAILS_OUTPUT = OUTPUT_DIR / "retail_catchment_details.csv"
SUMMARY_OUTPUT = OUTPUT_DIR / "retail_catchment_summary.csv"

PRIMARY_RADIUS = 250
SECONDARY_RADIUS = 500

SOURCE_CRS = "EPSG:4326"
TARGET_CRS = "EPSG:32643"


# ============================================================
# 2. VALIDATE INPUT FILES
# ============================================================

print("\n========== GEOPULSE RETAIL CATCHMENT ANALYSIS ==========\n")

if not GPS_FILE.exists():
    raise FileNotFoundError(f"GPS input file not found: {GPS_FILE}")

if not STORES_FILE.exists():
    raise FileNotFoundError(f"Store input file not found: {STORES_FILE}")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# ============================================================
# 3. CREATE SPARK SESSION
# ============================================================

os.environ["PYSPARK_PYTHON"] = sys.executable
os.environ["PYSPARK_DRIVER_PYTHON"] = sys.executable

spark_builder = (
    SparkSession.builder
    .appName("GeoPulse_Retail_Catchment_Analysis")
    .master("local[*]")
    .config("spark.driver.memory", "4g")
    .config("spark.sql.shuffle.partitions", "8")
    .config("spark.serializer", "org.apache.spark.serializer.JavaSerializer")
    .config("spark.sql.autoBroadcastJoinThreshold", "-1")
    .config("spark.default.parallelism", "4")
    .config(
        "spark.jars.packages",
        "org.apache.sedona:sedona-spark-shaded-4.1_2.13:1.9.1"
    )
)

spark = SedonaContext.create(
    spark_builder.getOrCreate()
)

spark.sparkContext.setLogLevel("WARN")


# ============================================================
# 4. LOAD INPUT DATA
# ============================================================

gps = (
    spark.read
    .option("header", True)
    .option("inferSchema", True)
    .csv(str(GPS_FILE))
)

stores = (
    spark.read
    .option("header", True)
    .option("inferSchema", True)
    .csv(str(STORES_FILE))
)

required_gps_columns = {
    "event_id", "customer_id", "timestamp", "latitude", "longitude"
}

required_store_columns = {
    "store_id", "store_name", "store_category", "latitude", "longitude"
}

missing_gps = required_gps_columns - set(gps.columns)
missing_stores = required_store_columns - set(stores.columns)

if missing_gps:
    raise ValueError(f"Missing GPS columns: {missing_gps}")

if missing_stores:
    raise ValueError(f"Missing store columns: {missing_stores}")

gps = (
    gps
    .withColumn("latitude", F.col("latitude").cast(DoubleType()))
    .withColumn("longitude", F.col("longitude").cast(DoubleType()))
    .filter(
        F.col("latitude").between(-90, 90)
        & F.col("longitude").between(-180, 180)
    )
    .filter(
        F.col("latitude").isNotNull()
        & F.col("longitude").isNotNull()
    )
)

stores = (
    stores
    .withColumn("latitude", F.col("latitude").cast(DoubleType()))
    .withColumn("longitude", F.col("longitude").cast(DoubleType()))
    .filter(
        F.col("latitude").between(-90, 90)
        & F.col("longitude").between(-180, 180)
    )
    .filter(
        F.col("latitude").isNotNull()
        & F.col("longitude").isNotNull()
    )
)

gps_count = gps.count()
store_count = stores.count()

print(f"GPS records loaded: {gps_count:,}")
print(f"Retail stores loaded: {store_count:,}")

if gps_count == 0 or store_count == 0:
    raise ValueError("GPS data or store data is empty.")


# ============================================================
# 5. CREATE PROJECTED GEOMETRIES
# ============================================================

gps = gps.withColumn(
    "gps_geometry",
    F.expr(
        "ST_Transform("
        "ST_SetSRID(ST_Point(longitude, latitude), 4326), "
        "'EPSG:4326', 'EPSG:32643')"
    )
)

stores = stores.withColumn(
    "store_geometry",
    F.expr(
        "ST_Transform("
        "ST_SetSRID(ST_Point(longitude, latitude), 4326), "
        "'EPSG:4326', 'EPSG:32643')"
    )
)

print("\nProjected GPS and store geometries to UTM Zone 43N.")


# ============================================================
# 6. CALCULATE GPS-TO-STORE DISTANCES
# ============================================================

gps_selected = gps.select(
    "event_id",
    "customer_id",
    "timestamp",
    "latitude",
    "longitude",
    "gps_geometry"
).alias("g")

stores_selected = stores.select(
    "store_id",
    "store_name",
    "store_category",
    "latitude",
    "longitude",
    "store_geometry"
).alias("s")

# A Cartesian join deliberately avoids Sedona's broadcast
# spatial-index join, which triggered the JTS/Kryo error.
pairs = gps_selected.crossJoin(stores_selected)

distances = pairs.withColumn(
    "distance_m",
    F.expr("ST_Distance(gps_geometry, store_geometry)")
)

# Keep only points within the secondary 500 m catchment.
nearby = distances.filter(
    F.col("distance_m") <= SECONDARY_RADIUS
)


# ============================================================
# 7. CLASSIFY CATCHMENT ZONES
# ============================================================

catchment_result = (
    nearby
    .withColumn(
        "catchment_zone",
        F.when(
            F.col("distance_m") <= PRIMARY_RADIUS,
            F.lit("Primary")
        ).otherwise(F.lit("Secondary"))
    )
    .withColumn(
        "catchment_radius_m",
        F.when(
            F.col("distance_m") <= PRIMARY_RADIUS,
            F.lit(PRIMARY_RADIUS)
        ).otherwise(F.lit(SECONDARY_RADIUS))
    )
    .select(
        F.col("g.event_id").alias("event_id"),
        F.col("g.customer_id").alias("customer_id"),
        F.col("g.timestamp").alias("timestamp"),
        F.col("s.store_id").alias("store_id"),
        F.col("s.store_name").alias("store_name"),
        F.col("s.store_category").alias("store_category"),
        F.col("g.latitude").alias("customer_latitude"),
        F.col("g.longitude").alias("customer_longitude"),
        F.col("s.latitude").alias("store_latitude"),
        F.col("s.longitude").alias("store_longitude"),
        F.col("distance_m").alias("distance_m"),
        F.col("catchment_zone").alias("catchment_zone"),
        F.col("catchment_radius_m").alias("catchment_radius_m")
    )
)

total_matches = catchment_result.count()

print(f"\nTotal GPS-store catchment matches: {total_matches:,}")


# ============================================================
# 8. CREATE STORE-LEVEL SUMMARY
# ============================================================

summary = (
    catchment_result
    .groupBy(
        "store_id",
        "store_name",
        "store_category",
        "catchment_zone",
        "catchment_radius_m"
    )
    .agg(
        F.count("*").alias("gps_match_count"),
        F.countDistinct("event_id").alias("unique_gps_events"),
        F.countDistinct("customer_id").alias("unique_customers"),
        F.round(F.avg("distance_m"), 2).alias("average_distance_m"),
        F.round(F.min("distance_m"), 2).alias("minimum_distance_m"),
        F.round(F.max("distance_m"), 2).alias("maximum_distance_m")
    )
    .orderBy("store_id", "catchment_radius_m")
)


# ============================================================
# 9. VALIDATE RESULTS
# ============================================================

missing_values = 0

for column in catchment_result.columns:
    missing_values += (
        catchment_result
        .filter(F.col(column).isNull())
        .count()
    )

unique_events = catchment_result.select(
    "event_id"
).distinct().count()

unique_customers = catchment_result.select(
    "customer_id"
).distinct().count()

unique_stores = catchment_result.select(
    "store_id"
).distinct().count()

primary_matches = catchment_result.filter(
    F.col("catchment_zone") == "Primary"
).count()

secondary_matches = catchment_result.filter(
    F.col("catchment_zone") == "Secondary"
).count()

print("\n========== VALIDATION RESULTS ==========")
print(f"GPS records processed: {gps_count:,}")
print(f"Retail stores analysed: {store_count:,}")
print(f"Primary catchment matches: {primary_matches:,}")
print(f"Secondary catchment matches: {secondary_matches:,}")
print(f"Total matching pairs: {total_matches:,}")
print(f"Unique GPS events matched: {unique_events:,}")
print(f"Unique customers: {unique_customers:,}")
print(f"Unique stores represented: {unique_stores:,}")
print(f"Missing values: {missing_values:,}")

if missing_values != 0:
    raise ValueError("Validation failed: missing values found.")


# ============================================================
# 10. SAVE OUTPUT FILES
# ============================================================

(
    catchment_result
    .coalesce(1)
    .write
    .mode("overwrite")
    .option("header", True)
    .csv(str(OUTPUT_DIR / "retail_catchment_details_temp"))
)

(
    summary
    .coalesce(1)
    .write
    .mode("overwrite")
    .option("header", True)
    .csv(str(OUTPUT_DIR / "retail_catchment_summary_temp"))
)


# Move Spark part files to the required CSV filenames.
def move_spark_csv(temp_directory, final_file):
    import shutil

    temp_directory = Path(temp_directory)

    part_files = list(temp_directory.glob("part-*.csv"))

    if not part_files:
        raise FileNotFoundError(
            f"No CSV output found in {temp_directory}"
        )

    shutil.move(str(part_files[0]), str(final_file))
    shutil.rmtree(temp_directory)


move_spark_csv(
    OUTPUT_DIR / "retail_catchment_details_temp",
    DETAILS_OUTPUT
)

move_spark_csv(
    OUTPUT_DIR / "retail_catchment_summary_temp",
    SUMMARY_OUTPUT
)


# ============================================================
# 11. DISPLAY FINAL RESULTS
# ============================================================

print("\n========== STORE CATCHMENT SUMMARY ==========")

summary.show(40, truncate=False)

print("\n========== OUTPUT FILES ==========")
print(f"Details: {DETAILS_OUTPUT}")
print(f"Summary: {SUMMARY_OUTPUT}")

print("\n========== ANALYSIS COMPLETED SUCCESSFULLY ==========")

spark.stop()