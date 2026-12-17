(function() {
  "use strict";

  /**
   * Interactive Architecture Diagrams & Full Technical Blog Posts
   * Grounded in the Cloud Run vs. Dataflow ERP-to-BigQuery Architecture
   */
  const BLOG_DATA = {
    'blog-erp-elt': {
      id: 'blog-erp-elt',
      categoryTag: 'CLOUD DATA ENGINEERING // TECHNICAL DEEP DIVE',
      readTime: '8 min read',
      title: 'From Legacy ERP to Cloud Analytics: Choosing Cloud Run vs. Dataflow on Google Cloud',
      subtitle: 'How enterprise data teams combine Cloud Composer, serverless Cloud Run Jobs, autoscaled Dataflow (Apache Beam), Dataform, and Cloud Logging alerting to eliminate manual ingestion overhead and achieve predictable BigQuery costs.',
      tags: ['Cloud Composer', 'Cloud Run Jobs', 'Dataflow (Beam)', 'Dataform SQLX', 'Secret Manager', 'BigQuery', 'GCS Parquet'],
      metaCards: [
        { label: 'Category', value: 'Cloud Architecture & ELT' },
        { label: 'Core GCP Stack', value: 'Composer, Cloud Run, Dataflow, Dataform' },
        { label: 'Outcome', value: 'Zero-Code Onboarding & Predictable Spend' }
      ],
      diagrams: [
        {
          id: 'cloudrun-flow',
          label: 'Figure 1: Cloud Run + Dataform (Incremental & CDC)',
          caption: 'Figure 1: End-to-end Cloud Run + Dataform architecture — extraction, GCS Parquet staging, BigQuery load, ELT, and failure alerting. Click any node to inspect.',
          viewBox: '0 0 1160 460',
          nodes: [
            {
              id: 'secret-mgr',
              x: 24, y: 24, w: 186, h: 80,
              tone: 'amber',
              title: 'Secret Manager',
              sub: 'Source DB Credentials',
              badge: 'Security',
              detailTitle: 'Secret Manager — Zero Hardcoded Credentials',
              detailText: 'Database credentials and connection secrets are retrieved dynamically at runtime by Cloud Run Jobs or Dataflow workers—never stored in Git, Terraform state, or Airflow variables.',
              specs: ['IAM Least-Privilege Binding', 'Runtime Secret Fetch', 'Environment-Isolated Secrets']
            },
            {
              id: 'erp-db',
              x: 24, y: 174, w: 186, h: 80,
              tone: 'blue',
              title: 'Enterprise ERP',
              sub: 'Source Database (Oracle EBS)',
              badge: 'Source',
              detailTitle: 'Enterprise ERP — Thick Mode Connectivity',
              detailText: 'Supports legacy character encodings and TNS/Thick Mode Oracle Instant Client connections, plus parameterized custom SQL queries and ORA_HASH sharded reads for large transactional tables.',
              specs: ['400+ Financial & Ops Tables', 'Custom SQL + {watermark}', 'ORA_HASH Parallel Sharding']
            },
            {
              id: 'bq-watermark',
              x: 24, y: 326, w: 186, h: 80,
              tone: 'blue',
              title: 'BigQuery Watermark',
              sub: 'dw_control.watermark',
              badge: 'State',
              detailTitle: 'BigQuery Control Watermark Table',
              detailText: 'Tracks high-water marks per table. Watermarks advance atomically only after verified BigQuery staging loads—guaranteeing safe replayability if any upstream task fails.',
              specs: ['Atomic Post-Load Update', 'Full vs. Incremental Mode', 'Archive + Watermark Filtering']
            },
            {
              id: 'cloud-run',
              x: 342, y: 168, w: 192, h: 92,
              tone: 'emerald',
              title: 'Cloud Run Jobs',
              sub: 'small / medium / large',
              badge: 'Compute',
              detailTitle: 'Serverless Cloud Run Jobs (T-Shirt Sized)',
              detailText: 'Two-layer container architecture: an Oracle Instant Client base runtime (@sha256 pinned in Secret Manager) and a lightweight Python extractor (oracledb + pyarrow) that streams 50k-row chunks to Snappy Parquet.',
              specs: ['2 vCPU / 8 GiB (small) to 4 vCPU / 16 GiB', '1–3s Cold Start, Scales to Zero', '~$3.28/day (Best Case, 3 loads)']
            },
            {
              id: 'gcs-bucket',
              x: 665, y: 168, w: 205, h: 92,
              tone: 'emerald',
              title: 'GCS Staging Bucket',
              sub: 'runs/{run_id}/{table}/batch-*.parquet',
              badge: 'Staging',
              detailTitle: 'Run-Isolated GCS Parquet Landing',
              detailText: 'Extracted records land as Snappy-compressed Parquet files under run-isolated prefixes. Transient Parquet files are automatically cleaned up after BigQuery load or empty-extract check.',
              specs: ['Snappy-Compressed Parquet', 'Standardized String Typing', 'Auto Cleanup via GCSDeleteObjects']
            },
            {
              id: 'bq-staging',
              x: 970, y: 24, w: 166, h: 84,
              tone: 'blue',
              title: 'BQ Staging',
              sub: 'stg_bronze.stg_* (+ load_date)',
              badge: 'Warehouse',
              detailTitle: 'BigQuery Staging (WRITE_TRUNCATE)',
              detailText: 'Loads Parquet files using free shared BigQuery batch load slots (WRITE_TRUNCATE) and stamps load_date. If 0 rows extract, skip_load truncates staging to prevent stale Dataform runs.',
              specs: ['Zero Per-TB Load Cost', 'WRITE_TRUNCATE + load_date', 'Empty-Extract Guardrail']
            },
            {
              id: 'cloud-composer',
              x: 665, y: 344, w: 205, h: 90,
              tone: 'purple',
              title: 'Cloud Composer',
              sub: 'Airflow DAGs & Gates',
              badge: 'Orchestrator',
              detailTitle: 'Cloud Composer (Dynamic DAG Factory)',
              detailText: 'Reads Git-versioned CSV configs, evaluates schedule gates (including 30-min Month-End Close micro-batches), dispatches per-table TaskGroups in priority batches of 20, and invokes Dataform by tag.',
              specs: ['Zero-Code CSV Onboarding', 'Per-Table Blast-Radius Isolation', 'Deferrable & Branch Operators']
            },
            {
              id: 'dataform',
              x: 970, y: 172, w: 166, h: 84,
              tone: 'rose',
              title: 'Dataform',
              sub: 'bronze / silver / gold',
              badge: 'ELT',
              detailTitle: 'Dataform Medallion ELT (SQLX)',
              detailText: 'Compiles the SQLX repository and invokes workflows targeted by dataform_tag, promoting raw staging tables through Bronze, conformed Silver entities, and Gold analytics marts with assertions.',
              specs: ['Tag-Triggered Execution', 'SQLX Data Quality Assertions', 'Bronze -> Silver -> Gold']
            },
            {
              id: 'alert-system',
              x: 970, y: 344, w: 166, h: 86,
              tone: 'rose',
              title: 'Alert System',
              sub: 'alert_on_failure -> Cloud Logging',
              badge: 'Telemetry',
              detailTitle: 'Proactive Root-Cause Failure Alerting',
              detailText: 'Terminal task (TriggerRule.ALL_DONE) separates true root-cause failed tasks from cascading upstream_failed tasks and emits structured JSON payloads (dag_id, run_id, env, log_url) to Cloud Logging.',
              specs: ['Isolates Up to 20 Root Tasks', 'Structured JSON Telemetry', 'Email / Slack / PagerDuty Ready']
            }
          ],
          edges: [
            { from: 'secret-mgr', to: 'cloud-run', label: 'Credentials', lx: 325, ly: 64, path: 'M 210 64 L 438 64 L 438 168', tone: 'amber' },
            { from: 'erp-db', to: 'cloud-run', label: 'Thick Mode SQL', lx: 276, ly: 196, path: 'M 210 214 L 342 214', tone: 'blue' },
            { from: 'bq-watermark', to: 'cloud-run', label: 'Read max watermark', lx: 325, ly: 366, path: 'M 210 366 L 438 366 L 438 260', tone: 'blue' },
            { from: 'cloud-run', to: 'gcs-bucket', label: 'batch-*.parquet', lx: 599, ly: 196, path: 'M 534 214 L 665 214', tone: 'emerald' },
            { from: 'gcs-bucket', to: 'bq-staging', label: 'WRITE_TRUNCATE', lx: 870, ly: 66, path: 'M 770 168 L 770 66 L 970 66', tone: 'emerald' },
            { from: 'gcs-bucket', to: 'cloud-composer', label: 'branch_load', lx: 642, ly: 302, path: 'M 705 260 L 705 344', tone: 'purple' },
            { from: 'cloud-composer', to: 'gcs-bucket', label: 'cleanup Parquet', lx: 835, ly: 302, path: 'M 835 344 L 835 260', tone: 'purple' },
            { from: 'cloud-composer', to: 'dataform', label: 'by tag', lx: 922, ly: 248, path: 'M 870 364 L 922 364 L 922 214 L 970 214', tone: 'rose' },
            { from: 'bq-staging', to: 'dataform', label: '', path: 'M 1053 108 L 1053 172', tone: 'blue' },
            { from: 'cloud-composer', to: 'alert-system', label: 'on failure', lx: 920, ly: 416, path: 'M 870 396 L 970 396', tone: 'rose', dashed: true }
          ],
          steps: [
            { step: '1. Config & Schedule Gating', nodes: ['cloud-composer'], desc: 'Airflow reads enabled rows from GCS config CSVs and evaluates schedule gates (e.g., high-frequency micro-batches during financial close vs. daily runs).' },
            { step: '2. Serverless Extraction', nodes: ['secret-mgr', 'erp-db', 'bq-watermark', 'cloud-run', 'gcs-bucket'], desc: 'Cloud Run fetches credentials from Secret Manager, reads max watermark from dw_control.watermark, executes Thick Mode SQL, and writes Snappy Parquet to GCS.' },
            { step: '3. Post-Run Staging & Cleanup', nodes: ['gcs-bucket', 'cloud-composer', 'bq-staging'], desc: 'branch_load verifies Parquet output, runs WRITE_TRUNCATE into BigQuery staging (+ load_date), advances the watermark, and deletes temporary GCS files.' },
            { step: '4. Medallion ELT & Alerting', nodes: ['cloud-composer', 'dataform', 'alert-system'], desc: 'Composer compiles Dataform and triggers workflows by dataform_tag (Bronze -> Silver -> Gold), while alert_on_failure emits root-cause telemetry on errors.' }
          ]
        },
        {
          id: 'dataflow-flow',
          label: 'Figure 2: Dataflow (Apache Beam) + Dataform (High-Volume Batch)',
          caption: 'Figure 2: End-to-end Dataflow (Apache Beam) + Dataform architecture with parallel extraction, audit logging, and alerting. Click any node to inspect.',
          viewBox: '0 0 1160 460',
          nodes: [
            {
              id: 'df-secret',
              x: 24, y: 24, w: 195, h: 80,
              tone: 'amber',
              title: 'Secret Manager',
              sub: 'Source DB Credentials',
              badge: 'Security',
              detailTitle: 'Secret Manager — Worker Credentials',
              detailText: 'Supplies database credentials securely to autoscaled Dataflow workers at pipeline runtime without embedding secrets in Flex Template parameters.',
              specs: ['Runtime Credential Lookup', 'Zero Plaintext Configs', 'IAM Service Account Scoped']
            },
            {
              id: 'df-erp',
              x: 24, y: 170, w: 195, h: 80,
              tone: 'blue',
              title: 'Enterprise ERP',
              sub: 'Source Database',
              badge: 'Source',
              detailTitle: 'Enterprise ERP — Parallel Partition Reads',
              detailText: 'Large multi-million-row tables are sliced into parallel read ranges across workers for high-throughput initial historical loads and large batch windows.',
              specs: ['Parallel Range Splitting', 'Configurable chunk_size', 'Date-Range Filtering']
            },
            {
              id: 'df-config',
              x: 24, y: 334, w: 195, h: 86,
              tone: 'blue',
              title: 'GCS Config',
              sub: 'tables.csv (chunk_size, workers)',
              badge: 'Config',
              detailTitle: 'GCS Runtime Configuration (tables.csv)',
              detailText: 'Defines scope (full/incremental), chunk_size, watermark_column, machine_type (n2-standard-4), num_workers, and max_workers (up to 10 autoscaled workers).',
              specs: ['Git-Managed CSV Config', 'Explicit Worker Sizing', 'Per-Table Scope Control']
            },
            {
              id: 'df-beam',
              x: 345, y: 160, w: 225, h: 100,
              tone: 'emerald',
              title: 'Dataflow (Apache Beam)',
              sub: 'Autoscaled n2-standard-4 • In-flight Mapping',
              badge: 'Distributed ETL',
              detailTitle: 'Autoscaled Dataflow (Apache Beam)',
              detailText: 'Splits massive tables into parallel chunked reads across up to 10 autoscaled n2-standard-4 workers (4 vCPU / 16 GiB RAM each), normalizing schemas in-flight.',
              specs: ['~22.5 mins Avg Batch Runtime', '~$1.15–$1.25 per Run', 'Horizontal Worker Autoscale']
            },
            {
              id: 'df-composer',
              x: 345, y: 334, w: 225, h: 86,
              tone: 'purple',
              title: 'Cloud Composer',
              sub: 'Launch & Sensor Monitor (reschedule)',
              badge: 'Orchestrator',
              detailTitle: 'Cloud Composer — Reschedule Sensor',
              detailText: 'Passes Beam parameters to launch the Flex Template and monitors execution with an Airflow sensor in reschedule mode so worker slots remain free during long batch runs.',
              specs: ['Reschedule Sensor Mode', 'Passes Explicit Beam Inputs', 'Triggers Post-Batch ELT']
            },
            {
              id: 'df-bq',
              x: 695, y: 104, w: 195, h: 86,
              tone: 'blue',
              title: 'BigQuery Staging',
              sub: 'stg_bronze.stg_* (Direct Beam Load)',
              badge: 'Warehouse',
              detailTitle: 'BigQuery Direct Beam Load',
              detailText: 'Apache Beam BigQuery I/O writes normalized records directly into staging tables, ready for downstream Dataform Bronze, Silver, and Gold transformations.',
              specs: ['Direct Beam BigQuery I/O', 'Normalized Target Schema', 'Post-Batch Dataform Trigger']
            },
            {
              id: 'df-audit',
              x: 695, y: 224, w: 195, h: 84,
              tone: 'blue',
              title: 'Pipeline Audit',
              sub: 'pipeline_meta.job_log & error_log',
              badge: 'Auditability',
              detailTitle: 'BigQuery Pipeline Audit & Error Logs',
              detailText: 'Captures execution metrics, row counts, durations, and rejected records in pipeline_meta.job_log and error_log for full operational traceability.',
              specs: ['pipeline_meta.job_log', 'Rejected Row error_log', 'Run-Level Telemetry']
            },
            {
              id: 'df-dataform',
              x: 970, y: 104, w: 166, h: 86,
              tone: 'rose',
              title: 'Dataform',
              sub: 'bronze / silver / gold',
              badge: 'ELT',
              detailTitle: 'Dataform Post-Batch ELT',
              detailText: 'Triggered upon batch completion to refresh downstream Bronze, Silver, and Gold medallion models and run SQLX data quality assertions.',
              specs: ['Post-Batch Trigger', 'SQLX Transformations', 'Assertion Guardrails']
            },
            {
              id: 'df-alert',
              x: 970, y: 334, w: 166, h: 86,
              tone: 'rose',
              title: 'Alert System',
              sub: 'alert_on_failure -> Cloud Logging',
              badge: 'Telemetry',
              detailTitle: 'Batch & Task Failure Alerting',
              detailText: 'Emits structured JSON alerts to Cloud Logging whenever a Dataflow batch or Composer orchestration task fails, enabling automated incident routing.',
              specs: ['Structured Cloud Logging', 'Batch & Task Failure Hooks', 'Actionable Log URLs']
            }
          ],
          edges: [
            { from: 'df-secret', to: 'df-beam', label: 'Credentials', lx: 338, ly: 64, path: 'M 219 64 L 457 64 L 457 160', tone: 'amber' },
            { from: 'df-erp', to: 'df-beam', label: 'Parallel SQL', lx: 282, ly: 194, path: 'M 219 210 L 345 210', tone: 'blue' },
            { from: 'df-config', to: 'df-composer', label: 'Read config', lx: 282, ly: 360, path: 'M 219 377 L 345 377', tone: 'blue' },
            { from: 'df-composer', to: 'df-beam', label: 'Beam inputs', lx: 457, ly: 298, path: 'M 457 334 L 457 260', tone: 'purple' },
            { from: 'df-beam', to: 'df-bq', label: 'Direct Load', lx: 632, ly: 147, path: 'M 570 186 L 632 186 L 632 147 L 695 147', tone: 'emerald' },
            { from: 'df-beam', to: 'df-audit', label: 'Metrics', lx: 632, ly: 266, path: 'M 570 228 L 632 228 L 632 266 L 695 266', tone: 'emerald' },
            { from: 'df-bq', to: 'df-dataform', label: 'trigger', lx: 930, ly: 130, path: 'M 890 147 L 970 147', tone: 'rose' },
            { from: 'df-composer', to: 'df-alert', label: 'on batch or task failure', lx: 770, ly: 360, path: 'M 570 377 L 970 377', tone: 'rose', dashed: true }
          ],
          steps: [
            { step: '1. Runtime Inputs', nodes: ['df-config', 'df-composer'], desc: 'Airflow reads tables.csv and passes explicit Beam parameters: scope, chunk_size, watermark_column, n2-standard-4 machine_type, and worker bounds.' },
            { step: '2. Distributed Extraction', nodes: ['df-secret', 'df-erp', 'df-beam'], desc: 'Beam splits large source tables into parallel read ranges across up to 10 autoscaled workers, normalizes schemas in-flight (~22.5 min avg).' },
            { step: '3. Audit & Sensor Monitoring', nodes: ['df-composer', 'df-bq', 'df-audit'], desc: 'An Airflow reschedule sensor monitors the job without tying up worker slots while execution metrics and rejected rows log to pipeline_meta.' },
            { step: '4. Downstream ELT & Alerts', nodes: ['df-bq', 'df-dataform', 'df-alert'], desc: 'Upon batch completion, Dataform refreshes Bronze, Silver, and Gold layers; any failure emits structured JSON alerts to Cloud Logging.' }
          ]
        }
      ],
      html: `
        <div class="blog-callout">
          <strong>Executive Summary:</strong> Cloud Run Jobs is the cleanest choice for recurring incremental ingestion due to predictable <code>vCPU-sec + GiB-sec</code> billing (~$3.28/day), while Dataflow (Apache Beam) on autoscaled <code>n2-standard-4</code> workers (~$3.45–$3.75/day) excels at heavy historical loads. Unified under Cloud Composer, Dataform, and Cloud Logging alerting, this hybrid framework delivers enterprise reliability with optimal cloud spend.
        </div>

        <h3>1. Architectural Pillars</h3>
        <div class="pillar-mini-grid">
          <div class="pillar-mini"><strong>01. Zero-Code Onboarding</strong><span>Tables onboard via Git-versioned CSV configurations deployed through CI/CD—no DAG edits required.</span></div>
          <div class="pillar-mini"><strong>02. Hybrid Compute</strong><span>Serverless Cloud Run handles incremental CDC; Dataflow (Beam) powers massive parallel batch loads.</span></div>
          <div class="pillar-mini"><strong>03. Medallion ELT</strong><span>Dataform promotes staged tables through Bronze &rarr; Silver &rarr; Gold with SQLX assertions.</span></div>
          <div class="pillar-mini"><strong>04. Proactive Alerting</strong><span>Terminal failure hooks isolate root-cause tasks and emit structured JSON alerts to Cloud Logging.</span></div>
        </div>

        <h3>2. Cost &amp; Performance Comparison: Cloud Run vs. Dataflow</h3>
        <p>Benchmarked at <strong>3 loads per day</strong> for recurring workloads across machine sizing, runtime, and cost predictability:</p>
        <div class="blog-table-wrap">
          <table class="blog-table">
            <thead>
              <tr><th>Criteria</th><th>Cloud Run (Best Case)</th><th>Cloud Run (Worst Case)</th><th>Dataflow (Apache Beam)</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>Best fit</strong></td><td>Incremental ingestion / lightweight jobs</td><td>Medium ingestion workloads with higher sizing</td><td>Enterprise ETL / high-volume batch pipelines</td></tr>
              <tr><td><strong>Machine / Sizing</strong></td><td>2 vCPU / 8 GiB</td><td>4 vCPU / 16 GiB (medium jobs)</td><td>10 autoscaled <code>n2-standard-4</code> workers</td></tr>
              <tr><td><strong>Time per load</strong></td><td>Small: ~30 sec &bull; Medium: ~120 sec</td><td>Same workload with larger config</td><td>~22.5 mins per run</td></tr>
              <tr><td><strong>Avg. cost / run</strong></td><td>~$1.09</td><td>~$1.72</td><td>~$1.15–$1.25</td></tr>
              <tr><td><strong>Cost / day (3 loads)</strong></td><td><strong>~$3.28</strong></td><td>~$5.15</td><td>~$3.45–$3.75</td></tr>
              <tr><td><strong>Est. monthly cost</strong></td><td>~$98.40</td><td>~$154.50</td><td>~$103–$112</td></tr>
              <tr><td><strong>Limitations</strong></td><td>Cost increases with runtime &amp; overprovisioning</td><td>Medium jobs cost more if over-sized</td><td>Higher complexity; VM startup overhead on tiny deltas</td></tr>
            </tbody>
          </table>
        </div>

        <h3>3. Incremental Watermark &amp; Two-Layer Container Design</h3>
        <ul>
          <li><strong>Dynamic Watermark Modes:</strong> Cloud Run reads <code>dw_control.watermark</code> and automatically selects Custom Query, Archive + Watermark, Archive Only, Incremental, or Full Load.</li>
          <li><strong>Decoupled Oracle Thick Mode Images:</strong> Separating the Oracle Instant Client base runtime (pinned by immutable <code>@sha256:</code> digest in Secret Manager) from the Python extractor image ensures Python deployments finish in seconds.</li>
          <li><strong>Empty-Extract Safety:</strong> When 0 rows extract, Composer's <code>branch_load</code> skips the BigQuery load and truncates staging so downstream Dataform never re-processes stale data.</li>
        </ul>
      `
    },

    'blog-gcp-cicd': {
      id: 'blog-gcp-cicd',
      categoryTag: 'CLOUD INFRASTRUCTURE // IAC & ZERO-TRUST CI/CD',
      readTime: '7 min read',
      title: 'Zero-Trust GCP Infrastructure CI/CD: Modular Terraform, WIF & 26 Guardrails',
      subtitle: 'Building an audit-ready, zero-credential Infrastructure as Code and application CI/CD foundation across Development, QA, and Production on Google Cloud Platform.',
      tags: ['Terraform', 'GitHub Actions', 'Workload Identity Federation', 'Artifact Registry', 'FinOps', 'GCP'],
      metaCards: [
        { label: 'Category', value: 'Infrastructure & Platform CI/CD' },
        { label: 'Auth Pattern', value: 'GitHub OIDC + WIF (Zero Keys)' },
        { label: 'Promotion', value: 'Feature -> Develop -> QA -> Prod' }
      ],
      diagrams: [
        {
          id: 'cicd-flow',
          label: 'Zero-Trust Terraform & Pipeline Promotion Architecture',
          caption: 'Interactive Zero-Trust GCP Infrastructure & Pipeline CI/CD flow. Click any node to inspect security & guardrail controls.',
          viewBox: '0 0 1160 420',
          nodes: [
            {
              id: 'gh-repo',
              x: 24, y: 152, w: 185, h: 96,
              tone: 'blue',
              title: 'GitHub Repository',
              sub: 'Feature -> develop / main',
              badge: 'Source of Truth',
              detailTitle: 'GitHub Single Source of Truth',
              detailText: 'Modular Terraform configurations and path-scoped pipeline workflows live in Git with CODEOWNERS protection, stale-approval dismissal, and branch origin guards blocking develop -> main PRs.',
              specs: ['Branch Origin Guard', 'Ruff + terraform fmt Pre-Flight', 'Mandatory CODEOWNERS Approval']
            },
            {
              id: 'wif-auth',
              x: 315, y: 28, w: 195, h: 82,
              tone: 'amber',
              title: 'Workload Identity',
              sub: 'GitHub OIDC -> Short-Lived Token',
              badge: 'Zero-Trust Auth',
              detailTitle: 'Workload Identity Federation (Zero Static Keys)',
              detailText: 'GitHub Actions exchanges short-lived OIDC tokens with GCP Workload Identity Pools to impersonate least-privilege deployment service accounts—eliminating JSON service account keys completely.',
              specs: ['Zero JSON Keys in Secrets', 'Per-Workflow Ephemeral Token', 'Environment-Scoped Pools']
            },
            {
              id: 'tf-guardrails',
              x: 315, y: 152, w: 195, h: 96,
              tone: 'emerald',
              title: '26 Automated Guardrails',
              sub: 'Validation + Immutable tfplan',
              badge: 'Policy Engine',
              detailTitle: 'Pre-Flight & Custom Policy Validation',
              detailText: 'Evaluates terraform fmt, locked provider checks, schema conformance, data residency, VPC egress validation, and saves immutable tfplan artifacts for 7 days so applied state matches PR review.',
              specs: ['11 Custom Compliance Rules', 'Immutable Saved tfplan', 'GCS State Locking']
            },
            {
              id: 'artifact-reg',
              x: 315, y: 294, w: 195, h: 84,
              tone: 'purple',
              title: 'Artifact Registry & SM',
              sub: '@sha256 Digests + Secrets',
              badge: 'Supply Chain',
              detailTitle: 'Immutable Container Digests & Secret Manager',
              detailText: 'Oracle Instant Client ZIPs are SHA256-verified; base and extractor Docker images publish immutable @sha256 digests stored in Secret Manager for deterministic Cloud Run updates.',
              specs: ['SHA256 Checksum Verified', 'Immutable @sha256 Digests', 'Additive Composer Sync']
            },
            {
              id: 'env-dev',
              x: 625, y: 30, w: 180, h: 84,
              tone: 'blue',
              title: 'Dev Environment',
              sub: 'Merge to develop -> Plan + Apply',
              badge: 'Sandbox',
              detailTitle: 'Isolated Development Project',
              detailText: 'Merging a feature branch into develop triggers automated Terraform Plan + Apply and deploys pipeline DAGs/images for live integration validation.',
              specs: ['Auto Plan + Apply on Merge', 'Cost-Optimized .tfvars Toggles', 'FinOps default_labels']
            },
            {
              id: 'env-qa',
              x: 625, y: 158, w: 180, h: 84,
              tone: 'emerald',
              title: 'QA / Pre-Prod',
              sub: 'PR to main -> Plan + Apply (Approved)',
              badge: 'Pre-Prod',
              detailTitle: 'QA Validation Gate Before Prod',
              detailText: 'Opening a PR from feature branch to main deploys candidate builds to QA after approval and posts both QA and Prod Terraform Plans directly as PR comments.',
              specs: ['Live QA Execution Evidence', 'Prod Plan Posted on PR', 'Zero develop -> main Leaks']
            },
            {
              id: 'env-prod',
              x: 625, y: 290, w: 180, h: 84,
              tone: 'rose',
              title: 'Production',
              sub: 'Code Owner Merge -> Plan + Apply',
              badge: 'Production',
              detailTitle: 'Protected Production Project',
              detailText: 'Only merges to main approved by designated CODEOWNERS on an up-to-date branch execute Production deployment under strict concurrency locks.',
              specs: ['Code Owner Sign-Off', 'Concurrency Group Locks', 'Audit-Ready Run Traceability']
            },
            {
              id: 'gcp-runtime',
              x: 920, y: 144, w: 210, h: 112,
              tone: 'emerald',
              title: 'GCP Platform',
              sub: 'BQ • Run • Composer • Dataform',
              badge: 'Managed Stack',
              detailTitle: 'Target GCP Data Platform',
              detailText: 'Strict separation between infra ownership (job definitions, datasets, buckets, IAM) and pipeline ownership (image digests, SQLX models, DAGs) prevents state fighting.',
              specs: ['Dependency-Ordered Modules', 'Zero Manual Console Edits', 'Clean Infra vs. App Split']
            }
          ],
          edges: [
            { from: 'gh-repo', to: 'wif-auth', label: 'OIDC Token', lx: 214, ly: 69, path: 'M 116 152 L 116 69 L 315 69', tone: 'amber' },
            { from: 'gh-repo', to: 'tf-guardrails', label: 'PR / Merge', lx: 262, ly: 182, path: 'M 209 200 L 315 200', tone: 'emerald' },
            { from: 'gh-repo', to: 'artifact-reg', label: 'Path CI/CD', lx: 214, ly: 336, path: 'M 116 248 L 116 336 L 315 336', tone: 'purple' },
            { from: 'tf-guardrails', to: 'env-dev', label: 'develop', lx: 567, ly: 72, path: 'M 510 176 L 567 176 L 567 72 L 625 72', tone: 'blue' },
            { from: 'tf-guardrails', to: 'env-qa', label: 'PR main', lx: 567, ly: 182, path: 'M 510 200 L 625 200', tone: 'emerald' },
            { from: 'tf-guardrails', to: 'env-prod', label: 'merge main', lx: 567, ly: 332, path: 'M 510 224 L 567 224 L 567 332 L 625 332', tone: 'rose' },
            { from: 'env-dev', to: 'gcp-runtime', label: '', path: 'M 805 72 L 1025 72 L 1025 144', tone: 'blue' },
            { from: 'env-qa', to: 'gcp-runtime', label: 'Deploy', lx: 862, ly: 182, path: 'M 805 200 L 920 200', tone: 'emerald' },
            { from: 'env-prod', to: 'gcp-runtime', label: '', path: 'M 805 332 L 1025 332 L 1025 256', tone: 'rose' }
          ],
          steps: [
            { step: '1. Zero-Trust Auth & Lint', nodes: ['gh-repo', 'wif-auth'], desc: 'Feature commits trigger Ruff/format/JSON checks and authenticate to GCP via GitHub OIDC + Workload Identity Federation with zero stored JSON keys.' },
            { step: '2. Guardrails & Policy Validation', nodes: ['tf-guardrails', 'artifact-reg'], desc: 'Terraform runs 26 pre-flight and custom policy checks (residency, VPC egress, alert rules) and builds immutable @sha256 container artifacts.' },
            { step: '3. Dev & QA Promotion', nodes: ['env-dev', 'env-qa'], desc: 'Merging to develop applies to Dev; opening a feature PR to main deploys QA with live execution proof and posts the Prod plan on the PR.' },
            { step: '4. Code-Owner Prod Release', nodes: ['env-prod', 'gcp-runtime'], desc: 'Protected CODEOWNERS merge applies the Production plan cleanly without state fighting between infra and pipeline repos.' }
          ]
        }
      ],
      html: `
        <div class="blog-callout">
          <strong>Executive Summary:</strong> Speed without governance creates cloud risk—and governance without automation slows down delivery. Pairing modular Terraform with Workload Identity Federation and 26 automated safeguards delivers zero-key, drift-free GCP infrastructure across Dev, QA, and Production.
        </div>

        <h3>Infrastructure vs. Application Ownership Contract</h3>
        <p>A common failure mode in cloud data platforms is <strong>state fighting</strong>—where Terraform overwrites container digests deployed by CI/CD or pipeline workflows mutate IAM. A strict ownership boundary keeps both repos independent:</p>
        <div class="blog-table-wrap">
          <table class="blog-table">
            <thead>
              <tr><th>Cloud Component</th><th>Infrastructure Repo (Terraform)</th><th>Application / Pipeline Repo</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>Cloud Run v2 Jobs</strong></td><td>Job definition, CPU/memory, timeouts, VPC egress, IAM</td><td>Container image version (<code>@sha256:</code> digest)</td></tr>
              <tr><td><strong>BigQuery</strong></td><td>Datasets &amp; dataset-level IAM</td><td>Tables, views &amp; Dataform SQLX transforms</td></tr>
              <tr><td><strong>Cloud Storage</strong></td><td>Buckets, versioning, lifecycle, UBLA</td><td>Parquet staging files &amp; Flex Template specs</td></tr>
              <tr><td><strong>Secret Manager</strong></td><td>Secret containers &amp; IAM access grants</td><td>Secret values (populated out-of-band)</td></tr>
              <tr><td><strong>Cloud Composer 3</strong></td><td>Environment sizing, maintenance &amp; Airflow settings</td><td>Airflow DAGs &amp; table config CSVs</td></tr>
            </tbody>
          </table>
        </div>

        <h3>Key Safeguards That Prevent Production Incidents</h3>
        <ul>
          <li><strong>Branch Origin Guard:</strong> Rejects PRs into <code>main</code> originating from <code>develop</code>, ensuring unapproved sandbox configs never leak into Production.</li>
          <li><strong>Immutable Plan Artifacts:</strong> Saved <code>tfplan</code> artifacts guarantee that what engineers reviewed in the PR comment is byte-for-byte what Terraform applies.</li>
          <li><strong>Cost-Optimized Environment Toggles:</strong> Heavy resources like Cloud Composer 3 and Dataform toggle per environment via <code>.tfvars</code> flags, paired with FinOps <code>default_labels</code>.</li>
        </ul>
      `
    },

    'blog-bi-modernization': {
      id: 'blog-bi-modernization',
      categoryTag: 'ANALYTICS & MODELING // DATAFORM SQLX & LOOKER',
      readTime: '5 min read',
      title: 'BI & Warehouse Modernization: Migrating Legacy OBIEE to BigQuery, Dataform & Looker',
      subtitle: 'Translating legacy ERP reporting specifications into partitioned, incremental BigQuery Gold models in Dataform SQLX—and guaranteeing exact numerical parity in Looker.',
      tags: ['BigQuery', 'Dataform SQLX', 'Looker', 'OBIEE', 'Partitioning', 'Incremental MERGE'],
      metaCards: [
        { label: 'Category', value: 'Warehouse & BI Modernization' },
        { label: 'Core Stack', value: 'BigQuery, Dataform SQLX, Looker' },
        { label: 'Outcome', value: 'Lower Scan Costs & 100% Report Parity' }
      ],
      diagrams: [
        {
          id: 'bi-flow',
          label: 'OBIEE to BigQuery, Dataform SQLX & Looker Modernization Flow',
          caption: 'Interactive Dataform Medallion & Looker Reconciliation flow. Click any node to inspect modeling patterns.',
          viewBox: '0 0 1160 400',
          nodes: [
            {
              id: 'bi-source',
              x: 24, y: 150, w: 185, h: 90,
              tone: 'blue',
              title: 'Legacy OBIEE & Staging',
              sub: 'BI Apps Specs + Raw Extracts',
              badge: 'Baseline',
              detailTitle: 'OBIEE Logic & BigQuery Staging',
              detailText: 'Captures legacy OBIEE / BI Apps report metrics, join conditions, and filters as the reconciliation baseline alongside raw staged ERP tables.',
              specs: ['OBIEE Report Spec Mapping', '3-Year Bronze Retention Filters', 'Raw Staging Baseline']
            },
            {
              id: 'bi-silver',
              x: 315, y: 150, w: 205, h: 90,
              tone: 'emerald',
              title: 'Dataform Silver Layer',
              sub: 'Composite Keys & Deduplication',
              badge: 'Conformed',
              detailTitle: 'Silver Layer — Clean & Deduplicated Entities',
              detailText: 'Standardizes data types, resolves currency substring lookups, and deduplicates source keys using composite natural identifiers (<entity>_id + application_id).',
              specs: ['Composite Key Deduplication', 'Prevents MERGE Multi-Match Errors', 'Schema & Type Standardization']
            },
            {
              id: 'bi-gold',
              x: 635, y: 54, w: 205, h: 94,
              tone: 'emerald',
              title: 'Dataform Gold Marts',
              sub: 'Partitioned Dim & Fact SQLX',
              badge: 'Analytics Core',
              detailTitle: 'Gold Star Schema (Partitioned & Clustered)',
              detailText: 'Builds incremental Gold dimensions and facts partitioned by inventory_balance_date or fiscal period_name with clustering on organization and item keys.',
              specs: ['Date & Period Partitioning', 'Incremental MERGE Logic', 'SQLX Data Assertions']
            },
            {
              id: 'bi-reconcile',
              x: 635, y: 238, w: 205, h: 94,
              tone: 'amber',
              title: 'Variance Reconciliation',
              sub: 'Line Count, Tax & SKU Checks',
              badge: 'Validation',
              detailTitle: 'Automated OBIEE vs. Looker Reconciliation',
              detailText: 'Validates record counts, currency translations, tax account splits, and SKU revenue formulas (Qty x Selling Price) between legacy OBIEE exports and BigQuery Gold tables.',
              specs: ['Line-Count Parity Audits', 'Tax & GL Balance YOY Checks', 'SKU Revenue Verification']
            },
            {
              id: 'bi-looker',
              x: 955, y: 150, w: 180, h: 90,
              tone: 'rose',
              title: 'Looker Dashboards',
              sub: 'Governed Semantic Layer',
              badge: 'BI Delivery',
              detailTitle: 'Looker Governed Semantic Layer',
              detailText: 'Serves fast, partition-pruned finance and operational dashboards to business stakeholders with verified metrics matching legacy reporting.',
              specs: ['Partition-Pruned Queries', 'Consistent LookML Metrics', 'Self-Serve Finance Analytics']
            }
          ],
          edges: [
            { from: 'bi-source', to: 'bi-silver', label: 'SQLX Ref', lx: 262, ly: 176, path: 'M 209 195 L 315 195', tone: 'blue' },
            { from: 'bi-silver', to: 'bi-gold', label: 'MERGE', lx: 577, ly: 101, path: 'M 520 174 L 577 174 L 577 101 L 635 101', tone: 'emerald' },
            { from: 'bi-silver', to: 'bi-reconcile', label: 'Audit Keys', lx: 577, ly: 285, path: 'M 520 216 L 577 216 L 577 285 L 635 285', tone: 'amber' },
            { from: 'bi-gold', to: 'bi-looker', label: 'Gold Views', lx: 897, ly: 101, path: 'M 840 101 L 897 101 L 897 174 L 955 174', tone: 'rose' },
            { from: 'bi-reconcile', to: 'bi-looker', label: 'Sign-Off', lx: 897, ly: 285, path: 'M 840 285 L 897 285 L 897 216 L 955 216', tone: 'amber', dashed: true }
          ],
          steps: [
            { step: '1. Spec Mapping & Baseline', nodes: ['bi-source'], desc: 'Legacy OBIEE report logic and BI Apps dimension/fact mappings are translated into version-controlled Dataform source declarations.' },
            { step: '2. Silver Cleansing & Dedup', nodes: ['bi-silver'], desc: 'Silver SQLX models enforce composite natural keys (<id> + application_id) so downstream incremental MERGE statements never hit duplicate-row failures.' },
            { step: '3. Partitioned Gold Modeling', nodes: ['bi-gold'], desc: 'Gold fact tables use date and fiscal period partitioning plus clustering to cut BigQuery scan costs and accelerate Looker queries.' },
            { step: '4. Reconciliation & Looker Cutover', nodes: ['bi-reconcile', 'bi-looker'], desc: 'Row-count, GL balance, tax, and SKU revenue parity checks verify exact alignment before releasing Looker dashboards to finance teams.' }
          ]
        }
      ],
      html: `
        <div class="blog-callout">
          <strong>Executive Summary:</strong> Migrating from OBIEE / BI Apps to BigQuery and Looker succeeds when data engineering pairs clean Dataform SQLX medallion layers with strict incremental key hygiene, partition pruning, and automated variance reconciliation.
        </div>

        <h3>1. Eliminating Incremental MERGE Failures</h3>
        <p>ERP source systems frequently reuse primary identifiers across different modules or applications. Running a naive BigQuery <code>MERGE</code> on a single ID triggers <em>"UPDATE/MERGE must match at most one source row for each target row"</em>. Defining deterministic deduplication in Silver and composite <code>uniqueKey</code> pairs in Gold SQLX keeps incremental runs resilient.</p>

        <h3>2. Partitioning &amp; Period Pruning in SQLX</h3>
        <pre class="blog-code">config {
  type: "incremental",
  schema: "gold",
  bigquery: {
    partitionBy: "DATE(inventory_balance_date)",
    clusterBy: ["organization_id", "item_id"]
  },
  uniqueKey: ["inventory_balance_date", "organization_id", "item_id"]
}</pre>

        <h3>3. Closing the Loop with Reconciliation</h3>
        <ul>
          <li><strong>Line-Count &amp; Module Checks:</strong> Catch join fan-out or missing filter predicates early by comparing OBIEE vs. Looker row counts across operating units.</li>
          <li><strong>Financial Metric Parity:</strong> Verify currency conversions, tax account mappings, and SKU-level calculations (<code>Quantity &times; Selling Price</code>) before retiring legacy reports.</li>
        </ul>
      `
    }
  };

  const POST_ORDER = ['blog-erp-elt', 'blog-gcp-cicd', 'blog-bi-modernization'];

  function renderInteractiveDiagram(diagram) {
    const [, , vbW, vbH] = diagram.viewBox.split(' ').map(Number);
    const nodesHtml = diagram.nodes.map((n, idx) => `
      <button type="button"
        class="arch-node tone-${n.tone} ${idx === 0 ? 'is-selected' : ''}"
        data-node-id="${n.id}"
        style="left:${((n.x / vbW) * 100).toFixed(2)}%; top:${((n.y / vbH) * 100).toFixed(2)}%; width:${((n.w / vbW) * 100).toFixed(2)}%; height:${((n.h / vbH) * 100).toFixed(2)}%;">
        <span class="arch-node-badge">${n.badge}</span>
        <strong>${n.title}</strong>
        <span class="arch-node-sub">${n.sub}</span>
      </button>
    `).join('');

    const edgesSvg = diagram.edges.map((e, idx) => {
      const pt = (typeof e.lx === 'number' && typeof e.ly === 'number')
        ? { x: e.lx, y: e.ly }
        : getMidpointFromPath(e.path);
      const pillW = e.label ? Math.max(54, e.label.length * 7.2 + 16) : 0;
      return `
        <g class="arch-edge-group tone-${e.tone}" data-from="${e.from}" data-to="${e.to}">
          <path id="edge-${diagram.id}-${idx}" d="${e.path}" class="arch-edge ${e.dashed ? 'is-dashed' : ''}" marker-end="url(#arrow-${e.tone})" />
          <circle r="3.5" class="arch-pulse">
            <animateMotion dur="${2.4 + (idx % 3) * 0.5}s" repeatCount="indefinite">
              <mpath href="#edge-${diagram.id}-${idx}" />
            </animateMotion>
          </circle>
          ${e.label ? `
            <rect x="${pt.x - pillW / 2}" y="${pt.y - 11}" width="${pillW}" height="20" rx="6" class="arch-edge-pill" />
            <text x="${pt.x}" y="${pt.y + 3}" class="arch-edge-label" text-anchor="middle">${e.label}</text>
          ` : ''}
        </g>
      `;
    }).join('');

    const stepsHtml = diagram.steps.map((s, idx) => `
      <button type="button" class="lifecycle-pill" data-step-index="${idx}">
        <span>${s.step}</span>
      </button>
    `).join('');

    const mobileNodesHtml = diagram.nodes.map((n, idx) => {
      const outgoing = diagram.edges
        .filter((e) => e.from === n.id)
        .map((e) => {
          const target = diagram.nodes.find((t) => t.id === e.to);
          const targetName = target ? target.title : e.to;
          return `<span class="mobile-edge-chip tone-${e.tone}"><i class="bi bi-arrow-right"></i> ${targetName}${e.label ? ` <em>(${e.label})</em>` : ''}</span>`;
        }).join('');
      return `
        <button type="button" class="arch-mobile-node tone-${n.tone} ${idx === 0 ? 'is-selected' : ''}" data-node-id="${n.id}">
          <div class="arch-mobile-node-head">
            <span class="arch-node-badge">${n.badge}</span>
            <strong>${n.title}</strong>
          </div>
          <span class="arch-node-sub">${n.sub}</span>
          ${outgoing ? `<div class="mobile-edge-chips">${outgoing}</div>` : ''}
        </button>
      `;
    }).join('');

    return `
      <div class="arch-diagram-card glass-panel" data-diagram-id="${diagram.id}">
        <div class="arch-mobile-toggle-bar">
          <span class="mono-tag">TAP ANY NODE TO INSPECT</span>
          <button type="button" class="diagram-view-toggle" id="diagramViewToggle">
            <i class="bi bi-diagram-2"></i>
            <span>View 2D Map</span>
          </button>
        </div>

        <div class="arch-mobile-flow" id="archMobileFlow">
          ${mobileNodesHtml}
        </div>

        <div class="arch-canvas-scroll" id="archCanvasScroll">
          <div class="arch-canvas-stage" style="aspect-ratio: ${diagram.viewBox.split(' ')[2]} / ${diagram.viewBox.split(' ')[3]};">
            <svg class="arch-svg" viewBox="${diagram.viewBox}" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <marker id="arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#18d26e" />
                </marker>
                <marker id="arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                </marker>
                <marker id="arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24" />
                </marker>
                <marker id="arrow-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#a78bfa" />
                </marker>
                <marker id="arrow-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185" />
                </marker>
              </defs>
              ${edgesSvg}
            </svg>
            <div class="arch-nodes-layer">${nodesHtml}</div>
          </div>
        </div>

        <p class="arch-caption">${diagram.caption}</p>

        <div class="lifecycle-bar">
          <span class="mono-tag">EXECUTION LIFECYCLE:</span>
          <div class="lifecycle-pills">${stepsHtml}</div>
        </div>

        <div class="node-inspector" id="nodeInspector"></div>
      </div>
    `;
  }

  function getMidpointFromPath(d) {
    const nums = d.match(/-?\d+(\.\d+)?/g);
    if (!nums || nums.length < 4) return { x: 0, y: 0 };
    const x1 = parseFloat(nums[0]);
    const y1 = parseFloat(nums[1]);
    const x2 = parseFloat(nums[nums.length - 2]);
    const y2 = parseFloat(nums[nums.length - 1]);
    return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  }

  function bindDiagramInteractions(container, diagram) {
    const inspector = container.querySelector('#nodeInspector');
    const nodeEls = container.querySelectorAll('.arch-node, .arch-mobile-node');
    const edgeGroups = container.querySelectorAll('.arch-edge-group');
    const stepBtns = container.querySelectorAll('.lifecycle-pill');
    const viewToggleBtn = container.querySelector('#diagramViewToggle');
    const mobileFlow = container.querySelector('#archMobileFlow');
    const canvasScroll = container.querySelector('#archCanvasScroll');

    if (viewToggleBtn && mobileFlow && canvasScroll) {
      viewToggleBtn.addEventListener('click', () => {
        const showingCanvas = canvasScroll.classList.toggle('force-show');
        mobileFlow.classList.toggle('force-hide', showingCanvas);
        const label = viewToggleBtn.querySelector('span');
        if (label) label.textContent = showingCanvas ? 'View List Flow' : 'View 2D Map';
      });
    }

    const showNodeInspector = (nodeId) => {
      const node = diagram.nodes.find((n) => n.id === nodeId) || diagram.nodes[0];
      if (!node || !inspector) return;

      nodeEls.forEach((el) => {
        const id = el.getAttribute('data-node-id');
        const connected = id === node.id || diagram.edges.some((e) => (e.from === node.id && e.to === id) || (e.to === node.id && e.from === id));
        el.classList.toggle('is-selected', id === node.id);
        el.classList.toggle('is-dimmed', !connected);
      });

      edgeGroups.forEach((g) => {
        const isRel = g.getAttribute('data-from') === node.id || g.getAttribute('data-to') === node.id;
        g.classList.toggle('is-highlighted', isRel);
        g.classList.toggle('is-dimmed', !isRel);
      });

      stepBtns.forEach((b) => b.classList.remove('active'));

      inspector.innerHTML = `
        <div class="inspector-head">
          <span class="inspector-badge">${node.badge}</span>
          <h4>${node.detailTitle}</h4>
        </div>
        <p>${node.detailText}</p>
        <div class="inspector-specs">
          ${node.specs.map((s) => `<span><i class="bi bi-check2-circle"></i> ${s}</span>`).join('')}
        </div>
      `;
    };

    const showStepHighlight = (stepIdx) => {
      const step = diagram.steps[stepIdx];
      if (!step || !inspector) return;

      stepBtns.forEach((b, idx) => b.classList.toggle('active', idx === stepIdx));

      nodeEls.forEach((el) => {
        const id = el.getAttribute('data-node-id');
        const inStep = step.nodes.includes(id);
        el.classList.toggle('is-selected', inStep);
        el.classList.toggle('is-dimmed', !inStep);
      });

      edgeGroups.forEach((g) => {
        const f = g.getAttribute('data-from');
        const t = g.getAttribute('data-to');
        const rel = step.nodes.includes(f) && step.nodes.includes(t);
        g.classList.toggle('is-highlighted', rel);
        g.classList.toggle('is-dimmed', !rel);
      });

      inspector.innerHTML = `
        <div class="inspector-head">
          <span class="inspector-badge">Lifecycle Step</span>
          <h4>${step.step}</h4>
        </div>
        <p>${step.desc}</p>
      `;
    };

    nodeEls.forEach((el) => {
      el.addEventListener('click', () => showNodeInspector(el.getAttribute('data-node-id')));
    });

    stepBtns.forEach((btn) => {
      btn.addEventListener('click', () => showStepHighlight(Number(btn.getAttribute('data-step-index'))));
    });

    if (diagram.nodes.length) {
      showNodeInspector(diagram.nodes[0].id);
    }
  }

  function renderBlogPage(postId) {
    const idx = POST_ORDER.indexOf(postId);
    const activeId = idx >= 0 ? postId : POST_ORDER[0];
    const post = BLOG_DATA[activeId];

    document.title = `${post.title} — Mugundhan K V`;

    document.getElementById('blogCategoryTag').textContent = post.categoryTag;
    document.getElementById('blogReadTime').textContent = post.readTime;
    document.getElementById('blogTitle').textContent = post.title;
    document.getElementById('blogSubtitle').textContent = post.subtitle;
    document.getElementById('blogTags').innerHTML = post.tags.map((t) => `<span>${t}</span>`).join('');
    document.getElementById('blogMetaGrid').innerHTML = post.metaCards.map((m) => `
      <div class="blog-meta-card">
        <span>${m.label}</span>
        <strong>${m.value}</strong>
      </div>
    `).join('');

    // Article Switcher Pills
    document.querySelectorAll('.article-switch-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-post') === activeId);
    });

    // Interactive Diagram Section
    const diagramHost = document.getElementById('interactiveDiagramSection');
    let activeDiagramIdx = 0;

    const mountDiagram = (dIdx) => {
      activeDiagramIdx = dIdx;
      const diagram = post.diagrams[dIdx];
      const tabsHtml = post.diagrams.length > 1
        ? `<div class="diagram-tabs">${post.diagrams.map((d, i) => `
            <button type="button" class="diagram-tab-btn ${i === dIdx ? 'active' : ''}" data-diag-idx="${i}">${d.label}</button>
          `).join('')}</div>`
        : `<div class="diagram-single-label"><span class="mono-tag">${diagram.label}</span></div>`;

      diagramHost.innerHTML = `
        <div class="diagram-header-row">
          <div>
            <span class="mono-tag">INTERACTIVE ARCHITECTURE DIAGRAM</span>
            <h3>Explore the System Flow</h3>
          </div>
          ${tabsHtml}
        </div>
        ${renderInteractiveDiagram(diagram)}
      `;

      bindDiagramInteractions(diagramHost, diagram);

      diagramHost.querySelectorAll('.diagram-tab-btn').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          mountDiagram(Number(tabBtn.getAttribute('data-diag-idx')));
        });
      });
    };

    mountDiagram(activeDiagramIdx);

    document.getElementById('blogBody').innerHTML = post.html;

    const curIdx = POST_ORDER.indexOf(activeId);
    const prevId = POST_ORDER[(curIdx - 1 + POST_ORDER.length) % POST_ORDER.length];
    const nextId = POST_ORDER[(curIdx + 1) % POST_ORDER.length];

    const prevLink = document.getElementById('prevArticleLink');
    const nextLink = document.getElementById('nextArticleLink');
    prevLink.href = `blog.html?post=${prevId}`;
    nextLink.href = `blog.html?post=${nextId}`;
    document.getElementById('prevArticleTitle').textContent = BLOG_DATA[prevId].title;
    document.getElementById('nextArticleTitle').textContent = BLOG_DATA[nextId].title;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('blogArticlePage')) return;
    const params = new URLSearchParams(window.location.search);
    const postId = params.get('post') || POST_ORDER[0];
    renderBlogPage(postId);

    document.querySelectorAll('.article-switch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextPost = btn.getAttribute('data-post');
        const url = new URL(window.location.href);
        url.searchParams.set('post', nextPost);
        window.history.pushState({}, '', url);
        renderBlogPage(nextPost);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    window.addEventListener('popstate', () => {
      const p = new URLSearchParams(window.location.search).get('post') || POST_ORDER[0];
      renderBlogPage(p);
    });
  });
})();
