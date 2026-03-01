import type { AdvancedSection } from "../Types/globaltypes";

export const ADVANCED: AdvancedSection[] = [
  {
    "id": "adv-consistency",
    "emoji": "⚖️",
    "label": "Consistency & Quorum",
    "color": "#7c3aed",
    "bg": "#f5f3ff",
    "border": "#ddd6fe",
    "tag": "FAANG Level",
    "topics": [
      {
        "id": "consistency",
        "title": "Strong vs Eventual Consistency",
        "subtitle": "The real cost of choosing consistency guarantees",
        "realWorld": "Google Spanner: global strong consistency with 5–14ms added write latency",
        "difficulty": "Hard",
        "explanation": "Strong consistency guarantees every read reflects the latest write globally. Eventual consistency allows temporary staleness for lower latency and higher availability. It's a spectrum: Linearizability → Sequential → Causal → Eventual.",
        "analogy": "🏛️ Supreme Court analogy: Strong consistency = a ruling instantly applies everywhere (slow, costly). Eventual consistency = a new law takes weeks to reach every village courthouse — but the country keeps functioning.",
        "concepts": [
          {
            "name": "Linearizability",
            "desc": "Strongest — every op appears instantaneous. Used in etcd, Spanner.",
            "icon": "🔒"
          },
          {
            "name": "Sequential",
            "desc": "Ops in some sequential order consistent with program order.",
            "icon": "📋"
          },
          {
            "name": "Causal",
            "desc": "Related ops seen in order. 'Reply' never appears before 'Post'.",
            "icon": "🔗"
          },
          {
            "name": "Eventual",
            "desc": "Replicas converge if no new updates. Cassandra, DynamoDB, DNS.",
            "icon": "⏳"
          },
          {
            "name": "Read-Your-Writes",
            "desc": "After you write, you always see your own write. Via sticky sessions.",
            "icon": "👁️"
          },
          {
            "name": "Monotonic Reads",
            "desc": "Once you read a value, you never see an older value.",
            "icon": "📈"
          }
        ],
        "deepDive": [
          {
            "title": "Google Spanner's TrueTime",
            "detail": "Problem: strong consistency across global datacenters.\n\nSolution: TrueTime API — atomic clocks + GPS receivers in every datacenter. Returns bounded time interval [earliest, latest] with uncertainty ±7ms.\n\nCommit wait: Spanner holds a write until TrueTime uncertainty passes (max 14ms). Guarantees: if T1 commits before T2 starts, T1's timestamp < T2's globally.\n\nResult: External consistency (stronger than serializable) at cost of 5–14ms latency."
          },
          {
            "title": "Cassandra Tunable Consistency",
            "detail": "ONE: fastest, weakest. Read from any replica.\nQUORUM: read/write from majority (N/2+1). W+R>N guarantees overlap.\nALL: strongest, slowest.\n\nFinancial data: QUORUM writes + QUORUM reads.\nUser preferences: ONE."
          }
        ],
        "interview": [
          {
            "q": "When would you choose eventual vs strong consistency?",
            "a": "Eventual: user profile pics, social likes, global distribution for low latency.\nStrong: bank balances, inventory (prevent overselling), seat booking (prevent double-booking)."
          },
          {
            "q": "How does Google Spanner achieve global strong consistency?",
            "a": "TrueTime: atomic clocks + GPS → bounded uncertainty (±7ms). Commit wait: transaction waits until uncertainty passes. Two-phase locking for serializability. Paxos across regions. Cost: 5–14ms per write."
          }
        ]
      },
      {
        "id": "quorum",
        "title": "Quorum Reads & Writes",
        "subtitle": "Majority voting for distributed consistency",
        "realWorld": "DynamoDB, Cassandra, and etcd all use quorum consensus for safe distributed writes",
        "difficulty": "Hard",
        "explanation": "With N replicas, write quorum W and read quorum R: if W + R > N, at least one node in the read set must have seen the latest write. This is the magic formula behind distributed consistency.",
        "analogy": "🗳️ 5 senators: you need 3 to pass a law (W=3). To verify it passed, ask 3 senators (R=3). 3+3>5 — at least 1 was present for both vote and check.",
        "concepts": [
          {
            "name": "N (Replication Factor)",
            "desc": "Total replicas. Typically 3 in production.",
            "icon": "📋"
          },
          {
            "name": "W (Write Quorum)",
            "desc": "Min nodes that must ACK a write. W=2 for N=3.",
            "icon": "✍️"
          },
          {
            "name": "R (Read Quorum)",
            "desc": "Min nodes that must respond to a read. R=2 for N=3.",
            "icon": "📖"
          },
          {
            "name": "W + R > N",
            "desc": "The golden rule: guarantees read-write overlap.",
            "icon": "⚖️"
          },
          {
            "name": "Sloppy Quorum",
            "desc": "During partition, write to any N reachable nodes with hints.",
            "icon": "🔄"
          },
          {
            "name": "Read Repair",
            "desc": "Compare versions on read, update stale replicas in background.",
            "icon": "🔧"
          }
        ],
        "deepDive": [
          {
            "title": "Quorum Configuration Trade-offs",
            "detail": "N=3, W=1, R=1: Max performance, no consistency guarantee.\nN=3, W=2, R=2: Balanced. W+R=4>3. Tolerates 1 failure. Best for most systems.\nN=3, W=3, R=1: Max write durability. Slow writes.\nN=3, W=1, R=3: Fast writes, slow reads. Rare."
          },
          {
            "title": "Hinted Handoff & Anti-Entropy",
            "detail": "Sloppy quorum: target node is down → write to any reachable node with a 'hint'.\nHinted handoff: when failed node recovers, hints are delivered.\nAnti-entropy: background Merkle tree comparison → sync only differing data."
          }
        ],
        "interview": [
          {
            "q": "Explain how W+R>N ensures you always read the latest write.",
            "a": "W=2, R=2, N=3 → W+R=4>3. By pigeonhole principle, at least 1 node is in both write AND read set. That node has the latest write. If W+R≤N: you could write to {1,2} and read from {3} — no overlap = stale data."
          },
          {
            "q": "How does DynamoDB handle a node failure during quorum write?",
            "a": "Sloppy quorum: writes to another available node with a hint. Client sees success. Hinted handoff delivers queued writes when failed node recovers. Strongly consistent reads still require W+R>N overlap."
          }
        ]
      }
    ]
  },
  {
    "id": "adv-consensus",
    "emoji": "🤝",
    "label": "Consensus Algorithms",
    "color": "#dc2626",
    "bg": "#fef2f2",
    "border": "#fecaca",
    "tag": "FAANG Level",
    "topics": [
      {
        "id": "raft",
        "title": "Raft & Paxos Consensus",
        "subtitle": "How distributed systems agree on a single truth",
        "realWorld": "etcd (Kubernetes backbone), ZooKeeper, CockroachDB all run on Raft/Paxos",
        "difficulty": "Expert",
        "explanation": "Consensus algorithms solve: how do N nodes agree on a single value when nodes can fail and messages can be lost? Paxos (1989) was first; Raft (2014) was designed for understandability — same guarantees, far clearer design.",
        "analogy": "🗳️ Senate vote: to pass a bill, majority must agree. If senators are absent (node failure), the vote still works as long as majority is present.",
        "concepts": [
          {
            "name": "Leader Election",
            "desc": "No heartbeat → Candidate → request votes → majority → Leader.",
            "icon": "👑"
          },
          {
            "name": "Log Replication",
            "desc": "Leader appends → sends AppendEntries → commits on majority ACK.",
            "icon": "📋"
          },
          {
            "name": "Split Brain",
            "desc": "Quorum requirement prevents both partitions from committing.",
            "icon": "🧠"
          },
          {
            "name": "Term Numbers",
            "desc": "Logical clock. Each election = new term. Stale leaders rejected.",
            "icon": "🔢"
          },
          {
            "name": "Committed vs Applied",
            "desc": "Committed = majority have it. Applied = executed in state machine.",
            "icon": "✅"
          },
          {
            "name": "Byzantine Fault",
            "desc": "Raft assumes crash failures. Byzantine = lying nodes → needs PBFT.",
            "icon": "😈"
          }
        ],
        "deepDive": [
          {
            "title": "Raft Leader Election in Detail",
            "detail": "Randomized election timeout (150–300ms). No heartbeat:\n→ Increment term\n→ Become Candidate\n→ Vote for self\n→ Send RequestVote to all peers\n\nVote granted if: (1) term ≥ voter's term. (2) Voter hasn't voted this term. (3) Log is at least as up-to-date.\n\nMajority → Leader → instant heartbeats.\nSplit vote → both fail → new election (randomization prevents repeat)."
          },
          {
            "title": "How etcd Powers Kubernetes",
            "detail": "etcd is K8s cluster state store: Pods, Services, ConfigMaps, Secrets.\n\nTypically 3 or 5-node cluster. Quorum = (N/2)+1.\n\nEvery kubectl apply → writes via Raft. If leader fails → new leader in 150–300ms. During election: no state changes accepted. Pods still run (kubelet is independent)."
          }
        ],
        "interview": [
          {
            "q": "How does Raft prevent split-brain in a network partition?",
            "a": "Requires majority to commit. 5 nodes, quorum=3. Partition [2]+[3]: minority (2) can't elect leader. Majority (3) elects and continues. Only one partition can make progress."
          },
          {
            "q": "What happens when Raft leader crashes mid-write?",
            "a": "If leader crashes before majority ACK: entry NOT committed. New leader elected. Uncommitted entries may be rolled back. Client sees timeout → retries. Always use idempotency keys for safe retries."
          }
        ]
      }
    ]
  },
  {
    "id": "adv-patterns",
    "emoji": "🧩",
    "label": "Advanced Design Patterns",
    "color": "#f59e0b",
    "bg": "#fffbeb",
    "border": "#fde68a",
    "tag": "Senior Level",
    "topics": [
      {
        "id": "cqrs",
        "title": "CQRS & Event Sourcing",
        "subtitle": "Separate reads from writes — and never lose history",
        "realWorld": "Axon Bank processes 1M transactions/day with Event Sourcing — every cent is auditable",
        "difficulty": "Hard",
        "explanation": "CQRS separates the read model from the write model. Commands mutate state; Queries read from optimized stores. Event Sourcing stores every state change as an immutable event — state = replaying all events.",
        "analogy": "🏦 Bank ledger: A bank never overwrites old balances — it appends new ledger entries (Event Sourcing). Your balance = sum of all entries (replay). Teller's screen shows pre-computed balance (CQRS read model).",
        "concepts": [
          {
            "name": "Command",
            "desc": "Intent to change state. 'PlaceOrder'. Validated → produces events.",
            "icon": "📤"
          },
          {
            "name": "Event",
            "desc": "A fact that happened. Immutable. 'OrderPlaced'. Never deleted.",
            "icon": "📜"
          },
          {
            "name": "Event Store",
            "desc": "Append-only event log. Source of truth. Kafka, EventStoreDB.",
            "icon": "🗃️"
          },
          {
            "name": "Projection",
            "desc": "Denormalized read-optimized view built by consuming events.",
            "icon": "👁️"
          },
          {
            "name": "Eventual Consistency",
            "desc": "Write model → eventually consistent with read projections.",
            "icon": "⏳"
          },
          {
            "name": "Event Replay",
            "desc": "Rebuild any state by replaying. Time-travel: 'State on Jan 1, 2023?'",
            "icon": "⏮️"
          }
        ],
        "deepDive": [
          {
            "title": "CQRS Write Side Flow",
            "detail": "1. API receives: POST /orders {product, qty}\n2. Validate: user exists, stock, payment valid\n3. Aggregate processes: OrderAggregate.placeOrder()\n4. Emits: OrderPlaced {orderId, userId, product, timestamp}\n5. Persisted to Event Store\n6. Published to Kafka → consumed by projections\n\nRead side:\n7. OrderProjection consumes event → upserts into orders_read table\n8. Query: SELECT * FROM orders_read — fast, no joins"
          },
          {
            "title": "Bug Fix Power of Event Sourcing",
            "detail": "Traditional DB: UPDATE orders SET tax=... Previous state gone forever.\n\nEvent Sourcing: discovered a bug in tax calculation? Replay all order events through new tax calculation code → all projections auto-correct.\n\nAlso enables: full audit trail, time-travel queries ('what was state at 3pm Jan 5th?')."
          }
        ],
        "interview": [
          {
            "q": "When would you choose Event Sourcing and when avoid it?",
            "a": "Choose when: audit trail critical (banking/healthcare), time-travel queries needed, multiple read model optimizations.\nAvoid when: simple CRUD with no audit needs, team unfamiliar with DDD, high-frequency events (IoT sensors)."
          },
          {
            "q": "How do you handle schema evolution in Event Sourcing?",
            "a": "Events are immutable. Strategies: (1) Upcasting: transform old events to new schema on load. (2) New event type: OrderPlacedV2. (3) Versioned handlers: event.version field. (4) Copy-transform: replay old events through transformer. NEVER delete original events."
          }
        ]
      },
      {
        "id": "circuit-breaker",
        "title": "Circuit Breaker & Bulkhead",
        "subtitle": "Prevent one failure from cascading into total collapse",
        "realWorld": "Netflix Hystrix prevented a single slow microservice from taking down the entire platform",
        "difficulty": "Hard",
        "explanation": "Resilience patterns prevent cascading failures. Circuit breaker stops calling a failing service. Bulkhead isolates failures to one partition. Retry with exponential backoff + jitter avoids thundering herd on recovery.",
        "analogy": "🚢 Ship bulkhead: a ship divided into watertight compartments. One floods → others sealed. Without them: one hole sinks the whole ship.",
        "concepts": [
          {
            "name": "Circuit Breaker",
            "desc": "CLOSED → OPEN (failing) → HALF-OPEN (test). Three states.",
            "icon": "🔴"
          },
          {
            "name": "Bulkhead",
            "desc": "Separate thread pools per service. One exhausted → others unaffected.",
            "icon": "🚢"
          },
          {
            "name": "Retry + Backoff",
            "desc": "Fail → wait 1s → 2s → 4s → 8s. Exponential with jitter.",
            "icon": "🔄"
          },
          {
            "name": "Timeout",
            "desc": "Never wait forever. Payment service: 500ms max, then fail fast.",
            "icon": "⏱️"
          },
          {
            "name": "Fallback",
            "desc": "Circuit open → return cached/default/degraded response.",
            "icon": "🔃"
          },
          {
            "name": "Jitter",
            "desc": "1000 clients fail → all retry at 1s = thundering herd. Jitter spreads retries.",
            "icon": "🎲"
          }
        ],
        "deepDive": [
          {
            "title": "Circuit Breaker State Machine",
            "detail": "CLOSED (normal):\n→ Track failure_count in sliding window (last 10 requests)\n→ If failure_rate > 50% → transition to OPEN\n\nOPEN (failing fast):\n→ ALL requests rejected immediately with fallback\n→ Timer: wait 30 seconds cool-down\n→ After 30s → HALF-OPEN\n\nHALF-OPEN (testing recovery):\n→ Allow ONE request through\n→ Success → CLOSED\n→ Failure → back to OPEN"
          },
          {
            "title": "Thundering Herd & Jitter",
            "detail": "Naive retry: all clients fail → all retry simultaneously → DB overwhelmed.\n\nExponential Backoff:\nAttempt 1: wait 1s\nAttempt 2: wait 2s\nAttempt 3: wait 4s\nAttempt 4: wait 8s (cap 30s)\n\nFull Jitter: wait random(0, 2^attempt) seconds.\n→ Retries spread evenly across time window.\n\nNetflix result: Retry+Jitter+CB reduced cascading failures by 90% during AWS outages."
          }
        ],
        "interview": [
          {
            "q": "Design a resilience strategy for a service with 5 external dependencies.",
            "a": "(1) Timeouts: each call has max timeout (200ms cache, 500ms DB).\n(2) Circuit breakers: one per dependency.\n(3) Bulkhead: separate thread pools.\n(4) Retry: exponential backoff + jitter for transient failures.\n(5) Fallback: degraded-mode response per dependency.\n(6) Monitoring: alert if circuit opens."
          },
          {
            "q": "How does bulkhead prevent cascading failure?",
            "a": "Shared pool (100 threads): B times out at 5s → threads pile up → pool exhausted → ALL calls rejected.\n\nBulkhead: each service gets own pool. B's pool exhausts → only B calls rejected. C, D, E still work."
          }
        ]
      },
      {
        "id": "saga",
        "title": "Saga Pattern (Distributed Transactions)",
        "subtitle": "Maintain data consistency without a distributed lock",
        "realWorld": "Uber uses Saga for ride transactions across payments, driver, maps services. Airbnb uses it for booking flow.",
        "difficulty": "Expert",
        "explanation": "Distributed transactions (2PC) require locking resources across services — expensive and fragile. The Saga pattern breaks a transaction into a sequence of local transactions, each with a compensating transaction for rollback.",
        "analogy": "✈️ Travel booking: Book flight + hotel + car. If hotel fails, saga runs compensating transactions: cancel flight, cancel car. Each step has a rollback. No global lock — each service handles its own data.",
        "concepts": [
          {
            "name": "Saga",
            "desc": "Sequence of local transactions. Each service commits locally and publishes event.",
            "icon": "📜"
          },
          {
            "name": "Compensating Transaction",
            "desc": "Reversal of a completed step. 'RefundPayment' compensates 'ChargePayment'.",
            "icon": "↩️"
          },
          {
            "name": "Choreography",
            "desc": "Services react to events from each other. Decentralized. No coordinator.",
            "icon": "🎭"
          },
          {
            "name": "Orchestration",
            "desc": "Central saga orchestrator tells each service what to do. Easier to debug.",
            "icon": "🎯"
          },
          {
            "name": "Pivotal Transaction",
            "desc": "The point of no return. Before: rollback possible. After: must complete forward.",
            "icon": "⚠️"
          },
          {
            "name": "Idempotency",
            "desc": "Each step must be safe to retry. Use idempotency keys.",
            "icon": "🔁"
          }
        ],
        "deepDive": [
          {
            "title": "Choreography vs Orchestration",
            "detail": "Choreography:\n→ Each service publishes domain events, others subscribe\n→ No central coordinator\n→ Pros: loose coupling, services are independent\n→ Cons: hard to track saga state, harder to debug, implicit dependencies\n\nOrchestration:\n→ Saga Orchestrator sends commands to each service\n→ Services reply with success/failure\n→ Orchestrator decides next step or compensate\n→ Pros: clear workflow, easy to monitor, simple rollback\n→ Cons: orchestrator is a single point of failure (mitigate with persistence)"
          },
          {
            "title": "Uber's Trip Booking Saga",
            "detail": "1. CreateTrip (state: PENDING)\n2. AuthorizePayment → success → state: PAYMENT_AUTH\n3. AssignDriver → success → state: DRIVER_ASSIGNED\n4. SendNotification → success → state: ACTIVE\n\nFailure at step 3 (no driver):\n→ Compensate: ReleasePaymentAuth\n→ State: CANCELLED + reason: NO_DRIVER_AVAILABLE\n\nFailure at step 4 (notification service down):\n→ Non-critical: continue anyway (trip still works)\n→ Retry notification in background"
          }
        ],
        "interview": [
          {
            "q": "Why not use 2-Phase Commit (2PC) instead of Sagas?",
            "a": "2PC issues: (1) Blocking: all resources locked until all ACK → low throughput. (2) Single coordinator SPOF — coordinator crash = resources locked forever. (3) Doesn't work across different databases/services.\nSagas: no distributed lock, each service owns its data, works across DB types. Tradeoff: no atomicity — must design compensating transactions and handle partial failures."
          },
          {
            "q": "How do you handle a compensating transaction that also fails?",
            "a": "Compensating transactions should be: (1) Idempotent — safe to retry multiple times. (2) Retried with exponential backoff until success. (3) Alerted if repeated failure — human intervention needed. (4) Last resort: 'backward recovery' — undo everything vs 'forward recovery' — keep retrying. Design compensations to always eventually succeed."
          }
        ]
      }
    ]
  },
  {
    "id": "adv-scalability",
    "emoji": "📈",
    "label": "Scalability & Performance",
    "color": "#0ea5e9",
    "bg": "#f0f9ff",
    "border": "#bae6fd",
    "tag": "Senior Level",
    "topics": [
      {
        "id": "sharding",
        "title": "Database Sharding",
        "subtitle": "Horizontally partition data across multiple nodes",
        "realWorld": "Instagram shards user data across 12,000+ PostgreSQL shards. Discord uses shard-based routing for 19B+ messages.",
        "difficulty": "Hard",
        "explanation": "Sharding splits a large database into smaller pieces (shards) across multiple servers. Each shard holds a subset of the data. This enables horizontal scaling — adding more servers to handle more load.",
        "analogy": "📚 Library with 26 librarians: A–E books with librarian 1, F–J with librarian 2, etc. Each finds books faster because they only search their section. Adding more books = hire more librarians.",
        "concepts": [
          {
            "name": "Shard Key",
            "desc": "The column used to route data to shards. user_id, geo_region.",
            "icon": "🔑"
          },
          {
            "name": "Hash-based",
            "desc": "shard = hash(key) % N. Even distribution but resharding is painful.",
            "icon": "#️⃣"
          },
          {
            "name": "Range-based",
            "desc": "Shard by value range (A-M, N-Z). Easy range queries, hotspot risk.",
            "icon": "🗺️"
          },
          {
            "name": "Directory-based",
            "desc": "Lookup table maps keys to shards. Flexible, but table is a bottleneck.",
            "icon": "📋"
          },
          {
            "name": "Hot Shard",
            "desc": "One shard gets disproportionate load (celebrity users). Use sub-sharding.",
            "icon": "⚡"
          },
          {
            "name": "Cross-shard Join",
            "desc": "Queries spanning shards are expensive. Denormalize or use scatter-gather.",
            "icon": "🔗"
          }
        ],
        "deepDive": [
          {
            "title": "Consistent Hashing",
            "detail": "Problem with hash(key) % N: adding/removing a shard reshuffles almost all keys.\n\nConsistent hashing: arrange N shards on a virtual ring (0 to 2^32). Map each key to the ring → find nearest shard clockwise.\n\nAdding shard: only keys on the segment between new shard and previous shard move.\nResult: only ~1/N keys remapped instead of almost all.\n\nUsed by: DynamoDB, Cassandra, Memcached (ketama)."
          },
          {
            "title": "Resharding Strategies",
            "detail": "Online resharding: copy data to new shards, switch routing, backfill.\n\nVirtual shards: create 1000 virtual shards → map to physical nodes. Adding a node: reassign some virtual shards. Less data movement.\n\nDoubling strategy: shard count always doubles (1→2→4→8). Old shards split cleanly — no data moves between non-sibling shards."
          }
        ],
        "interview": [
          {
            "q": "How would you shard a social media app's user data?",
            "a": "Shard by user_id hash. 1024 virtual shards → mapped to physical nodes. Celebrity accounts: sub-shard by post_id or use a fan-out service. Cross-shard queries (mutual friends): scatter-gather or denormalize friendship data."
          },
          {
            "q": "What is consistent hashing and why does it matter?",
            "a": "Maps keys and shards onto a ring. Each key routes to nearest shard clockwise. Adding a node: only 1/N keys move instead of reshuffling everything. Critical for dynamic scaling without downtime."
          }
        ]
      },
      {
        "id": "caching",
        "title": "Caching Strategies",
        "subtitle": "The secret weapon behind every fast system",
        "realWorld": "Twitter's timeline cache serves 300K reads/sec. CDNs serve 70% of internet traffic from cache.",
        "difficulty": "Medium",
        "explanation": "Caching stores frequently accessed data in a faster storage layer. Instead of hitting the database every time, reads come from cache (memory). The art is in knowing what to cache, when to invalidate, and how to handle failures.",
        "analogy": "📖 Bookmarks: instead of googling the same page 100 times a day, you bookmark it. Cache = bookmarks for your database. TTL = 'this bookmark expires next month'.",
        "concepts": [
          {
            "name": "Cache-Aside",
            "desc": "App checks cache → miss → fetch DB → store in cache. Most common pattern.",
            "icon": "📥"
          },
          {
            "name": "Write-Through",
            "desc": "Write to cache + DB simultaneously. Always consistent. Slower writes.",
            "icon": "✍️"
          },
          {
            "name": "Write-Behind",
            "desc": "Write to cache → async flush to DB. Fast writes. Risk: data loss on crash.",
            "icon": "📬"
          },
          {
            "name": "Read-Through",
            "desc": "Cache sits in front of DB. Miss → cache fetches DB automatically.",
            "icon": "📤"
          },
          {
            "name": "Cache Stampede",
            "desc": "1000 requests miss simultaneously → all hit DB. Use probabilistic early expiry.",
            "icon": "💀"
          },
          {
            "name": "Eviction Policies",
            "desc": "LRU (Least Recently Used), LFU (Least Frequently Used), FIFO.",
            "icon": "🔑"
          }
        ],
        "deepDive": [
          {
            "title": "Cache Stampede (Thundering Herd)",
            "detail": "Hot cache key expires at t=0. Thousands of requests all miss and hammer DB simultaneously.\n\nSolutions:\n1. Mutex/Lock: only one request fetches DB, others wait.\n2. Probabilistic early expiry: randomly expire before TTL. recompute_prob = exp((current_time - expires)/beta). Before TTL: some % of reads recompute early, spreading the load.\n3. Background refresh: cron job refreshes before TTL expires.\n\nNetflix uses: staggered TTLs across cache tiers + background refresh."
          },
          {
            "title": "Cache Hierarchy",
            "detail": "L1 (CPU cache): nanoseconds. Not your concern.\nL2 (Local in-process): e.g. Guava Cache. ~1μs. Limited size. Per-instance.\nL3 (Distributed): Redis, Memcached. ~1ms. Shared across instances. \nL4 (CDN): edge nodes globally. ~10ms. Static assets, API responses.\n\nRule: each layer reduces load on the next. CDN → load balancer → app → Redis → DB."
          }
        ],
        "interview": [
          {
            "q": "You have a leaderboard updating every second with 10M users. How do you cache it?",
            "a": "Redis Sorted Set: ZADD leaderboard score user_id. O(log N) updates. Top 100: ZREVRANGE leaderboard 0 99.\nCache full leaderboard: too expensive to recompute on every request. Instead: cache top-1000 in Redis, rebuild every 5 seconds in background. User's rank: compute lazily on request."
          },
          {
            "q": "What's cache-aside vs read-through caching?",
            "a": "Cache-aside: application manages cache. On miss: app fetches DB, stores in cache. Full control, but cache miss logic in every service.\nRead-through: cache is in front of DB. Miss → cache fetches DB automatically. Simpler app code, but harder to customize fetch logic."
          }
        ]
      },
      {
        "id": "messaging",
        "title": "Message Queues & Event Streaming",
        "subtitle": "Decouple services and handle traffic spikes gracefully",
        "realWorld": "Uber processes 1M+ trips/day through Kafka. LinkedIn processes 7 trillion events/day via Kafka.",
        "difficulty": "Medium",
        "explanation": "Message queues decouple producers and consumers. Producers don't wait for consumers. Events are buffered during traffic spikes. Consumers can scale independently. Failed consumers retry from queue.",
        "analogy": "📮 Post office analogy: Producer drops letter in mailbox (queue). Consumer picks up when ready. Mailbox = buffer. Messages don't get lost if consumer is slow. Different from direct call (phone) — no waiting on hold.",
        "concepts": [
          {
            "name": "Producer",
            "desc": "Sends messages to queue/topic. Doesn't know who consumes.",
            "icon": "📤"
          },
          {
            "name": "Consumer",
            "desc": "Reads and processes messages. Can scale horizontally.",
            "icon": "📥"
          },
          {
            "name": "Queue (P2P)",
            "desc": "Each message consumed once. RabbitMQ, SQS. Order processing.",
            "icon": "📋"
          },
          {
            "name": "Topic (Pub/Sub)",
            "desc": "Each subscriber gets all messages. Kafka. Event broadcasting.",
            "icon": "📡"
          },
          {
            "name": "Dead Letter Queue",
            "desc": "Failed messages after N retries → DLQ for inspection.",
            "icon": "🔁"
          },
          {
            "name": "Consumer Group",
            "desc": "Kafka: multiple consumers share topic partitions. Parallel processing.",
            "icon": "⚙️"
          }
        ],
        "deepDive": [
          {
            "title": "Kafka Architecture Deep Dive",
            "detail": "Topic: logical stream of events.\nPartition: topic divided into N ordered logs. Parallelism unit.\nOffset: position of each message in partition. Consumers track their own offset.\nConsumer Group: all consumers in group share partitions. Max parallelism = partition count.\n\nProducer → decides partition (by key hash) → appends to log\nConsumer → polls partition → process → commit offset\n\nRetention: Kafka keeps messages for N days (default 7). Consumers can replay."
          },
          {
            "title": "Exactly-Once vs At-Least-Once",
            "detail": "At-most-once: fire and forget. Messages can be lost. Acceptable for: logs, metrics.\n\nAt-least-once: retry until ACK. Messages can duplicate. Must be idempotent consumer.\n\nExactly-once: hardest. Kafka transactions: producer + consumer commit atomically. Applications must use Kafka Transactions API.\n\nMost systems choose at-least-once + idempotent consumers (cheaper, simpler)."
          }
        ],
        "interview": [
          {
            "q": "When would you use a message queue vs direct API calls?",
            "a": "Queue when: (1) Consumer is slower than producer (traffic spikes). (2) Reliable delivery needed (retries). (3) Fan-out to multiple services. (4) Decoupling deployment cycles.\nDirect API when: (1) Synchronous response needed (payment confirmation). (2) Simple, low-traffic service. (3) Consistency required across both services."
          },
          {
            "q": "How would you ensure no message is processed twice?",
            "a": "Idempotency key: include a unique ID with each message. Consumer checks 'have I processed this ID?' using a Redis SET or DB unique constraint. If yes, skip. This is at-least-once delivery + idempotent consumer = effectively exactly-once."
          }
        ]
      }
    ]
  },
  {
    "id": "adv-fundamentals",
    "emoji": "🔬",
    "label": "Fundamentals & Data Structures",
    "color": "#0d9488",
    "bg": "#f0fdfa",
    "border": "#99f6e4",
    "tag": "Core Concepts",
    "topics": [
      {
        "id": "cap",
        "title": "CAP Theorem",
        "subtitle": "You can only pick 2 of 3 — know which 2 to pick",
        "realWorld": "DynamoDB chooses AP (Available + Partition-tolerant). HBase chooses CP (Consistent + Partition-tolerant).",
        "difficulty": "Medium",
        "explanation": "In any distributed system, when a network partition (P) occurs, you must choose between Consistency (C) and Availability (A). P is essentially unavoidable in distributed systems, so the real choice is C vs A during partitions.",
        "analogy": "🍕 Pizza shop during a storm: Consistent = only sell when all stores agree on price. Available = sell at any price locally. Partition-tolerant = keep selling even when stores can't talk. You can't guarantee all 3 when there's a storm.",
        "concepts": [
          {
            "name": "Consistency",
            "desc": "Every read gets the latest write (or an error). All nodes see same data.",
            "icon": "✅"
          },
          {
            "name": "Availability",
            "desc": "Every request gets a response (not necessarily latest data).",
            "icon": "🟢"
          },
          {
            "name": "Partition Tolerance",
            "desc": "System works even if nodes can't communicate. Always needed.",
            "icon": "🌐"
          },
          {
            "name": "CP Systems",
            "desc": "HBase, MongoDB, Redis, ZooKeeper. Sacrifice availability for consistency.",
            "icon": "🏦"
          },
          {
            "name": "AP Systems",
            "desc": "Cassandra, DynamoDB, CouchDB. Stay available, may return stale data.",
            "icon": "⚡"
          },
          {
            "name": "PACELC",
            "desc": "Extends CAP: even without partition, tradeoff exists between Latency and Consistency.",
            "icon": "🔄"
          }
        ],
        "deepDive": [
          {
            "title": "Why P is Non-Negotiable",
            "detail": "In any real distributed system, the network WILL fail. Packets drop. Switches fail. Datacenters lose connectivity.\n\nIf you don't handle partitions: your system goes down entirely when any network issue occurs.\n\nSo P is mandatory. The real choice: during a partition, do you:\n→ Reject requests until consistency restored (C)\n→ Serve potentially stale data (A)"
          },
          {
            "title": "PACELC — Better than CAP",
            "detail": "CAP only addresses partitions. PACELC adds the normal-case tradeoff:\n\nP → AC: during Partition, choose A or C (CAP)\nELC: Else, even when no partition, choose Latency vs Consistency\n\nDynamoDB: AP (partition) + EL (else: prioritizes low latency)\nSpanner: CP (partition) + EC (else: prioritizes consistency)\n\nMost real discussions are about E-L-C, not just P."
          }
        ],
        "interview": [
          {
            "q": "Is CAP theorem still relevant today?",
            "a": "CAP is useful but oversimplified. Real systems are more nuanced: (1) Partitions are rare and temporary, not binary. (2) Consistency has many levels (not just linearizable vs not). (3) PACELC better captures normal-case latency tradeoffs. CAP is still useful for classification (CP vs AP) but shouldn't drive all design decisions."
          },
          {
            "q": "Cassandra is AP — does that mean it can't be consistent?",
            "a": "Cassandra is tunable. Default: AP with eventual consistency. But with QUORUM reads+writes (W+R>N), you get strong consistency. So 'AP system' means 'designed to favor availability' not 'incapable of consistency'. This is why tunable consistency matters."
          }
        ]
      },
      {
        "id": "rate-limiting",
        "title": "Rate Limiting Algorithms",
        "subtitle": "Protect your systems from abuse and overload",
        "realWorld": "Stripe: 100 req/sec per API key. Twitter: 300 tweets/3 hours. GitHub: 5000 API calls/hour.",
        "difficulty": "Medium",
        "explanation": "Rate limiting controls how many requests a client can make in a given time window. Different algorithms have different trade-offs: fixed window is simple but allows burst exploitation, token bucket allows controlled bursting.",
        "analogy": "🚗 Highway on-ramp metering: cars enter highway one by one (rate limiting). During rush hour, you can burst for a bit (token bucket). Fixed windows = everyone rushes in at once when the light changes.",
        "concepts": [
          {
            "name": "Fixed Window",
            "desc": "Count resets every N seconds. Simple. Allows 2x burst at window boundary.",
            "icon": "🪟"
          },
          {
            "name": "Sliding Window Log",
            "desc": "Track each request timestamp. Accurate. Memory-intensive.",
            "icon": "🌊"
          },
          {
            "name": "Sliding Window Counter",
            "desc": "Hybrid. Previous window weighted by overlap. Good accuracy, O(1).",
            "icon": "📊"
          },
          {
            "name": "Token Bucket",
            "desc": "Tokens added at rate R. Request costs 1 token. Allows bursting.",
            "icon": "🪣"
          },
          {
            "name": "Leaky Bucket",
            "desc": "Requests queue at fixed rate. Smooth output. No bursting.",
            "icon": "💧"
          },
          {
            "name": "Distributed RL",
            "desc": "Redis INCR + EXPIRE for atomic counters across multiple servers.",
            "icon": "🔑"
          }
        ],
        "deepDive": [
          {
            "title": "Token Bucket vs Leaky Bucket",
            "detail": "Token Bucket:\n- Tokens accumulate at rate R (max capacity B)\n- Each request consumes 1 token\n- If no tokens: reject request\n- Allows bursting up to B requests instantly\n- Used by: AWS, Stripe\n\nLeaky Bucket:\n- Requests enter a queue\n- Processed at fixed rate R\n- Queue overflows → reject\n- Smooth output, no bursting\n- Used by: NGINX rate limiting\n\nChoose token bucket for: APIs where occasional bursts are okay.\nChoose leaky bucket for: smooth traffic shaping (video streaming, payments)."
          },
          {
            "title": "Distributed Rate Limiting with Redis",
            "detail": "Problem: multiple API servers. Each tracks its own count. Client can bypass by hitting different servers.\n\nSolution: Redis as central counter.\n\nLua script (atomic):\nlocal count = redis.call('INCR', key)\nif count == 1 then redis.call('EXPIRE', key, window) end\nif count > limit then return 0 end\nreturn 1\n\nWhy Lua? Lua scripts are atomic in Redis — no race condition between INCR and EXPIRE."
          }
        ],
        "interview": [
          {
            "q": "Design a rate limiter for a public API (100 req/min per user).",
            "a": "Token bucket in Redis. Key: 'rate:user:{userId}'. Tokens refill at 100/min. On each request: DECR token count. If <0: return 429 Too Many Requests + Retry-After header. Sliding window for fairness. IP-based fallback for anonymous users. Consider separate limits: read (100/min) vs write (20/min)."
          },
          {
            "q": "What's the flaw with fixed window rate limiting?",
            "a": "Boundary burst attack: limit is 100/min. At t=0:59, send 100 requests. At t=1:00 (new window), send 100 more. Client sends 200 requests in 2 seconds. Sliding window solves this by considering rolling time window, preventing boundary exploitation."
          }
        ]
      },
      {
        "id": "bloom-filter",
        "title": "Bloom Filters & Probabilistic DS",
        "subtitle": "Trade perfect accuracy for massive space efficiency",
        "realWorld": "Google Chrome uses Bloom filter for malicious URL detection. Cassandra uses it to avoid disk lookups for nonexistent keys.",
        "difficulty": "Hard",
        "explanation": "A Bloom filter is a space-efficient probabilistic structure for set membership queries. It can definitely say 'not in set' but only 'probably in set'. Useful when checking billions of items and occasional false positives are acceptable.",
        "analogy": "🎯 Night club bouncer with a fuzzy list: bouncer can say 'definitely not on the list' or 'probably on the list'. Never a false negative (everyone on list gets in). Rare false positives (non-member occasionally let in).",
        "concepts": [
          {
            "name": "Bit Array",
            "desc": "m-bit array, initially all 0s. Bloom filter's core data structure.",
            "icon": "🔢"
          },
          {
            "name": "k Hash Functions",
            "desc": "Each item hashed k times → k bit positions set to 1.",
            "icon": "#️⃣"
          },
          {
            "name": "False Negative",
            "desc": "Impossible — if all k bits set, item was definitely added.",
            "icon": "❌"
          },
          {
            "name": "False Positive",
            "desc": "k bits set by OTHER items. Tunable with m and k.",
            "icon": "⚠️"
          },
          {
            "name": "Space Efficiency",
            "desc": "~10 bits per element for 1% FP rate. vs 64 bits for a hash set entry.",
            "icon": "📈"
          },
          {
            "name": "No Deletion",
            "desc": "Can't unset bits (other items share them). Use Counting Bloom Filter.",
            "icon": "🗑️"
          }
        ],
        "deepDive": [
          {
            "title": "Optimal Parameters",
            "detail": "Given n expected items and desired false positive rate p:\n\nm (bits) = -n × ln(p) / (ln 2)²\nk (hash functions) = (m/n) × ln 2\n\nExample: 1M items, 1% FP rate:\nm = 9.6M bits = ~1.2 MB (vs 8MB for a hash set)\nk = 7 hash functions\n\n0.1% FP rate: 14.4M bits = ~1.8 MB\n\nBloom filter: 1.8 MB vs hash set: 8 MB for same accuracy."
          },
          {
            "title": "Real-World Applications",
            "detail": "Chrome Safe Browsing: 2B+ URLs. Checking every URL against server would be too slow. Local Bloom filter (small) → if hit, check against full server list. Reduces server calls by 99%.\n\nCassandra: before disk lookup for a key, check Bloom filter. If definitely not present → skip disk read. Reduces unnecessary I/O by 50–80%.\n\nRedis: RedisBloom module for rate limiting, duplicate detection.\n\nMedium: 'Have you read this story before?' — track per-user read history."
          }
        ],
        "interview": [
          {
            "q": "When would you use a Bloom filter?",
            "a": "Use when: (1) Checking membership in a massive set (billions of items). (2) False positives are acceptable but false negatives are not. (3) Space is constrained (filter stays in RAM). (4) Fast lookup needed (O(k) = O(1) effectively).\nDon't use: (1) You need exact membership (false positives unacceptable). (2) You need to enumerate all items. (3) You need deletion (use Counting Bloom Filter instead)."
          },
          {
            "q": "How would you use a Bloom filter to reduce database load?",
            "a": "Problem: service checks DB for user IDs that mostly don't exist (causing wasted DB queries).\nSolution: Load all existing user IDs into Bloom filter at startup. On request: check filter first. 'Definitely not' → return 404 immediately. 'Probably yes' → check DB.\nResult: eliminates 90%+ of negative DB queries. Refresh filter periodically or use write-through to add new IDs."
          }
        ]
      }
    ]
  }
];