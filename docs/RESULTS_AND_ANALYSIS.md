GeoPulse – Results and Analysis
1. Purpose
This document consolidates the main measured outputs from the Week 1 and Week 2 implementation of GeoPulse – Hyper-Local Retail Mobility Analytics. The results are based on the project's synthetic datasets and completed local/cloud processing runs.
2. Dataset and Snowflake validation
Metric	Result
Simulated customers	1,000
Retail stores	20
Observation period	7 days
GPS sampling interval	15 minutes
Generated GPS records	336,000
GPS rows loaded into Snowflake	336,000
Valid Snowflake GEOGRAPHY values	336,000
Null GEOGRAPHY values	0
Store rows loaded	20
Interpretation: The generated GPS and store datasets were loaded into Snowflake, and all GPS records had valid non-null geographic values after loading.
3. Spatial geometry validation
Metric	Result
GPS records processed	336,000
Valid point geometries	336,000
Invalid geometries	0
SRID	4326
Geometry type	ST_Point
Interpretation: All processed GPS observations were represented as valid point geometries in the geographic coordinate system.
4. GPS-to-store spatial matching
The 500-metre proximity workflow generated:
Metric	Result
GPS records processed	336,000
Stores	20
GPS-to-store matching pairs	223,334
Unique GPS events represented in matches	156,592
Unique simulated customers	1,000
Missing values in output	0
Interpretation: The result represents GPS-event/store pairs that satisfy the distance condition. It is not a count of confirmed store entries. A single GPS event may be within 500 metres of more than one store.
5. Retail catchment analysis
Catchment radius	GPS-store matching pairs
250 metres	89,878
500 metres	222,543
Generated outputs:
- retail_catchment_details.csv – 312,421 rows and 9 columns.
- retail_catchment_summary.csv – 40 rows.
Interpretation: The 500-metre result is cumulative and includes the 250-metre area. It must not be interpreted as the exclusive 250–500 metre ring. These buffers are distance-based analytical catchments, not verified commercial trade-area boundaries.
6. Potential customer visits and dwell time
The footfall workflow uses a 50-metre nearest-store proximity rule and requires at least two consecutive observations at the 15-minute sampling interval.
Metric	Result
GPS observations within 50 m	43,507
Potential visit records	7,080
Unique simulated customers represented	1,000
Stores represented	20
Average estimated dwell time	76.84 minutes
Normal-duration potential visits	7,015
Extended potential visits (>120 minutes)	65
Selected patterns
Finding	Result
Highest potential-visit store	STORE_019
Potential visits at that store	602
Busiest potential-visit start hour	11 AM
Potential visits starting at 11 AM	3,073
Busiest date in daily summary	27 November
Potential visits on that date	1,016
Output sizes:
Output	Rows	Columns
customer_potential_visits.csv	7,080	13
store_footfall_summary.csv	20	9
hourly_footfall_summary.csv	11	4
daily_footfall_summary.csv	7	4
Interpretation: These are potential visits inferred from simulated proximity observations, not confirmed entries or purchases. Dwell time is approximate because observations are sampled every 15 minutes and a two-observation minimum is applied. The synthetic movement patterns may affect the observed durations.
7. dbt build and Snowflake hourly analysis
The final dbt project contains three models and two source tables.
dbt check	Result
Compile	Successful
Data tests	6 passed
Build tasks	9 passed
Warnings	0
Errors	0
The hourly Snowflake mart reported the following sums of distinct customer counts grouped by store and hour:
Time period	Aggregated store-hour visitor count
Morning (06:00–11:59)	21,602
Afternoon (12:00–17:59)	34,745
Evening (18:00–23:59)	10,550
Interpretation: Afternoon has the highest aggregate in this synthetic dataset. The values are sums of distinct customer counts within each store-hour group. A customer may be counted again in another hour or at another store, so these are not globally unique customer totals.
8. Spark/Sedona scalability benchmark
The benchmark used local Spark execution (local[2]) and synthetic planar coordinates.
GPS records	Stores	Spatial matches	Execution time	Processing rate
250,000	20	76,395	4.87 s	51,301.99 records/s
1,000,000	20	305,980	3.98 s	251,155.89 records/s
A separate 100,000-record run completed in 4.59 seconds with 30,591 spatial matches; this result was observed in terminal output but was not included in the saved benchmark CSV at report preparation time.

Interpretation: The local benchmark completed with one million generated records. It demonstrates that this test workload ran successfully in the local environment; it does not establish production-cluster capacity or production geographic accuracy. Runtime comparisons across separate runs can be affected by Spark startup, warm-up and execution state.
9. Overall findings
1. The synthetic data-generation and Snowflake-loading workflow produced and validated 336,000 GPS records and 20 store records.
2. The spatial preparation workflow validated 336,000 GPS point geometries.
3. The proximity and catchment analyses generated store-level spatial matching outputs at 250m and 500m thresholds.
4. The footfall workflow generated 7,080 potential visit records and an average estimated dwell time of 76.84 minutes.
5. The dbt models compiled and built successfully, with six data tests passing.
6. The local Spark/Sedona benchmark completed a one-million-record run.
10. Limitations and responsible interpretation
- The dataset is synthetic and does not represent actual customer behaviour.
- Proximity to a store does not prove entry, a purchase or an actual visit.
- Distance thresholds (50m, 250m and 500m) are analytical assumptions.
- Dwell time is inferred from 15-minute observations and is approximate.
- The 500m catchment count includes the 250m catchment.
- Store-hour distinct counts may count the same customer in multiple groups.
- The benchmark uses local Spark execution and synthetic planar coordinates.
- Results should be treated as prototype outputs, not as operational retail business measurements.
11. Conclusion
The Week 1 and Week 2 implementation produced a working prototype that connects synthetic GPS data generation, preprocessing, Snowflake storage, Spark/Sedona spatial analysis and dbt-based hourly aggregation. The measured outputs demonstrate the end-to-end workflow and provide a foundation for subsequent project stages. Any business interpretation must account for the synthetic dataset and the proximity-based nature of the inferred visits.