/* Course weeks 5-8. Added to WEEKS from data.js. */

WEEKS.push(
  /* ------------------------------------------------------------------ 5 */
  {
    n: 5,
    phase: "Weeks 3–5 · Orchestration and ingestion",
    title: "Data ingestion with dlt",
    module: "Workshop 1",
    hours: "5–7 h",
    goal: "Build an ingestion pipeline with the dlt library, load it to DuckDB, and inspect the result.",
    intro: "dlt is a Python library for data ingestion. It handles schema changes, normalisation, and incremental loads. This workshop is shorter than a module. Use the extra time to catch up if you are behind.",
    lessons: [
      { title: "Workshop: from APIs to warehouses with dlt", note: "Full written workshop: setup, agent, pipeline, dashboard.", url: REPO + "/cohorts/2026/workshops/dlt/README.md", kind: "Notes" },
      { title: "dlt documentation", note: "Reference for sources, resources and destinations.", url: "https://dlthub.com/docs", kind: "Docs" }
    ],
    steps: [
      {
        title: "Install uv",
        body: "<p><code>uv</code> manages Python versions and packages. On macOS or Linux, use the command below. On Windows, use the PowerShell script from the uv documentation.</p>",
        code: "curl -LsSf https://astral.sh/uv/install.sh | sh"
      },
      {
        title: "Make a project and add dlt",
        body: "<p>Make a new folder for the workshop, initialise a Python project, and add dlt. Keep this folder separate from your Docker exercises.</p>",
        code: "mkdir dlt-workshop && cd dlt-workshop\nuv init\nuv add dlt"
      },
      {
        title: "Connect your agent (optional but recommended)",
        body: "<p>The workshop uses an agentic IDE such as Cursor or VS Code with the dlt MCP server. Add the server configuration from Step 2 of the workshop README. You can also write the pipeline by hand.</p>"
      },
      {
        title: "Build the green taxi pipeline",
        body: "<p>Read the green taxi parquet files from the course release with the dlt filesystem source, or use the REST API source. Set DuckDB as the destination so you need no cloud account.</p><p>Run it once and check that dlt created the tables and the load packages.</p>",
        code: "python pipeline.py"
      },
      {
        title: "Inspect the result",
        body: "<p>Show the pipeline dashboard, then query the tables with DuckDB. dlt normalises nested data into child tables, so look at the table list, not only your main table.</p>",
        code: "dlt pipeline taxi_pipeline show\nduckdb taxi_pipeline.duckdb -c \"SHOW TABLES;\""
      },
      {
        title: "Do the homework",
        body: "<p>Answer the three questions: the start and end date of the dataset, the share of credit card trips, and the total tip amount. Write your queries in the README.</p>"
      }
    ],
    homework: {
      title: "dlt workshop homework",
      url: HOMEWORK.dlt,
      note: "3 questions. You need a working pipeline and SQL to answer them.",
      tasks: ["Q1: start and end date of the dataset", "Q2: share of credit card payments", "Q3: total tips"]
    },
    done: [
      "A dlt pipeline loads the green taxi data into DuckDB",
      "You can name the normalised tables and their columns",
      "The three homework answers are in your repository"
    ]
  },
  /* ------------------------------------------------------------------ 6 */
  {
    n: 6,
    phase: "Weeks 6–8 · Warehouse and modelling",
    title: "BigQuery and data warehousing",
    module: "Module 3",
    hours: "8–10 h",
    goal: "Load parquet data to BigQuery, then measure how partitioning and clustering change the bytes you scan.",
    intro: "This week is about cost and speed. The same query can scan 1 GB or 20 MB. You will see the difference yourself and explain it in the homework.",
    lessons: [
      { title: "Data warehouse and BigQuery", note: "Columnar storage, slots, and the warehouse model.", url: YT + "jrHljAoD6nM", kind: "Video" },
      { title: "Partitioning and clustering", note: "The most important video for the homework.", url: YT + "-CqXf7vhhDs", kind: "Video" },
      { title: "Best practices", note: "Query design and cost control.", url: YT + "k81mLJVX08w", kind: "Video" },
      { title: "Internals of BigQuery", note: "How storage and compute are separated.", url: YT + "eduHi1inM4s", kind: "Video" },
      { title: "Machine learning in BigQuery (optional)", note: "Create a model with SQL, then deploy it.", url: YT + "B-WtpB0PuG4", kind: "Video" }
    ],
    steps: [
      {
        title: "Download Yellow Taxi data for 2024",
        body: "<p>Get the parquet files for January to June 2024. The homework folder has a loader script and a dlt notebook; use either one.</p>",
        code: "for m in 01 02 03 04 05 06; do\n  wget \"https://d37ci6vzurychx.cloudfront.net/trip-data/yellow_tripdata_2024-$m.parquet\"\ndone"
      },
      {
        title: "Upload the six files to GCS",
        body: "<p>Run <code>load_yellow_taxi_data.py</code> from the homework folder, or use <code>gsutil cp</code>. Change the bucket name in the script. Check that all six files are in the bucket before you continue.</p>",
        code: "gsutil -m cp yellow_tripdata_2024-*.parquet gs://YOUR_BUCKET_NAME/"
      },
      {
        title: "Create an external table",
        body: "<p>Create an external table over the parquet files. Use the PARQUET format, not CSV. This table reads from GCS and costs nothing to store.</p>",
        code: "CREATE OR REPLACE EXTERNAL TABLE `YOUR_PROJECT.YOUR_DATASET.yellow_trips_ext`\nOPTIONS (\n  format = 'PARQUET',\n  uris = ['gs://YOUR_BUCKET_NAME/yellow_tripdata_2024-*.parquet']\n);"
      },
      {
        title: "Create a regular table",
        body: "<p>Create a normal table from the external table. Do not partition or cluster it. You need it as the baseline for the cost comparison.</p>",
        code: "CREATE OR REPLACE TABLE `YOUR_PROJECT.YOUR_DATASET.yellow_trips_regular`\nAS SELECT * FROM `YOUR_PROJECT.YOUR_DATASET.yellow_trips_ext`;"
      },
      {
        title: "Compare the bytes scanned",
        body: "<p>Run the same filter on both tables and compare the bytes processed in the query details. Write both numbers in your notes. This is homework Q2 and Q3.</p>",
        code: "SELECT COUNT(DISTINCT PULocationID)\nFROM `YOUR_PROJECT.YOUR_DATASET.yellow_trips_regular`\nWHERE tpep_pickup_datetime BETWEEN '2024-06-01' AND '2024-06-30';"
      },
      {
        title: "Create a partitioned and clustered table",
        body: "<p>Make a third table with a partition on the pickup date and a cluster on <code>VendorID</code>. Run the same query and compare the bytes again. Expect a large drop.</p>",
        code: "CREATE OR REPLACE TABLE `YOUR_PROJECT.YOUR_DATASET.yellow_trips_partitioned`\nPARTITION BY DATE(tpep_pickup_datetime)\nCLUSTER BY VendorID AS\nSELECT * FROM `YOUR_PROJECT.YOUR_DATASET.yellow_trips_ext`;"
      },
      {
        title: "Answer the homework",
        body: "<p>Nine questions: record count, bytes read, columnar storage, zero-fare trips, partitioning and clustering, external table storage, and table scans. Submit the form and add the SQL to your repository.</p>"
      }
    ],
    homework: {
      title: "Module 3 homework: BigQuery",
      url: HOMEWORK[3],
      note: "9 questions about one dataset: Yellow Taxi, January–June 2024.",
      tasks: ["Load 6 parquet files to GCS", "External table + regular table", "Partitioned and clustered table", "Q1–Q9 answers", "Submit the form"]
    },
    done: [
      "All six 2024 files are in your GCS bucket",
      "Three tables exist: external, regular, partitioned and clustered",
      "You wrote down the bytes processed for the same query on each table",
      "You can explain why clustering helps a filter on VendorID"
    ]
  },
  /* ------------------------------------------------------------------ 7 */
  {
    n: 7,
    phase: "Weeks 6–8 · Warehouse and modelling",
    title: "Analytics engineering with dbt",
    module: "Module 4",
    hours: "10–12 h",
    goal: "Build and test a dbt project that turns raw taxi data into clean facts and dimensions.",
    intro: "dbt is where SQL becomes software: models, tests, documentation, and version control. Use the local DuckDB path if you want zero cloud cost.",
    lessons: [
      { title: "Analytics engineering and data modelling", note: "Two videos: the role, then facts and dimensions.", url: YT + "HxMIsPrIyGQ", kind: "Video" },
      { title: "What is dbt? Core vs Cloud", note: "Two short videos. Then choose one setup path.", url: YT + "gsKuETFJr54", kind: "Video" },
      { title: "Project setup: DuckDB + dbt Core", note: "Local path. Free, no cloud account.", url: YT + "GoFAbJYfvlw", kind: "Video" },
      { title: "Project setup: BigQuery + dbt", note: "Cloud path. Use the data you loaded in Module 3.", url: YT + "GFbwlrt6f54", kind: "Video" },
      { title: "dbt course: structure, sources, models, seeds", note: "Four videos. Watch before you write models.", url: TREE + "/04-analytics-engineering", kind: "Notes" },
      { title: "dbt course: tests, docs, packages, commands", note: "Four more videos. This is the part the homework tests.", url: TREE + "/04-analytics-engineering", kind: "Notes" }
    ],
    steps: [
      {
        title: "Install DuckDB and dbt",
        body: "<p>Install the DuckDB command line tool, then <code>dbt-duckdb</code> in a virtual environment. This gives you <code>dbt-core</code> and the DuckDB adapter together.</p>",
        code: "python -m venv .venv && source .venv/bin/activate\npip install dbt-duckdb\ndbt --version"
      },
      {
        title: "Copy the dbt project",
        body: "<p>Copy <code>04-analytics-engineering/taxi_rides_ny</code> from the course repository into your own repo. Read <code>dbt_project.yml</code> and the folder names before you run anything.</p>",
        code: "cp -r data-engineering-zoomcamp/04-analytics-engineering/taxi_rides_ny .\ncd taxi_rides_ny"
      },
      {
        title: "Configure the profile",
        body: "<p>Create <code>~/.dbt/profiles.yml</code> with a DuckDB target. Set <code>memory_limit: '2GB'</code> unless you have more RAM. All dbt commands must run inside the project folder.</p>",
        code: "taxi_rides_ny:\n  target: dev\n  outputs:\n    dev:\n      type: duckdb\n      path: taxi_rides_ny.duckdb\n      schema: dev\n      threads: 1\n      extensions:\n        - parquet\n      settings:\n        memory_limit: '2GB'"
      },
      {
        title: "Load the source data",
        body: "<p>Run the ingestion script from <code>setup/local_setup.md</code>. It downloads yellow and green taxi data for 2019–2020 and writes it to <code>taxi_rides_ny.duckdb</code>. Then run <code>dbt debug</code>.</p>",
        code: "dbt debug\ndbt build"
      },
      {
        title: "Read the models from source to mart",
        body: "<p>Open <code>models/</code> and follow one column from a staging model to a mart. Find where <code>sources.yml</code> defines the raw tables, and where the schema tests live.</p>"
      },
      {
        title: "Add a test and a description",
        body: "<p>Add <code>unique</code> and <code>not_null</code> tests on a fact table key, and a <code>relationships</code> test to a dimension. Run <code>dbt test</code>. Then generate and read the docs site.</p>",
        code: "dbt test\ndbt docs generate\ndbt docs serve"
      },
      {
        title: "Do the homework",
        body: "<p>Answer six questions. Q6 asks you to add a staging model for the FHV data, so you must also add a source definition and a test. Include the model SQL in your repository.</p>"
      }
    ],
    homework: {
      title: "Module 4 homework: dbt",
      url: HOMEWORK[4],
      note: "6 questions. Q6 needs a new FHV staging model.",
      tasks: ["Q1: lineage and execution", "Q2: dbt tests", "Q3–Q5: query the marts", "Q6: build an FHV staging model", "Submit the form"]
    },
    done: [
      "dbt build finishes with no errors on your machine",
      "The marts contain a fact table and at least two dimensions",
      "Tests pass and the docs site shows descriptions and lineage",
      "The FHV staging model exists and is tested"
    ]
  },
  /* ------------------------------------------------------------------ 8 */
  {
    n: 8,
    phase: "Weeks 6–8 · Warehouse and modelling",
    title: "Data platforms with Bruin",
    module: "Module 5",
    hours: "7–9 h",
    goal: "Build one pipeline in Bruin that covers ingestion, transformation, quality checks, and lineage.",
    intro: "A data platform puts many tools in one project. Bruin combines ingestion, SQL and Python assets, scheduling, and checks in one YAML-driven workflow.",
    lessons: [
      { title: "5.1 Introduction to Bruin", note: "What a data platform is, and where Bruin fits.", url: "https://youtu.be/f6vg7lGqZx0", kind: "Video" },
      { title: "5.2 Getting started", note: "Install, extensions, MCP, first project.", url: "https://youtu.be/JJwHKSidX_c", kind: "Video" },
      { title: "5.3 End-to-end pipeline with NYC taxi data", note: "Ingestion, staging, and reports layers.", url: "https://youtu.be/q0k_iz9kWsI", kind: "Video" },
      { title: "5.4 Bruin MCP with AI agents (optional)", note: "Build the pipeline by talking to an agent.", url: "https://youtu.be/224xH7h8OaQ", kind: "Video" },
      { title: "5.5 Deploy to Bruin Cloud (optional)", note: "Connect GitHub and schedule in the cloud.", url: "https://youtu.be/uBqjLEwF8rc", kind: "Video" },
      { title: "Bruin zoomcamp template", note: "The TODO-based exercise. Fill in the assets.", url: "https://github.com/bruin-data/bruin/tree/main/templates/zoomcamp", kind: "Code" }
    ],
    steps: [
      {
        title: "Install the Bruin CLI",
        body: "<p>Install the command line tool with the install script. Then check the version. If you use Windows, follow the Bruin documentation for the correct installer.</p>",
        code: "curl -LsSf https://getbruin.com/install/cli | sh\nbruin version"
      },
      {
        title: "Create the project from the template",
        body: "<p>The zoomcamp template is a set of TODOs with inline comments. Create your copy and read <code>.bruin.yml</code> and <code>pipeline.yml</code> before you edit anything.</p>",
        code: "bruin init zoomcamp my-taxi-pipeline\ncd my-taxi-pipeline"
      },
      {
        title: "Add a DuckDB connection",
        body: "<p>Put the connection in <code>.bruin.yml</code> under an environment such as <code>default</code>. DuckDB gives you a local warehouse with no cloud cost.</p>"
      },
      {
        title: "Fill in the assets",
        body: "<p>Complete the three layers: ingestion, staging, and reports. Each asset is one file. The pipeline YAML lists them, and the dependency graph comes from the <code>depends_on</code> values.</p><p>Validate the project before each run.</p>",
        code: "bruin validate\nbruin run pipeline.yml"
      },
      {
        title: "Add quality checks",
        body: "<p>Add <code>not_null</code> and <code>unique</code> checks to your key columns. Break one check on purpose to see a failure, then fix it. This is the most useful habit in this module.</p>",
        code: "bruin run pipeline.yml --full-refresh"
      },
      {
        title: "Look at the lineage",
        body: "<p>Run the lineage command and find the path from the ingestion asset to the report. Compare it with the graph you drew for the Kestra pipeline.</p>",
        code: "bruin lineage"
      },
      {
        title: "Do the homework",
        body: "<p>Seven questions about pipeline structure, incremental strategies, variables, dependency runs, checks, and lineage.</p>"
      }
    ],
    homework: {
      title: "Module 5 homework: Bruin",
      url: HOMEWORK[5],
      note: "7 questions. You need a working pipeline from the zoomcamp template.",
      tasks: ["Install Bruin and init the template", "Configure DuckDB", "Q1–Q7 answers", "Submit the form"]
    },
    done: [
      "bruin run completes the full pipeline",
      "The project has ingestion, staging and report assets",
      "Quality checks run and can fail loudly",
      "You can show lineage from raw data to report"
    ]
  }
);
