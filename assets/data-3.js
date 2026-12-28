/* Course weeks 9-12. Added to WEEKS from data.js. */

WEEKS.push(
  /* ------------------------------------------------------------------ 9 */
  {
    n: 9,
    phase: "Weeks 9–10 · Scale",
    title: "Batch processing with Spark",
    module: "Module 6",
    hours: "9–11 h",
    goal: "Process the taxi data with PySpark DataFrames and SQL, and understand why a join or groupBy is expensive.",
    intro: "Spark splits data across a cluster and processes it in parallel. You will use it locally first. The cloud part is optional but useful for the project.",
    lessons: [
      { title: "6.1 Introduction to batch processing and Spark", note: "Two videos.", url: YT + "dcHe5Fl3MF8", kind: "Video" },
      { title: "6.2 Install Spark", note: "Pick the page for your OS: Windows, Linux, or macOS.", url: TREE + "/06-batch/setup", kind: "Setup" },
      { title: "6.3 Spark SQL and DataFrames", note: "First look, DataFrames, prepare taxi data, SQL.", url: YT + "r_Sf6fCB40c", kind: "Video" },
      { title: "6.4 Spark internals", note: "Cluster anatomy, groupBy, joins.", url: YT + "68CipcZt7ZA", kind: "Video" },
      { title: "6.6 Running Spark in the cloud (optional)", note: "GCS, local cluster, Dataproc, BigQuery connector.", url: YT + "Yyz293hBVcQ", kind: "Video" }
    ],
    steps: [
      {
        title: "Install Java, Spark and PySpark",
        body: "<p>Spark needs a JVM. Install Java 17, then Spark, then set <code>SPARK_HOME</code> and add <code>$SPARK_HOME/bin</code> to <code>PATH</code>. Install PySpark in your virtual environment.</p>",
        code: "pip install pyspark\npyspark --version"
      },
      {
        title: "Download the taxi data",
        body: "<p>Use the download script from the module code folder, or download the yellow and green parquet files for 2019–2020 yourself.</p>",
        code: "bash code/download_data.sh"
      },
      {
        title: "Read parquet with an explicit schema",
        body: "<p>Do not use <code>inferSchema</code> on large files. Define the schema with <code>StructType</code> and <code>StructField</code>, then read. Print the schema and count the rows.</p>",
        code: "df = spark.read.parquet('data/pq/yellow/2019/*')\ndf.printSchema()\ndf.count()"
      },
      {
        title: "Answer the homework questions with DataFrames",
        body: "<p>Q2–Q4: row count for November 2025, trip count for a date, and the longest trip. Use <code>select</code>, <code>filter</code>, <code>withColumn</code>, and <code>orderBy</code>.</p>",
        code: "df.filter(df.tpep_pickup_datetime >= '2025-11-01') \\\n  .withColumn('duration_hours', (df.tpep_dropoff_datetime - df.tpep_pickup_datetime).cast('long') / 3600) \\\n  .orderBy('duration_hours', ascending=False) \\\n  .show(5)"
      },
      {
        title: "Run SQL in Spark",
        body: "<p>Register a temporary view and run the same query with <code>spark.sql</code>. Then join the trips to the zone lookup and find the least frequent pickup zone. That is Q6.</p>",
        code: "df.createOrReplaceTempView('trips')\nspark.sql('SELECT COUNT(*) FROM trips').show()"
      },
      {
        title: "Read the internals lessons",
        body: "<p>Watch the groupBy and joins videos. Write three sentences in your notes: what a shuffle is, when Spark can broadcast a join, and why the number of partitions matters.</p>"
      },
      {
        title: "Open the Spark UI",
        body: "<p>While a job runs, open the UI at <code>http://localhost:4040</code>. Find the stages, the number of tasks, and the shuffle read and write sizes. Q5 asks about the UI.</p>"
      }
    ],
    homework: {
      title: "Module 6 homework: Spark",
      url: HOMEWORK[6],
      note: "6 questions. Install Spark first; Q1 asks for the version.",
      tasks: ["Q1: Spark and PySpark versions", "Q2–Q4: counts and longest trip", "Q5: Spark UI", "Q6: least frequent pickup zone", "Submit the form"]
    },
    done: [
      "PySpark runs locally and the Spark UI opens",
      "You read parquet with an explicit schema, not inference",
      "You ran one query as a DataFrame and the same query as SQL",
      "All 6 homework answers are in your repository"
    ]
  },
  /* ----------------------------------------------------------------- 10 */
  {
    n: 10,
    phase: "Weeks 9–10 · Scale",
    title: "Streaming with Kafka and Flink",
    module: "Module 7",
    hours: "8–10 h",
    goal: "Send taxi events through a broker, then aggregate them in a stream with windows.",
    intro: "In a stream, data never ends. You will use Redpanda as a Kafka-compatible broker and PyFlink for the processing step.",
    lessons: [
      { title: "PyFlink workshop", note: "The main path: Redpanda, Python producer, Flink, Postgres.", url: REPO + "/07-streaming/workshop/README.md", kind: "Notes" },
      { title: "Workshop video", note: "Full two-hour session.", url: "https://www.youtube.com/watch?v=YDUgFeHQzJU", kind: "Video" },
      { title: "Kafka theory (optional)", note: "Topics, partitions, offsets, consumer groups.", url: TREE + "/07-streaming/theory", kind: "Notes" }
    ],
    steps: [
      {
        title: "Start Redpanda",
        body: "<p>Create a <code>docker-compose.yml</code> with the Redpanda service from the workshop README. Use the given command flags: one core, one node, two listeners (internal 29092, external 9092).</p>",
        code: "docker compose up -d\ndocker compose ps"
      },
      {
        title: "Produce messages",
        body: "<p>Install <code>kafka-python</code> and send yellow taxi rows to a topic. Read the parquet with pandas, then send each row as JSON. Send all rows, not only the first 100.</p>",
        code: "from kafka import KafkaProducer\nproducer = KafkaProducer(bootstrap_servers='localhost:9092')"
      },
      {
        title: "Consume and check the data",
        body: "<p>Write a consumer that reads from the topic and computes the trip distance statistics. Q3 asks for the maximum. Set <code>auto_offset_reset='earliest'</code> so you read the full topic.</p>",
        code: "from kafka import KafkaConsumer\nconsumer = KafkaConsumer('green-trips', bootstrap_servers='localhost:9092',\n                         auto_offset_reset='earliest')"
      },
      {
        title: "Save events to Postgres",
        body: "<p>Add a Postgres service to the Compose file and write each event to a table. This is the sink for the Flink job later. Add a unique key so a re-run does not duplicate rows.</p>"
      },
      {
        title: "Run the Flink job",
        body: "<p>Start the Flink image from the workshop, then run the pass-through job. Check that events arrive in Postgres. The first job only copies data; the value comes from the window jobs.</p>",
        code: "docker compose exec jobmanager ./bin/flink run -py /opt/src/job/pass_through.py"
      },
      {
        title: "Add windows",
        body: "<p>Change the job to a tumbling window of five minutes and count trips by pickup zone. Then do a session window for the longest streak. Q4–Q6 use these results.</p>"
      },
      {
        title: "Do the homework",
        body: "<p>Six questions: Redpanda version, sending data, consumer result, tumbling window, session window, and largest tip. Include your SQL in the README.</p>"
      }
    ],
    homework: {
      title: "Module 7 homework: streaming",
      url: HOMEWORK[7],
      note: "6 questions. Questions 4–6 need the PyFlink part.",
      tasks: ["Q1: Redpanda version", "Q2: send data to the topic", "Q3: consumer trip distance", "Q4–Q6: window aggregations", "Submit the form"]
    },
    done: [
      "Redpanda runs and a topic holds all your events",
      "A consumer reads from the earliest offset",
      "One Flink window job writes results to Postgres",
      "You can explain a tumbling window and a session window"
    ]
  },
  /* ----------------------------------------------------------------- 11 */
  {
    n: 11,
    phase: "Weeks 11–12 · Ship the project",
    title: "Project: design and build the pipeline",
    module: "Final project, part 1",
    hours: "10–14 h",
    goal: "Pick a dataset, write the problem statement, and build the ingestion path in the cloud.",
    intro: "The project proves you can build a pipeline end to end. Start with the problem, not the tools. The NYC taxi dataset is not allowed here.",
    lessons: [
      { title: "Project brief and evaluation criteria", note: "Read this before you write any code.", url: REPO + "/projects/README.md", kind: "Notes" },
      { title: "Project how-to video", note: "Walkthrough of the requirements.", url: "https://www.youtube.com/watch?v=BL0E8xO8OnE", kind: "Video" },
      { title: "Dataset ideas", note: "Pick one that has a time column and a category column.", url: REPO + "/projects/datasets.md", kind: "Notes" }
    ],
    steps: [
      {
        title: "Choose the dataset",
        body: "<p>Pick a dataset with a date column and at least one category column. That gives you the two dashboard tiles. Good sources: Open Food Facts, NOAA weather, GH Archive, or a Kaggle dataset.</p>"
      },
      {
        title: "Write the problem statement",
        body: "<p>Two or three sentences: what the data shows, who uses the dashboard, and which two questions it answers. Put this at the top of the README. It is worth 4 points.</p>"
      },
      {
        title: "Choose batch or stream",
        body: "<p>Batch is easier and faster to finish. Choose stream only if the data arrives as events or you want the extra challenge. Write the decision and the reason in the README.</p>"
      },
      {
        title: "Draw the architecture",
        body: "<p>Make a diagram with the source, the lake, the warehouse, the transformation step, and the dashboard. A Mermaid block in the README is enough.</p>",
        code: "```mermaid\nflowchart LR\n  A[Source API] --> B[GCS bucket]\n  B --> C[BigQuery raw]\n  C --> D[dbt models]\n  D --> E[Dashboard]\n```"
      },
      {
        title: "Create a new repository",
        body: "<p>Make a new repo with a clear name, such as <code>food-prices-dashboard</code>. Add a README, a <code>.gitignore</code>, and a <code>.env.example</code>. Never hardcode your project ID or local paths.</p>"
      },
      {
        title: "Provision the cloud resources",
        body: "<p>Use Terraform to create the bucket and the BigQuery dataset. Commit the Terraform files. This is the difference between 2 and 4 points for the cloud criterion.</p>",
        code: "terraform init && terraform apply"
      },
      {
        title: "Build the ingestion step",
        body: "<p>Use Kestra, Bruin, dlt, or Airflow. The step must download or call the source, upload to the lake, and load to the warehouse. Schedule it, or document the manual trigger in the README.</p>"
      },
      {
        title: "Partition and cluster the warehouse table",
        body: "<p>Partition on the date column and cluster on the column you filter by. Write one sentence in the README that explains the choice. This is also worth 4 points.</p>"
      }
    ],
    homework: null,
    done: [
      "The dataset is not NYC taxi data and has a date column",
      "The README states the problem and shows the architecture",
      "Terraform creates the bucket and dataset",
      "Raw data is in the lake and in a partitioned BigQuery table"
    ]
  },
  /* ----------------------------------------------------------------- 12 */
  {
    n: 12,
    phase: "Weeks 11–12 · Ship the project",
    title: "Project: transform, dashboard and review",
    module: "Final project, part 2",
    hours: "10–14 h",
    goal: "Transform the data with dbt, build a two-tile dashboard, and pass the clean-clone test.",
    intro: "The last week is about finishing and proving it works. A small project that runs from a clean clone scores better than a big project that does not.",
    lessons: [
      { title: "Evaluation criteria", note: "Check every line before you submit.", url: REPO + "/projects/README.md", kind: "Notes" },
      { title: "Peer review guide", note: "You review 3 projects. Each review earns points.", url: REPO + "/projects/README.md#peer-reviewing", kind: "Notes" }
    ],
    steps: [
      {
        title: "Build the dbt models",
        body: "<p>Make a staging model for each source table, then one fact table and one or two dimensions. Add tests: unique and not_null on keys, relationships to the dimensions.</p>",
        code: "dbt build\ndbt docs generate"
      },
      {
        title: "Build the dashboard",
        body: "<p>Use Looker Studio or Streamlit. Two tiles: one distribution of a category, one trend over time. Give each tile a title and a clear axis label.</p>"
      },
      {
        title: "Write the README",
        body: "<p>Include the problem, the architecture, the stack, the steps to run it, and a screenshot of the dashboard. State the cloud services and the cost, and how to destroy the resources.</p>"
      },
      {
        title: "Do the clean-clone test",
        body: "<p>Clone your repo into a new folder and follow your own README from the start. Fix every missing file, wrong path, and wrong variable name that you find.</p>",
        code: "git clone <your-repo> /tmp/test-run && cd /tmp/test-run"
      },
      {
        title: "Check the rubric",
        body: "<p>Score your project on the eight criteria: problem, cloud, ingestion, warehouse, transformations, dashboard, reproducibility. Aim for 4 points in each. Fix the lowest score first.</p>"
      },
      {
        title: "Submit and review 3 projects",
        body: "<p>Submit the form in the project brief before the deadline. Then review three peer projects. Each review gives you 3 extra points and is part of the certificate requirement.</p>"
      }
    ],
    homework: null,
    done: [
      "dbt models and tests pass from a clean clone",
      "The dashboard has two tiles and is public or easy to open",
      "The README has setup steps that you tested yourself",
      "You submitted the project and reviewed three peers"
    ]
  }
);
