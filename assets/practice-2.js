/* Practice problems for weeks 5-8. Added to PRACTICE from practice.js. */

Object.assign(PRACTICE, {
  /* ------------------------------------------------------------------ 5 */
  5: [
    {
      level: "Easy",
      title: "A minimal dlt pipeline",
      prompt: `<p>Write a small dlt pipeline that loads five rows into DuckDB. Use the pipeline name <code>practice_pipeline</code>, the destination <code>duckdb</code>, and the dataset <code>practice</code>. The resource yields dicts with the keys <code>id</code> and <code>name</code>. Install dlt with DuckDB support first: <code>uv add "dlt[duckdb]"</code>.</p>`,
      answer: `<p>Run the file with <code>python practice_pipeline.py</code>. Then run <code>dlt pipeline practice_pipeline show</code>. The dashboard lists the table <code>items</code> in the dataset <code>practice</code> with 5 rows. The file <code>practice_pipeline.duckdb</code> is in your folder.</p><p>A resource is a Python generator. Each dict it yields becomes one row. dlt creates the tables and columns for you.</p>`,
      answerCode: `import dlt

@dlt.resource(name="items", write_disposition="append")
def items():
    for i in range(5):
        yield {"id": i, "name": f"item {i}"}

pipeline = dlt.pipeline(
    pipeline_name="practice_pipeline",
    destination="duckdb",
    dataset_name="practice",
)
info = pipeline.run(items())
print(info)`
    },
    {
      level: "Medium",
      title: "Read a paginated API",
      prompt: `<p>Write a dlt resource <code>taxi_rides</code> for the homework API. The base URL is <code>https://us-central1-dlthub-analytics.cloudfunctions.net/data_engineering_zoomcamp_api</code>. Each call with <code>?page=N</code> returns a JSON list of up to 1,000 records. Stop when a page is empty. Yield every record. Make a new run replace the old rows instead of adding duplicates.</p>`,
      answer: `<p>The loop asks for page 1, 2, 3 and so on. It stops at the first page that returns an empty list. Every page has 1,000 records except the last one.</p><p>If you yield a list, dlt treats each item in the list as one row. With <code>write_disposition="replace"</code>, a second run replaces the table, so the row count stays the same.</p>`,
      answerCode: `import dlt
import requests

BASE_URL = "https://us-central1-dlthub-analytics.cloudfunctions.net/data_engineering_zoomcamp_api"

@dlt.resource(name="taxi_rides", write_disposition="replace")
def taxi_rides():
    page = 1
    while True:
        response = requests.get(BASE_URL, params={"page": page}, timeout=30)
        response.raise_for_status()
        rows = response.json()
        if not rows:
            break
        yield rows
        page += 1`
    },
    {
      level: "Hard",
      title: "Load only new rows with a cursor",
      prompt: `<p>Suppose each ride has a unique <code>ride_id</code> and a <code>tpep_pickup_datetime</code> field. Change the <code>taxi_rides</code> resource so each run loads only rides with a pickup time newer than the newest one already loaded. Use a dlt incremental cursor. Merge rows on the primary key <code>ride_id</code>.</p>`,
      answer: `<p>Run 1 loads all rows. Run 2 loads only rows with a <code>tpep_pickup_datetime</code> later than the maximum value from run 1. If there are no new rows, run 2 loads 0 rows. The dlt dashboard shows the cursor value in the pipeline state.</p><p><code>fetch_all_pages()</code> stands for the paginated function from the medium problem. If your API rows have no <code>ride_id</code>, build one, for example with <code>hashlib.md5</code> over the pickup time and the location ids.</p>`,
      answerCode: `import dlt
from datetime import datetime

@dlt.resource(
    name="taxi_rides",
    primary_key="ride_id",
    write_disposition="merge",
)
def taxi_rides(
    pickup: dlt.sources.incremental[datetime] = dlt.sources.incremental(
        "tpep_pickup_datetime"
    ),
):
    for row in fetch_all_pages():
        yield row`
    }
  ],
  /* ------------------------------------------------------------------ 6 */
  6: [
    {
      level: "Easy",
      title: "Count one month on the partitioned table",
      prompt: `<p>Write a BigQuery query that returns the number of trips in June 2024 from <code>YOUR_PROJECT.YOUR_DATASET.yellow_trips_partitioned</code>. Filter on <code>tpep_pickup_datetime</code> so BigQuery reads only the June partition.</p>`,
      answer: `<p>You get one row with the trip count for June 2024.</p><p>Open the query details. The bytes processed are much smaller than the size of the table, because the table is partitioned by <code>DATE(tpep_pickup_datetime)</code>. The filter removes the other five months.</p>`,
      answerCode: `SELECT COUNT(*) AS trips
FROM \`YOUR_PROJECT.YOUR_DATASET.yellow_trips_partitioned\`
WHERE tpep_pickup_datetime >= '2024-06-01'
  AND tpep_pickup_datetime < '2024-07-01';`
    },
    {
      level: "Medium",
      title: "Vendor 1 and Vendor 2 per day",
      prompt: `<p>Write one BigQuery query on <code>yellow_trips_regular</code> that returns one row per day in June 2024 with three columns: <code>day</code>, <code>vendor_1_trips</code> and <code>vendor_2_trips</code>. Do not use three separate queries.</p>`,
      answer: `<p>You get one row per day of June 2024, sorted by date. If every day has data, the result has 30 rows.</p><p><code>COUNTIF(condition)</code> counts only the rows where the condition is true. It is a short way to make two counts in one pass.</p>`,
      answerCode: `SELECT
  DATE(tpep_pickup_datetime) AS day,
  COUNTIF(VendorID = 1) AS vendor_1_trips,
  COUNTIF(VendorID = 2) AS vendor_2_trips
FROM \`YOUR_PROJECT.YOUR_DATASET.yellow_trips_regular\`
WHERE tpep_pickup_datetime >= '2024-06-01'
  AND tpep_pickup_datetime < '2024-07-01'
GROUP BY day
ORDER BY day;`
    },
    {
      level: "Hard",
      title: "Top pickup zone for each month",
      prompt: `<p>For each month from January to June 2024, find the pickup zone (<code>PULocationID</code>) with the most trips. Use <code>yellow_trips_partitioned</code>. Return <code>month</code>, <code>PULocationID</code> and <code>trips</code>. Return one row per month, sorted by month. Use a window function or <code>QUALIFY</code>.</p>`,
      answer: `<p>You get six rows, one for each month that has data. Each row shows the zone with the most pickups in that month and its trip count.</p><p><code>QUALIFY</code> filters on the result of a window function, the same way <code>WHERE</code> filters on columns. If two zones tie, either one can be the row.</p>`,
      answerCode: `WITH monthly AS (
  SELECT
    DATE_TRUNC(DATE(tpep_pickup_datetime), MONTH) AS month,
    PULocationID,
    COUNT(*) AS trips
  FROM \`YOUR_PROJECT.YOUR_DATASET.yellow_trips_partitioned\`
  WHERE tpep_pickup_datetime >= '2024-01-01'
    AND tpep_pickup_datetime < '2024-07-01'
  GROUP BY month, PULocationID
)
SELECT month, PULocationID, trips
FROM monthly
QUALIFY ROW_NUMBER() OVER (PARTITION BY month ORDER BY trips DESC) = 1
ORDER BY month;`
    }
  ],
  /* ------------------------------------------------------------------ 7 */
  7: [
    {
      level: "Easy",
      title: "Add tests to dim_zones",
      prompt: `<p>Write the <code>models</code> entry in a dbt <code>schema.yml</code> for the model <code>dim_zones</code>. Add a description to the model. Add two tests to the column <code>location_id</code>: <code>unique</code> and <code>not_null</code>.</p>`,
      answer: `<p><code>dbt test --select dim_zones</code> runs two tests and both pass. <code>dbt docs generate</code> then shows the description on the model and on the column.</p><p>Tests live in YAML, next to the model. They are part of the project, so every run checks the data again.</p>`,
      answerCode: `models:
  - name: dim_zones
    description: Taxi zone dimension table with location details
    columns:
      - name: location_id
        description: Unique identifier for each taxi zone
        data_tests:
          - unique
          - not_null`
    },
    {
      level: "Medium",
      title: "A trips-per-day mart",
      prompt: `<p>Write a new dbt model <code>models/marts/fct_daily_trips.sql</code>. It returns one row per day and service type with four columns: <code>pickup_date</code>, <code>service_type</code>, <code>trips</code> and <code>total_revenue</code>. Build it from <code>{{ ref('fct_trips') }}</code> with the columns <code>pickup_datetime</code>, <code>service_type</code> and <code>total_amount</code>. Use <code>CAST(pickup_datetime AS DATE)</code> so the model works in DuckDB and in BigQuery.</p>`,
      answer: `<p><code>dbt build --select +fct_daily_trips</code> creates the model. Each row is one date and one service type (Green or Yellow) with the trip count and the total revenue.</p><p><code>group by 1, 2</code> groups by the first two columns of the select list. It saves you from writing the long expressions two times.</p>`,
      answerCode: `select
    cast(pickup_datetime as date) as pickup_date,
    service_type,
    count(*) as trips,
    sum(total_amount) as total_revenue
from {{ ref('fct_trips') }}
group by 1, 2`
    },
    {
      level: "Hard",
      title: "An incremental practice model",
      prompt: `<p>Write a practice model <code>models/marts/fct_trips_practice.sql</code>, materialized as an incremental table. On the first run it reads all rows from <code>{{ ref('fct_trips') }}</code>. On later runs it reads only trips with a <code>pickup_datetime</code> newer than the newest pickup time already in the model. Return <code>trip_id</code>, <code>pickup_datetime</code>, <code>service_type</code>, <code>pickup_location_id</code> and <code>total_amount</code>. Merge on <code>trip_id</code>.</p>`,
      answer: `<p>The first <code>dbt run --select fct_trips_practice</code> creates the table with all trips. A second run without new data inserts 0 rows. If you add trips with a later pickup time and run again, dbt adds only those trips.</p><p><code>is_incremental()</code> is true only when the table already exists and the run is not a full refresh. <code>{{ this }}</code> points to the table of this model, so the query can read its own maximum date.</p>`,
      answerCode: `{{
  config(
    materialized='incremental',
    unique_key='trip_id',
    incremental_strategy='merge'
  )
}}

select
    trip_id,
    pickup_datetime,
    service_type,
    pickup_location_id,
    total_amount
from {{ ref('fct_trips') }}

{% if is_incremental() %}
  where pickup_datetime > (select max(pickup_datetime) from {{ this }})
{% endif %}`
    }
  ],
  /* ------------------------------------------------------------------ 8 */
  8: [
    {
      level: "Easy",
      title: "Configure the DuckDB connection",
      prompt: `<p>Write the <code>.bruin.yml</code> file for a local DuckDB connection named <code>duckdb-default</code> that writes to <code>duckdb.db</code>. Use the environment name <code>default</code> and make it the default environment. The pipeline uses <code>default_connections: duckdb: duckdb-default</code>.</p>`,
      answer: `<p>The connection name in <code>.bruin.yml</code> matches the name in <code>pipeline.yml</code>. The DuckDB assets run without a connection error, and the database file is <code>duckdb.db</code> in the pipeline folder.</p><p>Do not commit real cloud credentials in this file. Keep local connections in it, and use secrets for cloud keys.</p>`,
      answerCode: `default_environment: default

environments:
  default:
    connections:
      duckdb:
        - name: duckdb-default
          path: duckdb.db`
    },
    {
      level: "Medium",
      title: "Write the staging asset",
      prompt: `<p>Write a Bruin SQL asset in <code>assets/staging/trips.sql</code>. Use the name <code>staging.trips</code>, type <code>duckdb.sql</code>, and the dependency <code>ingestion.trips</code>. Use a <code>table</code> materialization with strategy <code>time_interval</code>, incremental key <code>pickup_datetime</code> and <code>time_granularity: timestamp</code>. The query selects <code>vendor_id</code>, <code>pickup_datetime</code>, <code>pickup_location_id</code>, <code>dropoff_location_id</code>, <code>trip_distance</code>, <code>fare_amount</code>, <code>total_amount</code> and <code>payment_type</code> from <code>ingestion.trips</code>. Keep rows with <code>trip_distance &gt; 0</code> and filter <code>pickup_datetime</code> with <code>{{ start_datetime }}</code> and <code>{{ end_datetime }}</code>. Add a <code>not_null</code> check on <code>pickup_datetime</code> and a <code>non_negative</code> check on <code>trip_distance</code>.</p>`,
      answer: `<p><code>bruin validate</code> passes. <code>bruin run pipeline.yml --downstream</code> runs <code>staging.trips</code> after <code>ingestion.trips</code>. The two checks run after the load.</p><p>If one row has a null <code>pickup_datetime</code> or a negative <code>trip_distance</code>, the run fails and Bruin names the asset and the failed check.</p>`,
      answerCode: `/* @bruin

name: staging.trips
type: duckdb.sql

depends:
  - ingestion.trips

materialization:
  type: table
  strategy: time_interval
  incremental_key: pickup_datetime
  time_granularity: timestamp

columns:
  - name: pickup_datetime
    type: timestamp
    description: Time when the trip started
    checks:
      - name: not_null
  - name: trip_distance
    type: double
    description: Trip distance in miles
    checks:
      - name: non_negative

@bruin */

SELECT
    vendor_id,
    pickup_datetime,
    pickup_location_id,
    dropoff_location_id,
    trip_distance,
    fare_amount,
    total_amount,
    payment_type
FROM ingestion.trips
WHERE pickup_datetime >= '{{ start_datetime }}'
  AND pickup_datetime < '{{ end_datetime }}'
  AND trip_distance > 0`
    },
    {
      level: "Hard",
      title: "Write the report asset",
      prompt: `<p>Write a Bruin SQL asset <code>reports.trips_report</code> (type <code>duckdb.sql</code>) that depends on <code>staging.trips</code>. Group by <code>pickup_date</code> and <code>payment_type</code>, and return <code>pickup_date</code> (a date), <code>payment_type</code>, <code>trips</code> (count) and <code>total_revenue</code> (sum of <code>total_amount</code>). Use a <code>table</code> materialization with strategy <code>time_interval</code>, incremental key <code>pickup_date</code> and <code>time_granularity: date</code>. Filter with <code>{{ start_datetime }}</code> and <code>{{ end_datetime }}</code>. Mark <code>pickup_date</code> and <code>payment_type</code> as primary keys, add <code>not_null</code> checks on both, and add a <code>non_negative</code> check on <code>trips</code> and on <code>total_revenue</code>.</p>`,
      answer: `<p><code>bruin run pipeline.yml --downstream</code> runs <code>reports.trips_report</code> after staging. <code>bruin lineage</code> shows the path ingestion → staging → reports.</p><p>The report table has one row per date and payment type. Run <code>SELECT * FROM reports.trips_report ORDER BY pickup_date DESC LIMIT 10</code> to check the result.</p>`,
      answerCode: `/* @bruin

name: reports.trips_report
type: duckdb.sql

depends:
  - staging.trips

materialization:
  type: table
  strategy: time_interval
  incremental_key: pickup_date
  time_granularity: date

columns:
  - name: pickup_date
    type: date
    description: Date of the trip
    primary_key: true
    checks:
      - name: not_null
  - name: payment_type
    type: integer
    description: Payment type code
    primary_key: true
    checks:
      - name: not_null
  - name: trips
    type: bigint
    description: Number of trips
    checks:
      - name: non_negative
  - name: total_revenue
    type: double
    description: Sum of total_amount for the date and payment type
    checks:
      - name: non_negative

@bruin */

SELECT
    CAST(pickup_datetime AS DATE) AS pickup_date,
    payment_type,
    COUNT(*) AS trips,
    SUM(total_amount) AS total_revenue
FROM staging.trips
WHERE pickup_datetime >= '{{ start_datetime }}'
  AND pickup_datetime < '{{ end_datetime }}'
GROUP BY 1, 2`
    }
  ]
});
