# Store Cannibalization Analysis Report

## Objective

Identify retail store pairs with significant customer overlap
and examine their observed potential movement patterns.

## Dataset

- Store pairs analyzed: 190
- Source: Synthetic GPS mobility analysis
- Customer overlap records: 190
- Directed movement combinations: 218

## Risk Classification

- High: Jaccard similarity >= 40%
- Medium: Jaccard similarity >= 25% and < 40%
- Low: Jaccard similarity < 25%

These are project-defined analytical screening thresholds.

## Risk Summary

risk_category  store_pairs  average_risk_score  total_shared_customer_counts
         High            8               45.52                          1107
          Low          159                4.51                          2747
       Medium           23               33.00                          2192

## Top 10 Store Pairs

 risk_rank   store_a   store_b  customers_store_a  customers_store_b  common_customers  overlap_percentage_a  overlap_percentage_b  jaccard_similarity  total_movement_records  directional_movement_combinations  risk_score risk_category
         1 STORE_014 STORE_017                198                223               139             70.202020             62.331839           49.290780                     122                                  2   49.290780          High
         2 STORE_004 STORE_005                181                106                92             50.828729             86.792453           47.179487                      80                                  2   47.179487          High
         3 STORE_008 STORE_018                304                288               188             61.842105             65.277778           46.534653                     156                                  2   46.534653          High
         4 STORE_004 STORE_013                181                184               115             63.535912             62.500000           46.000000                      90                                  2   46.000000          High
         5 STORE_002 STORE_010                 85                 84                53             62.352941             63.095238           45.689655                      35                                  2   45.689655          High
         6 STORE_009 STORE_019                244                336               180             73.770492             53.571429           45.000000                     151                                  2   45.000000          High
         7 STORE_011 STORE_012                318                246               172             54.088050             69.918699           43.877551                     143                                  2   43.877551          High
         8 STORE_012 STORE_019                246                336               168             68.292683             50.000000           40.579710                     131                                  2   40.579710          High
         9 STORE_003 STORE_013                191                184               106             55.497382             57.608696           39.405204                      82                                  2   39.405204        Medium
        10 STORE_007 STORE_015                 88                123                59             67.045455             47.967480           38.815789                      48                                  2   38.815789        Medium

## Validation Results

               Metric  Result
    total_store_pairs     190
       missing_values       0
duplicate_store_pairs       0
  invalid_risk_scores       0
      high_risk_pairs       8
    medium_risk_pairs      23
       low_risk_pairs     159

## Limitations

- The dataset contains synthetic GPS mobility records.
- Customer overlap does not prove sales cannibalization.
- Movement records do not establish actual direct journeys.
- Sales, revenue, profitability and customer purchase data
  are not included in this analysis.
- Risk categories are screening indicators, not statistically
  validated business conclusions.

## Conclusion

The analysis ranks store pairs based on customer overlap
and supplements the results with directional movement counts.
High-overlap pairs can be prioritized for further investigation.
