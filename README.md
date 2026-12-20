# GeoPulse – Hyper-Local Retail Mobility Analytics

<p align="center">
  <strong>Location Intelligence for Retail Mobility, Catchment Analysis and Store Competition</strong>
</p>

GeoPulse is a data analytics platform that analyzes simulated customer mobility patterns to understand retail store proximity, customer movement, potential footfall, retail catchment areas, and store cannibalization risks.

The project integrates data engineering, cloud data warehousing, distributed spatial processing, analytical transformations, workflow automation, REST APIs, and interactive visualization into a unified retail analytics solution.

The platform demonstrates an end-to-end pipeline using **Python, Snowflake, PySpark, Apache Sedona, dbt, Apache Airflow, FastAPI, and React**.

> **Data Notice:** All customer mobility and retail location datasets used in this project are synthetic. GPS proximity and inferred visits are analytical estimates. They do not prove that a customer entered a store or made a purchase. Cannibalization scores represent customer-overlap screening, not confirmed revenue loss.

---

## Table of Contents

1. Project Overview
2. Project Objectives
3. Key Features
4. Technology Stack
5. Dataset Overview
6. System Architecture
7. Implementation Progress – Week 1 to Week 4
8. Spatial Analysis Results
9. Store Cannibalization Analysis
10. Airflow Workflow Automation
11. dbt Transformations
12. FastAPI Backend
13. React Analytics Dashboard
14. Repository Structure
15. Installation and Setup
16. Running the Project
17. Database Configuration
18. Project Documentation
19. Data Limitations
20. Future Enhancements
21. Project Status
22. Acknowledgements

---

## 1. Project Overview

Retail businesses need to understand where customers travel, which stores attract nearby customers, how customers move between retail locations, and whether nearby stores compete for similar customer groups.

GeoPulse addresses these analytical questions through a synthetic retail mobility dataset and a collection of data engineering and analytics tools.

The platform performs the following operations:

- Generates synthetic GPS mobility records.
- Cleans and validates location data.
- Stores geographic records in Snowflake.
- Processes spatial datasets using PySpark and Apache Sedona.
- Calculates retail catchment areas.
- Analyzes customer movement between stores.
- Identifies potential store cannibalization risks.
- Builds analytical models using dbt.
- Automates data workflows using Apache Airflow.
- Exposes analytical information through FastAPI.
- Displays results through an interactive React dashboard.

---

## 2. Project Objectives

- Build an end-to-end retail mobility analytics pipeline.
- Generate realistic synthetic customer movement patterns.
- Analyze customer proximity to retail stores.
- Identify primary and secondary retail catchment areas.
- Estimate potential customer footfall and dwell time.
- Analyze customer movement and store-to-store transitions.
- Identify stores with significant customer overlap.
- Automate data generation, cleaning, and transformation.
- Develop an interactive analytics dashboard.
- Demonstrate scalable spatial data processing.

---

## 3. Key Features

### Data Engineering
- Synthetic GPS data generation.
- Data preprocessing and validation.
- Snowflake data storage.
- Automated data processing workflow.

### Spatial Analytics
- GPS point geometry generation.
- Geographic coordinate validation.
- GPS-to-store proximity analysis.
- 250-metre and 500-metre catchment analysis.
- Potential customer footfall estimation.
- Customer movement analysis.
- Store-to-store movement transitions.

### Retail Intelligence
- Customer mobility summaries.
- Store category comparisons.
- Store customer-overlap analysis.
- Cannibalization risk classification.
- Store-level catchment statistics.

### Workflow Automation
- Apache Airflow DAG.
- Automated GPS data generation.
- Automated data cleaning.
- Automated dbt model execution.

### Interactive Dashboard
- Retail mobility overview.
- Customer mobility analytics.
- Store intelligence.
- Cannibalization risk screening.
- Analytical insights.
- Interactive geospatial visualization.
- Store selection and catchment statistics.

---

## 4. Technology Stack

