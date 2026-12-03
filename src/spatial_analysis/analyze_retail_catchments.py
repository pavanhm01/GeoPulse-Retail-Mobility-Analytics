import os
import pandas as pd

from pyspark.sql import functions as F
from pyspark.sql.functions import broadcast
from sedona.spark import SedonaContext


# Configure Python worker
os.environ["PYSPARK_PYTHON"] = (
    r"C:\Users\PAVANH~1\OneDrive\DOCUME~1"
    r"\GEOPUL~1\VENV~1\Scripts\python.exe"
)

# Create Sedona session
config = (
    SedonaContext.builder()
    .master("local[2]")
    .appName("GeoPulseCatchmentAnalysis")
    .getOrCreate()
)

sedona = SedonaContext.create(config)

try:
    # Step 1: Load GPS spatial data
    gps_df = sedona.read.csv(
        "data/processed/gps_with_geometry.csv",
        header=True,
        inferSchema=True
    )

    print("GPS records loaded:", gps_df.count())

    # Step 2: Load retail store data
    stores_df = sedona.read.csv(
        "data/processed/stores_with_geometry.csv",
        header=True,
        inferSchema=True
    )

    print("Retail stores loaded:", stores_df.count())

    # Step 3: Convert GPS WKT into geometry
    gps_df = gps_df.withColumn(
        "geometry",
        F.expr("ST_SetSRID(ST_GeomFromWKT(geometry_wkt), 4326)")
    )

    # Step 4: Convert store WKT into geometry
    stores_df = stores_df.withColumn(
        "geometry",
        F.expr("ST_SetSRID(ST_GeomFromWKT(geometry), 4326)")
    )

    # Step 5: Transform coordinates into UTM Zone 43N
    gps_df = gps_df.withColumn(
        "geom_utm",
        F.expr(
            "ST_Transform(geometry, 'EPSG:4326', 'EPSG:32643')"
        )
    )

    stores_df = stores_df.withColumn(
        "geom_utm",
        F.expr(
            "ST_Transform(geometry, 'EPSG:4326', 'EPSG:32643')"
        )
    )

    # Step 6: Create 250m and 500m catchment buffers
    stores_df = stores_df.withColumn(
        "buffer_250m",
        F.expr("ST_Buffer(geom_utm, 250)")
    )

    stores_df = stores_df.withColumn(
        "buffer_500m",
        F.expr("ST_Buffer(geom_utm, 500)")
    )

    # Step 7: Match GPS points inside 250m catchments
    primary_matches = gps_df.alias("gps").join(
        broadcast(stores_df).alias("store"),
        F.expr(
            "ST_Contains(store.buffer_250m, gps.geom_utm)"
        ),
        "inner"
    )

    primary_result = primary_matches.select(
        F.col("gps.event_id"),
        F.col("gps.customer_id"),
        F.col("gps.timestamp"),
        F.col("store.store_id"),
        F.col("store.store_name"),
        F.col("store.store_category"),
        F.lit("Primary").alias("catchment_zone"),
        F.lit(250).alias("radius_m"),
        F.expr(
            "ST_Distance(gps.geom_utm, store.geom_utm)"
        ).alias("distance_m")
    )

    # Step 8: Match GPS points inside 500m catchments
    secondary_matches = gps_df.alias("gps").join(
        broadcast(stores_df).alias("store"),
        F.expr(
            "ST_Contains(store.buffer_500m, gps.geom_utm)"
        ),
        "inner"
    )

    secondary_result = secondary_matches.select(
        F.col("gps.event_id"),
        F.col("gps.customer_id"),
        F.col("gps.timestamp"),
        F.col("store.store_id"),
        F.col("store.store_name"),
        F.col("store.store_category"),
        F.lit("Secondary").alias("catchment_zone"),
        F.lit(500).alias("radius_m"),
        F.expr(
            "ST_Distance(gps.geom_utm, store.geom_utm)"
        ).alias("distance_m")
    )

    # Step 9: Combine both catchment results
    catchment_result = primary_result.unionByName(
        secondary_result
    )

    total_matches = catchment_result.count()

    print("\nCatchment Analysis Results")
    print("--------------------------")
    print("Total GPS-store matches:", total_matches)

    # Step 10: Create store-level summary
    summary_df = catchment_result.groupBy(
        "store_id",
        "store_name",
        "store_category",
        "catchment_zone",
        "radius_m"
    ).agg(
        F.count("event_id").alias("total_gps_matches"),
        F.countDistinct("customer_id").alias("unique_customers"),
        F.round(F.avg("distance_m"), 2).alias(
            "average_distance_m"
        )
    )

    summary_pdf = summary_df.orderBy(
        "catchment_zone",
        F.desc("total_gps_matches")
    ).toPandas()

    # Step 11: Save output files
    detail_path = (
        "data/processed/retail_catchment_details.csv"
    )

    summary_path = (
        "data/processed/retail_catchment_summary.csv"
    )

    detail_pdf = catchment_result.toPandas()
    detail_pdf.to_csv(detail_path, index=False)
    summary_pdf.to_csv(summary_path, index=False)

    print("\nCatchment Summary:")
    print(summary_pdf.to_string(index=False))

    print("\nCatchment analysis completed successfully!")
    print("Details saved to:", detail_path)
    print("Summary saved to:", summary_path)

finally:
    sedona.stop()