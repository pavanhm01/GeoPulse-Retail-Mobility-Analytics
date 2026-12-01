import os

os.environ["PYSPARK_PYTHON"] = (
    r"C:\Users\PAVANH~1\OneDrive\DOCUME~1\GEOPUL~1\VENV~1\Scripts\python.exe"
)

from sedona.spark import SedonaContext
from pyspark.sql.functions import expr

print("Starting spatial geometry validation...")

# Create Sedona session
config = (
    SedonaContext.builder()
    .master("local[2]")
    .appName("GeoPulseGeometryValidation")
    .getOrCreate()
)

sedona = SedonaContext.create(config)

# Read processed GPS data
df = (
    sedona.read
    .option("header", True)
    .option("inferSchema", True)
    .csv("data/processed/gps_with_geometry.csv")
)

# Recreate geometry from WKT
df = df.withColumn(
    "geometry",
    expr("ST_SetSRID(ST_GeomFromWKT(geometry_wkt), 4326)")
)
# Validate geometries
validated_df = df.withColumn(
    "is_valid",
    expr("ST_IsValid(geometry)")
).withColumn(
    "srid",
    expr("ST_SRID(geometry)")
).withColumn(
    "geometry_type",
    expr("ST_GeometryType(geometry)")
)

# Calculate validation statistics
print("\nTotal records:", validated_df.count())

print("\nValid geometry count:")
validated_df.filter("is_valid = true").count()

valid_count = validated_df.filter("is_valid = true").count()
invalid_count = validated_df.filter("is_valid = false").count()

print("Valid geometries:", valid_count)
print("Invalid geometries:", invalid_count)

print("\nSRID distribution:")
validated_df.groupBy("srid").count().show()

print("\nGeometry type distribution:")
validated_df.groupBy("geometry_type").count().show()

print("\nSample validation results:")
validated_df.select(
    "geometry_wkt",
    "is_valid",
    "srid",
    "geometry_type"
).show(5, truncate=False)

sedona.stop()

print("\nSpatial geometry validation completed!")