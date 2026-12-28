/* Course data for the Data Engineering Zoomcamp weekly plan.
   Source of truth: DataTalksClub/data-engineering-zoomcamp at commit a66ad5d. */

const COURSE = {
  repo: "https://github.com/DataTalksClub/data-engineering-zoomcamp",
  commit: "a66ad5da2598d7ac147b37eec29632c93f4b1d9d",
  playlist: "https://www.youtube.com/playlist?list=PL3MmuxUbc_hJed7dXYoJw8DoCuVHhGEQb",
  slack: "https://datatalks.club/slack.html",
  slackChannel: "https://app.slack.com/client/T01ATQK62F8/C01FABYF2RG",
  signup: "https://courses.datatalks.club/register/de-zoomcamp/",
  docs: "https://datatalks.club/docs/courses/data-engineering-zoomcamp/",
  faq: "https://datatalks.club/faq/data-engineering-zoomcamp.html",
  data: "https://github.com/DataTalksClub/nyc-tlc-data/releases"
};

const REPO = "https://github.com/DataTalksClub/data-engineering-zoomcamp/blob/" + COURSE.commit;
const TREE = "https://github.com/DataTalksClub/data-engineering-zoomcamp/tree/" + COURSE.commit;
const YT = "https://www.youtube.com/watch?v=";

const HOMEWORK = {
  1: REPO + "/cohorts/2026/01-docker-terraform/homework.md",
  2: REPO + "/cohorts/2026/02-workflow-orchestration/homework.md",
  3: REPO + "/cohorts/2026/03-data-warehouse/homework.md",
  4: REPO + "/cohorts/2026/04-analytics-engineering/homework.md",
  5: REPO + "/cohorts/2026/05-data-platforms/homework.md",
  6: REPO + "/cohorts/2026/06-batch/homework.md",
  7: REPO + "/cohorts/2026/07-streaming/homework.md",
  dlt: REPO + "/cohorts/2026/workshops/dlt/dlt_homework.md"
};

const WEEKS = [];

