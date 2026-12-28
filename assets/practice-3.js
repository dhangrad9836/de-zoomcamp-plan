/* Practice problems for weeks 9-12. Added to PRACTICE from practice.js. */

Object.assign(PRACTICE, {
  /* ------------------------------------------------------------------ 9 */
  9: [
    {
      level: "Easy",
      title: "Count trips for January 2019",
      prompt: `<p>Write PySpark code that reads the yellow taxi parquet files from <code>data/pq/yellow/2019/*</code> and prints the number of trips with a pickup time in January 2019. Use the DataFrame API.</p>`,
      answer: `<p>The job prints one integer: the number of January 2019 trips.</p><p><code>count()</code> is an action. Spark does no work until you call an action, so the job runs once on this line.</p>`,
      answerCode: `from pyspark.sql import functions as F

df = spark.read.parquet("data/pq/yellow/2019/*")

count = df.filter(
    (F.col("tpep_pickup_datetime") >= "2019-01-01")
    & (F.col("tpep_pickup_datetime") < "2019-02-01")
).count()

print(count)`
    },
    {
      level: "Medium",
      title: "Top 5 longest trips by hours",
      prompt: `<p>Write PySpark code that finds the five longest trips in the yellow 2019 data by duration in hours. Return <code>tpep_pickup_datetime</code>, <code>tpep_dropoff_datetime</code>, <code>PULocationID</code>, <code>DOLocationID</code> and <code>duration_hours</code>, sorted from longest to shortest. Filter <code>tpep_pickup_datetime</code> to 2019 only.</p>`,
      answer: `<p><code>show()</code> prints five rows. The first row has the largest <code>duration_hours</code>.</p><p>Casting a timestamp to <code>long</code> gives seconds since 1970. The difference of two casts is the trip time in seconds. Divide by 3600 to get hours.</p><p>Some rows in the raw data have odd timestamps. A top 5 with very large or negative values is possible. That is a finding about the data, not a bug in your code.</p>`,
      answerCode: `from pyspark.sql import functions as F

trips = spark.read.parquet("data/pq/yellow/2019/*").filter(
    (F.col("tpep_pickup_datetime") >= "2019-01-01")
    & (F.col("tpep_pickup_datetime") < "2020-01-01")
)

top5 = (
    trips.withColumn(
        "duration_hours",
        (
            F.col("tpep_dropoff_datetime").cast("long")
            - F.col("tpep_pickup_datetime").cast("long")
        ) / 3600,
    )
    .select(
        "tpep_pickup_datetime",
        "tpep_dropoff_datetime",
        "PULocationID",
        "DOLocationID",
        "duration_hours",
    )
    .orderBy(F.col("duration_hours").desc())
    .limit(5)
)

top5.show(truncate=False)`
    },
    {
      level: "Hard",
      title: "7-day rolling trip count",
      prompt: `<p>Write PySpark code that returns one row per day for yellow trips in 2019 with two columns: <code>pickup_date</code> (date) and <code>trips</code> (count for that day). Then add <code>trips_last_7_days</code>: the sum of <code>trips</code> for that day and the six days before it. Use a window function. Print the first 10 days, sorted by date.</p>`,
      answer: `<p><code>show(10)</code> prints the first 10 days in date order. At the start of the year, <code>trips_last_7_days</code> is the sum of all days so far, because there are fewer than 7 rows above. From the seventh day on, it is the sum of the day and the six days before it.</p><p><code>rowsBetween(-6, 0)</code> sets the window to 6 rows back and the current row. <code>Window.orderBy</code> without a partition moves all rows to one partition, so Spark prints a warning about a single partition. For this dataset size that is fine.</p>`,
      answerCode: `from pyspark.sql import functions as F
from pyspark.sql.window import Window

trips = spark.read.parquet("data/pq/yellow/2019/*").filter(
    (F.col("tpep_pickup_datetime") >= "2019-01-01")
    & (F.col("tpep_pickup_datetime") < "2020-01-01")
)

daily = (
    trips.withColumn("pickup_date", F.to_date("tpep_pickup_datetime"))
    .groupBy("pickup_date")
    .agg(F.count("*").alias("trips"))
)

week = Window.orderBy("pickup_date").rowsBetween(-6, 0)

result = (
    daily.withColumn("trips_last_7_days", F.sum("trips").over(week))
    .orderBy("pickup_date")
)

result.show(10)`
    }
  ],
  /* ----------------------------------------------------------------- 10 */
  10: [
    {
      level: "Easy",
      title: "Send ten trips to the topic",
      prompt: `<p>Write a small kafka-python producer that sends 10 dicts as JSON to the topic <code>rides</code> on <code>localhost:9092</code>. Use the keys <code>PULocationID</code>, <code>DOLocationID</code>, <code>trip_distance</code> and <code>total_amount</code>. Call <code>flush()</code> at the end.</p>`,
      answer: `<p>The script exits with no error. A consumer with <code>auto_offset_reset='earliest'</code> reads 10 messages from the topic.</p><p>The <code>value_serializer</code> converts each dict to JSON bytes before it goes to the broker. The consumer needs a matching <code>value_deserializer</code> to read JSON.</p>`,
      answerCode: `import json
from kafka import KafkaProducer

producer = KafkaProducer(
    bootstrap_servers=["localhost:9092"],
    value_serializer=lambda v: json.dumps(v).encode("utf-8"),
)

for i in range(10):
    producer.send(
        "rides",
        {
            "PULocationID": 1 + i,
            "DOLocationID": 2 + i,
            "trip_distance": 1.5,
            "total_amount": 12.5,
        },
    )

producer.flush()
producer.close()`
    },
    {
      level: "Medium",
      title: "Find the longest ride in the topic",
      prompt: `<p>Write a kafka-python consumer for the topic <code>rides</code> on <code>localhost:9092</code>. Start from the earliest offset, read every message on the topic, and print the number of messages and the largest <code>trip_distance</code>. Stop when no new message arrives for 5 seconds.</p>`,
      answer: `<p>Run the producer first, then the consumer. The consumer prints two lines, for example <code>messages: 1000</code> and <code>max trip_distance: 45.2</code>. The exact numbers depend on what the producer sent.</p><p><code>consumer_timeout_ms</code> makes the consumer stop after 5 seconds with no new message. Without a stop rule, a consumer runs forever, because a topic has no end.</p>`,
      answerCode: `import json
from kafka import KafkaConsumer

consumer = KafkaConsumer(
    "rides",
    bootstrap_servers=["localhost:9092"],
    auto_offset_reset="earliest",
    value_deserializer=lambda v: json.loads(v.decode("utf-8")),
    consumer_timeout_ms=5000,
)

max_distance = 0.0
count = 0

for message in consumer:
    ride = message.value
    max_distance = max(max_distance, float(ride["trip_distance"]))
    count += 1

consumer.close()

print("messages:", count)
print("max trip_distance:", max_distance)`
    },
    {
      level: "Hard",
      title: "Count trips per pickup zone in a 5-minute window",
      prompt: `<p>Write the SQL part of a PyFlink job that counts trips per <code>PULocationID</code> in a 5-minute tumbling window. The Kafka source table is <code>events</code> with the columns <code>PULocationID</code> (integer), <code>total_amount</code> (double) and <code>event_timestamp</code> (a timestamp column that the table DDL defines). The sink table is <code>processed_events_aggregated</code> with the columns <code>window_start</code>, <code>PULocationID</code>, <code>num_trips</code> and <code>total_revenue</code>. Start from the workshop file <code>aggregation_job.py</code>.</p>`,
      answer: `<p>Every 5 minutes, Flink writes one row for each pickup zone that had trips in that window. <code>num_trips</code> is the trip count and <code>total_revenue</code> is the sum of <code>total_amount</code>.</p><p>Check Postgres with <code>SELECT * FROM processed_events_aggregated ORDER BY window_start DESC LIMIT 10;</code>. The <code>window_start</code> values are on 5-minute boundaries: :00, :05, :10 and so on.</p><p>One tumbling window does not overlap the next one. Change <code>5</code> to <code>1</code> to get the hourly windows from the workshop.</p>`,
      answerCode: `t_env.execute_sql(f"""
    INSERT INTO processed_events_aggregated
    SELECT
        window_start,
        PULocationID,
        COUNT(*) AS num_trips,
        SUM(total_amount) AS total_revenue
    FROM TABLE(
        TUMBLE(TABLE events, DESCRIPTOR(event_timestamp), INTERVAL '5' MINUTE)
    )
    GROUP BY window_start, PULocationID;
""").wait()`
    }
  ],
  /* ----------------------------------------------------------------- 11 */
  11: [
    {
      level: "Easy",
      title: "Ignore secrets and show the variable names",
      prompt: `<p>Write a <code>.gitignore</code> for a project that uses Terraform, Python and environment files. Ignore Python cache files, virtual environments, <code>.env</code>, Terraform state and Terraform folder, and JSON keys in a <code>keys/</code> folder. Then write a <code>.env.example</code> with the names <code>GCP_PROJECT_ID</code>, <code>GCP_BUCKET_NAME</code>, <code>GCP_DATASET</code> and <code>GCP_CREDENTIALS_PATH</code>, all with empty values.</p>`,
      answer: `<p>After you create the real <code>.env</code>, the virtual environment and a key file, <code>git status</code> does not list them. <code>git ls-files</code> shows the example file only, with no values in it.</p><p><code>.env.example</code> tells a reviewer which variables the project needs, without giving away your project id or your key.</p>`,
      answerCode: `# .gitignore
__pycache__/
*.pyc
.venv/
.env
*.tfstate
*.tfstate.*
.terraform/
keys/*.json

# .env.example
GCP_PROJECT_ID=
GCP_BUCKET_NAME=
GCP_DATASET=
GCP_CREDENTIALS_PATH=`
    },
    {
      level: "Medium",
      title: "Extract with a retry",
      prompt: `<p>Write a Python function <code>extract(url, out_dir, date)</code> that downloads a CSV from <code>url</code> and saves it as <code>&lt;out_dir&gt;/events_&lt;date&gt;.csv</code>. <code>date</code> is a string such as <code>2024-01-31</code>. Retry a failed request up to 3 times. If all 3 attempts fail, raise an error with a clear message. Use <code>requests</code> and create <code>out_dir</code> if it does not exist.</p>`,
      answer: `<p>With a good URL, the function writes the file and returns its path. With a URL that always fails, it prints three attempt lines, then raises <code>RuntimeError</code> with the URL in the message.</p><p><code>raise_for_status()</code> turns an HTTP error such as 404 or 500 into an exception, so the retry loop sees it. Save the file only after the response is good, so a failed attempt leaves no half file.</p>`,
      answerCode: `from pathlib import Path
import requests

def extract(url, out_dir, date):
    Path(out_dir).mkdir(parents=True, exist_ok=True)
    target = Path(out_dir) / f"events_{date}.csv"
    last_error = None

    for attempt in range(1, 4):
        try:
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            target.write_bytes(response.content)
            return str(target)
        except requests.RequestException as error:
            last_error = error
            print(f"Attempt {attempt} failed: {error}")

    raise RuntimeError(f"Could not download {url} after 3 attempts: {last_error}")`
    },
    {
      level: "Hard",
      title: "A partitioned and clustered table from GCS",
      prompt: `<p>Your raw events are CSV files in a bucket: <code>gs://YOUR_BUCKET_NAME/events-*.csv</code>. Each file has a header row and the columns <code>event_id</code>, <code>event_time</code>, <code>category</code> and <code>amount</code>. Write a BigQuery script with two statements. First create an external table <code>YOUR_PROJECT.YOUR_DATASET.events_ext</code> over the files (CSV, skip the header, ignore unknown values). Then create a native table <code>YOUR_PROJECT.YOUR_DATASET.events</code> from it, partitioned by <code>DATE(event_time)</code> and clustered by <code>category</code>, with those four columns.</p>`,
      answer: `<p>Both statements succeed. The table details page shows <code>event_time</code> as the partition column and <code>category</code> as the clustering column.</p><p>The CSV header lets BigQuery detect the column types. <code>event_time</code> must be detected as a TIMESTAMP for <code>DATE(event_time)</code> to work. A query with <code>WHERE DATE(event_time) = '2024-01-31'</code> then scans one partition only.</p><p>The external table stays open. Change the CSV glob or the SELECT list and run the second statement again to rebuild the native table.</p>`,
      answerCode: `CREATE OR REPLACE EXTERNAL TABLE \`YOUR_PROJECT.YOUR_DATASET.events_ext\`
OPTIONS (
  format = 'CSV',
  uris = ['gs://YOUR_BUCKET_NAME/events-*.csv'],
  skip_leading_rows = 1,
  ignore_unknown_values = TRUE
);

CREATE OR REPLACE TABLE \`YOUR_PROJECT.YOUR_DATASET.events\`
PARTITION BY DATE(event_time)
CLUSTER BY category AS
SELECT event_id, event_time, category, amount
FROM \`YOUR_PROJECT.YOUR_DATASET.events_ext\`;`
    }
  ],
  /* ----------------------------------------------------------------- 12 */
  12: [
    {
      level: "Easy",
      title: "Tests for the fact and the dimension",
      prompt: `<p>Write the <code>models</code> entries in a dbt <code>schema.yml</code> for two models. <code>dim_users</code> has a column <code>user_id</code> that must be unique and not null. <code>fct_events</code> has a column <code>event_id</code> that must be unique and not null, and a column <code>user_id</code> that must exist in <code>dim_users.user_id</code>. Use a <code>relationships</code> test for the last rule.</p>`,
      answer: `<p><code>dbt test</code> runs six tests and all pass: unique and not null on <code>dim_users.user_id</code>, unique and not null on <code>fct_events.event_id</code>, not null and relationships on <code>fct_events.user_id</code>.</p><p>To see the relationships test fail, add one row to <code>fct_events</code> with a <code>user_id</code> that is not in <code>dim_users</code>. The test names the bad row.</p>`,
      answerCode: `models:
  - name: dim_users
    columns:
      - name: user_id
        data_tests:
          - unique
          - not_null

  - name: fct_events
    columns:
      - name: event_id
        data_tests:
          - unique
          - not_null
      - name: user_id
        data_tests:
          - not_null
          - relationships:
              to: ref('dim_users')
              field: user_id`
    },
    {
      level: "Medium",
      title: "A daily category model for the dashboard",
      prompt: `<p>Write a dbt model <code>models/marts/rpt_daily_category.sql</code> that returns one row per day and category: <code>event_date</code>, <code>category</code>, <code>events</code> (count) and <code>total_amount</code> (sum of <code>amount</code>). Use <code>{{ ref('fct_events') }}</code> with the columns <code>event_time</code>, <code>category</code> and <code>amount</code>. Make it work in DuckDB and in BigQuery.</p>`,
      answer: `<p><code>dbt build --select +rpt_daily_category</code> creates the table. Each row is one date and one category with the event count and the total amount.</p><p>This one table feeds both dashboard tiles. Sum <code>events</code> by <code>category</code> for the bar tile. Sum <code>total_amount</code> by <code>event_date</code> for the line tile.</p>`,
      answerCode: `{{ config(materialized='table') }}

select
    cast(event_time as date) as event_date,
    category,
    count(*) as events,
    sum(amount) as total_amount
from {{ ref('fct_events') }}
group by 1, 2`
    },
    {
      level: "Hard",
      title: "Two tiles in a Streamlit app",
      prompt: `<p>Write a Streamlit app <code>dashboard/app.py</code> with two tiles. The app reads <code>event_date</code>, <code>category</code>, <code>events</code> and <code>total_amount</code> from the table <code>rpt_daily_category</code> in a DuckDB file. The file path comes from the environment variable <code>DB_PATH</code> and defaults to <code>taxi_rides_ny.duckdb</code>. Tile 1 is a bar chart of total events by category. Tile 2 is a line chart of total amount by date. Cache the data load with <code>@st.cache_data</code>.</p>`,
      answer: `<p><code>streamlit run dashboard/app.py</code> opens a page with two charts. Tile 1 has one bar per category and a labelled x axis. Tile 2 has one line over the dates and a labelled x axis.</p><p>Both tiles read the same cached table. Set <code>DB_PATH</code> when the DuckDB file is in another folder. To get the points on the line, sum by date in a SQL query instead of the pandas step if your data is large.</p>`,
      answerCode: `import os
import duckdb
import streamlit as st

DB_PATH = os.getenv("DB_PATH", "taxi_rides_ny.duckdb")

@st.cache_data
def load_data():
    con = duckdb.connect(DB_PATH, read_only=True)
    df = con.execute(
        "SELECT event_date, category, events, total_amount FROM rpt_daily_category"
    ).fetchdf()
    con.close()
    return df

df = load_data()

st.title("Events dashboard")

st.subheader("Events by category")
by_category = df.groupby("category", as_index=False)["events"].sum()
st.bar_chart(by_category, x="category", y="events")

st.subheader("Total amount over time")
by_date = df.groupby("event_date", as_index=False)["total_amount"].sum()
st.line_chart(by_date, x="event_date", y="total_amount")`
    }
  ]
});
