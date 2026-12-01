import os

# Configure Python worker
os.environ["PYSPARK_PYTHON"] = (
    r"C:\Users\PAVANH~1\OneDrive\DOCUME~1\GEOPUL~1\VENV~1\Scripts\python.exe"
)

from sedona.spark import SedonaContext
from pyspark.sql.functions import expr

# File paths
input_path = "data/processed/cleaned_gps_mobility.csv"
output_path = "data/processed/gps_with_geometry.csv"

print("Starting GeoPulse spatial data processing...")

# Create Sedona session
config = (
    SedonaContext.builder()
    .master("local[2]")
    .appName("GeoPulseSpatialProcessing")
    .getOrCreate()
)

sedona = SedonaContext.create(config)

print("Spark version:", sedona.version)

# Read cleaned GPS data
gps_df = (
    sedona.read
    .option("header", True)
    .option("inferSchema", True)
    .csv(input_path)
)

print("GPS records loaded:", gps_df.count())

# Convert longitude and latitude into spatial points
spatial_df = gps_df.withColumn(
    "geometry",
    expr("ST_SetSRID(ST_Point(longitude, latitude), 4326)")
)

# Convert geometry into WKT format
result_df = spatial_df.withColumn(
    "geometry_wkt",
    expr("ST_AsText(geometry)")
)

# Display sample records
print("\nSpatial data sample:")

result_df.select(
    "customer_id",
    "latitude",
    "longitude",
    "geometry_wkt"
).show(5, truncate=False)

# Validate total records
print("Total spatial records:", result_df.count())

# Export results
output_df = result_df.drop("geometry").toPandas()
output_df.to_csv(output_path, index=False)

print("\nSpatial processing completed successfully!")
print("Output saved to:", output_path)

# Stop Spark
sedona.stop()