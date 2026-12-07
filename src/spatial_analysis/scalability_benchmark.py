
"""
GeoPulse - Spark Spatial Scalability Benchmark

Purpose:
Evaluate Apache Spark and Apache Sedona using
synthetic GPS records and retail store locations.

Dataset: 1,000,000 GPS records
Stores: 20
Spatial threshold: 500 metres
"""

import os
import csv
import time
from datetime import datetime

from pyspark.sql import SparkSession
from pyspark.sql.functions import rand, expr, broadcast, col

from sedona.spark import SedonaContext


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

DATASET_SIZES = [1_000_000]

STORE_COUNT = 20
SPATIAL_THRESHOLD = 500

OUTPUT_DIR = "reports/scalability"
OUTPUT_FILE = os.path.join(
    OUTPUT_DIR,
    "benchmark_results.csv"
)


# --------------------------------------------------
# SPARK INITIALIZATION
# --------------------------------------------------

def create_spark_session():

    spark = (
        SparkSession.builder
        .master("local[2]")
        .appName("GeoPulse_Scalability_Benchmark")
        .config("spark.driver.memory", "2g")
        .config("spark.sql.shuffle.partitions", "4")
        .config("spark.default.parallelism", "2")
        .getOrCreate()
    )

    spark.sparkContext.setLogLevel("ERROR")

    return SedonaContext.create(spark)


# --------------------------------------------------
# GENERATE SYNTHETIC STORE LOCATIONS
# Coordinates represent a local planar area in metres.
# --------------------------------------------------

def create_stores(spark):

    store_records = []

    for store_id in range(1, STORE_COUNT + 1):

        x = ((store_id - 1) % 5) * 1500
        y = ((store_id - 1) // 5) * 1500

        store_records.append(
            (store_id, float(x), float(y))
        )

    stores = spark.createDataFrame(
        store_records,
        ["STORE_ID", "X", "Y"]
    )

    stores = stores.withColumn(
        "STORE_LOCATION",
        expr("ST_Point(X, Y)")
    )

    return stores


# --------------------------------------------------
# GENERATE GPS DATA DIRECTLY IN SPARK
# --------------------------------------------------

def generate_gps_data(spark, record_count):

    gps = spark.range(0, record_count)

    gps = (
        gps
        .withColumn(
            "CUSTOMER_ID",
            (col("id") % 1000 + 1).cast("integer")
        )
        .withColumn(
            "X",
            rand(seed=42) * 6000
        )
        .withColumn(
            "Y",
            rand(seed=99) * 6000
        )
        .withColumn(
            "GPS_LOCATION",
            expr("ST_Point(X, Y)")
        )
    )

    return gps


# --------------------------------------------------
# RUN SPATIAL JOIN BENCHMARK
# --------------------------------------------------

def run_benchmark(spark, stores, record_count):

    print("\n" + "=" * 60)
    print(f"Testing dataset: {record_count:,} GPS records")
    print("=" * 60)

    start_time = time.perf_counter()

    gps = generate_gps_data(
        spark,
        record_count
    )

    matches = (
        gps
        .crossJoin(broadcast(stores))
        .filter(
            expr(
                f"ST_Distance(GPS_LOCATION, STORE_LOCATION) "
                f"<= {SPATIAL_THRESHOLD}"
            )
        )
    )

    match_count = matches.count()

    elapsed_time = time.perf_counter() - start_time

    processing_rate = (
        record_count / elapsed_time
        if elapsed_time > 0
        else 0
    )

    result = {
        "timestamp": datetime.now().isoformat(timespec="seconds"),
        "gps_records": record_count,
        "store_count": STORE_COUNT,
        "spatial_matches": match_count,
        "execution_seconds": round(elapsed_time, 2),
        "records_per_second": round(processing_rate, 2)
    }

    print("\nBENCHMARK RESULTS")
    print("-" * 40)
    print(f"GPS records       : {record_count:,}")
    print(f"Retail stores     : {STORE_COUNT}")
    print(f"Spatial matches   : {match_count:,}")
    print(f"Execution time    : {elapsed_time:.2f} seconds")
    print(f"Processing rate   : {processing_rate:,.2f} records/second")
    print("-" * 40)

    return result


# --------------------------------------------------
# SAVE RESULTS WITHOUT OVERWRITING OLD RESULTS
# --------------------------------------------------

def save_results(results):

    os.makedirs(
        OUTPUT_DIR,
        exist_ok=True
    )

    fieldnames = [
        "timestamp",
        "gps_records",
        "store_count",
        "spatial_matches",
        "execution_seconds",
        "records_per_second"
    ]

    file_exists = (
        os.path.exists(OUTPUT_FILE)
        and os.path.getsize(OUTPUT_FILE) > 0
    )

    with open(
        OUTPUT_FILE,
        "a",
        newline="",
        encoding="utf-8"
    ) as file:

        writer = csv.DictWriter(
            file,
            fieldnames=fieldnames
        )

        if not file_exists:
            writer.writeheader()

        writer.writerows(results)

    print(
        f"\nBenchmark results saved to: {OUTPUT_FILE}"
    )


# --------------------------------------------------
# MAIN EXECUTION
# --------------------------------------------------

def main():

    spark = None

    try:

        spark = create_spark_session()

        print("\nGeoPulse Spark Scalability Benchmark")
        print("Spark version:", spark.version)
        print("Execution mode: local[2]")
        print("Target dataset: 1,000,000 GPS records")

        stores = create_stores(spark)

        results = []

        for size in DATASET_SIZES:

            result = run_benchmark(
                spark,
                stores,
                size
            )

            results.append(result)

        save_results(results)

        print("\nScalability benchmark completed successfully.")

    except Exception as error:

        print("\nBENCHMARK FAILED")
        print("Error:", str(error))

        raise

    finally:

        if spark is not None:

            spark.stop()

            print("\nSpark session stopped.")


# --------------------------------------------------
# PROGRAM ENTRY POINT
# --------------------------------------------------

if __name__ == "__main__":

    main()
