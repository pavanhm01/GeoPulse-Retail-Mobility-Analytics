import os
import sys
import pandas as pd

# Use the Windows short Python path
python_path = (
    r"C:\Users\PAVANH~1\OneDrive\DOCUME~1"
    r"\GEOPUL~1\VENV~1\Scripts\python.exe"
)

os.environ["PYSPARK_PYTHON"] = python_path
os.environ["PYSPARK_DRIVER_PYTHON"] = python_path

from pyspark.sql import SparkSession
from pyspark.sql.functions import (
    col, radians, sin, cos, asin, sqrt,
    broadcast, row_number
)
from pyspark.sql.window import Window

print("GeoPulse - Customer to Store Distance Analysis")

spark = (
    SparkSession.builder
    .appName("GeoPulseDistanceAnalysis")
    .master("local[*]")
    .getOrCreate()
)

# Load datasets
gps = spark.read.option("header", True).option(
    "inferSchema", True
).csv("data/processed/cleaned_gps_mobility.csv")

stores = spark.read.option("header", True).option(
    "inferSchema", True
).csv("data/raw/stores.csv")

print("GPS records:", gps.count())
print("Retail stores:", stores.count())

# Select required columns
gps = gps.select(
    "event_id", "customer_id", "timestamp",
    "latitude", "longitude"
)

stores = stores.select(
    "store_id", "store_name", "store_category",
    "latitude", "longitude"
)

# Rename coordinates
gps = gps.withColumnRenamed(
    "latitude", "customer_lat"
).withColumnRenamed(
    "longitude", "customer_lon"
)

stores = stores.withColumnRenamed(
    "latitude", "store_lat"
).withColumnRenamed(
    "longitude", "store_lon"
)

# Compare GPS records with all retail stores
combined = gps.crossJoin(broadcast(stores))

# Haversine distance calculation
lat1 = radians(col("customer_lat"))
lon1 = radians(col("customer_lon"))
lat2 = radians(col("store_lat"))
lon2 = radians(col("store_lon"))

dlat = lat2 - lat1
dlon = lon2 - lon1

a = (
    sin(dlat / 2) ** 2
    + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
)

distance = 2 * 6371000 * asin(sqrt(a))

combined = combined.withColumn(
    "distance_m", distance
)

# Find nearest store for each GPS event
window = Window.partitionBy(
    "event_id"
).orderBy(
    col("distance_m")
)

nearest = combined.withColumn(
    "rank", row_number().over(window)
).filter(
    col("rank") == 1
).drop("rank")

# Select final columns
results = nearest.select(
    "event_id",
    "customer_id",
    "timestamp",
    "store_id",
    "store_name",
    "store_category",
    "distance_m"
)

# Save using Pandas instead of Spark's Hadoop writer
print("\nSaving distance analysis results...")

output_path = "data/processed/customer_nearest_stores.csv"

results.toPandas().to_csv(
    output_path,
    index=False
)

print("\nDistance analysis completed successfully!")

print("Total GPS events processed:", results.count())

print("Sample results:")

results.show(10, truncate=False)

print("\nResults saved to:", output_path)

spark.stop()