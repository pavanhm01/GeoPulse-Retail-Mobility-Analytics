
# GeoPulse – Apache Airflow

## Purpose
Automate the GeoPulse retail mobility analytics pipeline.

## DAG
- DAG ID: geopulse_pipeline
- Task: check_geopulse
- Purpose: Verify pipeline startup.

## Planned Workflow
1. Data ingestion
2. Data cleaning using PySpark
3. Load processed data into Snowflake
4. Run dbt transformations
5. Validate analytics tables

## Execution Environment
Apache Airflow requires Linux or WSL2 on Windows.
The current development machine does not yet have WSL2 or Docker installed.

## Status
- DAG Python file created.
- Airflow runtime setup pending.
- End-to-end execution pending.