| Category | Technology |
|---|---|
| Programming Language | Python |
| Data Processing | Pandas, NumPy |
| Distributed Processing | Apache Spark, PySpark |
| Spatial Analytics | Apache Sedona |
| Geometry Processing | Shapely |
| Cloud Data Warehouse | Snowflake |
| Data Transformation | dbt Core, dbt-snowflake |
| Workflow Automation | Apache Airflow |
| Backend API | FastAPI |
| Frontend | React.js |
| Build Tool | Vite |
| Geospatial Visualization | Deck.gl, MapLibre GL |
| Charts | Recharts |
| CSV Processing | PapaParse |
| Version Control | Git and GitHub |
| Development Environment | Visual Studio Code |
| Operating Environment | Windows and WSL Ubuntu |

### Tested Development Environment

| Component | Version |
|---|---|
| Python | 3.12.12 (Airflow environment) |
| Java | JDK 21 |
| PySpark | 4.1.1 |
| Apache Sedona | 1.9.1 |
| Apache Airflow | 3.4.1 |
| dbt Core | 1.13.0-b1 |
| dbt-snowflake | 1.12.6 |
| Snowflake Connector | 5.4.0 |
| React | 19.3.1 |
| Vite | 8.4.2 |

Versions may differ between individual development environments.

---

## 5. Dataset Overview

GeoPulse uses synthetic customer mobility and retail store datasets.

### GPS Mobility Dataset

| Field | Description |
|---|---|
| event_id | Unique GPS observation identifier |
| customer_id | Simulated customer identifier |
| timestamp | GPS observation timestamp |
| latitude | GPS latitude |
| longitude | GPS longitude |
| accuracy_m | Simulated GPS accuracy |
| geometry_wkt | Spatial geometry representation |

### Retail Store Dataset

| Field | Description |
|---|---|
| store_id | Unique store identifier |
| store_name | Retail store name |
| store_category | Retail category |
| latitude | Store latitude |
| longitude | Store longitude |
| geometry | Store point geometry |

### Dataset Statistics

| Parameter | Value |
|---|---:|
| Simulated customers | 1,000 |
| Retail stores | 20 |
| Observation period | 7 days |
| Sampling interval | 15 minutes |
| Total GPS observations | 336,000 |
| Store categories | 5 |

---

## 6. System Architecture

The project follows an integrated data engineering and analytics architecture.

```text
             SYNTHETIC DATA GENERATION
                       |
                       v
                DATA PREPROCESSING
                       |
                       v
              SNOWFLAKE DATA STORAGE
                       |
             +---------+----------+
             |                    |
             v                    v
       PYSPARK / SEDONA         DBT
             |                    |
             v                    v
      SPATIAL ANALYSIS      DATA TRANSFORMATIONS
             |                    |
             +---------+----------+
                       |
                       v
                ANALYTICAL OUTPUTS
                       |
                       v
                APACHE AIRFLOW
               WORKFLOW AUTOMATION
                       |
                       v
                   FASTAPI
                  BACKEND
                       |
                       v
                REACT DASHBOARD
                       |
                       v
             RETAIL ANALYTICS
             AND VISUALIZATION
```

The current Airflow DAG automates data generation, cleaning, and dbt execution. Snowflake loading and spatial analysis are separate workflows and are not automatically included in that DAG.

---

## 7. Implementation Progress – Week 1 to Week 4

### Week 1 – Data Generation and Preparation

**Completed**

- Created the initial GeoPulse project structure.
- Developed a Python-based GPS data generator.
- Generated 1,000 synthetic customers.
- Generated 20 synthetic retail stores.
- Simulated seven days of customer movement.
- Generated 336,000 GPS observations.
- Created CSV datasets for GPS mobility and retail stores.
- Implemented data cleaning using Pandas.
- Validated timestamps, coordinates, missing values, and duplicate identifiers.
- Prepared datasets for downstream processing.

### Week 2 – Spatial Processing and Data Warehouse

**Completed**

- Configured Java and PySpark.
- Integrated Apache Sedona for spatial processing.
- Created GPS and retail store geometries.
- Validated geographic point data.
- Used EPSG:32643 (UTM Zone 43N) for metre-based spatial distance calculations.
- Implemented GPS-to-store spatial matching.
- Developed retail catchment analysis.
- Implemented potential customer footfall estimation.
- Integrated Snowflake as the analytical data warehouse.
- Created dbt staging and mart models.
- Implemented dbt data-quality tests.
- Conducted a local Spark/Sedona scalability benchmark.

### Week 3 – Customer Movement and Retail Intelligence

**Completed**

#### Customer Movement Analysis

