GeoPulse – Week 2 Technical Report
Spatial Analytics, Retail Catchments, Customer Footfall and dbt Integration
Project: GeoPulse – Hyper-Local Retail Mobility Analytics
Organization: Infotact Solutions
Internship role: Data Associate L1 Intern – Data Analytics
Reporting period: Week 2
Repository: GeoPulse-Retail-Mobility-Analytics
1. Objective
Week 2 focused on transforming the prepared GPS mobility data into spatial and retail analytics outputs. The work included configuring PySpark and Apache Sedona, creating spatial geometries, validating coordinates and geometry metadata, matching GPS observations to nearby retail stores, generating catchment summaries, estimating potential customer visits and dwell time, and building Snowflake transformations with dbt.

A local Spark scalability experiment was also performed to test spatial processing with up to one million generated records.
2. Technologies and environment
Component	Version / configuration
Python used for Spark workers	3.11.8
Apache Spark / PySpark	4.1.1
Apache Sedona	1.9.1
Java	JDK 21.0.13
Shapely	2.2.0
dbt Core	1.12.8
dbt-snowflake	1.12.6
Spark execution mode for benchmark	local[2]


The original Python 3.14 environment caused Spark worker compatibility problems. A separate Python 3.11 virtual environment (.venv311) was created for Spark execution. The Spark worker test and Sedona geometry smoke test both succeeded.
3. Spatial data preparation
The script src/spatial_analysis/process_spatial_data.py reads the cleaned GPS dataset and creates spatial point geometries using longitude and latitude.

The geographic points are assigned SRID 4326. The script exports a geometry-enriched CSV file named gps_with_geometry.csv.
Validation
The spatial validation script checked the generated geometry records:
Validation	Result
GPS records processed	336,000
Valid point geometries	336,000
Invalid geometries	0
Coordinate reference system	EPSG:4326
Geometry type	ST_Point


This confirms that the generated records were represented as valid point geometries for subsequent spatial processing.
4. GPS-to-store spatial matching
The spatial join workflow transforms geographic coordinates into a projected coordinate system (EPSG:32643 / UTM Zone 43N) so that distances can be evaluated in metres. The matching logic uses a 500-metre proximity condition between GPS points and store locations.
Spatial matching results
Metric	Result
GPS records processed	336,000
Retail stores	20
GPS-to-store matching pairs	223,334
Unique GPS events represented in matches	156,592
Unique simulated customers	1,000
Maximum accepted matching distance	Less than 500 m
Missing values in generated join output	0


A GPS event can match more than one store when multiple stores fall within the search radius. Therefore, the number of matching pairs is not the same as the number of unique GPS events or confirmed store visits.

The output includes a store-level spatial summary saved as store_spatial_summary.csv.
5. Retail catchment analysis
The catchment analysis creates 250-metre and 500-metre buffers around store locations in the projected coordinate system. GPS points are evaluated against these distance bands and store-level summaries are generated.
Catchment results
Catchment radius	Matching GPS-store pairs
250 metres	89,878
500 metres	222,543


The 500-metre result is cumulative: it includes matches within 250 metres as well as the additional area out to 500 metres. It is not an exclusive 250–500 metre ring count.

Generated outputs:
- retail_catchment_details.csv
- retail_catchment_summary.csv
The detailed output contains 312,421 rows and 9 columns. The summary output contains 40 rows, representing two catchment radii across 20 stores.

These buffers are analytical proximity zones, not verified property boundaries, trade areas or actual customer visit confirmations.
6. Potential customer visit and dwell-time analysis
The customer footfall workflow applies a 50-metre proximity threshold and assigns each GPS event to its nearest qualifying store. It then groups consecutive observations for the same customer and store. The observation interval is 15 minutes, and a potential visit requires at least two consecutive observations.

The estimated dwell time is calculated as:

Dwell time = (number of consecutive observations - 1) × 15 minutes
Results
Metric	Result
GPS observations within 50 m	43,507
Potential visit records	7,080
Unique simulated customers represented	1,000
Stores represented	20
Average estimated dwell time	76.84 minutes
Normal-duration potential visits	7,015
Extended potential visits (>120 minutes)	65


Additional observations from the generated summaries:
- Store STORE_019 had the highest potential-visit count: 602.
- 11 AM was the busiest potential-visit start hour: 3,073.
- 27 November was the busiest day in the generated daily summary: 1,016 potential visits.
Generated outputs:
- customer_potential_visits.csv – 7,080 rows and 13 columns
- store_footfall_summary.csv – 20 rows and 9 columns
- hourly_footfall_summary.csv – 11 rows and 4 columns
- daily_footfall_summary.csv – 7 rows and 4 columns
No missing values were reported in these generated analysis outputs.
Interpretation and limitations
These records are potential visits inferred from simulated GPS proximity, not confirmed physical visits or transactions. The 50-metre threshold is an analytical assumption. Dwell time is estimated from 15-minute sampling, so it is approximate. Synthetic movement patterns can also produce unusually long apparent dwell periods.
7. Snowflake and dbt transformation workflow
The Snowflake source tables GPS_MOBILITY and RETAIL_STORES were exposed to the dbt project as sources.

