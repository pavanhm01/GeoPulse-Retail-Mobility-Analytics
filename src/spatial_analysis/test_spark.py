from pyspark.sql import SparkSession

print("Starting GeoPulse Spark Session...")

spark = (
    SparkSession.builder
    .appName("GeoPulse")
    .master("local[*]")
    .getOrCreate()
)

print("Spark Session Created Successfully!")
print("Spark Version:", spark.version)

data = [
    (1, "Customer_A", 12.5221, 76.9000),
    (2, "Customer_B", 12.5230, 76.9010),
    (3, "Customer_C", 12.5240, 76.9020)
]

columns = ["id", "customer", "latitude", "longitude"]

df = spark.createDataFrame(data, columns)

df.show()

spark.stop()

print("GeoPulse Spark Test Completed!")