- Analyzed customer movement between retail locations.
- Identified directed store-to-store transitions.
- Calculated movement record counts.
- Analyzed customer overlap between retail locations.
- Generated customer and store movement summaries.
- Created movement validation reports.

#### Store Cannibalization Analysis

- Compared customer groups across store pairs.
- Calculated common customers.
- Calculated Jaccard similarity.
- Evaluated customer overlap percentages.
- Generated cannibalization risk scores.
- Classified store pairs into High, Medium, and Low risk.
- Generated detailed CSV outputs and an analytical report.

#### Store Cannibalization Results

| Risk Category | Store Pairs |
|---|---:|
| High | 8 |
| Medium | 23 |
| Low | 159 |
| **Total** | **190** |

Key observation:

The highest-ranked pair was STORE_014 and STORE_017, with 139 common customers and a Jaccard similarity score of approximately 49.29%.

These results identify potential customer-overlap risks. They do not establish actual sales cannibalization.

### Week 4 – Dashboard Integration and Workflow Automation

**Completed**

#### Day 1 – Snowflake, dbt and Dashboard Integration

- Connected dbt analytical models with the FastAPI backend.
- Developed REST API endpoints for customer and store-category information.
- Integrated API responses into the React dashboard.
- Added dashboard sections for:
  - Overview
  - Customer Mobility
  - Store Intelligence
  - Cannibalization
  - Insights
  - Geospatial Map
- Verified that the dashboard could retrieve analytical information.

#### Day 2 – Apache Airflow Automation

- Configured WSL Ubuntu for the Airflow development environment.
- Installed Apache Airflow.
- Created the `geopulse_pipeline` DAG.
- Implemented three sequential tasks:

| Task | Description |
|---|---|
| generate_gps_data | Generates synthetic GPS and store datasets |
| clean_gps_data | Cleans and validates GPS data |
| run_dbt_models | Executes dbt transformations |

- Configured Python subprocess execution.
- Connected the DAG to the existing project directories.
- Successfully triggered and executed the DAG.
- Verified that all three tasks completed successfully.

**Workflow:**

```text
Generate GPS Data
       |
       v
Clean GPS Data
       |
       v
Execute dbt Models
       |
       v
Pipeline Completed
```

The current DAG does not automatically load newly generated CSV files into Snowflake.

#### Day 3 – Advanced Spatial Analysis and Dashboard

**Retail Catchment Analysis**

- Implemented spatial catchment processing using PySpark and Apache Sedona.
- Projected geographic coordinates to UTM Zone 43N.
- Analyzed GPS observations against 20 retail stores.
- Generated primary catchment results using a 250-metre radius.
- Generated secondary catchment results using a 500-metre radius.
- Exported detailed GPS-to-store matches.
- Generated store-level catchment summaries.

**Catchment Analysis Results**

| Metric | Result |
|---|---:|
| GPS records processed | 336,000 |
| Retail stores analyzed | 20 |
| Total GPS-store catchment matches | 223,334 |
| Primary catchment matches (250m) | 90,153 |
| Secondary catchment matches (250–500m) | 133,181 |
| Unique GPS events matched | 156,592 |
| Unique customers represented | 1,000 |
| Missing values | 0 |

The secondary count represents the exclusive 250–500 metre band in the current catchment output.

**Interactive Geospatial Dashboard**

- Integrated Deck.gl with React.
- Integrated MapLibre GL for map rendering.
- Displayed retail store locations.
- Displayed sampled customer GPS points.
- Added 250-metre catchment visualization.
- Added 500-metre catchment visualization.
- Implemented interactive map layers.
- Added store selection.
- Connected store-level catchment statistics.
- Integrated cannibalization risk summaries.
- Added catchment and risk analytics panels.

**Production Build**

The React/Vite production build completed successfully after resolving a JSX syntax error.

---

## 8. Spatial Analysis Results

The spatial analysis workflow processes GPS coordinates and retail store locations to estimate proximity-based relationships.

### Catchment Zones

| Zone | Radius | Purpose |
|---|---:|---|
| Primary | 250 metres | Nearby customer activity |
| Secondary | 500 metres | Wider surrounding customer activity |

### Generated Spatial Outputs

```text
data/processed/
├── gps_with_geometry.csv
├── stores_with_geometry.csv
├── retail_catchment_details.csv
└── retail_catchment_summary.csv
```

