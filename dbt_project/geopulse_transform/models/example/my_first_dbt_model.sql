
{{
    config(
        materialized='table'
    )
}}

WITH source_data AS (

    SELECT 1 AS ID

)

SELECT
    ID
FROM source_data
WHERE ID IS NOT NULL
