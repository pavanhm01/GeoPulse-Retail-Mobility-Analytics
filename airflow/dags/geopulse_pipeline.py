
from datetime import datetime
from airflow import DAG
from airflow.operators.python import PythonOperator

def check_geopulse():
    print("GeoPulse pipeline started successfully!")
    print("Snowflake and dbt integration is ready.")

with DAG(
    dag_id="geopulse_pipeline",
    start_date=datetime(2026, 12, 16),
    schedule=None,
    catchup=False,
    tags=["geopulse"],
) as dag:

    start_pipeline = PythonOperator(
        task_id="check_geopulse",
        python_callable=check_geopulse,
    )
    