The detailed output contains GPS events matched to stores, customer identifiers, timestamps, distances, and catchment classifications.

The summary output contains store-level match counts, unique customer counts, and distance statistics.

---

## 9. Store Cannibalization Analysis

GeoPulse evaluates potential competition between retail locations by comparing their customer groups.

### Analytical Metrics

- Customers associated with each store.
- Common customers between store pairs.
- Customer overlap percentage.
- Jaccard similarity.
- Movement record counts.
- Risk scores and risk classifications.

### Risk Classification

| Category | Interpretation |
|---|---|
| High | Stronger customer overlap |
| Medium | Moderate customer overlap |
| Low | Lower customer overlap |

### Generated Reports

```text
reports/week_3/
├── store_cannibalization_analysis.csv
├── store_cannibalization_summary.csv
├── store_cannibalization_report.md
├── customer_movement_summary.csv
├── customer_movement_transitions.csv
├── customer_store_overlap.csv
└── movement_validation_results.csv
```

---

## 10. Airflow Workflow Automation

Apache Airflow is used to orchestrate the current data generation and transformation workflow.

### DAG Information

| Parameter | Value |
|---|---|
| DAG ID | geopulse_pipeline |
| Orchestration | Apache Airflow |
| Tasks | 3 |
| Execution type | Sequential |
| Scheduling | Manual trigger |

### Current Tasks

1. Generate GPS data.
2. Clean GPS data.
3. Execute dbt models.

The DAG uses Python operators and subprocess execution to run existing project scripts.

The Snowflake loading process is kept separate to avoid unintended changes to existing database tables.

---

## 11. dbt Transformations

dbt is used to transform Snowflake source data into analytical models.

### Principal Models

| Model | Purpose |
|---|---|
| stg_gps_mobility | Prepares and validates GPS mobility records |
| stg_retail_stores | Prepares retail store attributes and geographic points |
| customer_mobility_summary | Summarizes customer mobility |
| store_category_summary | Aggregates analytical results by store category |
| store_hourly_visitors | Calculates store-level hourly visitor summaries |

Additional development and testing models may exist in the dbt project.

### dbt Capabilities

- Snowflake source configuration.
- Staging transformations.
- Analytical marts.
- Geographic proximity calculations.
- Schema tests.
- Model documentation.
- Data validation.

---

## 12. FastAPI Backend

FastAPI provides the backend API layer for the React dashboard.

### Current API Capabilities

- Retrieve customer mobility summaries.
- Retrieve store-category analytics.
- Provide JSON responses.
- Connect dashboard components with analytical data.

### Run the Backend

From the repository root:

```bash
uvicorn backend.main:app --reload
```

Local API:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

---

## 13. React Analytics Dashboard

The dashboard provides an interactive interface for exploring retail mobility and spatial analysis results.

### Dashboard Sections

**1. Overview**

Displays consolidated retail mobility statistics and analytical summaries.

**2. Customer Mobility**

Displays customer movement patterns, mobility summaries, and store transitions.

**3. Store Intelligence**

Provides store-level comparisons and retail category information.

**4. Cannibalization**

Displays store-pair risk assessments, shared customers, similarity scores, and risk classifications.

**5. Insights**

Presents key analytical findings and project methodology.

**6. Geospatial Map**

Provides an interactive spatial interface with:

- Retail store markers.
- Sampled GPS observations.
- Primary 250-metre catchment zones.
- Secondary 500-metre catchment zones.
- Interactive map controls.
- Store selection.
- Store-level catchment statistics.
- Cannibalization risk information.

### Run the Frontend

Open a terminal:

```bash
cd dashboard/frontend
npm install
npm run dev
```

Local dashboard:

```text
http://localhost:5173
```

### Production Build

```bash
npm run build
```

---

## 14. Repository Structure

