window.DECISION_CARDS = [
  {
    domain: "Atlas Fundamentals",
    title: "Cluster Tiers: M0 / Flex vs. M10+ Dedicated",
    points: [
      "<strong>M0 Free &amp; Flex:</strong> Shared infrastructure for learning, prototyping, and lightweight dev workloads.",
      "<strong>M10+ Dedicated:</strong> Dedicated RAM/vCPU, VPC/VNet Peering, Private Endpoints, Cloud Backup + PITR, Custom Maintenance Windows, Auditing, and Multi-Cloud.",
      "<strong>Scale-up rule:</strong> Production workloads needing network isolation or automated backups always start at M10+."
    ],
    example: "Exam trap: You do NOT need M30 for VPC Peering or Cloud Backup—M10 Dedicated already unlocks them."
  },
  {
    domain: "Atlas Fundamentals",
    title: "Node Types: Electable, Read-Only & Analytics",
    points: [
      "<strong>Electable Nodes:</strong> Vote in elections and can become Primary. Always deploy an odd number of voting members.",
      "<strong>Read-Only Nodes:</strong> Replicate data to remote regions for low-latency local reads; never vote or become Primary.",
      "<strong>Analytics Nodes:</strong> Dedicated non-electable nodes that isolate heavy BI/aggregation workloads via <code>readPreferenceTags=nodeType:ANALYTICS</code>."
    ],
    example: "Exam trap: Do not raise a secondary's priority to isolate BI traffic—that makes it MORE likely to become Primary. Use Analytics Nodes."
  },
  {
    domain: "Atlas Fundamentals",
    title: "Multi-Region High Availability & Elections",
    points: [
      "<strong>Majority rule:</strong> A replica set needs a strict majority (&gt;50%) of voting members online to elect a Primary.",
      "<strong>Regional survival:</strong> Surviving a full region outage automatically requires at least <strong>3 regions</strong> where no single region holds a majority (e.g., 1-1-1 or 2-2-1).",
      "<strong>2-region limit:</strong> A 2-region topology (e.g., 2-1) loses automatic failover if the 2-node region fails."
    ],
    example: "Exam trap: 3 nodes across 3 Availability Zones in ONE region survives an AZ outage, not a full region outage."
  },
  {
    domain: "Atlas Fundamentals",
    title: "Sharding & Global Clusters",
    points: [
      "<strong>Shard Key essentials:</strong> High cardinality, even write distribution (non-monotonic), and alignment with common query predicates.",
      "<strong>Avoid monotonic keys:</strong> Timestamps or raw ObjectIds funnel all inserts to a single shard (write hotspot).",
      "<strong>Global Clusters (Zone Sharding):</strong> Pin regional data (e.g., EU vs. US) to local shards for GDPR/data sovereignty."
    ],
    example: "Exam trap: A Multi-Region Replica Set copies ALL data to every region—it does NOT satisfy data residency. Use Global Clusters."
  },
  {
    domain: "Atlas Administration",
    title: "Atlas Users vs. Database Users & Hierarchy",
    points: [
      "<strong>Organization:</strong> Top-level billing, Federated Auth (SSO), and Team management boundary.",
      "<strong>Project:</strong> Isolation boundary for Clusters, IP Access Lists, VPC Peering, Alerts, and Database Users.",
      "<strong>Separation of planes:</strong> Atlas Users manage the control plane (UI/API); Database Users authenticate to MongoDB data via drivers/<code>mongosh</code>."
    ],
    example: "Exam trap: Never create an Atlas Project User for an application service—create a least-privilege Database User instead."
  },
  {
    domain: "Atlas Administration",
    title: "Auto-Scaling, Maintenance & Safeguards",
    points: [
      "<strong>Compute Auto-Scaling:</strong> Rolling, zero-downtime scale-up (and optional scale-down) within configured min/max tier bounds.",
      "<strong>Storage Auto-Scaling:</strong> Expands disk automatically at 90% usage; <strong>never</strong> automatically shrinks storage.",
      "<strong>Maintenance Deferral:</strong> Defer scheduled maintenance by 1 week at a time, up to <strong>2 consecutive times</strong>.",
      "<strong>Termination Protection:</strong> Blocks accidental cluster deletion via UI, CLI, API, or Terraform until explicitly disabled."
    ],
    example: "Exam trap: Pausing an M10+ cluster stops compute billing, but Atlas automatically resumes it after 30 days for patching."
  },
  {
    domain: "Atlas Administration",
    title: "Upgrades & Live Migration",
    points: [
      "<strong>Rolling Upgrades:</strong> Atlas upgrades secondaries first, steps down the primary, then upgrades the former primary to minimize downtime.",
      "<strong>Sequential Major Versions:</strong> Major upgrades must go one version at a time (e.g., 6.0 &rarr; 7.0 &rarr; 8.0); you cannot skip major versions.",
      "<strong>Live Migration:</strong> Performs initial sync + continuous oplog tailing for near-zero cutover downtime vs. offline <code>mongodump</code>/<code>mongorestore</code>."
    ],
    example: "Exam trap: Always verify driver compatibility and Feature Compatibility Version (FCV) before upgrading major versions."
  },
  {
    domain: "Security & Networking",
    title: "VPC Peering vs. Private Endpoints",
    points: [
      "<strong>IP Access List:</strong> Default-deny firewall; avoid <code>0.0.0.0/0</code> in production and use temporary expiring entries for ad-hoc access.",
      "<strong>VPC/VNet Peering:</strong> Private traffic, but requires <strong>non-overlapping CIDR blocks</strong> and route table management.",
      "<strong>Private Endpoints (PrivateLink / PSC):</strong> Unidirectional private connectivity over cloud backbone; supports <strong>overlapping CIDRs</strong> and multi-account scale."
    ],
    example: "Exam trap: Whenever a scenario mentions overlapping CIDR ranges or strict unidirectional private access, choose Private Endpoints."
  },
  {
    domain: "Security & Networking",
    title: "Encryption: Transit, At Rest (BYOK) & Queryable",
    points: [
      "<strong>In Transit:</strong> TLS is enforced by default on all Atlas connections (configurable minimum TLS version).",
      "<strong>At Rest + BYOK:</strong> Customer Key Management (AWS KMS, Azure Key Vault, GCP KMS) gives you master key control & revocation.",
      "<strong>CSFLE / Queryable Encryption:</strong> Encrypts sensitive fields on the <strong>client side</strong> before leaving the app—even DBAs and cloud admins cannot see plaintext."
    ],
    example: "Exam trap: BYOK / Encryption at Rest does NOT hide plaintext from privileged DBAs reading through MongoDB. Use Queryable Encryption / CSFLE."
  },
  {
    domain: "Security & Networking",
    title: "Authentication, Custom Roles & Auditing",
    points: [
      "<strong>Passwordless Auth:</strong> Use AWS IAM (<code>MONGODB-AWS</code>), X.509 certificates, or OIDC Workload Identity to avoid static passwords.",
      "<strong>Custom Database Roles:</strong> Required for collection-level least privilege (e.g., <code>find</code> on <code>sales.orders</code> only).",
      "<strong>Database Auditing:</strong> Captures DDL/auth events on M10+; always apply a custom JSON audit filter to avoid high-volume CRUD overhead."
    ],
    example: "Exam trap: The Atlas Activity Feed only logs control-plane events (UI/API), NOT database queries or failed DB logins."
  },
  {
    domain: "Backup & Resilience",
    title: "Cloud Backup, PITR & Backup Compliance",
    points: [
      "<strong>Cloud Backup Snapshots (M10+):</strong> Point-in-time snapshot recovery (hourly/daily/weekly/monthly) + On-Demand snapshots.",
      "<strong>Continuous Cloud Backup (PITR):</strong> Replays oplog slices on top of snapshots for sub-minute RPO recovery to any second.",
      "<strong>Cross-Region Snapshot Copy:</strong> Protects backups against a full cloud-region outage.",
      "<strong>Backup Compliance Policy:</strong> Prevents deletion or weakening of backup retention—even by Org/Project Owners."
    ],
    example: "Exam trap: Restoring a snapshot overwrites the entire target cluster. For a single dropped collection, restore to a temporary cluster first."
  },
  {
    domain: "Backup & Resilience",
    title: "Online Archive, Data Federation & S3 Export",
    points: [
      "<strong>Online Archive:</strong> Automatically tiers cold data off SSDs to cloud object storage while keeping it queryable.",
      "<strong>TTL Indexes:</strong> Permanently <strong>delete</strong> expired documents—never use TTL when data must be retained.",
      "<strong>Data Federation:</strong> Queries across live Atlas clusters, Online Archives, and S3/GCS/Azure Blob in one MQL pipeline.",
      "<strong>Snapshot Export to S3:</strong> Exports backup snapshots to your own S3 bucket for multi-year compliance archival."
    ],
    example: "Exam trap: Online Archive = hot-to-cold queryable tiering; S3 Snapshot Export = long-term archival of backup snapshots."
  },
  {
    domain: "Monitoring & Tuning",
    title: "ESR Rule, Query Targeting & Explain Plans",
    points: [
      "<strong>ESR Compound Index Order:</strong> <strong>E</strong>quality &rarr; <strong>S</strong>ort &rarr; <strong>R</strong>ange to avoid blocking in-memory <code>SORT</code> stages (100 MB limit).",
      "<strong>Query Targeting Alert:</strong> High <code>Scanned Objects / Returned</code> signals <code>COLLSCAN</code> or unselective indexes.",
      "<strong>Atlas Tools:</strong> Use <strong>Query Profiler</strong> for slow queries (&gt;100 ms), <strong>Performance Advisor</strong> for index suggestions &amp; unused index cleanup, and <strong>RTPP</strong> for live ops."
    ],
    example: "Exam trap: Every extra index slows down writes and consumes WiredTiger RAM—always drop unused/redundant indexes."
  },
  {
    domain: "Monitoring & Tuning",
    title: "Troubleshooting Cache, Disk I/O, Oplog & Connections",
    points: [
      "<strong>WiredTiger Cache Pressure:</strong> <code>Cache Dirty % &gt; 20%</code> + app-thread eviction = working set/writes exceed RAM or IOPS.",
      "<strong>I/O Bottleneck:</strong> High Disk Queue Depth + saturated IOPS + low CPU = add indexes or increase IOPS/tier.",
      "<strong>Oplog Window vs. Lag:</strong> If Replication Lag exceeds the Oplog Window, the secondary goes stale and requires a full resync.",
      "<strong>Connections Exhaustion:</strong> Reuse <code>MongoClient</code> pools (especially in serverless) and tune <code>maxPoolSize</code>."
    ],
    example: "Exam trap: You cannot SSH into Atlas nodes to read logs—download <code>mongodb.gz</code> via the Atlas UI, Atlas CLI, or Admin API."
  }
];