The dbt project includes three principal models:
1. stg_gps_mobility – selects and filters valid GPS mobility records, converts the source timestamp into a usable timestamp field, and retains the geographic location.
2. stg_retail_stores – selects valid store attributes and constructs store geography points.
3. store_hourly_visitors – joins GPS records to stores within 500 metres and aggregates distinct customer IDs by store, date and hour.
The final model calculates:
- Store ID, name and category
- Visit date
- Visit hour
- Distinct customer IDs observed within the matching radius for that store-hour group
The dbt project uses Snowflake as its warehouse and creates views in the configured RETAIL_ANALYTICS schema.
dbt validation results
dbt operation	Result
dbt compile	Successful
dbt test	6 tests passed
dbt build	9 total tasks passed
Models in final project	3
Sources	2
Warnings / errors in final build	0 / 0


The six tests cover non-null and uniqueness checks for key staging-model fields. The successful build confirms that the configured models and tests ran successfully against the Snowflake sources.
Hour-of-day comparison
The Snowflake hourly aggregation produced the following sums of store-hour distinct visitor counts:
Time period	Aggregated count
Morning (06:00–11:59)	21,602
Afternoon (12:00–17:59)	34,745
Evening (18:00–23:59)	10,550


Afternoon had the highest aggregate in this synthetic dataset. These are summed distinct-customer counts within each store-hour group; the same customer may be counted in more than one hour or at more than one store. They are not globally unique customer totals.
8. Spark and Sedona scalability experiment
A separate benchmark script, src/spatial_analysis/scalability_benchmark.py, was used to test local Spark/Sedona spatial processing with increasing synthetic input sizes.
Recorded benchmark results
GPS records	Stores	Spatial matches	Execution time	Processing rate
250,000	20	76,395	4.87 s	51,301.99 records/s
1,000,000	20	305,980	3.98 s	251,155.89 records/s


A separate 100,000-record run completed in 4.59 seconds and produced 30,591 matches; its result was observed in the terminal but was not present in the saved benchmark CSV at the time of reporting.
Benchmark interpretation
The one-million-record test completed successfully in the configured local Spark environment. This demonstrates that the test pipeline can process a million synthetic records without the earlier worker failure.

The benchmark uses local execution (local[2]), not a distributed production cluster. Its benchmark coordinates are synthetic planar metre values, so this test measures the Spark/Sedona processing workflow and should not be treated as a production geographic-accuracy evaluation. Runtime comparisons between separate runs are affected by Spark startup, caching and execution warm-up.
9. Key source files and outputs
Path	Purpose
src/spatial_analysis/process_spatial_data.py	Creates point geometries from GPS coordinates
src/spatial_analysis/validate_spatial_data.py	Validates spatial geometry output
src/spatial_analysis/perform_spatial_join.py	Matches GPS points with nearby stores
src/spatial_analysis/analyze_retail_catchments.py	Creates and summarizes catchment buffers
src/spatial_analysis/analyze_customer_footfall.py	Estimates potential visits and dwell time
src/spatial_analysis/scalability_benchmark.py	Runs the local scalability experiment
geopulse_dbt/models/staging/	dbt staging sources, models and tests
geopulse_dbt/models/marts/store_hourly_visitors.sql	Hourly store visitor aggregation
reports/scalability/benchmark_results.csv	Saved benchmark results


10. Challenges and resolutions
Python worker compatibility: Spark workers failed in the original Python 3.14 environment. A separate Python 3.11.8 environment was configured for Spark workers, after which worker execution and Sedona geometry tests succeeded.

Coordinate reference systems: Geographic coordinates are in degrees, which are not suitable for direct metre-based distance calculations. The spatial matching and catchment workflow uses EPSG:32643 (UTM Zone 43N) for metre-based distance operations.

Visit inference: A proximity match alone does not prove that a person entered a store. The footfall workflow therefore reports potential visits inferred from repeated nearby observations and documents the assumptions used.

Snowflake timestamp handling: Timestamp values were normalized in the data-loading workflow and checked in Snowflake before the dbt transformations were run.
11. Conclusion
Week 2 implemented the core spatial analytics workflow for GeoPulse. The 336,000 GPS observations were converted into valid point geometries, spatially matched with 20 stores, and analyzed using 250-metre and 500-metre catchment distances. A separate footfall workflow generated 7,080 potential visit records and estimated dwell time using consecutive 15-minute observations.

The Snowflake/dbt pipeline compiled and built successfully, with six data tests passing. A local Spark/Sedona benchmark also completed with one million synthetic records. Together, these results establish a working prototype for spatial retail mobility analysis.
12. Overall limitations and items to interpret carefully
- All customer mobility data is synthetic.
- Spatial matches and potential visits are proximity-based estimates, not verified store entries or purchases.
- The 250-metre and 500-metre catchment values are analytical distance thresholds.
- The 500-metre catchment total is cumulative and includes the 250-metre area.
- Dwell time depends on 15-minute sampling and the two-observation minimum.
- dbt hourly counts are distinct customers per store-hour group, not globally unique customers.
- The scalability benchmark is local and uses synthetic planar coordinates; it is not evidence of production-cluster performance.
- The current dbt mart calculates distance-based 500-metre matches directly from Snowflake geography points. The Sedona catchment outputs are separate analysis outputs.