```text
GeoPulse-Retail-Mobility-Analytics/
│
├── airflow/
│   ├── dags/
│   │   └── geopulse_pipeline.py
│   └── README.md
│
├── backend/
│   └── main.py
│
├── dashboard/
│   └── frontend/
│       ├── public/
│       │   └── data/
│       │       ├── gps_with_geometry.csv
│       │       ├── stores_with_geometry.csv
│       │       ├── retail_catchment_details.csv
│       │       ├── retail_catchment_summary.csv
│       │       ├── store_cannibalization_analysis.csv
│       │       └── store_cannibalization_summary.csv
│       │
│       └── src/
│           ├── App.jsx
│           ├── GeospatialMap.jsx
│           ├── SpatialAnalytics.jsx
│           ├── App.css
│           └── main.jsx
│
├── data/
│   ├── raw/
│   └── processed/
│
├── dbt_project/
│   └── geopulse_transform/
│       ├── models/
│       │   ├── staging/
│       │   └── marts/
│       └── dbt_project.yml
│
├── docs/
│   ├── DATA_DICTIONARY.md
│   ├── RESULTS_AND_ANALYSIS.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── WEEK_1_REPORT.md
│   ├── WEEK_2_REPORT.md
│   ├── WEEK_3_DAY_1_REPORT.md
│   └── WEEK_3_DAY_2_REPORT.md
│
├── geopulse_dbt/
│   └── models/
│       ├── staging/
│       └── marts/
│
├── reports/
│   ├── scalability/
│   └── week_3/
│
├── src/
│   ├── data_generation/
│   ├── preprocessing/
│   ├── database/
│   └── spatial_analysis/
│       ├── analyze_customer_footfall.py
│       ├── analyze_customer_movement.py
│       ├── analyze_retail_catchments.py
│       ├── analyze_store_cannibalization.py
│       ├── calculate_store_distances.py
│       ├── create_store_points.py
│       ├── perform_spatial_join.py
│       ├── process_spatial_data.py
│       └── validate_spatial_data.py
│
├── .gitignore
└── README.md
```

Generated data, local environments, credentials, and machine-specific files may be excluded from version control through `.gitignore`.

---

## 15. Installation and Setup

### Prerequisites

Install the following tools:

- Python
- Java JDK 21
- Apache Spark / PySpark
- Apache Sedona
- Snowflake account and access
- dbt Core and Snowflake adapter
- Node.js and npm
- Git
- WSL Ubuntu for the tested Airflow environment

### Clone the Repository

```bash
git clone https://github.com/pavanhm01/GeoPulse-Retail-Mobility-Analytics.git

cd GeoPulse-Retail-Mobility-Analytics
```

### Configure Python Environment

Create a virtual environment:

```bash
python -m venv .venv
```

Windows activation:

```cmd
.venv\Scripts\activate
```

Ubuntu activation:

```bash
source .venv/bin/activate
```

Install compatible project dependencies for the relevant workflow.

### Configure Snowflake

Set up the required Snowflake database and schema:

```text
Database: GEOPULSE_DB
Schema: RETAIL_ANALYTICS
GPS table: GPS_MOBILITY
Store table: RETAIL_STORES
```

Configure credentials locally. Do not store passwords, private keys, access tokens, or `.env` files in Git.

### Configure dbt

Configure the Snowflake connection in the local dbt profile.

Verify the connection:

```bash
dbt debug --project-dir dbt_project/geopulse_transform
```

---

## 16. Running the Project

Run commands from the repository root.

### Generate Synthetic Data

```bash
python src/data_generation/generate_gps_data.py
```

### Clean GPS Data

```bash
python src/preprocessing/clean_gps_data.py
```

### Load Data into Snowflake

```bash
python src/database/load_data_to_snowflake.py
```

**Important:** Review the loader before execution. Its current implementation can truncate and reload target Snowflake tables.

### Spatial Processing

```bash
python src/spatial_analysis/process_spatial_data.py
```

### Validate Spatial Data

```bash
python src/spatial_analysis/validate_spatial_data.py
```

### Perform Spatial Join

```bash
python src/spatial_analysis/perform_spatial_join.py
```

### Analyze Retail Catchments

```bash
python src/spatial_analysis/analyze_retail_catchments.py
```

### Analyze Customer Footfall

```bash
python src/spatial_analysis/analyze_customer_footfall.py
```

### Analyze Store Cannibalization

```bash
python src/spatial_analysis/analyze_store_cannibalization.py
```

### Run dbt Models

```bash
dbt debug --project-dir dbt_project/geopulse_transform

dbt run --project-dir dbt_project/geopulse_transform

dbt test --project-dir dbt_project/geopulse_transform
```

### Run Backend

```bash
uvicorn backend.main:app --reload
```

### Run Frontend

