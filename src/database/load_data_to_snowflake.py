import os
from pathlib import Path

import pandas as pd
import snowflake.connector
from snowflake.connector.pandas_tools import write_pandas
from dotenv import load_dotenv


# ============================================================
# GEOPULSE - SNOWFLAKE DATA LOADING PIPELINE
# ============================================================

load_dotenv()

PROJECT_DIR = Path(__file__).resolve().parents[2]

GPS_FILE = (
    PROJECT_DIR
    / "data"
    / "processed"
    / "cleaned_gps_mobility.csv"
)

STORES_FILE = (
    PROJECT_DIR
    / "data"
    / "raw"
    / "stores.csv"
)

DATABASE = "GEOPULSE_DB"
SCHEMA = "RETAIL_ANALYTICS"

GPS_TABLE = f"{DATABASE}.{SCHEMA}.GPS_MOBILITY"
STORES_TABLE = f"{DATABASE}.{SCHEMA}.RETAIL_STORES"


# ============================================================
# 1. CONNECT TO SNOWFLAKE
# ============================================================

def connect_to_snowflake():

    print("\nConnecting to Snowflake...")

    connection = snowflake.connector.connect(
        account=os.getenv("SNOWFLAKE_ACCOUNT"),
        user=os.getenv("SNOWFLAKE_USER"),
        authenticator="OAUTH_AUTHORIZATION_CODE",
        warehouse=os.getenv("SNOWFLAKE_WAREHOUSE"),
        database=os.getenv("SNOWFLAKE_DATABASE"),
        schema=os.getenv("SNOWFLAKE_SCHEMA"),
        role=os.getenv("SNOWFLAKE_ROLE")
    )

    print("Snowflake connection successful!")

    return connection


# ============================================================
# 2. LOAD DATASETS
# ============================================================

