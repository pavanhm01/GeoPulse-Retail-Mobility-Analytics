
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
    .appName("GeoPulseSpatialJoin")
    .getOrCreate()
)

sedona = SedonaContext.create(config)

try:
    # Step 1: Load GPS data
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
        F.expr("ST_GeomFromWKT(geometry_wkt)")
    )

    # Step 4: Convert store WKT into geometry
    stores_df = stores_df.withColumn(
        "geometry",
        F.expr("ST_GeomFromWKT(geometry)")
    )

    # Step 5: Transform coordinates into UTM Zone 43N
    # UTM coordinates use metres.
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

    # Step 6: Perform spatial join
    # Find GPS points within 500 metres of stores.
    joined_df = gps_df.alias("gps").join(
        broadcast(stores_df).alias("store"),
        F.expr(
            "ST_DWithin(gps.geom_utm, store.geom_utm, 500)"
        ),
        "inner"
    )

    # Step 7: Select useful columns
    result_df = joined_df.select(
        F.col("gps.event_id"),
        F.col("gps.customer_id"),
        F.col("gps.timestamp"),
        F.col("store.store_id"),
        F.col("store.store_name"),
        F.col("store.store_category"),
        F.expr(
            "ST_Distance(gps.geom_utm, store.geom_utm)"
        ).alias("distance_m")
    )

    # Step 8: Count matching records
    total_matches = result_df.count()

    print("\nSpatial Join Results")
    print("--------------------")
    print("GPS points near stores:", total_matches)

    # Step 9: Display sample results
    result_df.show(10, truncate=False)

    # Step 10: Save results
    output_path = (
        "data/processed/customer_store_spatial_join.csv"
    )

    result_pdf = result_df.toPandas()
    result_pdf.to_csv(output_path, index=False)

    print("\nSpatial join completed successfully!")
    print("Output saved to:", output_path)

finally:
    sedona.stop()