```bash
cd dashboard/frontend

npm run dev
```

### Run Airflow

Activate the configured Airflow virtual environment in Ubuntu:

```bash
source ~/airflow_venv/bin/activate
```

Set Airflow home:

```bash
export AIRFLOW_HOME="$HOME/airflow"
```

Start the Airflow API server:

```bash
airflow api-server
```

The DAG is located in:

```text
airflow/dags/geopulse_pipeline.py
```

The configured Airflow DAG automates GPS generation, cleaning, and dbt execution.

---

## 17. Database Configuration

GeoPulse uses Snowflake as its cloud data warehouse.

### Database Structure

```text
GEOPULSE_DB
     |
     v
RETAIL_ANALYTICS
     |
     +------------------+
     |                  |
     v                  v
GPS_MOBILITY       RETAIL_STORES
     |                  |
     +---------+--------+
               |
               v
          dbt Models
               |
               v
       Analytical Results
```

The database stores source GPS mobility and retail store information.

dbt uses the source tables to create staging models and analytical summaries.

---

## 18. Project Documentation

The `docs/` directory contains supporting technical documentation.

| Document | Description |
|---|---|
| WEEK_1_REPORT.md | Data generation, cleaning, and Snowflake loading |
| WEEK_2_REPORT.md | Spatial processing, catchments, footfall, and dbt |
| WEEK_3_DAY_1_REPORT.md | Week 3 implementation report |
| WEEK_3_DAY_2_REPORT.md | Week 3 implementation report |
| SYSTEM_ARCHITECTURE.md | Overall system architecture |
| DATA_DICTIONARY.md | Dataset fields and definitions |
| RESULTS_AND_ANALYSIS.md | Analytical results and findings |

Additional reports are available under `reports/`.

---

## 19. Data Limitations

- All customer and store mobility datasets are synthetic.
- Simulated journeys are not actual road-network routes.
- GPS proximity does not confirm a store visit.
- Potential footfall is an estimate based on consecutive observations.
- Dwell time is inferred from 15-minute sampling intervals.
- Catchment radius thresholds are analytical assumptions.
- GPS observations can match multiple nearby stores.
- Cannibalization scores measure customer overlap, not actual revenue loss.
- Sales and transaction data are not currently included.
- Local Spark benchmark results do not represent production cluster performance.
- The current Airflow DAG does not automatically load new data into Snowflake.
- Dashboard GPS points are sampled for visualization, while catchment statistics come from the spatial analysis outputs.

---

## 20. Future Enhancements

Potential future development includes:

- Automated Snowflake ingestion within the Airflow workflow.
- H3-based geographic aggregation.
- Advanced store competition analysis.
- Sales and revenue integration for stronger cannibalization evaluation.
- More advanced customer segmentation.
- Improved geospatial filtering and map interactions.
- Dashboard CSV and report exports.
- Automated monitoring and pipeline notifications.
- Performance optimization for larger datasets.
- Deployment of the dashboard and backend to cloud infrastructure.
- Evaluation using appropriately governed real-world datasets, where available and authorized.

---

## 21. Project Status

**Current Development Status: Week 4 – Core Analytics and Dashboard Integration**

| Development Area | Status |
|---|---|
| Synthetic data generation | Completed |
| Data cleaning and validation | Completed |
| Snowflake integration | Implemented |
| PySpark spatial processing | Completed |
| Apache Sedona catchment analysis | Completed |
| Customer movement analysis | Completed |
| Store cannibalization analysis | Completed |
| dbt transformations | Implemented and tested |
| Airflow DAG automation | Executed successfully |
| FastAPI backend | Implemented |
| React analytics dashboard | Implemented |
| Interactive geospatial visualization | Integrated and production build successful |
| Full end-to-end automated Snowflake ingestion | Future enhancement |
| Production deployment | Future enhancement |

The project is an academic and technical analytics prototype. Individual components have been implemented and tested; complete production deployment and fully automated end-to-end ingestion remain future work.

---

## 22. Acknowledgements

Developed as part of the **Infotact Solutions Data Analytics Internship**.

**Project Name:** GeoPulse – Hyper-Local Retail Mobility Analytics

**Repository:** GeoPulse-Retail-Mobility-Analytics

**GitHub:** https://github.com/pavanhm01/GeoPulse-Retail-Mobility-Analytics