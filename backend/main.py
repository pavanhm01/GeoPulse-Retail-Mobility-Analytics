import os

import snowflake.connector

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware


# --------------------------------------------------
# ENVIRONMENT CONFIGURATION
# --------------------------------------------------

load_dotenv()

app = FastAPI(
    title="GeoPulse Retail Mobility API",
    description="API for hyper-local retail mobility analytics.",
    version="1.0.0",
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# SNOWFLAKE CONNECTION
# --------------------------------------------------

def get_connection():

    required_settings = [
        "SNOWFLAKE_ACCOUNT",
        "SNOWFLAKE_USER",
        "SNOWFLAKE_WAREHOUSE",
        "SNOWFLAKE_DATABASE",
        "SNOWFLAKE_SCHEMA",
        "SNOWFLAKE_ROLE",
    ]

    missing_settings = [
        setting
        for setting in required_settings
        if not os.getenv(setting)
    ]

    if missing_settings:
        raise RuntimeError(
            "Missing Snowflake environment settings: "
            + ", ".join(missing_settings)
        )

    return snowflake.connector.connect(
        account=os.getenv("SNOWFLAKE_ACCOUNT"),
        user=os.getenv("SNOWFLAKE_USER"),
        authenticator="OAUTH_AUTHORIZATION_CODE",
        warehouse=os.getenv("SNOWFLAKE_WAREHOUSE"),
        database=os.getenv("SNOWFLAKE_DATABASE"),
        schema=os.getenv("SNOWFLAKE_SCHEMA"),
        role=os.getenv("SNOWFLAKE_ROLE"),
    )


# --------------------------------------------------
# DATABASE QUERY FUNCTION
# --------------------------------------------------

def fetch_data(query):

    connection = None
    cursor = None

    try:

        connection = get_connection()

        cursor = connection.cursor()

        cursor.execute(query)

        columns = [
            column[0]
            for column in cursor.description
        ]

        rows = cursor.fetchall()

        results = [
            dict(zip(columns, row))
            for row in rows
        ]

        return results

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Snowflake query failed: {str(error)}",
        )

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# --------------------------------------------------
# ROOT ENDPOINT
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "application": "GeoPulse",
        "message": "GeoPulse API is running",
        "status": "online",
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/api/health")
def health():

    try:

        rows = fetch_data(
            """
            SELECT CURRENT_DATABASE() AS DATABASE_NAME,
                   CURRENT_SCHEMA() AS SCHEMA_NAME,
                   CURRENT_WAREHOUSE() AS WAREHOUSE_NAME
            """
        )

        return {
            "status": "connected",
            "snowflake": rows[0],
        }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


# --------------------------------------------------
# CUSTOMER MOBILITY
# --------------------------------------------------

@app.get("/api/customers")
def customers():

    return fetch_data(
        """
        SELECT *
        FROM CUSTOMER_MOBILITY_SUMMARY
        ORDER BY CUSTOMER_ID
        """
    )


# --------------------------------------------------
# STORE CATEGORY SUMMARY
# --------------------------------------------------

@app.get("/api/store-categories")
def store_categories():

    return fetch_data(
        """
        SELECT *
        FROM STORE_CATEGORY_SUMMARY
        ORDER BY STORE_CATEGORY
        """
    )