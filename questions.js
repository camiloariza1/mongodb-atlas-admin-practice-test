window.EXAM_DOMAINS = [
  "Atlas Fundamentals & Cloud Architecture",
  "Atlas Administration & Operations",
  "Security & Networking",
  "Database Backup, Recovery & Data Resilience",
  "Monitoring, Performance Tuning & Troubleshooting"
];

window.QUESTIONS = [
  {
    "id": 1,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "Your engineering team is moving a customer-facing e-commerce API from a prototype to production on MongoDB Atlas. Requirements include VPC peering, dedicated CPU/RAM, automated Cloud Backup with Point-in-Time Recovery, and custom maintenance windows.",
    "prompt": "Which minimum MongoDB Atlas cluster tier satisfies all of these production requirements?",
    "options": [
      "M0 Free tier with Cloud Backup add-on enabled",
      "Flex cluster tier with custom network peering configured",
      "M10 Dedicated cluster tier",
      "M30 Dedicated cluster tier, because M10 does not support VPC peering"
    ],
    "correct": 2,
    "explanation": "Why C: M10 is the entry-level Dedicated cluster tier in MongoDB Atlas. Dedicated clusters (M10+) unlock dedicated RAM/vCPU, VPC/VNet peering, Private Endpoints, Cloud Backup with Point-in-Time Recovery, and customizable maintenance windows. M0 and Flex tiers do not support VPC peering or dedicated compute isolation, and M10 already supports VPC peering (you do not need M30)."
  },
  {
    "id": 2,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "An analytics team runs heavy, long-running aggregation pipelines against your production M40 replica set in AWS us-east-1. Whenever their BI dashboards refresh, your customer-facing checkout queries experience latency spikes.",
    "prompt": "How should you isolate the analytics workload in MongoDB Atlas without provisioning a separate cluster?",
    "options": [
      "Add dedicated Analytics Nodes to the cluster and direct BI clients to connect using readPreference=secondary with readPreferenceTags matching nodeType:ANALYTICS",
      "Increase the priority of one existing electable secondary node to 10 so it handles all analytics reads",
      "Add a Hidden Arbiter node to the replica set to offload aggregation stages",
      "Enable readPreference=nearest on the checkout application so it avoids the primary"
    ],
    "correct": 0,
    "explanation": "Why A: Atlas Analytics Nodes are dedicated, non-electable replica set members specifically designed to isolate heavy analytical and BI workloads from operational traffic. Clients target them with readPreference=secondary and readPreferenceTags=nodeType:ANALYTICS. Raising priority makes a node more likely to become primary (not isolated), arbiters store no data, and nearest still hits operational nodes."
  },
  {
    "id": 3,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "You are designing a multi-region MongoDB Atlas replica set that must automatically survive the complete outage of an entire cloud region without manual intervention while maintaining high write availability.",
    "prompt": "What is the minimum number of regions and electable nodes required for automatic failover across a full regional outage?",
    "options": [
      "2 regions with 2 electable nodes in Region A and 1 electable node in Region B",
      "1 region with 3 electable nodes across 3 availability zones",
      "2 regions with 2 electable nodes in each region (4 total)",
      "3 regions with at least 3 electable nodes distributed so no single region holds a majority of votes (e.g., 2-2-1 or 1-1-1)"
    ],
    "correct": 3,
    "explanation": "Why D: MongoDB replica set elections require a strict majority of voting members. If a single region holds a majority (such as 2 of 3 nodes in a 2-region topology) and that region fails, the remaining region cannot elect a primary. Distributing electable nodes across 3 regions (e.g., 1-1-1 or 2-2-1) ensures that losing any single region still leaves a majority online to automatically elect a new primary."
  },
  {
    "id": 4,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "Your organization operates a global SaaS platform serving users in North America, Europe, and Asia. Most writes originate in us-east-1, but European users need low-latency local reads without risking primary election moving to Europe during normal operations.",
    "prompt": "Which node configuration best meets this requirement in a MongoDB Atlas cluster?",
    "options": [
      "Place 3 electable nodes in eu-west-1 and 2 read-only nodes in us-east-1",
      "Place electable nodes in the primary region (highest priority) and add Read-Only Nodes in Europe, configuring EU readers with readPreference=nearest",
      "Deploy 3 independent M10 clusters and use Atlas Alerts to synchronize writes",
      "Set writeConcern to w:0 so European users can write directly to local secondaries"
    ],
    "correct": 1,
    "explanation": "Why B: Read-Only Nodes in Atlas replicate data locally to a remote region for low-latency reads (when paired with readPreference=nearest or secondary) while never voting in elections or becoming primary. This keeps primary elections anchored in the highest-priority region without introducing cross-region election overhead."
  },
  {
    "id": 5,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "A financial ledger service writes payment records to a 3-node Atlas replica set. After a sudden primary node crash and election, an audit reveals that a previously acknowledged write was rolled back.",
    "prompt": "Which write concern setting prevents acknowledged writes from being rolled back during a primary failover?",
    "options": [
      "w: 1 with j: false",
      "w: \"majority\"",
      "w: 0 with wtimeout: 5000",
      "readConcern: \"local\""
    ],
    "correct": 1,
    "explanation": "Why B: Setting writeConcern to w: \"majority\" ensures the write is propagated to a calculated majority of data-bearing voting members before acknowledging the client. Because any newly elected primary must have the most recent majority-committed oplog entries, majority-acknowledged writes will not be rolled back on failover."
  },
  {
    "id": 6,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "Your Atlas cluster is approaching the maximum vertical compute and storage limits for a single replica set, and write throughput on a 12 TB telemetry collection is saturated.",
    "prompt": "When converting to a Sharded Cluster in Atlas, which property is most critical when choosing a shard key for a high-throughput write workload?",
    "options": [
      "Monotonically increasing values like an auto-incrementing timestamp or ObjectId",
      "Low cardinality (e.g., 3–5 distinct values) to minimize chunk splits",
      "A field that is frequently updated on existing documents",
      "High cardinality and even write distribution (non-monotonic) that aligns with common query patterns"
    ],
    "correct": 3,
    "explanation": "Why D: A good shard key has high cardinality (many distinct values), avoids monotonic hotspots (which funnel all inserts to a single shard's maxKey chunk), and matches frequent query predicates to enable targeted queries instead of scatter-gather queries. Low cardinality creates jumbo chunks, and monotonic keys create write hotspots."
  },
  {
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "A development team is optimizing a slow MongoDB aggregation pipeline on a large `orders` collection that filters by `status`, sorts by `totalAmount` descending, and returns only the top 5 orders with two projected fields.",
    "prompt": "Which TWO aggregation pipeline practices improve performance and reduce memory consumption?",
    "options": [
      "Place `$match` as early as possible so MongoDB can leverage an index before later stages execute",
      "Place `$limit` immediately before `$sort` so fewer documents are sorted",
      "Support both `$match` and `$sort` with a compound index (e.g., `{ status: 1, totalAmount: -1 }`) so MongoDB avoids an in-memory blocking sort",
      "Always insert `$unwind` at the start of the pipeline to normalize nested fields"
    ],
    "correct": [
      0,
      2
    ],
    "explanation": "Why A & C: Placing `$match` at the beginning reduces documents early and enables index scans, and pairing `$match` + `$sort` with an aligned compound index avoids an in-memory blocking sort. Putting `$limit` before `$sort` returns incorrect results (it truncates arbitrary unsorted documents), and `$unwind` expands documents unnecessarily.",
    "id": 7
  },
  {
    "id": 8,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "Strict data sovereignty regulations (such as GDPR) require that European customer records remain physically stored on servers inside the EU, while US customer records stay in the US, all within a single logical Atlas database.",
    "prompt": "Which MongoDB Atlas feature is purpose-built for this requirement?",
    "options": [
      "Global Clusters (Zone Sharding) mapping geographic shard key ranges to specific cloud regions",
      "Multi-Region Replica Set with Read-Only Nodes in the EU",
      "Atlas Online Archive with regional S3 buckets",
      "VPC Peering between us-east-1 and eu-central-1"
    ],
    "correct": 0,
    "explanation": "Why A: Atlas Global Clusters use MongoDB Zone Sharding to pin subsets of sharded data to specific geographic zones/regions based on a location-aware shard key. A standard multi-region replica set replicates ALL data to every region, which violates data residency requirements."
  },
  {
    "id": 9,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "During a multi-cloud architecture review, your CTO asks whether MongoDB Atlas allows a single replica set to span AWS, Google Cloud, and Microsoft Azure simultaneously.",
    "prompt": "What is true about Multi-Cloud clusters in MongoDB Atlas?",
    "options": [
      "Multi-cloud clusters are available on M0 Free and Flex tiers",
      "Multi-cloud is only supported by running three separate clusters and syncing them with Change Streams",
      "Atlas supports deploying a single cluster with nodes distributed across AWS, GCP, and Azure simultaneously on M10+ Dedicated tiers",
      "Only Read-Only and Analytics nodes can be placed on a second cloud provider; electable nodes must remain on one cloud"
    ],
    "correct": 2,
    "explanation": "Why C: MongoDB Atlas natively supports Multi-Cloud clusters on M10+ Dedicated tiers, allowing electable, read-only, and analytics nodes of a single cluster to span AWS, Google Cloud, and Microsoft Azure for cloud-provider resilience and migration flexibility."
  },
  {
    "id": 10,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "A developer notices that their application's aggregation pipeline using $match, $group, and $sort runs slowly on a 50-million-document orders collection.",
    "prompt": "Which pipeline optimization best reduces memory usage and execution time?",
    "options": [
      "Place $sort before $match so all documents are ordered prior to filtering",
      "Always append $out at the end of read-only queries to cache results",
      "Replace $match with $redact so the server skips index lookups",
      "Place $match and $project as early as possible in the pipeline so $match can leverage an index and reduce documents passed to later stages"
    ],
    "correct": 3,
    "explanation": "Why D: Placing $match as early as possible allows MongoDB to use indexes to filter documents at the start of the pipeline, dramatically reducing the volume of documents flowing into $group and $sort. Putting $sort before $match forces sorting the entire collection."
  },
  {
    "id": 11,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "You are connecting a microservice to a MongoDB Atlas replica set using the standard SRV connection string (mongodb+srv://...).",
    "prompt": "What is the primary operational benefit of using the mongodb+srv:// DNS Seed List format in Atlas?",
    "options": [
      "It automatically bypasses the Atlas IP Access List",
      "It allows the driver to dynamically discover replica set hostnames and topology changes via DNS SRV/TXT records without updating application connection strings",
      "It enables TLS encryption only when paired with X.509 certificates",
      "It compresses all BSON payloads by 50% automatically"
    ],
    "correct": 1,
    "explanation": "Why B: The mongodb+srv:// format uses DNS SRV and TXT records so drivers dynamically discover hostnames and default connection options (like authSource and replicaSet). When Atlas replaces nodes or scales topology, applications do not need manual hostname list updates."
  },
  {
    "id": 12,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "In a 5-node Atlas replica set across two regions (3 electable nodes in Region A with priority 7, and 2 electable nodes in Region B with priority 6), the primary node in Region A crashes.",
    "prompt": "What happens next during the automatic election?",
    "options": [
      "The cluster becomes read-only because Region A lost a node",
      "A node in Region B must become primary because Region A experienced a failure",
      "One of the remaining priority-7 electable nodes in Region A is preferred to win the election, assuming it has up-to-date oplog data",
      "An Atlas administrator must manually run rs.stepDown() to trigger an election"
    ],
    "correct": 2,
    "explanation": "Why C: Four of five voting members remain online (a majority of 3 is met). Replica set elections favor eligible members with the highest priority that have sufficiently up-to-date oplog entries, so one of the remaining priority-7 nodes in Region A is elected primary automatically within seconds."
  },
  {
    "id": 13,
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "situation": "A colleague asks how MongoDB stores documents internally and what the maximum size of a single BSON document is when designing schemas for Atlas.",
    "prompt": "Which statement accurately describes MongoDB's document model and BSON limit?",
    "options": [
      "Documents are stored in binary-encoded BSON format with a 16 MB maximum document size (larger files can use GridFS)",
      "Documents are stored as plain UTF-8 JSON text with a 4 MB maximum size",
      "Documents must conform to a rigid pre-defined table schema before any insert succeeds",
      "Documents have no size limit on M30+ Dedicated Atlas clusters"
    ],
    "correct": 0,
    "explanation": "Why A: MongoDB stores documents in BSON (Binary JSON), which adds rich data types (Date, ObjectId, Decimal128, BinData) and enforces a 16 MB maximum BSON document size across all cluster tiers to prevent excessive RAM/bandwidth consumption. GridFS is used for files exceeding 16 MB."
  },
  {
    "domain": "Atlas Fundamentals & Cloud Architecture",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "Your application reads from a 3-node Atlas replica set across multiple regions. Some dashboards tolerate slightly stale data to reduce load on the primary, while billing reconciliation must never read uncommitted data that could later be rolled back.",
    "prompt": "Which TWO statements accurately describe MongoDB read preferences and read concerns?",
    "options": [
      "Using `readPreference: \"secondary\"` guarantees zero replication lag and strictly linearizable reads",
      "Using `readPreference: \"secondaryPreferred\"` allows reads to be served by secondaries, which may return slightly stale data due to replication lag",
      "Setting `readPreference: \"nearest\"` automatically routes all write operations to the closest secondary node",
      "Setting `readConcern: \"majority\"` guarantees that returned data has been acknowledged by a majority of replica set members and will not be rolled back"
    ],
    "correct": [
      1,
      3
    ],
    "explanation": "Why B & D: `secondaryPreferred` offloads reads to secondaries at the cost of eventual consistency (potential replication lag). `readConcern: \"majority\"` ensures only majority-committed, durable data is returned. Secondaries can still lag (not linearizable), and all writes always go to the primary regardless of read preference.",
    "id": 14
  },
  {
    "id": 15,
    "domain": "Atlas Administration & Operations",
    "situation": "A new backend engineer needs to connect their Node.js application to read and write documents in the 'inventory' database, but should NOT have permission to log into the Atlas Web UI, modify cluster tiers, or view billing.",
    "prompt": "Which type of user should you create?",
    "options": [
      "A Database User scoped to the 'inventory' database with the readWrite role",
      "An Atlas Project User with the Project Data Access Read Write role",
      "An Atlas Organization Member with the Organization Read Only role",
      "An Atlas Team with Project Cluster Manager privileges"
    ],
    "correct": 0,
    "explanation": "Why A: MongoDB Atlas strictly separates Atlas Users (control plane: UI, API, billing, cluster provisioning) from Database Users (data plane: authenticating to MongoDB clusters via drivers/mongosh). Creating a Database User scoped to the 'inventory' database grants data access without any Atlas UI or control-plane access."
  },
  {
    "id": 16,
    "domain": "Atlas Administration & Operations",
    "situation": "Your company runs Development, Staging, and Production environments in MongoDB Atlas. Security policy mandates isolated IP access lists, separate database user sets, and distinct alert notifications for each environment while keeping consolidated billing under one invoice.",
    "prompt": "How should you structure the Atlas resource hierarchy?",
    "options": [
      "Create one Project and assign three Teams to separate databases",
      "Create three separate Organizations, each with one Project",
      "Create one Organization and one Project containing three clusters",
      "Create one Organization with three separate Projects (Dev, Staging, Prod)"
    ],
    "correct": 3,
    "explanation": "Why D: In Atlas, Organizations are the billing and top-level governance boundary, while Projects isolate clusters, IP Access Lists, VPC peering, Database Users, and Alert configurations. One Organization with three Projects gives consolidated billing and strict environment isolation."
  },
  {
    "id": 17,
    "domain": "Atlas Administration & Operations",
    "situation": "A junior operator accidentally clicked 'Terminate' on a staging cluster last month. You want to make sure your production M60 cluster cannot be deleted accidentally through the UI, CLI, or API.",
    "prompt": "Which Atlas feature directly prevents accidental cluster deletion?",
    "options": [
      "Enabling Continuous Cloud Backup",
      "Enabling Termination Protection on the cluster",
      "Setting the cluster's Maintenance Window to Sunday at 02:00 UTC",
      "Enabling Auto-Scaling for Cluster Tier"
    ],
    "correct": 1,
    "explanation": "Why B: Termination Protection is a cluster-level safeguard in MongoDB Atlas that blocks cluster termination via the UI, Atlas CLI, API, or Terraform until an authorized Project Owner explicitly disables Termination Protection first."
  },
  {
    "id": 18,
    "domain": "Atlas Administration & Operations",
    "situation": "Your production M30 cluster experiences unpredictable seasonal traffic spikes every Friday evening, occasionally hitting 85% CPU utilization and 80% disk usage. You want Atlas to handle both compute and storage growth automatically.",
    "prompt": "What happens when both Cluster Tier Auto-Scaling and Storage Auto-Scaling are enabled in Atlas?",
    "options": [
      "Both compute and storage automatically scale up and back down as soon as traffic drops",
      "Compute scales up and down automatically based on CPU/memory thresholds within your configured min/max tier bounds, while storage automatically scales up when disk usage exceeds 90% (and never automatically scales down)",
      "Compute auto-scaling immediately triggers full cluster downtime for 10 minutes during each scale event",
      "Storage auto-scaling only works on M0 and Flex tiers"
    ],
    "correct": 1,
    "explanation": "Why B: Atlas Cluster Tier Auto-Scaling performs rolling, zero-downtime scale-ups (and optional scale-downs) within your min/max bounds based on CPU/memory utilization. Storage Auto-Scaling expands disk capacity when usage crosses 90%, but Atlas never automatically shrinks storage."
  },
  {
    "id": 19,
    "domain": "Atlas Administration & Operations",
    "situation": "You need to upgrade your production M40 3-node replica set from MongoDB 7.0 to MongoDB 8.0 with minimal application disruption.",
    "prompt": "How does MongoDB Atlas perform major version upgrades on a replica set, and what is required for the upgrade path?",
    "options": [
      "Atlas automatically downgrades the Feature Compatibility Version (FCV) if an error occurs after 7 days",
      "Atlas shuts down all three nodes simultaneously to upgrade binaries in parallel",
      "You can jump directly from MongoDB 5.0 to 8.0 in a single click as long as backups are enabled",
      "Atlas performs a rolling upgrade (secondaries first, then steps down primary and upgrades it), and you must upgrade sequentially one major version at a time"
    ],
    "correct": 3,
    "explanation": "Why D: Atlas executes rolling upgrades—upgrading secondary nodes one by one, stepping down the primary to trigger a brief election, and upgrading the former primary—minimizing downtime. Major upgrades must proceed sequentially (e.g., 6.0 -> 7.0 -> 8.0) without skipping major versions."
  },
  {
    "id": 20,
    "domain": "Atlas Administration & Operations",
    "situation": "An upcoming Atlas scheduled maintenance window falls right during your company's Black Friday sales event. You need to delay the maintenance patch without risking unscheduled interruptions.",
    "prompt": "How does Atlas Maintenance Window deferral work?",
    "options": [
      "You can defer a scheduled maintenance window for one week at a time, up to two consecutive deferrals",
      "You can defer scheduled maintenance indefinitely until you manually click Apply",
      "Scheduled maintenance windows cannot be deferred once scheduled",
      "You must terminate and restore the cluster from backup to change the maintenance window"
    ],
    "correct": 0,
    "explanation": "Why A: Atlas allows Project Owners to defer scheduled maintenance by one week at a time, up to two times consecutively, giving operational flexibility around critical business events while still ensuring clusters stay patched and secure."
  },
  {
    "domain": "Atlas Administration & Operations",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "You are auditing Atlas Organization and Project role assignments before an enterprise SOC 2 review. You want to ensure clear separation of duties between billing personnel, cluster operators, and read-only observers.",
    "prompt": "Which TWO statements accurately describe built-in Atlas control-plane roles?",
    "options": [
      "`Organization Billing Admin` can manage invoices, payment methods, and billing alerts without receiving access to database documents",
      "`Organization Member` automatically grants `readWrite` permissions on every MongoDB database inside every project",
      "`Project Read Only` allows a user to terminate paused clusters to save costs",
      "`Project Cluster Manager` can create, modify, and scale clusters within a project without having `Project Owner` permissions to delete the project or manage project users"
    ],
    "correct": [
      0,
      3
    ],
    "explanation": "Why A & D: `Organization Billing Admin` isolates financial management from database data, and `Project Cluster Manager` grants cluster lifecycle control without full `Project Owner` IAM/deletion powers. `Organization Member` grants no database data access, and `Project Read Only` cannot modify or terminate clusters.",
    "id": 21
  },
  {
    "id": 22,
    "domain": "Atlas Administration & Operations",
    "situation": "Your platform engineering team wants to codify Atlas Projects, M30 clusters, IP access lists, and Private Endpoints in Git so that changes go through pull request reviews and CI/CD pipelines.",
    "prompt": "Which official tool is best suited for declarative Infrastructure-as-Code (IaC) management of MongoDB Atlas?",
    "options": [
      "MongoDB Compass",
      "mongosh interactive shell",
      "The official MongoDB Atlas Terraform Provider (or Atlas Kubernetes Operator)",
      "mongostat CLI utility"
    ],
    "correct": 2,
    "explanation": "Why C: The official MongoDB Atlas Terraform Provider (and Atlas Kubernetes Operator for K8s-native teams) enables declarative Infrastructure-as-Code management of Atlas projects, clusters, networking, backups, and access controls via GitOps/CI pipelines."
  },
  {
    "id": 23,
    "domain": "Atlas Administration & Operations",
    "situation": "You need to automate a CI/CD pipeline script that creates a temporary M10 test cluster, loads sample data, and deletes the cluster after integration tests finish. The pipeline must authenticate non-interactively to the Atlas Admin API.",
    "prompt": "Which authentication method should the CI/CD pipeline use for the Atlas Administration API?",
    "options": [
      "A personal Atlas UI username and password passed as query parameters",
      "An X.509 client certificate created in the Database Access tab",
      "A MongoDB Database User with the atlasAdmin built-in role",
      "An Atlas Programmatic API Key (or Service Account OAuth2 client credentials) scoped with least-privilege Project roles and an API IP access list"
    ],
    "correct": 3,
    "explanation": "Why D: The Atlas Administration API (control plane) authenticates via Service Accounts (OAuth2) or Programmatic API Keys (public/private key pair with HTTP Digest Auth) scoped to specific Organization/Project roles and restricted by an API IP access list. Database Users cannot call the Atlas Admin API."
  },
  {
    "id": 24,
    "domain": "Atlas Administration & Operations",
    "situation": "Your QA team uses an M20 Dedicated cluster only Monday through Friday during business hours and wants to reduce Atlas compute costs over weekends without losing stored test data.",
    "prompt": "What happens when you Pause an M20 Dedicated cluster in MongoDB Atlas?",
    "options": [
      "All data is permanently deleted, so you must restore from backup on Monday",
      "Compute billing stops while the cluster is paused (you only pay for storage and backups), and Atlas automatically resumes paused clusters after 30 days if not resumed manually",
      "The cluster continues billing full compute charges at a 50% discount",
      "You cannot pause Dedicated M10+ clusters; only M0 clusters can be paused"
    ],
    "correct": 1,
    "explanation": "Why B: Pausing an M10+ Dedicated cluster stops compute billing while preserving data on disk (storage and existing backup costs still apply). Atlas automatically resumes a paused cluster after 30 days so it can receive critical security and OS patches."
  },
  {
    "id": 25,
    "domain": "Atlas Administration & Operations",
    "situation": "You are migrating a 400 GB self-managed MongoDB replica set running on AWS EC2 into MongoDB Atlas with near-zero application downtime.",
    "prompt": "Which migration approach minimizes cutover downtime compared to an offline dump and restore?",
    "options": [
      "Run mongodump on the EC2 primary and mongorestore into Atlas while stopping all writes for 6 hours",
      "Copy raw WiredTiger .wt files directly into an Atlas S3 bucket",
      "Use Atlas Live Migration (Push or Pull) to perform an initial sync and continuously tail the source oplog until you are ready to cut over application traffic",
      "Export every collection to CSV using mongoexport and import with mongoimport"
    ],
    "correct": 2,
    "explanation": "Why C: Atlas Live Migration performs an initial snapshot copy and then continuously tails the source replica set's oplog to keep the Atlas destination cluster synchronized in near real time, reducing cutover downtime to just the brief moment required to stop writes and switch connection strings."
  },
  {
    "id": 26,
    "domain": "Atlas Administration & Operations",
    "situation": "Your enterprise has 45 engineers who need identical Project Read Only access across 12 different Atlas Projects. Onboarding and offboarding engineers individually on every project has become error-prone.",
    "prompt": "What is the recommended Atlas administration practice to manage access at scale?",
    "options": [
      "Group users into Atlas Teams at the Organization level, assign each Team a role on each Project, and optionally sync Teams via Federated Authentication (IdP group mapping)",
      "Share a single Project Owner login across the engineering department",
      "Grant every engineer the Organization Owner role so they can self-assign projects",
      "Create a single Database User and share its password via Slack"
    ],
    "correct": 0,
    "explanation": "Why A: Atlas Teams let you group organization members once and assign role-based permissions to multiple projects consistently. Combined with Federated Authentication (SAML/OIDC IdP role/team mapping), onboarding and offboarding become centralized and auditable."
  },
  {
    "id": 27,
    "domain": "Atlas Administration & Operations",
    "situation": "You need to quickly inspect cluster status, add your current IP to the project access list, and download logs from your terminal using an official command-line tool.",
    "prompt": "Which command-line tool is specifically built to manage MongoDB Atlas control-plane resources?",
    "options": [
      "mongosh",
      "mongotop",
      "Atlas CLI (atlas)",
      "bsondump"
    ],
    "correct": 2,
    "explanation": "Why C: The Atlas CLI (`atlas`) is MongoDB's dedicated CLI for managing Atlas control-plane operations (clusters, access lists, backups, logs, alerts, local dev deployments). `mongosh` is for database queries/admin commands, `mongotop` monitors collection I/O, and `bsondump` inspects BSON files."
  },
  {
    "domain": "Atlas Administration & Operations",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "You are preparing to upgrade a production M50 Atlas replica set from MongoDB 7.0 to MongoDB 8.0 during a planned change window.",
    "prompt": "Which TWO pre-upgrade checks are best practices before initiating a major version upgrade in Atlas?",
    "options": [
      "Disable `retryWrites` in all client connection strings so drivers fail immediately during the primary step-down",
      "Verify that all application MongoDB drivers are upgraded to versions compatible with MongoDB 8.0",
      "Test the upgrade and application workload first on a staging cluster restored from a recent production snapshot",
      "Delete all existing Cloud Backup snapshots before starting the upgrade"
    ],
    "correct": [
      1,
      2
    ],
    "explanation": "Why B & C: Confirming driver compatibility and rehearsing the upgrade against a snapshot-restored staging cluster prevents breaking API/query changes in production. You should keep `retryWrites=true` enabled so drivers transparently retry writes during the brief rolling primary step-down, and always retain backups.",
    "id": 28
  },
  {
    "id": 29,
    "domain": "Security & Networking",
    "situation": "Your security team mandates that traffic between your AWS EKS application VPC and your MongoDB Atlas M30 cluster must NEVER traverse the public internet, must avoid CIDR block overlap conflicts across 20 AWS accounts, and must only allow unidirectional connections from your VPC to Atlas.",
    "prompt": "Which Atlas networking option best satisfies all of these requirements?",
    "options": [
      "Add 0.0.0.0/0 to the Atlas IP Access List with TLS enabled",
      "Use a public NAT Gateway IP in the Atlas IP Access List",
      "Configure standard AWS VPC Peering across all 20 accounts",
      "Configure AWS PrivateLink (Atlas Private Endpoint)"
    ],
    "correct": 3,
    "explanation": "Why D: AWS PrivateLink (and Azure Private Link / GCP Private Service Connect) provides private, unidirectional connectivity over the cloud provider's backbone without requiring non-overlapping CIDR blocks or managing transitive peering routes—making it ideal for strict security and multi-account environments."
  },
  {
    "id": 30,
    "domain": "Security & Networking",
    "situation": "A developer adds their home IP address to the Atlas IP Access List, but accidentally enters 0.0.0.0/0 without an expiration. Your security audit flags this immediately.",
    "prompt": "What is the risk of adding 0.0.0.0/0 to the Atlas IP Access List, and what is the best practice for temporary access?",
    "options": [
      "0.0.0.0/0 disables TLS encryption on the cluster",
      "0.0.0.0/0 allows network connections from any IPv4 address on the public internet (relying solely on auth); instead, restrict to specific CIDR blocks/private endpoints or use temporary IP entries with an expiration time",
      "0.0.0.0/0 automatically grants Project Owner permissions to all database users",
      "0.0.0.0/0 blocks all internal replica set heartbeats"
    ],
    "correct": 1,
    "explanation": "Why B: By default, Atlas blocks all network traffic until explicitly permitted. Adding 0.0.0.0/0 exposes the cluster endpoint to the entire public internet (though authentication and TLS still apply). Best practice is to use Private Endpoints/VPC Peering, narrow CIDR blocks, or temporary IP access list entries with automatic expiration."
  },
  {
    "id": 31,
    "domain": "Security & Networking",
    "situation": "A healthcare compliance auditor requires that your organization maintain exclusive control over the encryption master keys used to encrypt MongoDB Atlas WiredTiger storage volumes and backup snapshots, with the ability to revoke key access at any time.",
    "prompt": "Which Atlas encryption feature meets this compliance requirement?",
    "options": [
      "Default Atlas volume encryption (cloud-provider-managed keys)",
      "Encryption at Rest using Customer Key Management (BYOK) integrated with AWS KMS, Azure Key Vault, or Google Cloud KMS",
      "TLS 1.3 encryption in transit",
      "Password hashing with SCRAM-SHA-256"
    ],
    "correct": 1,
    "explanation": "Why B: While Atlas encrypts all storage volumes at rest by default using cloud-provider keys, Customer Key Management (BYOK) adds WiredTiger storage-engine encryption backed by your own KMS (AWS KMS, Azure Key Vault, or GCP KMS), giving your organization full key lifecycle control and revocation authority."
  },
  {
    "id": 32,
    "domain": "Security & Networking",
    "situation": "Your application stores patients' Social Security Numbers and diagnosis codes in MongoDB Atlas. Security policy dictates that even a privileged MongoDB Atlas administrator or cloud provider engineer with full server/disk access must NEVER be able to read these sensitive fields in plaintext, yet the app must still perform equality queries on encrypted SSNs.",
    "prompt": "Which MongoDB encryption technology should you implement?",
    "options": [
      "Encryption at Rest with Customer Key Management (AWS KMS)",
      "TLS 1.3 with X.509 mutual authentication",
      "Database Auditing with a custom JSON filter",
      "Queryable Encryption (or Client-Side Field Level Encryption / CSFLE)"
    ],
    "correct": 3,
    "explanation": "Why D: Encryption at Rest protects data on disk, but the database server decrypts it in memory, meaning DBAs with read access can view plaintext. Queryable Encryption (and CSFLE) encrypts sensitive fields on the client side BEFORE they ever leave the application, keeping data encrypted in transit, at rest, and in server RAM while still supporting equality (and range) queries."
  },
  {
    "id": 33,
    "domain": "Security & Networking",
    "situation": "Your microservices run on AWS ECS tasks with IAM roles attached. Your security team wants to eliminate static database usernames and passwords completely so services authenticate to MongoDB Atlas using short-lived AWS credentials.",
    "prompt": "Which Atlas Database Authentication method should you configure?",
    "options": [
      "AWS IAM authentication (MONGODB-AWS) mapped to the ECS task's IAM Role ARN",
      "SCRAM-SHA-256 with weekly manual password rotation",
      "Atlas UI SAML 2.0 Federated Authentication",
      "IP Access List authentication without a database user"
    ],
    "correct": 0,
    "explanation": "Why A: Atlas supports Passwordless AWS IAM authentication (MONGODB-AWS), allowing applications running on EC2, ECS, EKS, or Lambda to authenticate using temporary STS credentials tied to an IAM Role or User ARN—eliminating static password management."
  },
  {
    "id": 34,
    "domain": "Security & Networking",
    "situation": "An enterprise compliance team needs a tamper-evident record of every DDL command (like dropCollection, createUser, grantRolesToUser) and authentication failure occurring inside a production M30 Atlas cluster.",
    "prompt": "Which Atlas feature captures database-level operations for compliance auditing, and how should you minimize performance overhead?",
    "options": [
      "Query the local.oplog.rs collection for failed login attempts",
      "Enable the Performance Advisor, which logs all user authentication events",
      "Enable Database Auditing on the project and configure a custom JSON audit filter to record only the required event types (e.g., authCheck, createUser, dropCollection) rather than auditing every read/write",
      "Enable Activity Feed alerts, which automatically record every MongoDB CRUD operation"
    ],
    "correct": 2,
    "explanation": "Why C: Atlas Database Auditing (available on M10+ Dedicated clusters) records database-level events such as DDL changes, role modifications, and auth events. Applying a targeted custom JSON audit filter prevents logging high-volume read/write noise and keeps performance overhead minimal. (The Atlas Activity Feed only tracks control-plane Atlas events, not database queries.)"
  },
  {
    "domain": "Security & Networking",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "Your cloud security architect asks you to harden a newly provisioned production M30 Atlas cluster running on AWS to meet strict zero-trust standards.",
    "prompt": "Which TWO actions directly strengthen network and data-plane security in MongoDB Atlas?",
    "options": [
      "Disable TLS on PrivateLink connections to reduce CPU overhead",
      "Store database passwords in plain text inside the Atlas Project description field for team visibility",
      "Configure AWS PrivateLink (Private Endpoint) and remove public `0.0.0.0/0` entries from the IP Access List",
      "Create dedicated Database Users per microservice with least-privilege Custom Database Roles instead of sharing `atlasAdmin`"
    ],
    "correct": [
      2,
      3
    ],
    "explanation": "Why C & D: Combining private network connectivity (AWS PrivateLink without `0.0.0.0/0`) with per-service least-privilege Database Users provides strong defense-in-depth. Atlas never allows disabling TLS (even over PrivateLink), and storing credentials in project metadata is a severe security violation.",
    "id": 35
  },
  {
    "id": 36,
    "domain": "Security & Networking",
    "situation": "A reporting microservice needs permission to execute find queries ONLY on the 'orders' collection inside the 'sales' database, and must NOT be able to read other collections (such as 'customers' or 'payroll') in the same database.",
    "prompt": "How should you grant this least-privilege permission in MongoDB Atlas?",
    "options": [
      "Assign the built-in read role on the 'sales' database",
      "Assign the Project Data Access Read Only role to the microservice",
      "Assign the built-in readAnyDatabase role and filter collections in application code",
      "Create a Custom Database Role granting the 'find' action specifically on resource { db: \"sales\", collection: \"orders\" } and assign it to the microservice's Database User"
    ],
    "correct": 3,
    "explanation": "Why D: Built-in database roles like `read` apply to all collections in a database. To enforce collection-level least privilege (such as read-only access to `sales.orders` only), you must create a Custom Database Role in Atlas specifying the exact action (`find`) and target `{ db, collection }` resource."
  },
  {
    "id": 37,
    "domain": "Security & Networking",
    "situation": "Your organization requires all employees to log into the MongoDB Atlas Web UI using Okta Single Sign-On (SSO) with enforced Multi-Factor Authentication (MFA), and wants departing employees automatically locked out of Atlas when disabled in Okta.",
    "prompt": "Which Atlas feature enables this control-plane identity integration?",
    "options": [
      "LDAP Authentication for Database Users",
      "Atlas Federated Authentication (SAML 2.0 / OIDC) configured at the Organization level with domain verification",
      "X.509 Client Certificates on the cluster",
      "Enabling Termination Protection on every project"
    ],
    "correct": 1,
    "explanation": "Why B: Atlas Federated Authentication integrates your corporate Identity Provider (Okta, Azure AD/Entra ID, Google Workspace, Ping, etc.) via SAML 2.0 or OIDC for Atlas UI/control-plane SSO, centralized MFA, and automated role mapping."
  },
  {
    "id": 38,
    "domain": "Security & Networking",
    "situation": "You are configuring an Atlas M10 cluster and a security reviewer asks whether unencrypted plaintext connections can be made to the cluster if a developer forgets to add ?tls=true to their connection string.",
    "prompt": "How does MongoDB Atlas handle encryption in transit?",
    "options": [
      "TLS is optional on M10 clusters and must be toggled on in Network Access",
      "TLS is only enforced when Private Endpoints are enabled",
      "Atlas enforces TLS encryption for all client-to-cluster and intra-cluster connections by default, and you can set a minimum TLS protocol version (e.g., TLS 1.2) in project/cluster settings",
      "TLS is only used for authentication; subsequent document traffic is sent in plaintext"
    ],
    "correct": 2,
    "explanation": "Why C: MongoDB Atlas mandates TLS/SSL encryption in transit for all client connections and intra-cluster replica set communication by default—plaintext connections are rejected. Administrators can also configure the minimum TLS version (such as TLS 1.2) to meet compliance standards."
  },
  {
    "id": 39,
    "domain": "Security & Networking",
    "situation": "An enterprise security standard requires mutual TLS (mTLS) authentication for database connections using certificates issued by your company's internal Certificate Authority (CA).",
    "prompt": "How do you configure this in MongoDB Atlas?",
    "options": [
      "Upload your internal CA certificate under Security -> Advanced -> Self-Managed X.509 Authentication, then create Database Users using the certificate's Subject DN as the username",
      "Paste the private key into the Atlas IP Access List",
      "Enable SCRAM-SHA-1 and append the CA file path to the cluster name",
      "Atlas only supports Atlas-managed X.509 certificates and cannot use a customer CA"
    ],
    "correct": 0,
    "explanation": "Why A: Atlas supports both Atlas-managed X.509 certificates and Self-Managed X.509 Authentication. For an internal CA, you upload the CA certificate in Project Security -> Advanced settings and create Database Users whose usernames match the client certificate Subject Distinguished Name (DN)."
  },
  {
    "id": 40,
    "domain": "Security & Networking",
    "situation": "Your application runs in GCP us-central1 and connects to an Atlas M20 cluster also in GCP us-central1. You previously configured VPC Network Peering, but now you need to connect from a second GCP VPC that has an overlapping 10.0.0.0/16 CIDR range.",
    "prompt": "Why will VPC Peering fail for the second VPC, and what should you use instead?",
    "options": [
      "VPC Peering allows overlapping CIDRs only on M40+ clusters",
      "VPC Peering only supports AWS; GCP requires public IP access lists",
      "VPC Peering does not support overlapping CIDR blocks; use GCP Private Service Connect (Atlas Private Endpoint) instead",
      "Switch the Atlas cluster to AWS and peer across clouds"
    ],
    "correct": 2,
    "explanation": "Why C: VPC/VNet Peering requires non-overlapping IP CIDR blocks between the application VPC and the Atlas VPC. GCP Private Service Connect (just like AWS PrivateLink and Azure Private Link) uses NAT/endpoint translation so overlapping CIDRs work seamlessly."
  },
  {
    "id": 41,
    "domain": "Security & Networking",
    "situation": "While reviewing Database Access in a production Atlas project, you notice a developer created a Database User with the built-in `atlasAdmin` role for a backend API service.",
    "prompt": "Why is assigning `atlasAdmin` to an application service user a security anti-pattern?",
    "options": [
      "`atlasAdmin` grants near-full administrative privileges across all databases in the cluster (including reading/dropping any database and managing users/roles), violating the principle of least privilege",
      "`atlasAdmin` cannot read or write documents in user databases",
      "`atlasAdmin` automatically disables TLS on that user's connections",
      "`atlasAdmin` only works on M0 Free clusters"
    ],
    "correct": 0,
    "explanation": "Why A: `atlasAdmin` is a high-privilege administrative role spanning all databases in the cluster. Application services should follow least privilege—using `readWrite` scoped to a specific database or a Custom Database Role scoped to specific collections and actions."
  },
  {
    "domain": "Security & Networking",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "Your enterprise wants to eliminate static, long-lived database passwords across both AWS workloads and Kubernetes clusters using short-lived or cryptographic credentials.",
    "prompt": "Which TWO passwordless database authentication methods are natively supported by MongoDB Atlas?",
    "options": [
      "AWS IAM Authentication (`MONGODB-AWS`) tied to IAM Roles or Users",
      "X.509 Client Certificate Authentication (Atlas-managed or Self-Managed CA)",
      "Unauthenticated anonymous connections when connected via VPC Peering",
      "HTTP Basic Auth using an Atlas Billing Admin email address"
    ],
    "correct": [
      0,
      1
    ],
    "explanation": "Why A & B: MongoDB Atlas natively supports passwordless database authentication via AWS IAM (`MONGODB-AWS`), X.509 client certificates, and OIDC Workforce/Workload Identity Federation. Atlas never permits unauthenticated database connections (even over VPC Peering), and Atlas UI users cannot authenticate directly as database users.",
    "id": 42
  },
  {
    "id": 43,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "At 14:23 UTC, a faulty deployment script accidentally runs `db.orders.deleteMany({})` on your production M40 Atlas cluster. Your last scheduled hourly Cloud Backup snapshot was taken at 14:00 UTC.",
    "prompt": "Which Atlas backup capability lets you restore the database to 14:22 UTC—just one minute before the accidental deletion?",
    "options": [
      "Standard scheduled Cloud Backup snapshots alone",
      "Continuous Cloud Backup (Point-in-Time Recovery / PITR), which replays oplog entries on top of the 14:00 UTC snapshot up to 14:22 UTC",
      "Atlas Online Archive",
      "Cluster Auto-Scaling rollback"
    ],
    "correct": 1,
    "explanation": "Why B: Standard Cloud Backup snapshots only let you restore to the exact timestamp of a snapshot (14:00 UTC, losing 22 minutes of orders). Continuous Cloud Backup (PITR) continuously captures oplog slices, allowing recovery to any specific second within the configured PITR restore window (e.g., 14:22 UTC)."
  },
  {
    "id": 44,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "Your financial compliance policy requires that backups of your production Atlas cluster CANNOT be deleted, shortened in retention, or have their backup policy weakened—even by a compromised Project Owner or Organization Owner.",
    "prompt": "Which MongoDB Atlas feature enforces immutable backup retention?",
    "options": [
      "Termination Protection",
      "Backup Compliance Policy",
      "Customer Key Management (BYOK)",
      "Read-Only Nodes"
    ],
    "correct": 1,
    "explanation": "Why B: Atlas Backup Compliance Policy locks backup schedules, retention periods, and snapshots against deletion or weakening—even by Organization Owners. Only an authorized user working through MongoDB Support verification can disable it, protecting against ransomware and insider threats."
  },
  {
    "id": 45,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "Your production M30 cluster runs in AWS us-east-1 with Cloud Backup enabled. A disaster recovery audit asks what happens to your backups if the entire AWS us-east-1 region becomes unavailable.",
    "prompt": "How do you ensure your Atlas Cloud Backup snapshots remain available if the primary cloud region suffers a complete outage?",
    "options": [
      "Cloud Backup snapshots are automatically copied to all AWS regions worldwide by default",
      "Increase the oplog size to 50 GB",
      "Enable Storage Auto-Scaling on the cluster",
      "Configure Cross-Region Snapshot Copy (Snapshot Distribution) in the backup policy to copy snapshots to a secondary cloud region"
    ],
    "correct": 3,
    "explanation": "Why D: By default, Cloud Backup snapshots reside in the same region as the cluster's storage volumes. Configuring Snapshot Copy (cross-region snapshot distribution) in your backup policy automatically replicates snapshots to another region (or regions) for regional disaster recovery."
  },
  {
    "id": 46,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "You need to restore a single accidentally dropped collection (`customers`) from yesterday's Atlas Cloud Backup snapshot without overwriting the rest of the live production database.",
    "prompt": "What is the safest, recommended workflow in MongoDB Atlas?",
    "options": [
      "Restore the snapshot to a temporary/staging Atlas cluster (or download the snapshot), then export just the `customers` collection with `mongodump` and import it into production with `mongorestore`",
      "Restore the snapshot directly onto the live production cluster; Atlas automatically merges only the missing collection",
      "Pause the production cluster and rename the snapshot in AWS S3",
      "Use `db.customers.undoDrop()` in mongosh"
    ],
    "correct": 0,
    "explanation": "Why A: An Atlas Cloud Backup restore replaces the entire target cluster's data. To recover a single collection without rolling back other collections in production, restore the snapshot to a separate temporary cluster (or download it), extract the single collection via `mongodump`, and restore just that collection into production."
  },
  {
    "id": 47,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "A startup is running a lightweight internal tool on an M0 Free cluster in Atlas and asks how to schedule automated hourly Cloud Backups and Point-in-Time Recovery.",
    "prompt": "What should you tell them about backup options for M0 Free clusters?",
    "options": [
      "M0 clusters include daily Cloud Backups automatically",
      "M0 clusters support Continuous Cloud Backup only if you attach an AWS S3 bucket",
      "M0 Free clusters do not support Atlas Cloud Backup or PITR; you must either run manual logical backups using `mongodump` or upgrade to a Dedicated (M10+) cluster for Cloud Backup & PITR",
      "M0 clusters automatically export snapshots to Atlas Online Archive every 6 hours"
    ],
    "correct": 2,
    "explanation": "Why C: Atlas Cloud Backup and Point-in-Time Recovery require M10+ Dedicated clusters. On M0 Free tiers, administrators must perform manual logical backups with `mongodump` (or upgrade to M10+ for automated managed backups)."
  },
  {
    "id": 48,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "Your production M50 cluster stores 8 TB of historical IoT sensor logs. Regulatory rules require keeping 7 years of data queryable, but 95% of queries only access the last 30 days. Active SSD storage costs are growing rapidly.",
    "prompt": "Which Atlas feature automatically tiers older documents off hot cluster storage into low-cost cloud object storage while keeping them queryable via standard MongoDB queries?",
    "options": [
      "Atlas Cloud Backup Export to S3",
      "Read-Only Analytics Nodes",
      "TTL Indexes, which move expired documents to S3",
      "Atlas Online Archive (paired with Atlas Data Federation for federated queries across hot + archived data)"
    ],
    "correct": 3,
    "explanation": "Why D: Atlas Online Archive automatically moves aged data (based on date or custom query rules) from your Atlas cluster's hot SSD storage into managed, low-cost cloud object storage. Using the federated connection string, applications can seamlessly query both live and archived data. (TTL indexes permanently delete documents; they do not archive them.)"
  },
  {
    "domain": "Database Backup, Recovery & Data Resilience",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "A financial services team is finalizing its disaster recovery plan for a mission-critical M60 cluster in AWS `us-east-1` with strict anti-ransomware and regional outage requirements.",
    "prompt": "Which TWO Atlas backup features directly address regional outage survival and protection against malicious backup deletion?",
    "options": [
      "Enabling Storage Auto-Scaling so snapshots expand automatically across regions",
      "Cross-Region Snapshot Copy (Snapshot Distribution) to replicate Cloud Backup snapshots to a secondary region",
      "Creating a TTL index on the `local.oplog.rs` collection",
      "Backup Compliance Policy to prevent unauthorized deletion or shortening of snapshot retention policies"
    ],
    "correct": [
      1,
      3
    ],
    "explanation": "Why B & D: Cross-Region Snapshot Copy ensures backups survive a full primary-region outage, and Backup Compliance Policy locks snapshots and retention rules against deletion or weakening (even by compromised Owners). Storage Auto-Scaling only grows local disk volumes, and TTL indexes cannot be used for backup protection.",
    "id": 49
  },
  {
    "id": 50,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "Your compliance team requires long-term archival of monthly database snapshots stored in your company's own AWS S3 bucket under your corporate retention policies for 7 years.",
    "prompt": "Which Atlas Backup feature supports this requirement?",
    "options": [
      "Set Continuous Cloud Backup PITR window to 7 years",
      "Enable Auto-Export of Cloud Backup snapshots to a customer-owned AWS S3 bucket",
      "Add a Hidden Secondary node in S3",
      "Use `mongostat --export-s3`"
    ],
    "correct": 1,
    "explanation": "Why B: Atlas Cloud Backup supports manual and automated Snapshot Export directly to a customer-owned AWS S3 bucket, allowing long-term archival and integration with external data lakes or compliance vaults."
  },
  {
    "id": 51,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "You are managing a 4-shard Atlas Sharded Cluster and need to understand how Cloud Backup maintains consistency when taking a snapshot.",
    "prompt": "How does MongoDB Atlas ensure a consistent backup across a Sharded Cluster?",
    "options": [
      "It shuts down all `mongos` routers for 30 minutes while copying each shard",
      "It only backs up the config server because shards reconstruct themselves",
      "It stops the balancer and inserts a coordinated checkpoint token across all shards and the config server replica set so the restored snapshot reflects a consistent point in time",
      "Sharded clusters cannot use Atlas Cloud Backup and must use `mongodump`"
    ],
    "correct": 2,
    "explanation": "Why C: Atlas Cloud Backup coordinates snapshots across all shards and the config server replica set (stopping the balancer briefly and using checkpoint tokens) to ensure cluster-wide consistency without taking the sharded cluster offline."
  },
  {
    "id": 52,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "A disaster recovery SLA specifies a Recovery Point Objective (RPO) of under 2 minutes and a Recovery Time Objective (RTO) of under 15 minutes for a 500 GB production M50 cluster.",
    "prompt": "Which backup configuration is necessary to meet an RPO of under 2 minutes?",
    "options": [
      "Cloud Backup with Continuous Cloud Backup (Point-in-Time Recovery) enabled",
      "Hourly Cloud Backup snapshots without Continuous Cloud Backup",
      "Daily Cloud Backup snapshots taken at midnight UTC",
      "Weekly `mongodump` cron jobs uploaded to Google Cloud Storage"
    ],
    "correct": 0,
    "explanation": "Why A: RPO measures the maximum acceptable data loss window. Hourly snapshots have an RPO of up to 60 minutes, and daily snapshots up to 24 hours. Continuous Cloud Backup (PITR) continuously captures oplog slices (typically ~1 minute granularity), enabling an RPO well under 2 minutes."
  },
  {
    "id": 53,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "You initiate a Cloud Backup restore from a snapshot onto an existing staging M30 cluster in the same Atlas project.",
    "prompt": "What happens to the staging cluster during the automated restore process?",
    "options": [
      "Atlas automatically upgrades the staging cluster to an M60",
      "Atlas merges the snapshot documents with existing staging documents without overwriting anything",
      "Existing data on the target staging cluster is overwritten with the snapshot data, and the cluster is briefly unavailable while nodes sync/replace storage",
      "Restore only works if you first delete the staging cluster and recreate it with a different name"
    ],
    "correct": 2,
    "explanation": "Why C: Restoring a Cloud Backup snapshot to an existing target cluster replaces all data on that target cluster with the snapshot state and incurs temporary unavailability while Atlas provisions and attaches the restored volumes."
  },
  {
    "id": 54,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "Your team wants to query JSON and Parquet files sitting in an AWS S3 data lake alongside live operational collections in your Atlas M30 cluster using a single MongoDB aggregation pipeline.",
    "prompt": "Which Atlas service enables unified querying across live Atlas clusters and cloud object storage?",
    "options": [
      "Atlas Data Federation",
      "Atlas Search",
      "Atlas Charts",
      "Atlas VPC Peering"
    ],
    "correct": 0,
    "explanation": "Why A: Atlas Data Federation lets you query, transform, and join data across live Atlas clusters, Online Archives, and cloud object storage (AWS S3, Azure Blob, GCS) using standard MongoDB Query Language (MQL) and aggregation pipelines."
  },
  {
    "id": 55,
    "domain": "Database Backup, Recovery & Data Resilience",
    "situation": "While reviewing a cluster's Cloud Backup Policy, you notice the team configured hourly snapshots retained for 2 days, daily snapshots retained for 7 days, weekly snapshots for 4 weeks, and monthly snapshots for 12 months. You need to capture an extra snapshot right before a risky schema migration.",
    "prompt": "How should you take an immediate snapshot without altering the recurring backup schedule?",
    "options": [
      "Edit the hourly policy to run every 5 minutes and revert it afterward",
      "Run `rs.freeze()` on the primary",
      "Pause and resume the cluster to force a snapshot",
      "Trigger an On-Demand Snapshot from the cluster's Backup tab (or via Atlas CLI/API) with its own retention period"
    ],
    "correct": 3,
    "explanation": "Why D: Atlas allows Project Owners/Backup Admins to trigger On-Demand Snapshots at any time (via UI, CLI, or API) with an explicit retention duration, without modifying the recurring backup policy."
  },
  {
    "domain": "Database Backup, Recovery & Data Resilience",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "Your SaaS platform accumulates 2 TB of audit events per year. Recent events (last 90 days) need low-latency operational queries, while older events must remain queryable for 5 years at minimal storage cost.",
    "prompt": "Which TWO statements about Atlas Online Archive are correct?",
    "options": [
      "Online Archive automatically moves aged documents matching your date or custom filter rule from hot cluster SSD storage to low-cost cloud object storage",
      "Online Archive permanently deletes documents after 90 days, behaving identically to a MongoDB TTL index",
      "Applications can query both live cluster data and archived data seamlessly through a single Atlas Data Federation connection string",
      "Online Archive requires shutting down the Atlas cluster during each archiving run"
    ],
    "correct": [
      0,
      2
    ],
    "explanation": "Why A & C: Atlas Online Archive tiers older documents off hot SSDs to cloud object storage automatically without cluster downtime, and Atlas Data Federation provides a unified endpoint to query live + archived data together. Unlike TTL indexes, Online Archive preserves data rather than deleting it.",
    "id": 56
  },
  {
    "id": 57,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "Your Atlas Monitoring dashboard triggers a `Query Targeting: Scanned Objects / Returned has gone above 1000` alert on your production M40 cluster, and CPU utilization jumps from 25% to 90%.",
    "prompt": "What does a high `Scanned Objects / Returned` ratio indicate, and where in Atlas should you look first to fix it?",
    "options": [
      "The cluster is running out of disk space; enable Storage Auto-Scaling",
      "Queries are scanning far more documents than they return (typically due to missing or unselective indexes / `COLLSCAN`); inspect the Performance Advisor and Query Profiler to create appropriate indexes",
      "The replica set oplog is too large; shrink the oplog size",
      "Too many TLS handshakes are occurring; disable TLS"
    ],
    "correct": 1,
    "explanation": "Why B: A high `Scanned Objects / Returned` ratio means MongoDB is examining thousands of documents for every document returned—a classic symptom of collection scans (`COLLSCAN`) or poorly selective indexes. Checking Atlas Performance Advisor and Query Profiler identifies the slow queries and recommended indexes."
  },
  {
    "id": 58,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "Your application frequently executes the following query on a 30-million-document `events` collection: `db.events.find({ tenantId: \"acme\", createdAt: { $gte: ISODate(\"2026-01-01\") } }).sort({ priority: -1 })`.",
    "prompt": "Following the MongoDB ESR (Equality, Sort, Range) guideline, which compound index is optimal for this query?",
    "options": [
      "{ createdAt: 1, priority: -1, tenantId: 1 }",
      "Three separate single-field indexes on tenantId, priority, and createdAt",
      "{ priority: -1, createdAt: 1, tenantId: 1 }",
      "{ tenantId: 1, priority: -1, createdAt: 1 }"
    ],
    "correct": 3,
    "explanation": "Why D: The ESR rule orders compound index keys as Equality (`tenantId`), then Sort (`priority`), then Range (`createdAt`). Putting `tenantId` first narrows to the tenant, `priority: -1` provides pre-sorted results (avoiding an expensive in-memory blocking `SORT` stage), and `createdAt` filters the range."
  },
  {
    "id": 59,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "Users report that your production app suddenly froze 2 minutes ago. You want to see live, second-by-second executing operations, active locks, and the hottest collections right now—without waiting for historical metrics to aggregate.",
    "prompt": "Which Atlas tool provides live, real-time visibility into currently running operations and hot namespaces?",
    "options": [
      "Real-Time Performance Panel (RTPP)",
      "Atlas Backup Compliance Policy",
      "Atlas Billing Explorer",
      "Atlas Online Archive"
    ],
    "correct": 0,
    "explanation": "Why A: The Real-Time Performance Panel (RTPP) streams live metrics from your cluster every second—showing currently executing slow operations (with the ability to kill runaway ops), hottest collections by read/write time, network/CPU, and active queues."
  },
  {
    "id": 60,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "You run `explain(\"executionStats\")` on a slow query and observe `stage: \"COLLSCAN\"`, `totalDocsExamined: 1450000`, `nReturned: 12`, and a `SORT` stage with `usedDisk: true`.",
    "prompt": "What do these `executionStats` tell you?",
    "options": [
      "The query used a covered index and performed optimally",
      "The query was blocked by a secondary node election",
      "MongoDB scanned all 1.45 million documents without an index and spilled an in-memory sort to disk because it exceeded the 100 MB memory limit",
      "The WiredTiger cache is corrupt and needs a resync"
    ],
    "correct": 2,
    "explanation": "Why C: `COLLSCAN` means no index was used, forcing MongoDB to scan all 1.45M documents to return just 12. The `SORT` stage with `usedDisk: true` indicates an unindexed blocking sort that exceeded the 100 MB in-memory sort limit and spilled to temporary disk files."
  },
  {
    "id": 61,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "On your M30 cluster's Metrics tab, you notice `Cache Dirty %` repeatedly spiking above 20% and `Cache Eviction` (application threads evicting pages) climbing sharply, accompanied by elevated write latency.",
    "prompt": "What is the root cause of this WiredTiger symptom, and how should you address it?",
    "options": [
      "Disable journaling to reduce cache dirty bytes",
      "Too few client connections are open; increase `maxPoolSize` to 5,000",
      "The cluster needs to be converted to a Global Cluster immediately",
      "The working set and write rate are overwhelming WiredTiger's cache/disk I/O throughput; optimize queries/indexes to shrink working set or scale up the cluster tier (more RAM and higher disk IOPS)"
    ],
    "correct": 3,
    "explanation": "Why D: When WiredTiger's `Cache Dirty %` exceeds 20%, application threads must stall to help evict dirty pages to disk—indicating the working set/write volume exceeds available RAM or disk IOPS. Optimizing indexes/working set or scaling up the cluster tier (RAM + IOPS) resolves the pressure."
  },
  {
    "id": 62,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "Your Atlas Metrics show `Replication Lag` on a secondary node climbing from 1 second to 45 minutes during a massive batch bulk-update job. You also see the `Replication Oplog Window` has dropped to 30 minutes.",
    "prompt": "What serious risk occurs if Replication Lag exceeds the Replication Oplog Window?",
    "options": [
      "The secondary automatically becomes the new primary to catch up",
      "The lagging secondary falls off the oplog and enters RECOVERING state, requiring a full initial resync from another member",
      "Atlas automatically deletes the primary's oplog",
      "Nothing happens; MongoDB automatically expands the oplog retroactively"
    ],
    "correct": 1,
    "explanation": "Why B: If a secondary falls further behind than the primary's oplog window, the oplog entries it needs have already been overwritten. The secondary goes stale (`RECOVERING`) and cannot catch up without a full initial resync. Increasing the minimum oplog retention window and throttling bulk writes prevents this."
  },
  {
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "You run `explain(\"executionStats\")` on two different queries against your production `products` collection to verify whether your new indexes are working efficiently.",
    "prompt": "Which TWO indicators in `explain(\"executionStats\")` confirm an efficient, well-indexed query?",
    "options": [
      "`totalDocsExamined` is 500,000 while `nReturned` is 5",
      "A blocking `SORT` stage with `usedDisk: true`",
      "`winningPlan` uses an `IXSCAN` stage instead of `COLLSCAN`",
      "`totalDocsExamined` is close to `nReturned` (or `totalDocsExamined: 0` for a covered query using `PROJECTION_COVERED`)"
    ],
    "correct": [
      2,
      3
    ],
    "explanation": "Why C & D: An `IXSCAN` stage with `totalDocsExamined` close to `nReturned` (or `0` for a covered query answered purely from the index) proves high index selectivity. Examining 500k docs to return 5 indicates an unselective scan, and `SORT` with `usedDisk: true` indicates an expensive unindexed sort spilling to disk.",
    "id": 63
  },
  {
    "id": 64,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "After deploying a new serverless AWS Lambda function that connects to your Atlas M10 cluster, you receive a `Connections % of Configured Limit` alert at 95%, and new requests start failing with connection errors.",
    "prompt": "What is the most likely cause and proper fix for connection exhaustion on Atlas?",
    "options": [
      "Enable VPC Peering, which removes all connection limits",
      "Atlas M10 clusters only allow 10 concurrent connections total",
      "Each Lambda invocation is creating a new `MongoClient` instead of reusing a cached client/connection pool across invocations; reuse the client outside the handler and tune `maxPoolSize` (or scale tier)",
      "Switch from `mongodb+srv://` to individual node hostnames"
    ],
    "correct": 2,
    "explanation": "Why C: Each Atlas cluster tier has a maximum connection limit (e.g., 1,500 on M10). Creating a fresh `MongoClient` inside every serverless invocation rapidly exhausts connections. Reusing the `MongoClient` across warm invocations and setting an appropriate `maxPoolSize` fixes connection storms."
  },
  {
    "id": 65,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "Your SRE team uses PagerDuty for on-call paging and Datadog for centralized infrastructure dashboards. They want MongoDB Atlas alerts and metrics integrated into both tools.",
    "prompt": "How does MongoDB Atlas support external observability and alerting workflows?",
    "options": [
      "Atlas provides built-in Third-Party Integrations for PagerDuty, Datadog, Slack, Opsgenie, Prometheus, Microsoft Teams, and custom Webhooks at the Project level",
      "Atlas only sends email alerts; SREs must write custom scrapers",
      "You must install a third-party agent via SSH onto the Atlas database nodes",
      "External integrations are only available on self-managed Ops Manager"
    ],
    "correct": 0,
    "explanation": "Why A: Atlas natively supports Project-level Integrations for PagerDuty, Datadog, Prometheus, Slack, Opsgenie, Microsoft Teams, VictorOps, and generic Webhooks—no SSH access or manual agent installation on Atlas nodes is needed (or possible)."
  },
  {
    "id": 66,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "You need to investigate a subtle driver timeout and election event that occurred 6 hours ago on your M30 cluster by inspecting the raw `mongod` server log lines.",
    "prompt": "How do you retrieve raw MongoDB server logs in Atlas?",
    "options": [
      "SSH into the primary EC2 instance and run `tail -f /var/log/mongodb/mongod.log`",
      "Run `db.adminCommand({ getLog: \"all\" })` to export the past 30 days of logs",
      "Download `mongodb.gz` logs from the Atlas UI (Cluster -> Download Logs), via the Atlas CLI (`atlas logs download`), or via the Atlas Admin API",
      "Raw `mongod` logs are not accessible in MongoDB Atlas"
    ],
    "correct": 2,
    "explanation": "Why C: Atlas is a fully managed service with no SSH access to underlying hosts. Administrators retrieve compressed `mongod` logs (`mongodb.gz`) and audit logs (`mongodb-audit-log.gz`) via the Atlas UI, Atlas CLI (`atlas logs download`), or Atlas Admin API (retained for up to 30 days)."
  },
  {
    "id": 67,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "In the Atlas Performance Advisor, you see a recommendation to drop 4 unused indexes on a write-heavy `transactions` collection, alongside a recommendation to create 1 new compound index.",
    "prompt": "Why is dropping unused or redundant indexes important for MongoDB Atlas performance?",
    "options": [
      "Every additional index consumes WiredTiger RAM and disk space and adds write overhead on every insert, update, and delete",
      "Unused indexes prevent `mongod` from starting after a maintenance window",
      "MongoDB only allows a maximum of 3 indexes per collection",
      "Unused indexes disable Atlas Cloud Backup"
    ],
    "correct": 0,
    "explanation": "Why A: Every index must be maintained on every write operation and competes for WiredTiger cache RAM and disk storage. Removing unused and redundant indexes (as flagged by the Performance Advisor) reduces write amplification and frees RAM for active working sets."
  },
  {
    "id": 68,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "During peak traffic on an M40 cluster, you observe `Disk Queue Depth` rising above 10, `Disk IOPS` pegged at the provisioned ceiling, and `Disk Read/Write Latency` spiking, while CPU utilization stays low at 20%.",
    "prompt": "What does this metric pattern indicate, and what is the most direct mitigation?",
    "options": [
      "The cluster is CPU-bound; rewrite JavaScript code in the app",
      "The cluster's IP Access List is throttling disk throughput",
      "The cluster has too many read-only nodes",
      "The cluster is I/O-bound (storage bottleneck); reduce disk reads via better indexing/working-set fit, or increase provisioned IOPS / upgrade the cluster tier for more RAM and storage throughput"
    ],
    "correct": 3,
    "explanation": "Why D: High Disk Queue Depth, saturated IOPS, and high disk latency with low CPU is the textbook signature of an I/O bottleneck—typically caused by frequent cache misses or heavy writes exceeding provisioned IOPS. Improving index selectivity (to fit the working set in RAM) or increasing provisioned IOPS / scaling up the tier resolves it."
  },
  {
    "id": 69,
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "situation": "You want to know which queries are running slower than 100 ms on your M30 cluster over the past 24 hours, along with their exact query shapes, execution times, and `docsExamined` counts, without manually enabling `db.setProfilingLevel(2)` (which can hurt performance).",
    "prompt": "Which Atlas tool inspects slow operations automatically from server logs with minimal overhead?",
    "options": [
      "Atlas Data Explorer",
      "Atlas Query Profiler",
      "Atlas Charts",
      "Atlas Network Peering Inspector"
    ],
    "correct": 1,
    "explanation": "Why B: The Atlas Query Profiler parses slow operation entries (default >100 ms) from the cluster's MongoDB logs and visualizes them by execution time, operation type, namespace, and examined/returned ratio—avoiding the overhead of profiling every operation at level 2."
  },
  {
    "domain": "Monitoring, Performance Tuning & Troubleshooting",
    "multiSelect": true,
    "selectCount": 2,
    "situation": "As an Atlas Administrator, you want proactive visibility into slow queries, unused indexes, and sudden operational incidents across your production project.",
    "prompt": "Which TWO Atlas monitoring features provide actionable index recommendations and real-time operational alerting?",
    "options": [
      "Atlas Live Migration, which sends real-time CPU alerts to Slack",
      "Atlas Performance Advisor, which analyzes slow queries to suggest new indexes and flags redundant or unused indexes to drop",
      "Atlas Project Alerts with third-party integrations (such as PagerDuty, Slack, or Datadog) triggered on metrics like CPU, Query Targeting, Disk Queue Depth, and Replication Lag",
      "Atlas Termination Protection, which automatically creates missing compound indexes"
    ],
    "correct": [
      1,
      2
    ],
    "explanation": "Why B & C: Performance Advisor automatically surfaces index creation and drop recommendations based on slow query logs, while Atlas Alerts + Integrations notify on-call teams when resource or query-targeting thresholds are breached. Live Migration is for data migration, and Termination Protection prevents accidental cluster deletion.",
    "id": 70
  }
];