def load_datasets():

    connection = None
    cursor = None

    try:

        # ----------------------------------------------------
        # Read datasets
        # ----------------------------------------------------

        print("\nReading project datasets...")

        if not GPS_FILE.exists():
            raise FileNotFoundError(
                f"GPS dataset not found: {GPS_FILE}"
            )

        if not STORES_FILE.exists():
            raise FileNotFoundError(
                f"Stores dataset not found: {STORES_FILE}"
            )

        gps_df = pd.read_csv(GPS_FILE)

        stores_df = pd.read_csv(STORES_FILE)

        gps_df["timestamp"] = pd.to_datetime(
    gps_df["timestamp"],
    errors="raise"
).dt.strftime("%Y-%m-%d %H:%M:%S")
        

        required_gps_columns = {
            "event_id",
            "customer_id",
            "timestamp",
            "latitude",
            "longitude",
            "accuracy_m"
        }

        if not required_gps_columns.issubset(gps_df.columns):
            raise ValueError(
                "GPS dataset is missing required columns."
            )

        if gps_df[
            ["latitude", "longitude"]
        ].isnull().any().any():

            raise ValueError(
                "GPS dataset contains missing coordinates."
            )

        if not gps_df["latitude"].between(-90, 90).all():
            raise ValueError("Invalid latitude values detected.")

        if not gps_df["longitude"].between(-180, 180).all():
            raise ValueError("Invalid longitude values detected.")

        print("GPS records:", len(gps_df))
        print("Retail stores:", len(stores_df))

        # ----------------------------------------------------
        # Connect to Snowflake
        # ----------------------------------------------------

        connection = connect_to_snowflake()

        cursor = connection.cursor()

        # ----------------------------------------------------
        # Ensure GEOGRAPHY column exists
        # ----------------------------------------------------

        print("\nChecking Snowflake GEOGRAPHY column...")

        cursor.execute(f"""
            ALTER TABLE {GPS_TABLE}
            ADD COLUMN IF NOT EXISTS LOCATION GEOGRAPHY
        """)

        print("GEOGRAPHY column verified.")

        # ----------------------------------------------------
        # Clear existing table records
        # ----------------------------------------------------

        print("\nPreparing Snowflake tables...")

        cursor.execute(f"TRUNCATE TABLE {GPS_TABLE}")

        cursor.execute(f"TRUNCATE TABLE {STORES_TABLE}")

        print("Existing table records cleared.")

        # ----------------------------------------------------
        # Upload GPS mobility dataset
        # ----------------------------------------------------

        print("\nUploading GPS mobility data...")

        gps_result = write_pandas(
            conn=connection,
            df=gps_df,
            table_name="GPS_MOBILITY",
            database=DATABASE,
            schema=SCHEMA,
            chunk_size=5000,
            parallel=1,
            compression="snappy",
            auto_create_table=False,
            overwrite=False,
            quote_identifiers=False
        )

        gps_success, gps_chunks, gps_rows, gps_output = gps_result

        print("\nGPS upload successful:", gps_success)
        print("GPS chunks uploaded:", gps_chunks)
        print("GPS rows uploaded:", gps_rows)

        if not gps_success:
            raise RuntimeError("GPS dataset upload failed.")

        if gps_rows != len(gps_df):
            raise RuntimeError(
                "Uploaded GPS row count does not match."
            )

        # ----------------------------------------------------
        # Populate native GEOGRAPHY column
        # ----------------------------------------------------

        print("\nGenerating Snowflake GEOGRAPHY points...")

        cursor.execute(f"""
            UPDATE {GPS_TABLE}
            SET LOCATION = ST_MAKEPOINT(LONGITUDE, LATITUDE)
            WHERE LOCATION IS NULL
        """)

        geography_update = cursor.fetchone()

        print("GEOGRAPHY update completed.")

        # ----------------------------------------------------
        # Upload retail stores dataset
        # ----------------------------------------------------

        print("\nUploading retail stores data...")

        stores_result = write_pandas(
            conn=connection,
            df=stores_df,
            table_name="RETAIL_STORES",
            database=DATABASE,
            schema=SCHEMA,
            chunk_size=5000,
            parallel=1,
            compression="snappy",
            auto_create_table=False,
            overwrite=False,
            quote_identifiers=False
        )

        stores_success, stores_chunks, stores_rows, stores_output = (
            stores_result
        )

        print("\nStores upload successful:", stores_success)
        print("Store chunks uploaded:", stores_chunks)
        print("Store rows uploaded:", stores_rows)

        if not stores_success:
            raise RuntimeError(
                "Retail stores dataset upload failed."
            )

        if stores_rows != len(stores_df):
            raise RuntimeError(
                "Uploaded store row count does not match."
            )

        # ----------------------------------------------------
        # Verify GPS records and GEOGRAPHY values
        # ----------------------------------------------------

        print("\nVerifying Snowflake GPS records...")

        cursor.execute(f"""
            SELECT
                COUNT(*) AS TOTAL_RECORDS,
                COUNT(LOCATION) AS GEOGRAPHY_RECORDS,
                COUNT_IF(ST_ISVALID(LOCATION))
                    AS VALID_GEOGRAPHIES,
                COUNT_IF(LOCATION IS NULL)
                    AS NULL_GEOGRAPHIES
            FROM {GPS_TABLE}
        """)

        gps_validation = cursor.fetchone()

        gps_count = gps_validation[0]
        geography_count = gps_validation[1]
        valid_geographies = gps_validation[2]
        null_geographies = gps_validation[3]

        # ----------------------------------------------------
        # Verify retail store records
        # ----------------------------------------------------

        cursor.execute(f"""
            SELECT COUNT(*)
            FROM {STORES_TABLE}
        """)

        stores_count = cursor.fetchone()[0]

        # ----------------------------------------------------
        # Final report
        # ----------------------------------------------------

        print("\n" + "=" * 55)
        print("GEOPULSE SNOWFLAKE FINAL REPORT")
        print("=" * 55)

        print("\nGPS DATA")
        print("Expected GPS records:", len(gps_df))
        print("Uploaded GPS records:", gps_count)

        print("\nGEOGRAPHY VALIDATION")
        print("GEOGRAPHY records:", geography_count)
        print("Valid geometries:", valid_geographies)
        print("NULL geometries:", null_geographies)

        print("\nRETAIL STORE DATA")
        print("Expected stores:", len(stores_df))
        print("Uploaded stores:", stores_count)

        # ----------------------------------------------------
        # Final validation checks
        # ----------------------------------------------------

        if gps_count != len(gps_df):
            raise RuntimeError(
                "GPS record count verification failed."
            )

        if geography_count != gps_count:
            raise RuntimeError(
                "GEOGRAPHY record count verification failed."
            )

        if valid_geographies != gps_count:
            raise RuntimeError(
                "GEOGRAPHY validity verification failed."
            )

        if null_geographies != 0:
            raise RuntimeError(
                "NULL GEOGRAPHY values detected."
            )

        if stores_count != len(stores_df):
            raise RuntimeError(
                "Store record count verification failed."
            )

        print("\nALL DATA VALIDATION CHECKS PASSED!")

        print("\nGeoPulse Snowflake pipeline completed successfully!")

    except Exception as error:

        print("\nData loading failed!")
        print("Error:", error)

        raise

    finally:

        if cursor is not None:
            cursor.close()

        if connection is not None:
            connection.close()
            print("\nSnowflake connection closed.")


# ============================================================
# 3. MAIN PROGRAM
# ============================================================

if __name__ == "__main__":

    print("=" * 55)
    print("GEOPULSE DATA LOADING STARTED")
    print("=" * 55)

    load_datasets()