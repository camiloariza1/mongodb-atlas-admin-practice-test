window.EXAM_DOMAINS = [
  "MongoDB Architecture and Core Operations",
  "Cluster Reliability and Data Resilience",
  "Indexing and Query Performance",
  "Sharding Strategies and Scalable Deployments",
  "Performance Monitoring and Tuning",
  "Security, Networking, and Encryption"
];

window.QUESTIONS = [
  {
    "id": 1,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "",
    "prompt": "What is the function of the `$sort` stage in an aggregation pipeline?",
    "options": [
      "Groups input documents by a key expression and applies accumulators",
      "Skips a specified number of documents before passing the rest to the next stage",
      "Orders documents by one or more fields in ascending or descending order",
      "Joins documents from another collection into each input document"
    ],
    "correct": 2,
    "explanation": "Why C: The `$sort` stage orders input documents by one or more specified fields in ascending (`1`) or descending (`-1`) order. It does not group documents (`$group`), skip documents (`$skip`), or join collections (`$lookup`)."
  },
  {
    "id": 2,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A MongoDB developer needs to build a pipeline that returns the three highest-grossing products in the \"electronics\" category. The `products` collection includes `category` and `revenue` fields.",
    "prompt": "Which pipeline stage order should the developer use to return the three highest-grossing electronics products?",
    "options": [
      "`$limit -> $sort -> $match`",
      "`$match -> $limit -> $sort`",
      "`$match -> $sort -> $limit`",
      "`$sort -> $match -> $limit`"
    ],
    "correct": 2,
    "explanation": "Why C: Filter first to the `electronics` category with `$match`, then order by `revenue` descending with `$sort`, then keep only the top three with `$limit`. Limiting or sorting before filtering can discard or include the wrong products."
  },
  {
    "id": 3,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A MongoDB developer is building a pipeline to count the number of individual sales above a threshold.\n\nThe pipeline is:",
    "prompt": "The result is an empty array.\n\nWhat change should be made to get the expected result?",
    "code": "db.sales.aggregate([\n  {\n    $group: {\n      _id: \"$category\",\n      count: { $sum: 1 }\n    }\n  },\n  {\n    $match: {\n      amount: { $gt: 100 }\n    }\n  },\n  {\n    $sort: {\n      count: -1\n    }\n  }\n])",
    "options": [
      "Add a `$limit` stage before `$group`",
      "Place `$match` before `$group`",
      "Place `$match` after `$sort`",
      "Place `$sort` before `$group`"
    ],
    "correct": 1,
    "explanation": "Why B: After `$group`, the output documents contain only `_id` and `count`; the original `amount` field is gone, so `$match: { amount: { $gt: 100 } }` matches nothing. Move the `$match` on `amount` before `$group` so only qualifying sales are counted."
  },
  {
    "id": 4,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A team is building an aggregation pipeline with these stages in order: `$unwind` on a `tags` array field, `$group` to count documents per tag in a field named count, and `$match` to keep tags where count is greater than 100.\n\nA team member moves `$match` to between `$unwind` and `$group` to improve performance.",
    "prompt": "What happens when the pipeline runs?",
    "options": [
      "The pipeline returns the same results.",
      "The pipeline returns partial results.",
      "The pipeline returns no results.",
      "The pipeline fails with a query error."
    ],
    "correct": 2,
    "explanation": "Why C: Before `$group` computes `count`, the documents do not have a `count` field. Filtering on `count > 100` before grouping therefore rejects every document, so the pipeline returns no results."
  },
  {
    "id": 5,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A MongoDB developer is managing a `sessions` collection and needs to retrieve all sessions that began before January 1, 2025. Each document in the `sessions` collection has a `startedAt` date field.",
    "prompt": "Which filter should the developer use to find the sessions?",
    "options": [
      "`{ startedAt: { $gte: ISODate(\"2025-01-01\") } }`",
      "`{ startedAt: { $lte: ISODate(\"2025-01-01\") } }`",
      "`{ startedAt: { $gt: ISODate(\"2025-01-01\") } }`",
      "`{ startedAt: { $lt: ISODate(\"2025-01-01\") } }`"
    ],
    "correct": 3,
    "explanation": "Why D: “Before January 1, 2025” means strictly earlier than that date, so use `$lt`. `$lte` would include exactly midnight on January 1, and `$gt`/`$gte` would return sessions on or after that date."
  },
  {
    "id": 6,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A MongoDB developer needs to retrieve all documents from the `employees` collection where the salary is equal to or greater than $150,000.",
    "prompt": "Which comparison operator should the developer use to include them?",
    "options": [
      "`$gte`",
      "`$lte`",
      "`$lt`",
      "`$gt`"
    ],
    "correct": 0,
    "explanation": "Why A: `$gte` means greater than or equal to, so it includes salaries equal to $150,000. `$gt` would exclude equal salaries, while `$lte` and `$lt` select lower values."
  },
  {
    "id": 7,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A developer models an e-commerce application in MongoDB. Each order document needs to store line item data. Line items are only ever displayed with the order they belong to and are never queried independently. The number of line items per order is small and bounded.",
    "prompt": "Which data modeling approach should the developer use?",
    "options": [
      "Store each line item as a top-level field with a numeric suffix (for example, `item1`, `item2`).",
      "Store line items in a separate collection and reference them by order `_id`.",
      "Embed only the five most recent line items and store older ones in a separate collection.",
      "Embed line items as an array within each order document."
    ],
    "correct": 3,
    "explanation": "Why D: Line items are small, bounded, and only read together with their order, which is the classic one-to-few embedding pattern. Embedding them as an array keeps reads to one document and avoids unnecessary references/joins."
  },
  {
    "id": 8,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A developer embeds a full user profile document inside every order document in an orders collection. The user profile includes name, email, and shipping address. After deployment, the team realizes that updating a user's email requires finding and updating every order document for that user.",
    "prompt": "What does this situation demonstrate about the trade-off of embedding?",
    "options": [
      "Embedding unbounded data risks exceeding the 16MB document size limit.",
      "Embedding data that changes independently across many documents creates update complexity.",
      "Embedding related data always requires a `$lookup` to retrieve it in a single query.",
      "Embedding is only appropriate when the embedded data has a one-to-one relationship."
    ],
    "correct": 1,
    "explanation": "Why B: When a subdocument changes independently across many parent documents, duplicating it forces many updates and risks inconsistency. Embedding is a trade-off between fast single-document reads and update complexity; it is not always the right choice."
  },
  {
    "id": 9,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A developer is querying an `events` collection to display event records in an application. Each document contains a large `rawPayload` field that the application never uses. The application needs every other field returned, and the developer wants to reduce the amount of data sent over the network.",
    "prompt": "Which projection should the developer use?",
    "options": [
      "`{ rawPayload: { $exists: false } }`",
      "`{ rawPayload: 0, <otherFields>: 1 }`",
      "`{ _id: 0, rawPayload: 0 }`",
      "`{ rawPayload: 0 }`"
    ],
    "correct": 3,
    "explanation": "Why D: An exclusion projection `{ rawPayload: 0 }` returns every field except `rawPayload` (including `_id`). You cannot mix exclusion and inclusion in one projection (aside from `_id`), so option B is invalid, and option C would exclude `_id` as well."
  },
  {
    "id": 10,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A MongoDB developer manages a collection named `products`. Each document in the collection has fields: 'price', 'inStock', 'category, and 'description'. The developer needs to update the 'price' to 29.99 and 'inStock' to true in a single document. The `category` and `description` fields must remain unchanged.",
    "prompt": "Which update operator should the developer use to change only those two fields?",
    "options": [
      "`$push`",
      "`$setOnInsert`",
      "`$set`",
      "`$inc`"
    ],
    "correct": 2,
    "explanation": "Why C: `$set` assigns the specified fields (`price`, `inStock`) without touching other fields in the document. `$push` adds array elements, `$inc` increments numbers, and `$setOnInsert` only applies during an upsert insert."
  },
  {
    "id": 11,
    "domain": "MongoDB Architecture and Core Operations",
    "situation": "A developer is changing `address.city` to \"Austin\" in a `customers` document. Other fields in the embedded `address` document must remain unchanged.",
    "prompt": "Which update document should the developer use?",
    "options": [
      "`{ $push: { \"address.city\": \"Austin\" } }`",
      "`{ $push: { address: { city: \"Austin\" } } }`",
      "`{ $set: { address: { city: \"Austin\" } } }`",
      "`{ $set: { \"address.city\": \"Austin\" } }`"
    ],
    "correct": 3,
    "explanation": "Why D: Use dot notation in `$set` to update only the nested `city` field while preserving the rest of the embedded `address` document. Assigning the whole `address` object would replace the entire subdocument."
  },
  {
    "id": 12,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "A MongoDB Atlas administrator needs to set up a backup strategy for an M0 cluster.",
    "prompt": "Which steps should the administrator take to accomplish this goal?",
    "options": [
      "Access cluster settings, and toggle the Cloud Backups button.",
      "Install, and leverage MongoDB Database Tools for a manual backup strategy.",
      "Navigate to the project's Backup section, and choose the preferred backup strategy.",
      "Go to the Online Archive, and toggle the Continuous Cloud Backup button."
    ],
    "correct": 1,
    "explanation": "Why B: M0 free/shared clusters do not support Atlas Cloud Backup snapshots. Use MongoDB Database Tools (`mongodump`/`mongorestore`) to take and restore manual backups of an M0 cluster."
  },
  {
    "id": 13,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "A MongoDB Atlas administrator needs to improve the speed of an application. Queries are taking twice the time they usually took a few months ago, and more users are using the application. The administrator needs to ensure that the cluster tier is properly sized.",
    "prompt": "What metrics should the administrator check to confirm?",
    "options": [
      "Oplog GB/Hour and DB Storage",
      "Normalized Process CPU and RAM memory",
      "Replication Oplog Window and Normalized Process CPU",
      "Memory and Connections"
    ],
    "correct": 1,
    "explanation": "Why B: To judge whether the cluster tier is properly sized for growing load, check resource saturation metrics such as Normalized Process CPU and RAM memory. Replication/oplog metrics do not tell you whether compute capacity is exhausted."
  },
  {
    "id": 14,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "A MongoDB Atlas administrator is monitoring scheduled backups of a company's database system hosted on MongoDB Atlas. The administrator finds that backups have stopped producing snapshots, but no individual job reports a failure.",
    "prompt": "Which alert condition should the administrator configure to detect this failure?",
    "options": [
      "Backup restore failed",
      "Replication Headroom",
      "Last snapshot too old",
      "Backup restore succeeded"
    ],
    "correct": 2,
    "explanation": "Why C: The `Last Snapshot Too Old` alert condition fires when a cluster's latest successful snapshot is older than expected, even if no individual job reported an error. It is designed to catch stalled snapshot production."
  },
  {
    "id": 15,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "A MongoDB Atlas cluster has Cloud Backup enabled. Atlas triggers a \"Fallback snapshot taken\" alert for the cluster.",
    "prompt": "What does this alert indicate?",
    "options": [
      "A scheduled snapshot failed, and Atlas took a replacement snapshot.",
      "A scheduled snapshot succeeded, and Atlas took a duplicate snapshot.",
      "A scheduled snapshot succeeded, and Atlas copied it to another region.",
      "A scheduled snapshot failed, and Atlas waited for the next scheduled snapshot."
    ],
    "correct": 0,
    "explanation": "Why A: A `Fallback snapshot taken` alert means a scheduled snapshot failed, so Atlas took a replacement fallback snapshot to keep recovery coverage in place. It is a warning to investigate the failed scheduled snapshot, not a success message."
  },
  {
    "id": 16,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "",
    "prompt": "What action should the administrator perform to keep backups available if the region of a cluster fails?",
    "options": [
      "Add read-only nodes to the cluster",
      "Increase the snapshot frequency",
      "Enable the cluster journal",
      "Copy snapshots to another region"
    ],
    "correct": 3,
    "explanation": "Why D: Copying snapshots to additional regions gives you backup copies outside the cluster's region. If one region fails, you can restore from a copy stored in a surviving region; read-only nodes or more frequent snapshots in the same region do not provide that protection."
  },
  {
    "id": 17,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "",
    "prompt": "Which role is required to enable a Backup Compliance Policy for a project?",
    "options": [
      "Project Read Only",
      "Project Cluster Manager",
      "Project Owner",
      "Project Data Access Admin"
    ],
    "correct": 2,
    "explanation": "Why C: Enabling or disabling a Backup Compliance Policy requires the `Project Owner` role (organization owners also have this ability). Less-privileged project roles such as Cluster Manager or Read Only cannot change this compliance setting."
  },
  {
    "id": 18,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "",
    "prompt": "How does enabling a Backup Compliance Policy in Atlas protect backup data?",
    "options": [
      "By increasing snapshot frequency automatically",
      "By protecting snapshots from deletion before retention ends",
      "By encrypting snapshots with customer keys",
      "By copying snapshots to another region"
    ],
    "correct": 1,
    "explanation": "Why B: A Backup Compliance Policy locks retention requirements: snapshots cannot be deleted or have their retention shortened before the configured retention period ends. It protects backup data from accidental or malicious deletion, not from encryption or deletion after the retention window."
  },
  {
    "id": 19,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "A MongoDB Atlas administrator is managing a cluster with all nodes in one region. The cluster must elect a new primary automatically if any one region becomes unavailable.",
    "prompt": "Which topology should the administrator deploy to meet this requirement?",
    "options": [
      "Seven nodes across two regions",
      "Five nodes across two regions",
      "Three nodes across availability zones in one region",
      "Three nodes across three regions"
    ],
    "correct": 3,
    "explanation": "Why D: To survive the loss of any one region, voting nodes must be distributed across at least three regions (for example 1-1-1) so that losing one region still leaves a majority of voting nodes online. With five or seven nodes across only two regions, losing the region containing a majority leaves no quorum; three nodes in one region are all lost together."
  },
  {
    "id": 20,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "An operations team is running a MongoDB Atlas cluster across three cloud regions. An application is reading from and writing to the cluster when one region becomes unreachable.",
    "prompt": "Which Atlas behavior allows the application to keep reading and writing?",
    "options": [
      "Atlas automatically migrates all data to the surviving regions when a region fails.",
      "Atlas elects a new primary from the majority of nodes in the remaining regions.",
      "Atlas pauses write operations and serves reads from a cached snapshot until the region recovers.",
      "Atlas switches to a standalone topology to avoid split-brain during the regional outage."
    ],
    "correct": 1,
    "explanation": "Why B: With nodes in three regions, if one region becomes unreachable, a majority of voting members remains and Atlas elects a new primary from the surviving regions. The cluster continues serving reads and writes instead of migrating data or stopping writes."
  },
  {
    "id": 21,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "",
    "prompt": "If the primary server crashes and a new server is added to a replica set, what is the state of the replica set data once the new server is healthy?",
    "options": [
      "It is determined by the oplog present in the arbiter, if it exists.",
      "It is determined by the last oplog that was acknowledged by the entire replica set, excluding oplog entries with `w: \"majority\"` write concern.",
      "It is determined by the last oplog that was acknowledged by any member of the replica set.",
      "It is determined by the last oplog that was acknowledged by the entire replica set."
    ],
    "correct": 3,
    "explanation": "Why D: The durable state of the replica set is determined by the last oplog entry acknowledged across the replica set; an arbiter stores no data/oplog, and a write acknowledged by only one arbitrary member is not sufficient. Once a new member finishes initial sync it has the current primary's data state."
  },
  {
    "id": 22,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "A company is deploying a new application on MongoDB Atlas. The engineering team wants to minimize operational overhead specifically related to database minor version upgrades and underlying operating system patches.",
    "prompt": "Which MongoDB Atlas feature directly addresses this requirement?",
    "options": [
      "Atlas notifies administrators of available patches but requires manual approval for each update.",
      "Atlas defers all maintenance to the cloud provider and does not manage MongoDB-specific upgrades.",
      "Atlas requires administrators to schedule maintenance windows and apply patches manually using the Atlas CLI.",
      "Atlas automatically handles server maintenance, patching, and version upgrades as part of the managed service."
    ],
    "correct": 3,
    "explanation": "Why D: Atlas is a managed database service: it handles server maintenance, OS patching, and MongoDB minor version upgrades automatically according to the maintenance policy. Administrators do not apply these patches manually."
  },
  {
    "id": 23,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "An Atlas administrator is investigating replication lag that grows during an import and needs to confirm that write volume drives the lag.",
    "prompt": "Which Atlas chart shows the rate of write activity recorded for replication?",
    "options": [
      "Replication Oplog Window",
      "Replication Headroom",
      "Replication Lag",
      "Oplog GB/Hour"
    ],
    "correct": 3,
    "explanation": "Why D: `Oplog GB/Hour` charts the rate at which oplog data is generated/replicated per hour. A spike during an import shows that high write volume is driving replication activity and lag; Replication Lag shows the delay, while Oplog Window shows how much time the oplog retains."
  },
  {
    "id": 24,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "",
    "prompt": "What is automatic failover in MongoDB Atlas?",
    "options": [
      "Redirection of reads to a cached copy when a node fails",
      "Election of a new primary node when the current primary becomes unavailable",
      "Restoration of data from a snapshot when a node fails",
      "Migration of data to a larger cluster tier when storage runs low"
    ],
    "correct": 1,
    "explanation": "Why B: Automatic failover is the replica set's election of a new primary when the current primary becomes unavailable, keeping the cluster available without manual intervention. It is not snapshot restoration or tier migration."
  },
  {
    "id": 25,
    "domain": "Cluster Reliability and Data Resilience",
    "situation": "",
    "prompt": "Which process selects a new primary node during failover in an Atlas cluster?",
    "options": [
      "A selection by the `mongos` router",
      "A manual promotion by the Atlas administrator",
      "An election among the voting replica set members",
      "An assignment by the config server replica set"
    ],
    "correct": 2,
    "explanation": "Why C: Replica set elections are held among the voting members of the replica set; a majority elects a new primary. `mongos` routers route client traffic but do not choose the primary."
  },
  {
    "id": 26,
    "domain": "Indexing and Query Performance",
    "situation": "A developer is maintaining an `orders` collection with the index `{ customerId: 1, orderDate: 1 }`. The application sorts all orders by `orderDate` descending, then by `customerId` ascending.",
    "prompt": "Which index should the developer create to improve the performance of this sort?",
    "options": [
      "`{ customerId: 1, orderDate: -1 }`",
      "`{ customerId: -1, orderDate: -1 }`",
      "`{ orderDate: 1, customerId: -1 }`",
      "`{ orderDate: 1, customerId: 1 }`"
    ],
    "correct": 2,
    "explanation": "Why C: To support a global sort by `orderDate` descending and then `customerId` ascending, the compound index must match that sort order (or its exact reverse). `{ orderDate: 1, customerId: -1 }` can be scanned in reverse to produce `orderDate: -1, customerId: 1`."
  },
  {
    "id": 27,
    "domain": "Indexing and Query Performance",
    "situation": "A MongoDB engineer is maintaining a `tickets` collection with the index `{ status: 1, assignee: 1, priority: 1 }`.",
    "prompt": "Which filter can use this index without a full collection scan?",
    "options": [
      "`{ priority: 1 }`",
      "`{ assignee: \"team-a\", priority: 1 }`",
      "`{ assignee: \"team-a\" }`",
      "`{ assignee: \"team-a\", status: \"open\" }`"
    ],
    "correct": 3,
    "explanation": "Why D: A compound index can serve a query efficiently when the query uses a leading prefix (equality on `status`, then `assignee`). The filter `{ assignee: \"team-a\", status: \"open\" }` includes the leading `status` and `assignee` fields, so the index can be used; filters that skip `status` cannot use this index as a prefix."
  },
  {
    "id": 28,
    "domain": "Indexing and Query Performance",
    "situation": "",
    "prompt": "What is the cardinality of an indexed field?",
    "options": [
      "The number of documents that contain the field",
      "The number of distinct values in the field",
      "The size of the field values",
      "The number of indexes that include the field"
    ],
    "correct": 1,
    "explanation": "Why B: Cardinality is the number of distinct values in a field. High cardinality means many unique values and generally better index selectivity; it is not the number of documents or index size."
  },
  {
    "id": 29,
    "domain": "Indexing and Query Performance",
    "situation": "",
    "prompt": "What does selectivity describe for a query predicate on an indexed field?",
    "options": [
      "How narrowly a filter limits matches",
      "How quickly the index builds",
      "How many fields the index covers",
      "How much storage the index uses"
    ],
    "correct": 0,
    "explanation": "Why A: Selectivity describes how precisely a predicate narrows the result set to a small number of matching documents. Highly selective filters match few documents and are good index candidates."
  },
  {
    "id": 30,
    "domain": "Indexing and Query Performance",
    "situation": "The developer is working with the index `{ createdAt: 1 }` on a `posts` collection. A feed query sorts posts by `createdAt` descending.",
    "prompt": "What action should the developer take to support this sort with an index?",
    "options": [
      "Create a second index on `createdAt` in descending order",
      "Add `_id` as a trailing field to the index",
      "Keep the existing index on `createdAt` unchanged",
      "Drop the index and recreate it in descending order"
    ],
    "correct": 2,
    "explanation": "Why C: A single-field index on `createdAt` can be traversed in either direction, so it already supports both ascending and descending sorts on that field. Creating a duplicate descending index is unnecessary."
  },
  {
    "id": 31,
    "domain": "Indexing and Query Performance",
    "situation": "A developer uses `explain(\"executionStats\")` on a query and observes that `totalDocsExamined` is 50000 but `nReturned` is 5.",
    "prompt": "What does this ratio indicate about the query?",
    "options": [
      "The query is using a highly selective index that narrows results efficiently.",
      "The query is fetching documents from disk because the index is not cached in memory.",
      "The index has low selectivity, causing the query to scan many more documents than it returns.",
      "The query is performing an in-memory sort on all scanned documents."
    ],
    "correct": 2,
    "explanation": "Why C: Examining 50,000 documents to return 5 means the index/predicate is poorly selective (or no useful index is being used), causing most scanned documents to be discarded. Low selectivity, not caching or in-memory sorting by itself, is the issue shown by the ratio."
  },
  {
    "id": 32,
    "domain": "Indexing and Query Performance",
    "situation": "A developer is running `explain()` for a query that filters on `sku`. The winning plan shows a `COLLSCAN` stage.",
    "prompt": "What should the developer do to enable index use for this query?",
    "options": [
      "Create an index on `sku`",
      "Add a projection to the query",
      "Run `explain()` in `queryPlanner` mode",
      "Add a `limit()` to the query"
    ],
    "correct": 0,
    "explanation": "Why A: A `COLLSCAN` means MongoDB scans the whole collection because no index supports the `sku` filter. Creating an index on `sku` allows an index scan (`IXSCAN`) instead of a collection scan."
  },
  {
    "id": 33,
    "domain": "Indexing and Query Performance",
    "situation": "",
    "prompt": "In which field does the `explain(\"executionStats\")` output show the number of documents that a query scanned?",
    "options": [
      "`totalDocuments`",
      "`totalDocsExamined`",
      "`totalKeysExamined`",
      "`nReturned`"
    ],
    "correct": 1,
    "explanation": "Why B: `totalDocsExamined` in `executionStats` reports the number of documents read from the collection/storage while executing the query. `nReturned` is the number of results returned, and `totalKeysExamined` counts index keys scanned."
  },
  {
    "id": 34,
    "domain": "Sharding Strategies and Scalable Deployments",
    "situation": "An application query against a sharded MongoDB Atlas cluster includes the shard key in the filter.",
    "prompt": "How does `mongos` route this query?",
    "options": [
      "`mongos` forwards the query to the primary config server, which proxies it to the correct shard.",
      "`mongos` returns a cached result directly without contacting any shard.",
      "`mongos` looks up the chunk metadata and routes the query to the shard that owns the key.",
      "`mongos` broadcasts the query to all shards and merges the results."
    ],
    "correct": 2,
    "explanation": "Why C: When the query includes the shard key, `mongos` can use its chunk metadata to identify the owning shard and route the query only to that shard (targeted query). It does not broadcast to all shards or use a config server proxy."
  },
  {
    "id": 35,
    "domain": "Sharding Strategies and Scalable Deployments",
    "situation": "An Atlas administrator wants to improve read performance for a query-heavy collection without adding new indexes. The collection has a workload that mixes reads and writes.",
    "prompt": "Which approach improves read throughput without increasing write overhead?",
    "options": [
      "Enable majority read concern on all queries to reduce stale reads.",
      "Increase the WiredTiger cache size on the primary to reduce disk I/O.",
      "Enable the Atlas Performance Advisor to automatically tune the query planner cache.",
      "Use read preference `secondaryPreferred` to distribute read operations to secondary nodes."
    ],
    "correct": 3,
    "explanation": "Why D: `secondaryPreferred` sends reads to secondary members when available, distributing read load across the replica set without adding indexes or extra write overhead. Majority read concern and WiredTiger cache tuning either affect consistency/latency or require scaling, and Performance Advisor does not tune planner caches."
  },
  {
    "id": 36,
    "domain": "Sharding Strategies and Scalable Deployments",
    "situation": "An Atlas administrator is adding an index to a large production collection, and needs a build with less impact.",
    "prompt": "What strategy should the administrator use to achieve this?",
    "options": [
      "Use cluster pause to stop writes during the build",
      "Use a smaller cluster tier during the build",
      "Use `mongosh` to build the index on a secondary",
      "Use a rolling index build in Atlas"
    ],
    "correct": 3,
    "explanation": "Why D: Atlas supports rolling index builds on replica sets, building the index on members one at a time so the cluster remains available and impact is reduced. Pausing writes or using a smaller tier is not an appropriate index-build strategy."
  },
  {
    "id": 37,
    "domain": "Sharding Strategies and Scalable Deployments",
    "situation": "",
    "prompt": "Which component moves chunks between shards to keep data evenly distributed?",
    "options": [
      "The balancer",
      "The shard primary",
      "The config server replica set",
      "The `mongos` router"
    ],
    "correct": 0,
    "explanation": "Why A: The balancer is the sharded cluster component that migrates chunks between shards to keep data evenly distributed. `mongos` routes queries, shard primaries serve their shard's data, and config servers store metadata."
  },
  {
    "id": 38,
    "domain": "Sharding Strategies and Scalable Deployments",
    "situation": "A MongoDB Atlas administrator is running a query that omits the shard key against a sharded collection. The query reaches a `mongos`.",
    "prompt": "How does the `mongos` process the query?",
    "options": [
      "By rejecting the query with an error",
      "By routing the query to a randomly chosen shard",
      "By rejecting outing the query to the primary shard of the database",
      "By broadcasting the query to all shards"
    ],
    "correct": 3,
    "explanation": "Why D: If a query omits the shard key, `mongos` cannot target a single shard; it broadcasts the query to all shards and merges their results (scatter-gather). It does not reject the query."
  },
  {
    "id": 39,
    "domain": "Sharding Strategies and Scalable Deployments",
    "situation": "",
    "prompt": "Which process distributes chunks evenly across the shards in a sharded cluster?",
    "options": [
      "Initial sync of the secondary members of the shard with more chunks",
      "Replica set elections within the shard with more chunks",
      "Initial sync of the secondary members of the shard with more chunks",
      "A routing cache refresh on each `mongos`"
    ],
    "correct": 3,
    "explanation": "Why D: Chunk distribution is performed by the balancer, which runs on the config server primary and migrates chunks between shards. Note: the source question's option list appears defective (duplicate options and no balancer option); the routing-cache/mongos choice is the only chunk-routing-related option listed."
  },
  {
    "id": 40,
    "domain": "Sharding Strategies and Scalable Deployments",
    "situation": "A company is storing user documents for customers in two geographic areas. Company compliance requires individual customer documents to stay on shards in that customer's area.",
    "prompt": "What strategy should be used to meet this requirement?",
    "options": [
      "Set the `nearest` read preference for regional users",
      "Hash the `userId` value across all shards",
      "Add secondaries in each region for every shard",
      "Add a shard key that includes `region` to shards in the matching area"
    ],
    "correct": 3,
    "explanation": "Why D: To keep customer documents in their geographic area, use zone sharding (Global Clusters) with a shard key that includes the region (for example `{ region: 1, customerId: 1 }`) and assign shards to matching zones. Read preference `nearest` does not enforce data residency, and adding secondaries to every shard stores all data everywhere."
  },
  {
    "id": 41,
    "domain": "Sharding Strategies and Scalable Deployments",
    "situation": "A MongoDB Atlas administrator is managing a sharded collection that uses `{ country: 1 }` as the shard key. A small number of countries hold most documents, and jumbo chunks appear. The administrator needs to make these chunks splittable without resharding the collection.",
    "prompt": "Which refined shard key should the administrator apply?",
    "options": [
      "`{ country: 1, userId: 1 }`",
      "`{ userId: 1 }`",
      "`{ userId: 1, country: 1 }`",
      "`{ country: \"hashed\" }`"
    ],
    "correct": 0,
    "explanation": "Why A: Refining a shard key appends additional fields to the existing key, so `{ country: 1, userId: 1 }` keeps `country` as the prefix while adding high-cardinality `userId` to split jumbo chunks. Changing the prefix to `{ userId: 1 }` or hashing the key is not a valid refinement."
  },
  {
    "id": 42,
    "domain": "Sharding Strategies and Scalable Deployments",
    "situation": "A MongoDB Atlas administrator is planning to refine the shard key `{ region: 1 }` to `{ region: 1, orderId: 1 }`.",
    "prompt": "What should the administrator do before running the refine command?",
    "options": [
      "Drop the index on the original key",
      "Disable the balancer for the whole cluster",
      "Create a supporting index on the new key",
      "Reshard the collection to a hashed key"
    ],
    "correct": 2,
    "explanation": "Why C: Before refining the shard key to `{ region: 1, orderId: 1 }`, create an index that supports the new key (starting with `region` and `orderId`). MongoDB requires a supporting index for the refined shard key; you do not drop the old index or disable the balancer cluster-wide first."
  },
  {
    "id": 43,
    "domain": "Performance Monitoring and Tuning",
    "situation": "An Atlas administrator is investigating slower reads after an application release. The administrator suspects that queries scan far more documents than they return to clients.",
    "prompt": "Which metric should the administrator review to confirm this suspicion?",
    "options": [
      "Replication Lag",
      "Opcounters",
      "Query Targeting",
      "Connections"
    ],
    "correct": 2,
    "explanation": "Why C: The `Query Targeting` metric compares documents examined with documents returned. A high ratio indicates queries are scanning far more documents than they return, confirming poor selectivity or missing indexes behind slower reads."
  },
  {
    "id": 44,
    "domain": "Performance Monitoring and Tuning",
    "situation": "A MongoDB Atlas administrator is investigating slow write operations on a cluster. Normalized System CPU is low, and the administrator suspects a storage bottleneck.",
    "prompt": "Which metric should the administrator review to confirm the bottleneck?",
    "options": [
      "Replication Oplog Window",
      "Disk Latency",
      "Connections",
      "Network"
    ],
    "correct": 1,
    "explanation": "Why B: `Disk Latency` measures the time storage operations take and reveals a storage bottleneck. Low CPU with slow writes and high disk latency points to disk performance, while replication and network metrics would not directly confirm that."
  },
  {
    "id": 45,
    "domain": "Performance Monitoring and Tuning",
    "situation": "A MongoDB Atlas administrator receives reports that a specific page in an application is loading slowly. The application is backed by a MongoDB Atlas replica set cluster (M10). The administrator suspects a query performance issue and needs to identify which query is slow, analyze why, and determine how to fix it, using tools available in MongoDB Atlas.",
    "prompt": "What is the MOST effective combination of steps the administrator should take to identify to accomplish this goal? (Select TWO.)",
    "multiSelect": true,
    "selectCount": 2,
    "options": [
      "Query the `system.profile` collection directly, using Compass on the primary node to list slow operations",
      "Review the Query Profiler to inspect the specific query shape, execution time, and index usage",
      "Review the Atlas Metrics, focusing on replication statistics and oplog size to determine the root cause",
      "Use the Performance Advisor to find queries that are running slowly or missing indexes",
      "Check the Real Time Performance Panel to correlate spikes with system metrics like CPU and IOPS"
    ],
    "correct": [
      1,
      3
    ],
    "explanation": "Why B & D: Use the Query Profiler to inspect the slow query's shape, execution time, and index usage, and use the Performance Advisor to find slow queries and get missing-index recommendations. Querying `system.profile` manually, checking replication metrics, and using RTPP do not directly identify the query and its fix as effectively."
  },
  {
    "id": 46,
    "domain": "Performance Monitoring and Tuning",
    "situation": "",
    "prompt": "What does the Atlas Performance Advisor analyze to generate index suggestions?",
    "options": [
      "Contents of backup snapshots",
      "Alert history for the project",
      "Operations that exceeded the slow query threshold",
      "Collection sizes shown in the Data Explorer"
    ],
    "correct": 2,
    "explanation": "Why C: The Performance Advisor analyzes operations that exceeded the slow-operation threshold and suggests indexes that can improve them. It does not inspect snapshots, alert history, or collection sizes."
  },
  {
    "id": 47,
    "domain": "Performance Monitoring and Tuning",
    "situation": "A MongoDB Atlas administrator wants to use the Real-Time Performance Panel (RTPP) to enhance the performance of a MongoDB Atlas cluster.",
    "prompt": "Which TWO functionalities does the RTPP provide to support this objective?",
    "multiSelect": true,
    "selectCount": 2,
    "options": [
      "Real-time monitoring of chunks distribution in a sharded cluster",
      "Real-time monitoring of WiredTiger tickets",
      "Real-time monitoring of current database operations",
      "Real-time monitoring of current oplog size",
      "Real-time monitoring of network traffic and hardware statistics"
    ],
    "correct": [
      2,
      4
    ],
    "explanation": "Why C & E: The Real-Time Performance Panel provides live views of current database operations and network traffic/hardware statistics (CPU, memory, IOPS, etc.). It does not monitor shard chunk distribution, WiredTiger ticket counts, or oplog size."
  },
  {
    "id": 48,
    "domain": "Performance Monitoring and Tuning",
    "situation": "A MongoDB Atlas administrator manages a MongoDB Atlas cluster that supports critical applications for a company. An alert indicates that one of the cluster's nodes is experiencing a high CPU usage that significantly exceeds the threshold. Investigation shows that the CPU spike is being caused by an unusually large number of complex queries. The administrator takes the necessary actions to optimize the queries and redistribute the load.",
    "prompt": "What is the NEXT step the administrator should take to ensure the alert system accurately reflects the current state of the cluster?",
    "options": [
      "Increase the CPU usage threshold for alerts to a higher value to avoid receiving similar alerts in the future.",
      "Acknowledge the alert in Atlas, and close the alert to clear it from the active alerts list.",
      "Immediately scale up the cluster by adding more nodes to prevent future high CPU usage alerts.",
      "Restart the node that experienced the high CPU usage to reset its state and clear any residual effects of the spike."
    ],
    "correct": 1,
    "explanation": "Why B: After the underlying query issue is fixed and load redistributed, acknowledge and close the alert to clear it from the active alerts list so operators know it has been handled and the system reflects the resolved state. Raising thresholds hides real issues, and scaling/restarting the node does not address alert state."
  },
  {
    "id": 49,
    "domain": "Performance Monitoring and Tuning",
    "situation": "",
    "prompt": "What does a baseline provide in a monitoring strategy?",
    "options": [
      "A list of recommended indexes for slow queries",
      "A schedule for cluster maintenance windows",
      "A reference of normal metric values for comparison",
      "A hard limit that stops operations above a threshold"
    ],
    "correct": 2,
    "explanation": "Why C: A baseline records normal/expected values for metrics over time, giving you a reference to compare current behavior against and detect anomalies. It is not a maintenance schedule, index list, or hard limit."
  },
  {
    "id": 50,
    "domain": "Performance Monitoring and Tuning",
    "situation": "",
    "prompt": "What should a monitoring strategy for an Atlas cluster include?",
    "options": [
      "Manual daily review of metrics without alerts",
      "Alerts on every metric that Atlas provides",
      "Metric review after each user complaint",
      "Alerts on key metrics with defined thresholds"
    ],
    "correct": 3,
    "explanation": "Why D: An effective monitoring strategy alerts on key metrics with meaningful thresholds so issues are noticed proactively, rather than reviewing metrics only after complaints or alerting on every possible metric."
  },
  {
    "id": 51,
    "domain": "Performance Monitoring and Tuning",
    "situation": "A MongoDB developer is configuring the database profiler on a MongoDB deployment. The developer needs to record only operations that run longer than a set number of milliseconds.",
    "prompt": "Which setting should the developer use to define this threshold?",
    "options": [
      "Set the profiling level to 1 with `slowms` set to 0",
      "Set the profiling level to 0 with `slowms` set to 0",
      "Set the profiling level to 0 with a `slowms` threshold",
      "Set the profiling level to 1 with a `slowms` threshold"
    ],
    "correct": 3,
    "explanation": "Why D: Profiling level 1 records only slow operations, and `slowms` sets the threshold in milliseconds above which an operation is logged. Level 0 disables profiling; level 2 records all operations regardless of duration."
  },
  {
    "id": 52,
    "domain": "Performance Monitoring and Tuning",
    "situation": "A database administrator is profiling a busy MongoDB database and notices that the database slows down while profiling runs. The administrator wants to keep profiling while recording fewer operations.",
    "prompt": "Which approach should the administrator take to achieve this goal?",
    "options": [
      "Keep the profiling level at 1 and lower the `slowms` threshold",
      "Keep the profiling level at 1 and raise the `slowms` threshold",
      "Change the profiling level to 2 and raise the `slowms` threshold",
      "Change the profiling level to 2 and lower the `slowms` threshold"
    ],
    "correct": 1,
    "explanation": "Why B: At level 1, raising `slowms` increases the time threshold so only slower (fewer) operations are recorded, reducing profiling overhead while keeping profiling enabled. Lowering the threshold or using level 2 records more operations and worsens overhead."
  },
  {
    "id": 53,
    "domain": "Performance Monitoring and Tuning",
    "situation": "A MongoDB developer is reviewing a slow operation in the Query Profiler. The log details show a `COLLSCAN` plan summary and a high Docs Examined : Returned ratio.",
    "prompt": "What action should the developer take to reduce the documents examined?",
    "options": [
      "Create an index on the filtered fields",
      "Increase `maxTimeMS` for the query",
      "Raise the slow operation threshold for the cluster",
      "Add a projection to limit the returned fields"
    ],
    "correct": 0,
    "explanation": "Why A: A `COLLSCAN` with a high Docs Examined to Returned ratio means MongoDB scans many documents to find matches. Create an index on the filtered fields so the query can examine only relevant index entries/documents; projections, `maxTimeMS`, and threshold changes do not reduce documents examined."
  },
  {
    "id": 54,
    "domain": "Performance Monitoring and Tuning",
    "situation": "A MongoDB Atlas administrator is investigating slow queries on a cluster. Normalized Process CPU stays near its maximum while memory and disk metrics stay low.",
    "prompt": "What should the administrator do to remove the bottleneck?",
    "options": [
      "Scale up the oplog window of the cluster",
      "Scale up to a tier with more compute cores",
      "Scale up the storage size of the cluster",
      "Scale up the provisioned Disk IOPS"
    ],
    "correct": 1,
    "explanation": "Why B: CPU near maximum while memory and disk are low indicates the compute cores are the bottleneck. Scaling to a tier with more CPU cores increases processing capacity; adding storage, IOPS, or oplog window does not fix CPU saturation."
  },
  {
    "id": 55,
    "domain": "Performance Monitoring and Tuning",
    "situation": "An Atlas administrator is investigating rising disk reads and frequent storage engine cache evictions after the data on a cluster grows.",
    "prompt": "What should the administrator do to reduce disk reads?",
    "options": [
      "Increase the number of allowed client connections",
      "Scale up to a tier with more RAM",
      "Scale up to a tier with more compute cores",
      "Reduce the oplog size of the cluster"
    ],
    "correct": 1,
    "explanation": "Why B: Frequent cache evictions and rising disk reads after data growth mean the working set no longer fits in the WiredTiger cache. Scaling to a tier with more RAM enlarges the cache and reduces disk reads; more cores or connections do not address cache capacity."
  },
  {
    "id": 56,
    "domain": "Performance Monitoring and Tuning",
    "situation": "",
    "prompt": "What does the Disk IOPS metric measure in Atlas?",
    "options": [
      "Database operations per second from clients",
      "Network requests per second from clients",
      "Disk read and write operations per second",
      "Cache evictions per second in the storage engine"
    ],
    "correct": 2,
    "explanation": "Why C: Disk IOPS measures the rate of disk read/write operations per second performed by the storage layer. It is not client query throughput, network requests, or cache eviction count."
  },
  {
    "id": 57,
    "domain": "Security, Networking, and Encryption",
    "situation": "A MongoDB Atlas administrator needs to give Atlas access to a key in AWS KMS for encryption at rest.",
    "prompt": "What step should the administrator take first?",
    "options": [
      "Create an IAM role for Atlas and grant the role access to the key",
      "Create an IP Access List entry for the key management endpoint",
      "Create a private endpoint between the cluster and the key service",
      "Create a database user with the `atlasAdmin` role for the key"
    ],
    "correct": 0,
    "explanation": "Why A: For Atlas encryption at rest with a customer-managed AWS KMS key, first create an IAM role that grants Atlas permission to use the key and grant that role access to the key in AWS KMS. Then provide the key/role details in Atlas; IP access lists, private endpoints, and database users are not the KMS authorization mechanism."
  },
  {
    "id": 58,
    "domain": "Security, Networking, and Encryption",
    "situation": "An organization is running an application on an Atlas cluster.",
    "prompt": "How can the organization control the keys that encrypt the data files stored on disk?",
    "options": [
      "By enabling private endpoints between the application and the cluster",
      "By enabling Client-Side Field Level Encryption in the driver",
      "By enabling TLS between the application and the cluster",
      "By enabling Encryption at Rest using the organization's own cloud KMS"
    ],
    "correct": 3,
    "explanation": "Why D: To control the keys encrypting data files on disk, enable Encryption at Rest with the organization's own cloud KMS (customer-managed key). TLS protects data in transit, FLE encrypts specific fields client-side, and private endpoints restrict network paths."
  },
  {
    "id": 59,
    "domain": "Security, Networking, and Encryption",
    "situation": "A MongoDB Atlas administrator is supporting an application with heavy traffic during seasonal events. The administrator wants the cluster to adjust its tier automatically as demand changes.",
    "prompt": "Which Atlas capability should the administrator enable to meet this requirement?",
    "options": [
      "Cloud Backup",
      "Performance Advisor",
      "Cluster tier auto-scaling",
      "Online Archive"
    ],
    "correct": 2,
    "explanation": "Why C: Atlas cluster tier auto-scaling automatically adjusts compute/storage tier as workload demand changes. Cloud Backup, Performance Advisor, and Online Archive do not scale the cluster tier."
  },
  {
    "id": 60,
    "domain": "Security, Networking, and Encryption",
    "situation": "An Atlas administrator is helping a developer who works from a home office. The home network assigns a new public address, and connections to the Atlas cluster now time out.",
    "prompt": "Where should the administrator add the new address to restore access?",
    "options": [
      "The project IP access list",
      "The network peering configuration for the project",
      "The cluster replica set configuration",
      "The database user settings for the developer"
    ],
    "correct": 0,
    "explanation": "Why A: Client connections are allowed or blocked by the project's IP access list. Adding the developer's new public IP address (or connecting via a private network) restores access; peering, replica set configuration, and database users do not maintain the client IP allowlist."
  },
  {
    "id": 61,
    "domain": "Security, Networking, and Encryption",
    "situation": "A MongoDB Atlas administrator is providing a contractor with network access to an Atlas cluster for a short engagement. The administrator is adding the contractor's IP address to the IP access list.",
    "prompt": "What should the administrator configure on the entry to remove it automatically?",
    "options": [
      "alert threshold",
      "scheduled pause",
      "expiration time",
      "maintenance window"
    ],
    "correct": 2,
    "explanation": "Why C: Atlas IP access list entries can have an expiration time, after which the entry is automatically removed. This is ideal for temporary contractor access; alert thresholds, scheduled pause, and maintenance windows do not remove an IP entry."
  },
  {
    "id": 62,
    "domain": "Security, Networking, and Encryption",
    "situation": "",
    "prompt": "What TWO features are valid optional security features that can be configured in MongoDB Atlas?",
    "multiSelect": true,
    "selectCount": 2,
    "options": [
      "Encryption at rest",
      "SSL/TLS encryption",
      "Authentication",
      "Private endpoints",
      "Network peering"
    ],
    "correct": [
      3,
      4
    ],
    "explanation": "Why D & E: Encryption at rest, TLS/SSL encryption, and authentication are configured by default in Atlas deployments. Optional security/networking features include private endpoints and network peering (VPC peering)."
  },
  {
    "id": 63,
    "domain": "Security, Networking, and Encryption",
    "situation": "",
    "prompt": "What is a private endpoint in MongoDB Atlas?",
    "options": [
      "A database user that connects only from a private network",
      "A TLS certificate that identifies an Atlas cluster to clients",
      "A connection between a customer VPC and an Atlas cluster",
      "A public IP address assigned to each Atlas cluster node"
    ],
    "correct": 2,
    "explanation": "Why C: An Atlas private endpoint (PrivateLink) creates a private connection between your cloud VPC/VNet and the Atlas cluster, keeping traffic off the public internet. It is not a database user, certificate, or public IP."
  },
  {
    "id": 64,
    "domain": "Security, Networking, and Encryption",
    "situation": "A MongoDB Atlas administrator manages a MongoDB Atlas deployment. The administrator needs to ensure a secure connection for developers accessing a production database. The application server are connecting over private IP's using VPC peering. The administrator needs to protect data access and allowing only private IP based connection.",
    "prompt": "What should the administrator do to connect to the MongoDB Atlas cluster securely from the developer's machine?",
    "options": [
      "Use MongoDB Atlas IP whitelisting to allow list the IP addresses of the developer machine",
      "Use Proxy/SSH Tunnel hosted in the VPC that is already peered to connect with the Atlas cloud VPC",
      "Enable developers to access Atlas where they can include the current IPs on the MongoDB Atlas Security Access UI.",
      "Use MongoDB Atlas IP whitelisting to allow 0.0.0.0/0 (open internet access)"
    ],
    "correct": 1,
    "explanation": "Why B: Because the application servers connect through VPC peering and only private-IP access should be allowed, the developer should connect through a proxy/bastion/SSH tunnel hosted in the peered VPC rather than exposing the cluster to public IPs. Allow-listing arbitrary public IPs or `0.0.0.0/0` weakens the private-only requirement."
  },
  {
    "id": 65,
    "domain": "Security, Networking, and Encryption",
    "situation": "",
    "prompt": "What is role-based access control (RBAC) in MongoDB Atlas?",
    "options": [
      "A model that verifies identity with certificates issued to each user",
      "A model that grants permissions to users through named privilege sets",
      "A model that routes reads to nodes assigned to each user",
      "A model that encrypts data with a key assigned to each user"
    ],
    "correct": 1,
    "explanation": "Why B: Role-based access control grants permissions through named roles/privilege sets assigned to users, following least privilege. It is not certificate identity verification, read routing, or per-user encryption keys."
  },
  {
    "id": 66,
    "domain": "Security, Networking, and Encryption",
    "situation": "",
    "prompt": "Which THREE features are enabled by default in Atlas database deployments?",
    "multiSelect": true,
    "selectCount": 3,
    "options": [
      "TLS/SSL encryption",
      "Network peering",
      "Client-Side Field Level Encryption",
      "Encryption at rest",
      "Database authentication"
    ],
    "correct": [
      0,
      3,
      4
    ],
    "explanation": "Why A & D & E: Atlas enables TLS/SSL encryption for connections, encryption at rest for data files, and database authentication by default. Network peering and Client-Side Field Level Encryption are optional features you can configure."
  },
  {
    "id": 67,
    "domain": "Security, Networking, and Encryption",
    "situation": "",
    "prompt": "Which built-in role grants read-only access to all user databases on an Atlas cluster?",
    "options": [
      "`readAnyDatabase`",
      "`atlasAdmin`",
      "`readWriteAnyDatabase`",
      "`read`"
    ],
    "correct": 0,
    "explanation": "Why A: `readAnyDatabase` grants read-only access to all user databases (excluding `local` and `config`). `readWriteAnyDatabase` allows writes, `atlasAdmin` grants broad administrative access, and `read` is scoped to one database."
  },
  {
    "id": 68,
    "domain": "Security, Networking, and Encryption",
    "situation": "A MongoDB Atlas administrator is creating a database user who must read and write data, create indexes, and manage database users on every database of the cluster.",
    "prompt": "Which built-in role should the administrator assign?",
    "options": [
      "`dbAdminAnyDatabase`",
      "`backup`",
      "`readWriteAnyDatabase`",
      "`atlasAdmin`"
    ],
    "correct": 3,
    "explanation": "Why D: `atlasAdmin` is the built-in Atlas role with full read/write access and database administration/user-management privileges across databases, matching the requirement. `readWriteAnyDatabase` cannot manage users, `dbAdminAnyDatabase` does not grant data read/write, and `backup` is limited to backup operations."
  },
  {
    "id": 69,
    "domain": "Security, Networking, and Encryption",
    "situation": "A company has self-managed MongoDB clusters and wants to migrate them to MongoDB Atlas. More than 50 employees need access based on job function, and additional employees and clusters will be added over time.\n\nAn Atlas administrator needs to follow the principle of least privilege by ensuring users receive only the access required for their role and that new employees automatically receive the correct access.",
    "prompt": "What should the administrator do to achieve this goal?",
    "options": [
      "Invite to all projects, and assign the built-in roles that are needed",
      "Invite to only the necessary project, and assign all the built-in roles to ensure access and avoid rework",
      "Invite to all projects, and assign all the built-in roles to ensure access and avoid rework",
      "Invite to only the necessary project, and assign the built-in roles that are needed"
    ],
    "correct": 3,
    "explanation": "Why D: Following least privilege, invite the users only to the projects they need and assign only the built-in roles required for their job functions. Inviting to all projects or assigning all roles for convenience grants excessive access."
  },
  {
    "id": 70,
    "domain": "Security, Networking, and Encryption",
    "situation": "",
    "prompt": "What demonstrates the principle of least privilege when assigning roles to MongoDB Atlas users?",
    "options": [
      "Assigning custom roles with permissions tailored to a user's responsibilities",
      "Assigning the `readAnyDatabase` role for all users",
      "Assigning the `read` role for all users",
      "Automatically assigning the `clusterAdmin` role to a user's account"
    ],
    "correct": 0,
    "explanation": "Why A: Least privilege means granting only the specific permissions each user needs, which custom roles tailored to responsibilities accomplish. Broad built-in roles like `readAnyDatabase`, `read` for everyone, or automatic `clusterAdmin` violate least privilege."
  }
];
