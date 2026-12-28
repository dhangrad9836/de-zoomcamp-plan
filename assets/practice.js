/* Practice problems for the Data Engineering Zoomcamp weekly plan.
   Three problems per week: easy, medium and hard.
   The answer is hidden in the page until the learner opens it. */

const PRACTICE = {};

Object.assign(PRACTICE, {
  /* ------------------------------------------------------------------ 1 */
  1: [
    {
      level: "Easy",
      title: "Count the zones",
      prompt: `<p>Connect to the <code>ny_taxi</code> database with pgcli. Write a query that returns the number of rows in the zone lookup table <code>"Taxi_Zone_Lookup"</code>. Run it and write down the number.</p>`,
      answer: `<p>The table has <strong>265 rows</strong>. One row is one zone, plus the "Unknown" and "Outside of NYC" rows.</p><p>Use double quotes around the table name. PostgreSQL keeps the capital letters that pandas used when it created the table.</p>`,
      answerCode: `SELECT COUNT(*) FROM "Taxi_Zone_Lookup";`
    },
    {
      level: "Medium",
      title: "Top 5 pickup zones in November 2025",
      prompt: `<p>Write a query that returns the five pickup zones with the most green taxi trips in November 2025. Return the zone name and the trip count. Sort by the trip count, largest first. Join <code>green_taxi_data</code> to <code>"Taxi_Zone_Lookup"</code> on the pickup location id.</p>`,
      answer: `<p>Your result has five rows. The first row is the pickup zone with the most trips. If two zones have the same count, their order is not fixed.</p><p>The column names from pandas keep capital letters, so put double quotes around them.</p>`,
      answerCode: `SELECT z."Zone" AS pickup_zone, COUNT(*) AS trips
FROM green_taxi_data g
JOIN "Taxi_Zone_Lookup" z ON g."PULocationID" = z."LocationID"
WHERE g.lpep_pickup_datetime >= '2025-11-01'
  AND g.lpep_pickup_datetime < '2025-12-01'
GROUP BY z."Zone"
ORDER BY trips DESC
LIMIT 5;`
    },
    {
      level: "Hard",
      title: "Busiest day for each pickup zone",
      prompt: `<p>For each pickup zone, find the day in November 2025 with the most green taxi trips. Return the zone name, the date and the trip count. Return one row per zone, and only for zones that had at least 500 trips on that day. Sort by trip count, largest first.</p>`,
      answer: `<p>You get one row per zone. The window function ranks the days inside each zone. The row with rank 1 is the busiest day.</p><p><code>ROW_NUMBER</code> picks one day when two days tie. Use <code>RANK</code> if you want to keep both tied days.</p>`,
      answerCode: `WITH daily AS (
  SELECT
    z."Zone" AS pickup_zone,
    date(g.lpep_pickup_datetime) AS day,
    COUNT(*) AS trips
  FROM green_taxi_data g
  JOIN "Taxi_Zone_Lookup" z ON g."PULocationID" = z."LocationID"
  WHERE g.lpep_pickup_datetime >= '2025-11-01'
    AND g.lpep_pickup_datetime < '2025-12-01'
  GROUP BY z."Zone", date(g.lpep_pickup_datetime)
),
ranked AS (
  SELECT
    daily.*,
    ROW_NUMBER() OVER (PARTITION BY pickup_zone ORDER BY trips DESC) AS rn
  FROM daily
)
SELECT pickup_zone, day, trips
FROM ranked
WHERE rn = 1
  AND trips >= 500
ORDER BY trips DESC;`
    }
  ],
  /* ------------------------------------------------------------------ 2 */
  2: [
    {
      level: "Easy",
      title: "Add the arguments to the script",
      prompt: `<p>Write the <code>argparse</code> part of <code>ingest_data.py</code>. The script takes two required arguments: <code>--url</code> (a string) and <code>--table-name</code> (a string). Then print both values.</p>`,
      answer: `<p>Run it with <code>--url u --table-name t</code>. It prints <code>u</code>, then <code>t</code>.</p><p>argparse changes the dash in <code>--table-name</code> to an underscore, so the value is in <code>args.table_name</code>.</p>`,
      answerCode: `import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--url", required=True)
parser.add_argument("--table-name", required=True)
args = parser.parse_args()

print(args.url)
print(args.table_name)`
    },
    {
      level: "Medium",
      title: "Terraform for the bucket and the dataset",
      prompt: `<p>Write the Terraform for two resources in the <code>google</code> provider: a Cloud Storage bucket and a BigQuery dataset. Use the variables <code>var.project_id</code>, <code>var.bucket_name</code> and <code>var.location</code> (default <code>"EU"</code>). Set <code>uniform_bucket_level_access</code> to <code>true</code> on the bucket. Set <code>delete_contents_on_destroy</code> to <code>true</code> on the dataset.</p>`,
      answer: `<p><code>terraform plan</code> shows two resources to add. <code>force_destroy</code> lets <code>terraform destroy</code> remove a bucket that still holds files.</p><p>Check that you did not write your project id in the file. It comes from a variable.</p>`,
      answerCode: `variable "project_id" { type = string }
variable "bucket_name" { type = string }
variable "location" { default = "EU" }

resource "google_storage_bucket" "taxi_bucket" {
  name                        = var.bucket_name
  location                    = var.location
  project                     = var.project_id
  uniform_bucket_level_access = true
  force_destroy               = true
}

resource "google_bigquery_dataset" "taxi_dataset" {
  dataset_id                 = "ny_taxi"
  location                   = var.location
  project                    = var.project_id
  delete_contents_on_destroy = true
}`
    },
    {
      level: "Hard",
      title: "Load a CSV in chunks",
      prompt: `<p>Write a function <code>load_csv(url, table_name, engine)</code> that reads a CSV from <code>url</code> in chunks of 100,000 rows with pandas and writes it to Postgres. The first chunk must replace the table. The other chunks must append. Return the total number of rows loaded.</p>`,
      answer: `<p>The function returns the total row count. Run <code>SELECT count(*) FROM &lt;table_name&gt;</code> and check that you get the same number.</p><p>If the CSV has zero rows, the loop never runs, the table is not created, and the function returns 0.</p>`,
      answerCode: `import pandas as pd

def load_csv(url, table_name, engine):
    total = 0
    first = True
    for chunk in pd.read_csv(url, chunksize=100_000):
        mode = "replace" if first else "append"
        chunk.to_sql(table_name, engine, if_exists=mode, index=False)
        total += len(chunk)
        first = False
    return total`
    }
  ],
  /* ------------------------------------------------------------------ 3 */
  3: [
    {
      level: "Easy",
      title: "A flow with an input and a log task",
      prompt: `<p>Write a Kestra flow with id <code>practice_hello</code> in namespace <code>zoomcamp</code>. It takes an input <code>name</code> of type <code>STRING</code>. The flow has one Log task that prints <code>Hello, &lt;name&gt;!</code>. Use the same task types as the course flows.</p>`,
      answer: `<p>Run the flow with <code>name</code> set to <code>Ada</code>. The log shows <code>Hello, Ada!</code>.</p><p>An input with <code>defaults</code> is optional. Remove <code>defaults</code> if you want to make it required.</p>`,
      answerCode: `id: practice_hello
namespace: zoomcamp

inputs:
  - id: name
    type: STRING
    defaults: Will

tasks:
  - id: hello
    type: io.kestra.plugin.core.log.Log
    message: "Hello, {{ inputs.name }}!"`
    },
    {
      level: "Medium",
      title: "A select input and a daily schedule",
      prompt: `<p>Write the <code>inputs</code> and <code>triggers</code> blocks for a taxi flow. The flow has a <code>SELECT</code> input <code>taxi</code> with the values <code>yellow</code> and <code>green</code>, and default <code>yellow</code>. Add one schedule trigger <code>green_schedule</code> that runs each day at 09:00 and sets <code>taxi</code> to <code>green</code>.</p>`,
      answer: `<p>A manual run asks you to pick the taxi type, with <code>yellow</code> already selected. The schedule runs every day at 09:00 with <code>green</code>.</p><p>The five cron fields are minute, hour, day of month, month and day of week. <code>0 9 * * *</code> means 09:00 each day.</p>`,
      answerCode: `inputs:
  - id: taxi
    type: SELECT
    displayName: Select taxi type
    values: [yellow, green]
    defaults: yellow

triggers:
  - id: green_schedule
    type: io.kestra.plugin.core.trigger.Schedule
    cron: "0 9 * * *"
    inputs:
      taxi: green`
    },
    {
      level: "Hard",
      title: "Download a file and pass it to the next task",
      prompt: `<p>Write a flow with two tasks. Task <code>extract</code> uses the shell Commands task with the process runner. It downloads <code>https://github.com/DataTalksClub/nyc-tlc-data/releases/download/green/green_tripdata_2019-01.csv.gz</code>, unzips it to <code>green_tripdata_2019-01.csv</code>, and declares <code>outputFiles: ["*.csv"]</code>. Task <code>show</code> is a Log task that prints the file URI from the <code>extract</code> task.</p>`,
      answer: `<p>The run succeeds. The log line starts with <code>File: kestra:///</code> and ends with <code>green_tripdata_2019-01.csv</code>. The file also appears on the Outputs tab of the execution.</p><p>The second task reads the output of the first task with <code>outputs.&lt;task id&gt;.outputFiles[...]</code>. This is how tasks share data in Kestra.</p>`,
      answerCode: `id: practice_extract
namespace: zoomcamp

tasks:
  - id: extract
    type: io.kestra.plugin.scripts.shell.Commands
    outputFiles:
      - "*.csv"
    taskRunner:
      type: io.kestra.plugin.core.runner.Process
    commands:
      - wget -qO- https://github.com/DataTalksClub/nyc-tlc-data/releases/download/green/green_tripdata_2019-01.csv.gz | gunzip > green_tripdata_2019-01.csv

  - id: show
    type: io.kestra.plugin.core.log.Log
    message: "File: {{ outputs.extract.outputFiles['green_tripdata_2019-01.csv'] }}"`
    }
  ],
  /* ------------------------------------------------------------------ 4 */
  4: [
    {
      level: "Easy",
      title: "Count January 2019 on the partitioned table",
      prompt: `<p>You have a BigQuery table <code>YOUR_PROJECT.ny_taxi.yellow_tripdata</code>, partitioned by <code>DATE(tpep_pickup_datetime)</code>. Write one query that returns the number of yellow taxi trips in January 2019. Filter on <code>tpep_pickup_datetime</code> so the query reads only one partition.</p>`,
      answer: `<p>You get one row with the trip count for January 2019.</p><p>Open the query details. The bytes processed are much smaller than the full table, because the filter on <code>tpep_pickup_datetime</code> removes all other partitions.</p>`,
      answerCode: `SELECT COUNT(*) AS trips
FROM \`YOUR_PROJECT.ny_taxi.yellow_tripdata\`
WHERE tpep_pickup_datetime >= '2019-01-01'
  AND tpep_pickup_datetime < '2019-02-01';`
    },
    {
      level: "Medium",
      title: "Two schedules, one flow",
      prompt: `<p>A flow has a <code>SELECT</code> input <code>taxi</code>. Write the <code>triggers</code> block with two schedules. <code>green_schedule</code> runs at 09:00 on the first day of each month with <code>taxi: green</code>. <code>yellow_schedule</code> runs at 10:00 on the first day of each month with <code>taxi: yellow</code>.</p>`,
      answer: `<p>The Triggers tab shows two schedules. The green run starts at 09:00 on day 1 of each month. The yellow run starts at 10:00 on day 1 of each month.</p><p>In the cron string <code>0 9 1 * *</code>, the third field is the day of the month. It means "day 1 of every month".</p>`,
      answerCode: `triggers:
  - id: green_schedule
    type: io.kestra.plugin.core.trigger.Schedule
    cron: "0 9 1 * *"
    inputs:
      taxi: green

  - id: yellow_schedule
    type: io.kestra.plugin.core.trigger.Schedule
    cron: "0 10 1 * *"
    inputs:
      taxi: yellow`
    },
    {
      level: "Hard",
      title: "Merge only new rows",
      prompt: `<p>A flow builds a monthly table <code>YOUR_PROJECT.ny_taxi.green_tripdata_tmp</code>. It must copy new rows into the main table <code>YOUR_PROJECT.ny_taxi.green_tripdata</code>. Write a BigQuery <code>MERGE</code> statement that inserts a row only when its <code>unique_row_id</code> is not in the main table. Both tables have these columns: <code>unique_row_id</code>, <code>filename</code>, <code>VendorID</code>, <code>lpep_pickup_datetime</code>, <code>PULocationID</code>, <code>DOLocationID</code>. List only these six columns after <code>INSERT</code> and <code>VALUES</code>.</p>`,
      answer: `<p>The first run inserts every row from the monthly table. A second run with the same file inserts 0 rows, because the <code>unique_row_id</code> values already exist. A run with a new month inserts only the rows of that month.</p><p>This <code>MERGE</code> makes the flow safe to run again: a retry or a backfill does not create duplicates.</p>`,
      answerCode: `MERGE INTO \`YOUR_PROJECT.ny_taxi.green_tripdata\` T
USING \`YOUR_PROJECT.ny_taxi.green_tripdata_tmp\` S
  ON T.unique_row_id = S.unique_row_id
WHEN NOT MATCHED THEN
  INSERT (unique_row_id, filename, VendorID, lpep_pickup_datetime, PULocationID, DOLocationID)
  VALUES (S.unique_row_id, S.filename, S.VendorID, S.lpep_pickup_datetime, S.PULocationID, S.DOLocationID);`
    }
  ]
});
