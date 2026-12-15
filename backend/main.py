
import os

import snowflake.connector
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI(title="GeoPulse Retail Mobility API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_connection():
    required = [
        "SNOWFLAKE_ACCOUNT",
        "SNOWFLAKE_USER",
        "SNOWFLAKE_WAREHOUSE",
        "SNOWFLAKE_DATABASE",
        "SNOWFLAKE_SCHEMA",
        "SNOWFLAKE_ROLE",
    ]

    missing = [key for key in required if not os.getenv(key)]

    if missing:
        raise RuntimeError(
            "Missing Snowflake environment settings: "
            + ", ".join(missing)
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


def fetch_data(query):
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()
        cursor.execute(query)

        columns = [item[0] for item in cursor.description]
        return [
            dict(zip(columns, row))
            for row in cursor.fetchall()
        ]

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Snowflake query failed: " + str(error),
        )

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.get("/")
def home():
    return {"message": "GeoPulse API is running"}


@app.get("/api/health")
def health():
    try:
        rows = fetch_data("SELECT CURRENT_DATABASE() AS DATABASE_NAME")
        return {"status": "connected", "snowflake": rows[0]}
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/api/customers")
def customers():
    return fetch_data("""
        SELECT *
        FROM CUSTOMER_MOBILITY_SUMMARY
        ORDER BY CUSTOMER_ID
    """)


@app.get("/api/store-categories")
def store_categories():
    return fetch_data("""
        SELECT *
        FROM STORE_CATEGORY_SUMMARY
        ORDER BY STORE_CATEGORY
    """)