WEEKS.push(
  /* ------------------------------------------------------------------ 1 */
  {
    n: 1,
    phase: "Weeks 1–2 · Foundation",
    title: "Docker, Postgres and SQL",
    module: "Module 1, part 1",
    hours: "8–10 h",
    goal: "Run Postgres in a container, load taxi data into it, and query that data with SQL.",
    intro: "This week is about the tools every later module uses: Docker and a database. Go slowly. If Docker works on your machine, the rest of the course is much easier.",
    lessons: [
      { title: "Welcome to the Data Engineering Zoomcamp", note: "Course overview. Watch first.", url: YT + "JgspdlKXS-w", kind: "Video" },
      { title: "Docker and Postgres workshop", note: "Lessons 01–04: introduction, environment, first pipeline, Postgres in Docker.", url: YT + "lP8xXebHmuE", kind: "Video" },
      { title: "Docker + SQL notes", note: "The written version of the workshop. Use it side by side with the video.", url: TREE + "/01-docker-terraform/docker-sql", kind: "Notes" },
      { title: "SQL refresher", note: "Joins, GROUP BY, and window functions. You need these in every module.", url: YT + "QEcps_iskgg", kind: "Video" }
    ],
    steps: [
      {
        title: "Install Docker and check it works",
        body: "<p>Install Docker Desktop from the Docker site. Then run a container to prove the install is correct. You should see the Docker welcome message.</p>",
        code: "docker run hello-world"
      },
      {
        title: "Make your course repository",
        body: "<p>You will keep all homework code in one Git repository. Make it now, so you can submit homework links later.</p>",
        code: "mkdir de-zoomcamp && cd de-zoomcamp\ngit init\nmkdir 01-docker-terraform"
      },
      {
        title: "Inspect the Python image (homework Q1)",
        body: "<p>Start the <code>python:3.13</code> image with a bash entrypoint, then print the pip version. Write the answer in your notes.</p>",
        code: "docker run -it --entrypoint=bash python:3.13\npip --version"
      },
      {
        title: "Start Postgres in a container",
        body: "<p>This command starts Postgres 17, creates the <code>ny_taxi</code> database, and keeps the data in a named volume. Leave the terminal open while you work.</p>",
        code: "docker run -it --rm \\\n  -e POSTGRES_USER=postgres \\\n  -e POSTGRES_PASSWORD=postgres \\\n  -e POSTGRES_DB=ny_taxi \\\n  -v ny_taxi_postgres_data:/var/lib/postgresql/data \\\n  -p 5432:5432 \\\n  postgres:17-alpine"
      },
      {
        title: "Connect to the database",
        body: "<p>Install <code>pgcli</code> in a Python virtual environment, then connect on port 5432. If the connection fails, check that the container is still running with <code>docker ps</code>.</p>",
        code: "python -m venv .venv && source .venv/bin/activate\npip install pgcli\npgcli -h localhost -p 5432 -u postgres -d ny_taxi"
      },
      {
        title: "Download the taxi data",
        body: "<p>Use the green taxi file for November 2025 and the zone lookup table. These are the files that the Module 1 homework uses.</p>",
        code: "wget https://d37ci6vzurychx.cloudfront.net/trip-data/green_tripdata_2025-11.parquet\nwget https://github.com/DataTalksClub/nyc-tlc-data/releases/download/misc/taxi_zone_lookup.csv"
      },
      {
        title: "Load the parquet file into Postgres",
        body: "<p>Follow lesson 05 in the notes. Read the parquet file with pandas, then write it to the database with <code>df.to_sql</code>. Use <code>Taxi_Zone_Lookup</code> as the table name for the CSV.</p><p>Check the row count in pgcli before you move on.</p>",
        code: "import pandas as pd\nfrom sqlalchemy import create_engine\n\nengine = create_engine('postgresql://postgres:postgres@localhost:5432/ny_taxi')\ndf = pd.read_parquet('green_tripdata_2025-11.parquet')\ndf.to_sql('green_taxi_data', engine, if_exists='replace', index=False)"
      },
      {
        title: "Answer homework questions 1 and 2",
        body: "<p>Q1 is the pip version. Q2 is about Docker networking: inside a Compose network, which host and port does pgAdmin use? Explain your answer in your README.</p>"
      }
    ],
    homework: {
      title: "Module 1 homework, part 1",
      url: HOMEWORK[1],
      note: "Questions 1–2 this week. Questions 3–7 come next week, after the SQL and Terraform lessons.",
      tasks: ["Q1: pip version in the python:3.13 image", "Q2: hostname and port for pgAdmin in docker-compose"]
    },
    done: [
      "Postgres runs in Docker and accepts connections on port 5432",
      "Green taxi data for November 2025 is a table in the ny_taxi database",
      "You can write a JOIN between the trips and the zone lookup",
      "Notes for Q1 and Q2 are in your repository"
    ]
  },
  /* ------------------------------------------------------------------ 2 */
  {
    n: 2,
    phase: "Weeks 1–2 · Foundation",
    title: "Ingestion, Docker Compose and Terraform",
    module: "Module 1, part 2",
    hours: "9–11 h",
    goal: "Build a repeatable ingestion pipeline with Docker Compose, then create cloud resources with Terraform.",
    intro: "Module 1 gets two weeks because environment setup is the hardest part of the course. This week you turn the notebook into a script, then move to the cloud.",
    lessons: [
      { title: "Data ingestion and the ingestion script", note: "Lessons 05–06: chunked loading with argparse.", url: TREE + "/01-docker-terraform/docker-sql", kind: "Notes" },
      { title: "pgAdmin, Dockerize the script, Docker Compose", note: "Lessons 07–09: a full local stack in one command.", url: TREE + "/01-docker-terraform/docker-sql", kind: "Notes" },
      { title: "Introduction to Google Cloud Platform", note: "Projects, service accounts, buckets, BigQuery.", url: "https://youtu.be/18jIzE41fJ4", kind: "Video" },
      { title: "Terraform: concepts and overview", note: "What infrastructure as code means, and the Terraform workflow.", url: "https://youtu.be/s2bOYDCKl_M", kind: "Video" },
      { title: "Terraform basics and a variables file", note: "Two videos: one-file deployment, then variables.", url: TREE + "/01-docker-terraform/terraform", kind: "Notes" }
    ],
    steps: [
      {
        title: "Turn the notebook into a script",
        body: "<p>Write <code>ingest_data.py</code> that takes <code>--user</code>, <code>--password</code>, <code>--host</code>, <code>--port</code>, <code>--db</code>, <code>--table-name</code> and <code>--url</code>. Load the CSV in chunks with pandas.</p><p>Test it against your local Postgres before you containerize it.</p>",
        code: "python ingest_data.py \\\n  --user postgres --password postgres \\\n  --host localhost --port 5432 --db ny_taxi \\\n  --table-name zones \\\n  --url https://github.com/DataTalksClub/nyc-tlc-data/releases/download/misc/taxi_zone_lookup.csv"
      },
      {
        title: "Write the Dockerfile",
        body: "<p>Base the image on <code>python:3.13-slim</code>, install pandas, pyarrow, sqlalchemy and psycopg2-binary, copy the script, and set the entrypoint. Build it and run it once against your host database.</p>",
        code: "docker build -t taxi_ingest:v1 .\ndocker run -it --rm --network=host taxi_ingest:v1 \\\n  --user postgres --password postgres --host localhost --port 5432 \\\n  --db ny_taxi --table-name zones --url <csv-url>"
      },
      {
        title: "Move to Docker Compose",
        body: "<p>Copy <code>docker-compose.yml</code> from the Module 1 notes into your repo. It must start three services: <code>pgdatabase</code>, <code>pgadmin</code>, and your ingestion container.</p><p>Use a healthcheck on the database and <code>depends_on</code> with <code>condition: service_healthy</code>. This prevents the script from starting before Postgres is ready.</p>",
        code: "docker compose up -d\ndocker compose ps\ndocker compose logs -f ingestion"
      },
      {
        title: "Connect to pgAdmin",
        body: "<p>Open <code>http://localhost:8080</code> and log in with the email and password from the Compose file. Add a server with host <code>pgdatabase</code> and port <code>5432</code>. Inside the Docker network, use the service name, not <code>localhost</code>.</p>"
      },
      {
        title: "Practise the homework SQL",
        body: "<p>Answer Q3–Q6 with SQL: count short trips, find the longest trip per day, find the pickup zone with the most trips, and find the largest tip. Write each query in a <code>.sql</code> file or your README.</p>",
        code: "-- Q3: trips of 1 mile or less in November 2025\nSELECT count(*)\nFROM green_taxi_data\nWHERE lpep_pickup_datetime >= '2025-11-01'\n  AND lpep_pickup_datetime < '2025-12-01'\n  AND trip_distance <= 1;"
      },
      {
        title: "Create a GCP project and a service account",
        body: "<p>Make a Google Cloud project, enable billing, then create a service account with the Storage Admin and BigQuery Admin roles. Download the JSON key and keep it out of Git.</p><p>Install the Google Cloud SDK and log in. Create one bucket and one BigQuery dataset in the same region.</p>",
        code: "gcloud auth application-default login\ngcloud config set project YOUR_PROJECT_ID\ngsutil mb -l EU gs://YOUR_BUCKET_NAME\nbq mk --location=EU YOUR_DATASET"
      },
      {
        title: "Create the same resources with Terraform",
        body: "<p>Write <code>main.tf</code> and <code>variables.tf</code>. Define the storage bucket, the BigQuery dataset, and the service account. Then run the three commands below and read the plan before you apply it.</p>",
        code: "terraform init\nterraform plan\nterraform apply"
      },
      {
        title: "Destroy the resources",
        body: "<p>Run <code>terraform destroy</code> when you finish the homework. Keep the Terraform files in Git, so you can create the stack again at any time. This is how you keep the cloud bill at zero.</p>",
        code: "terraform destroy"
      },
      {
        title: "Finish and submit the homework",
        body: "<p>Answer Q7 about the Terraform workflow, put all answers and commands in your README, then submit the form. Post your progress in Slack with the hashtag <code>#dezoomcamp</code>.</p>"
      }
    ],
    homework: {
      title: "Module 1 homework: Docker, SQL and Terraform",
      url: HOMEWORK[1],
      note: "7 questions. You need the green taxi file for November 2025. Submit the link to your repository.",
      tasks: ["Q3: count short trips", "Q4: longest trip for each day", "Q5: biggest pickup zone", "Q6: largest tip", "Q7: Terraform workflow"]
    },
    done: [
      "One docker compose up command creates the database, pgAdmin, and the ingestion run",
      "The bucket and dataset exist in GCP and are defined in Terraform",
      "All 7 homework answers are in your repository",
      "You submitted the homework and destroyed the cloud resources"
    ]
  },
  /* ------------------------------------------------------------------ 3 */
  {
    n: 3,
    phase: "Weeks 3–5 · Orchestration and ingestion",
    title: "Workflow orchestration with Kestra",
    module: "Module 2, part 1",
    hours: "8–10 h",
    goal: "Run Kestra locally and build an ETL pipeline that loads taxi data into Postgres on a schedule.",
    intro: "Kestra runs your pipeline steps in order, retries failed steps, and keeps a log of every run. This week you build the local version with Postgres.",
    lessons: [
      { title: "2.1 What is workflow orchestration? What is Kestra?", note: "Two short videos. Start here.", url: YT + "-JLnp-iLins", kind: "Video" },
      { title: "2.2 Install Kestra and learn the concepts", note: "Flows, tasks, inputs, outputs, triggers, executions.", url: YT + "wgPxC4UjoLM", kind: "Video" },
      { title: "2.2.3 Orchestrate Python code", note: "Run Python inside a flow and pass outputs between tasks.", url: YT + "VAHm0R_XjqI", kind: "Video" },
      { title: "2.3 Build an ETL pipeline with Postgres", note: "Three videos: getting started, taxi to Postgres, scheduling and backfills.", url: TREE + "/02-workflow-orchestration", kind: "Notes" }
    ],
    steps: [
      {
        title: "Start Kestra with Docker Compose",
        body: "<p>Clone the course repository, then copy <code>02-workflow-orchestration/docker-compose.yml</code> into your own repo. Start the stack. Pin the images to <code>kestra/kestra:v1.1</code> and <code>postgres:18</code> so you get the same result as the videos.</p>",
        code: "git clone https://github.com/DataTalksClub/data-engineering-zoomcamp.git\ndocker compose up -d"
      },
      {
        title: "Open the Kestra UI",
        body: "<p>Go to <code>http://localhost:8080</code> and log in with <code>admin@kestra.io</code> and <code>Admin1234!</code>. If port 8080 is busy, change the port mapping in the Compose file, for example to 18080.</p>"
      },
      {
        title: "Import the flows",
        body: "<p>Copy the YAML files from <code>02-workflow-orchestration/flows/</code> into the Kestra editor, or import them with the API. Start with <code>01_hello_world.yaml</code>.</p>",
        code: "curl -X POST -u 'admin@kestra.io:Admin1234!' \\\n  http://localhost:8080/api/v1/flows/import \\\n  -F fileUpload=@flows/01_hello_world.yaml"
      },
      {
        title: "Run the hello world flow",
        body: "<p>Execute the flow with your name as input. Open the Gantt view and the Logs tab. Find the output of the return task, and the daily schedule trigger.</p>"
      },
      {
        title: "Run the Python flow",
        body: "<p>Execute <code>02_python.yaml</code>. It calls the DockerHub API and returns the number of image pulls. Find that value in the logs.</p>"
      },
      {
        title: "Run the local taxi pipeline",
        body: "<p>Execute <code>04_postgres_taxi.yaml</code> for <code>yellow</code>, year 2019, month 01. Then run it for <code>green</code>. Check both tables in Postgres with pgAdmin or pgcli.</p><p>The flow creates a monthly table, loads the CSV, then merges the rows into the final table. Read the YAML and find those three tasks.</p>"
      },
      {
        title: "Schedule the pipeline and backfill",
        body: "<p>Import <code>05_postgres_taxi_scheduled.yaml</code> and look at the <code>Schedule</code> trigger. Use the Backfill option on the green taxi data for 2019. Watch the executions list.</p>",
        code: "cron: \"0 9 * * *\"\ninputs:\n  taxi: green"
      }
    ],
    homework: null,
    done: [
      "Kestra is running and you can log in",
      "yellow_tripdata and green_tripdata tables exist in Postgres with 2019 data",
      "You ran one scheduled execution and one backfill",
      "You can explain the difference between a flow, a task, and a trigger"
    ]
  },
  /* ------------------------------------------------------------------ 4 */
  {
    n: 4,
    phase: "Weeks 3–5 · Orchestration and ingestion",
    title: "Kestra to BigQuery, and AI assistance",
    module: "Module 2, part 2",
    hours: "8–10 h",
    goal: "Move the pipeline to GCS and BigQuery, then extend it to new data as the homework task.",
    intro: "Cloud pipelines change the order of work: extract, load, then transform. This week you build that ELT pipeline and schedule it for both taxi types.",
    lessons: [
      { title: "2.4.1 ETL vs ELT", note: "Why a warehouse does the transform step better.", url: YT + "E04yurp1tSU", kind: "Video" },
      { title: "2.4.2 Set up Google Cloud in Kestra", note: "Service account and KV store values.", url: YT + "TLGFAOHpOYM", kind: "Video" },
      { title: "2.4.3 Load taxi data to GCS and BigQuery", note: "The full ELT flow.", url: YT + "52u9X_bfTAo", kind: "Video" },
      { title: "2.4.4 Schedule and backfill the full dataset", note: "One trigger per taxi type.", url: YT + "b-6KhfWfk2M", kind: "Video" },
      { title: "2.5 AI copilot and RAG (optional)", note: "Context engineering for workflows. Nice to know, not graded.", url: YT + "GHPtRDAv044", kind: "Video" }
    ],
    steps: [
      {
        title: "Create and store the service account",
        body: "<p>Make a service account with BigQuery Admin and Storage Admin. Download the JSON key. Do not commit it: add <code>*.json</code> and <code>.env</code> to <code>.gitignore</code>.</p>"
      },
      {
        title: "Set the KV store values",
        body: "<p>Open <code>06_gcp_kv.yaml</code> and set <code>GCP_PROJECT_ID</code>, <code>GCP_LOCATION</code>, <code>GCP_BUCKET_NAME</code>, <code>GCP_DATASET</code>, and <code>GCP_CREDS</code>. Execute the flow once. The values stay in the KV store for the next flows.</p>"
      },
      {
        title: "Create the bucket and dataset",
        body: "<p>Execute <code>07_gcp_setup.yaml</code> if you did not create these in week 2. Check them in the GCP console.</p>"
      },
      {
        title: "Run the ELT flow",
        body: "<p>Execute <code>08_gcp_taxi.yaml</code> for yellow, month 01 of 2019. Then follow the data: CSV download, upload to GCS, external table, monthly table, merge into the main table.</p><p>Open BigQuery and query the main table. It should be partitioned by <code>pickup_datetime</code>.</p>",
        code: "SELECT COUNT(*) FROM `YOUR_PROJECT.YOUR_DATASET.yellow_tripdata`;"
      },
      {
        title: "Schedule and backfill both taxi types",
        body: "<p>Import <code>09_gcp_taxi_scheduled.yaml</code>. Backfill 2019 and 2020 for yellow and green. This can take a while; start it and continue with the homework reading.</p>"
      },
      {
        title: "Optional: use the AI copilot",
        body: "<p>Add a Gemini API key to your Compose file, then ask the copilot to build a small flow. Compare its YAML with generic ChatGPT output. The point is context: the copilot knows the current plugin syntax.</p>"
      },
      {
        title: "Do the homework: add 2021",
        body: "<p>Extend the flows to the year 2021 for yellow and green data. Backfill from 2021-01-01 to 2021-07-31. Then answer the 6 quiz questions about file sizes, row counts, variables and triggers.</p>"
      }
    ],
    homework: {
      title: "Module 2 homework: orchestration",
      url: HOMEWORK[2],
      note: "One assignment (add 2021 data) and 6 quiz questions. Use the green taxi dataset from the course release.",
      tasks: ["Extend the flows to 2021, yellow and green", "Backfill 2021-01-01 to 2021-07-31", "Q1–Q6 quiz", "Submit the form"]
    },
    done: [
      "BigQuery holds yellow_tripdata and green_tripdata for 2019–2021",
      "A schedule trigger runs each day for both taxi types",
      "You can read a Kestra execution log and find a failed task",
      "The homework quiz is submitted"
    ]
  }
);
