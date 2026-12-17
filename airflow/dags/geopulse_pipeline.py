from datetime import datetime
from pathlib import Path
import subprocess
import sys

from airflow import DAG
from airflow.operators.python import PythonOperator

PROJECT_DIR = Path(
    "/mnt/c/Users/Pavan H M/OneDrive/Documents/GeoPulse-Retail-Mobility-Analytics"
)

PYTHON = sys.executable
DBT = str(Path(sys.executable).with_name("dbt"))
DBT_PROJECT = PROJECT_DIR / "dbt_project" / "geopulse_transform"
DBT_PROFILES = Path.home() / ".dbt"


def run_generation():
    subprocess.run(
        [PYTHON, "src/data_generation/generate_gps_data.py"],
        cwd=PROJECT_DIR,
        check=True,
    )


def run_cleaning():
    subprocess.run(
        [PYTHON, "src/preprocessing/clean_gps_data.py"],
        cwd=PROJECT_DIR,
        check=True,
    )


def run_dbt():
    subprocess.run(
        [
            DBT,
            "run",
            "--project-dir",
            str(DBT_PROJECT),
            "--profiles-dir",
            str(DBT_PROFILES),
        ],
        cwd=PROJECT_DIR,
        check=True,
    )


with DAG(
    dag_id="geopulse_pipeline",
    start_date=datetime(2026, 12, 16),
    schedule=None,
    catchup=False,
    tags=["geopulse"],
) as dag:

    generate_gps = PythonOperator(
        task_id="generate_gps_data",
        python_callable=run_generation,
    )

    clean_gps = PythonOperator(
        task_id="clean_gps_data",
        python_callable=run_cleaning,
    )

    run_dbt_models = PythonOperator(
        task_id="run_dbt_models",
        python_callable=run_dbt,
    )

    generate_gps >> clean_gps >> run_dbt_models
