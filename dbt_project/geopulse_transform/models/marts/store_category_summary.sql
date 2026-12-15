{{ config(materialized='table') }}

SELECT
    STORE_CATEGORY,
    COUNT(STORE_ID) AS TOTAL_STORES

FROM {{ ref('stg_retail_stores') }}

GROUP BY STORE_CATEGORY