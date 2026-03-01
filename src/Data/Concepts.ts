import type { ConceptSection } from "../Types/globaltypes";

export const CONCEPTS: ConceptSection[] = [
  // ─── SECTION 1: CORE FOUNDATIONS ──────────────────────────────────────────
  {
    id: "c-foundations", emoji: "🧱", label: "Core Foundations", color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe",
    topics: [
      // TOPIC 1
      {
        id: "what-is-sd", title: "What is System Design?", subtitle: "Blueprint of software at scale",
        realWorld: "Amazon designs every service to handle Black Friday 10× traffic",
        explanation: "System Design is the process of defining the architecture, components, modules, interfaces, and data flow of a system to satisfy specified requirements. It's not about writing code — it's about making decisions that determine how millions of users interact with your product reliably.",
        analogy: "🏗️ Think of it like designing a city. Before building, you plan roads (APIs), water pipes (databases), electricity grids (queues), and zoning laws (access control). No good city is built without a blueprint.",
        concepts: [
          { name: "Functional Requirements", desc: "What the system MUST do — login, send message, upload photo", icon: "✅" },
          { name: "Non-Functional Requirements", desc: "How well it does it — 99.9% uptime, <200ms latency, 1M concurrent users", icon: "📏" },
          { name: "Constraints", desc: "Budget, team size, time, compliance (GDPR, HIPAA)", icon: "🔒" },
        ],
        caseStudy: {
          company: "WhatsApp", logo: "💬", challenge: "Support 2 billion users globally with 50 engineers (2014)",
          approach: [
            "Erlang-based backend: handles millions of concurrent connections per server",
            "Single responsibility: each server handles only messaging",
            "No read receipts stored server-side: reduces storage 90%",
            "Minimize features: pure messaging focus",
            "Functional: send/receive messages, media, calls",
            "Non-functional: <500ms delivery, end-to-end encryption, offline queuing",
          ],
          outcome: "1 million messages/second with just 50 engineers — most efficient team in tech history",
        },
      },

      // TOPIC 2
      {
        id: "scalability", title: "Scalability: Vertical vs Horizontal", subtitle: "Grow up or grow out?",
        realWorld: "YouTube scaled from 1 server to millions by going horizontal on commodity hardware",
        explanation: "Vertical scaling (scale-up) means adding more resources to a single machine — bigger CPU, more RAM. Horizontal scaling (scale-out) means adding more machines. Vertical scaling has a physical ceiling and a single point of failure. Horizontal scaling is theoretically unlimited but requires distributed system design.",
        analogy: "🏋️ Vertical = one bodybuilder lifting heavier weights. Horizontal = recruiting a team to share the load. The team scales indefinitely; the bodybuilder hits a human limit.",
        concepts: [
          { name: "Vertical Scaling", desc: "Upgrade CPU/RAM on one machine. Simple, expensive, has hard ceiling.", icon: "⬆️" },
          { name: "Horizontal Scaling", desc: "Add more servers. Needs load balancer, stateless design, distributed storage.", icon: "➡️" },
          { name: "Stateless Services", desc: "No server stores session — any server can handle any request. Required for horizontal scale.", icon: "📦" },
          { name: "Elasticity", desc: "Auto-scale up during peak (Black Friday), scale down at night to save cost.", icon: "🔄" },
        ],
        caseStudy: {
          company: "Instagram", logo: "📸", challenge: "0 to 1M users in 2 months, 13M in 1 year with 3 engineers",
          approach: [
            "Started: single PostgreSQL server + Django (vertical only)",
            "First bottleneck: DB reads — added read replicas (horizontal read layer)",
            "Second bottleneck: web servers — put Nginx load balancer in front of multiple Django instances",
            "Photos: moved to S3 + CDN immediately — never stored on app servers",
            "Sharded PostgreSQL by user_id when hitting single-server write limit",
            "Used Django's stateless design: any server handles any request",
          ],
          outcome: "3 engineers served 13M users before Facebook acquisition. Blueprint for lean startups.",
        },
      },

      // TOPIC 3
      {
        id: "availability", title: "Availability, Reliability & SLA", subtitle: "How 'always-on' do you need to be?",
        realWorld: "AWS S3 promises 99.999999999% (11 nines) durability",
        explanation: "Availability measures the percentage of time a system is operational. 99.9% sounds good, but that's 8.7 hours of downtime per year. 99.99% is only 52 minutes. FAANG companies target 99.999% — just 5 minutes/year.",
        analogy: "✈️ Airlines guarantee departure within 15 minutes 90% of the time. That's their SLA. The gate (server), crew (backend), and ATC (load balancer) all contribute to that promise.",
        concepts: [
          { name: "SLA (Service Level Agreement)", desc: "Contract with customers: '99.9% uptime or we refund'", icon: "📜" },
          { name: "SLO (Service Level Objective)", desc: "Internal target: 'We aim for 99.95% internally'", icon: "🎯" },
          { name: "SLI (Service Level Indicator)", desc: "Actual measured metric: 'Last 30 days: 99.97% achieved'", icon: "📊" },
          { name: "Error Budget", desc: "SLO gives you a budget of allowed failures before action is required", icon: "💰" },
        ],
        caseStudy: {
          company: "Google Maps", logo: "🗺️", challenge: "1 billion users rely on maps — downtime = accidents",
          approach: [
            "SLA: 99.9% availability promised to API customers",
            "SLO: Internal target of 99.99%",
            "SLI: Measured via synthetic probes every 60 seconds globally",
            "Error Budget: 0.01% = 52 min/year to deploy risky changes",
            "Multi-region: If US-EAST fails, traffic routes to US-WEST in <30 seconds",
            "Graceful degradation: If live traffic fails, show cached routes",
          ],
          outcome: "99.99% uptime across 1B users. Engineers have 52 min/year budget to ship fast.",
        },
      },

      // TOPIC 4
      {
        id: "latency-throughput", title: "Latency vs Throughput", subtitle: "Speed of one request vs. volume per second",
        realWorld: "Google's target: search results in <100ms",
        explanation: "Latency is how long ONE request takes. Throughput is how many requests per second the system handles. They're often in tension — optimizing for throughput increases latency and vice versa.",
        analogy: "🚗 Latency = time for one car to cross a bridge. Throughput = total cars crossing per hour. A 4-lane bridge (high throughput) doesn't make any single car faster.",
        concepts: [
          { name: "p50 Latency", desc: "Median: 50% of requests are faster than this. 100ms p50 is good.", icon: "📊" },
          { name: "p99 Latency", desc: "Tail latency: the slowest 1%. Amazon found 100ms extra = 1% less sales.", icon: "🐌" },
          { name: "Throughput (QPS)", desc: "Queries Per Second. Twitter handles ~500K QPS at peak.", icon: "⚡" },
          { name: "Bandwidth", desc: "Data transfer capacity. Netflix uses 15% of global internet bandwidth.", icon: "📶" },
        ],
        caseStudy: {
          company: "Amazon Product Page", logo: "🛒", challenge: "100ms of extra latency = 1% drop in revenue = $180M/year",
          approach: [
            "Target: p99 latency < 300ms for product pages",
            "Pre-compute recommendations (no real-time ML at request time)",
            "Cache inventory counts — stale by 30 seconds is acceptable",
            "Parallel fetch: product data + reviews + ads called simultaneously",
            "Timeout fast: if ad server > 50ms, show nothing — don't wait",
            "CDN for images: nearest edge server, not origin",
          ],
          outcome: "Average product page loads in 180ms. 1% latency improvement = $18M additional annual revenue.",
        },
      },

      // TOPIC 5
      {
        id: "cap-theorem", title: "CAP Theorem & PACELC", subtitle: "The fundamental trade-off every distributed system faces",
        realWorld: "Your bank chose CP. WhatsApp chose AP. Both are correct for their context.",
        explanation: "CAP: In a distributed system, during a network Partition, you must choose Consistency (no stale reads) or Availability (always responds). PACELC extends this: even without partitions, there's a latency vs. consistency trade-off.",
        analogy: "🏦 Bank vs ATM: Bank won't show wrong balance (CP). ATM dispenses cash even when offline (AP), reconciles later. No right answer — only right for your use case.",
        concepts: [
          { name: "Consistency (C)", desc: "Every read gets the most recent write. No stale data ever.", icon: "✅" },
          { name: "Availability (A)", desc: "System always responds (may return stale data during partition).", icon: "🟢" },
          { name: "Partition Tolerance (P)", desc: "System works even when network splits. ALWAYS required in practice.", icon: "🔌" },
          { name: "Eventual Consistency", desc: "All nodes converge to same value given enough time. DNS, Cassandra, DynamoDB.", icon: "⏳" },
        ],
        caseStudy: {
          company: "Amazon Shopping Cart", logo: "🛒", challenge: "Shopping cart must always work — even during AWS outages",
          approach: [
            "Choice: AP system (DynamoDB) — availability over consistency",
            "You can always add items even if cart is slightly stale",
            "Conflict resolution: if two devices add items offline, MERGE both",
            "Eventual consistency: cart syncs within 1-2 seconds normally",
            "Payment page: switches to CP — must see consistent inventory",
            "Werner Vogels: 'The Amazon shopping cart uses eventual consistency'",
          ],
          outcome: "Zero cart errors during AWS outages. Users never see 'cart unavailable'. Conflicts auto-resolved.",
        },
      },
    ],
  },

  // ─── SECTION 2: LOAD BALANCING & PROXIES ──────────────────────────────────
  {
    id: "c-load-balancing", emoji: "⚖️", label: "Load Balancing & Proxies", color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc",
    topics: [
      // TOPIC 6
      {
        id: "load-balancing", title: "Load Balancing Algorithms", subtitle: "Distribute traffic intelligently across servers",
        realWorld: "Cloudflare's load balancers handle 46M requests/second across 285 cities",
        explanation: "A load balancer distributes incoming requests across multiple backend servers. The algorithm determines HOW requests are routed. Wrong algorithm = hot servers and cold servers. Right algorithm = even utilization and high availability.",
        analogy: "🏥 Hospital triage: Patients don't choose their own doctor. A triage nurse (load balancer) routes based on urgency (weighted), next available doctor (round-robin), or nearest specialist (least-connections).",
        concepts: [
          { name: "Round Robin", desc: "Cycle through servers in order: 1→2→3→1→2→3. Simple, ignores server load.", icon: "🔄" },
          { name: "Least Connections", desc: "Route to server with fewest active connections. Better for long-lived requests.", icon: "📉" },
          { name: "IP Hash", desc: "Hash client IP → same server every time. Required for sticky sessions.", icon: "🔑" },
          { name: "Weighted Round Robin", desc: "Server A gets 3× more traffic than B if it has 3× the capacity.", icon: "⚖️" },
        ],
        caseStudy: {
          company: "Shopify Black Friday", logo: "🛍️", challenge: "$9.3B in sales in 24 hours — traffic spikes 10× in seconds",
          approach: [
            "Layer 4 LB (TCP): Routes based on IP/port — fastest, used at edge",
            "Layer 7 LB (HTTP): Routes based on URL path — /checkout → checkout service",
            "Least-connections for checkout: long-lived transactions need even distribution",
            "Round-robin for product pages: stateless, any server is equally fast",
            "Health checks every 5 seconds: unhealthy server removed in <10s",
            "Auto-scaling: LB detects backend count change, redistributes automatically",
          ],
          outcome: "$9.3B GMV processed in 24h with zero platform downtime. Peak: $3.5M/minute.",
        },
      },

      // TOPIC 7
      {
        id: "reverse-proxy", title: "Reverse Proxy & API Gateway", subtitle: "The gatekeeper between clients and your services",
        realWorld: "Nginx powers 34% of the web. Kong API Gateway handles 2T+ API calls/year",
        explanation: "A reverse proxy sits in front of your servers, acting as an intermediary. It provides SSL termination, compression, caching, and shields backend IPs. An API gateway extends this with auth, rate limiting, request routing, and observability.",
        analogy: "🏢 Hotel concierge: Guests don't navigate directly to the kitchen, laundry, or maintenance. The concierge (reverse proxy) receives all requests and routes them. The API gateway is the concierge + security desk + billing.",
        concepts: [
          { name: "SSL Termination", desc: "Reverse proxy handles HTTPS decryption, backends communicate via HTTP internally.", icon: "🔐" },
          { name: "Request Routing", desc: "api.example.com/users → User Service; /products → Product Service.", icon: "🚦" },
          { name: "Rate Limiting", desc: "100 requests/minute per API key. Excess requests return 429 Too Many Requests.", icon: "🛑" },
          { name: "Auth Middleware", desc: "Validate JWT token at gateway — backends trust the gateway, skip re-auth.", icon: "🛡️" },
        ],
        caseStudy: {
          company: "Stripe API Gateway", logo: "💳", challenge: "Serve 100+ API endpoints to millions of developers with reliability + security",
          approach: [
            "All requests hit API gateway first — never directly reach microservices",
            "Auth: API key validated at gateway; invalid key = 401 immediately, no backend hit",
            "Rate limiting: 100 req/sec per API key enforced at gateway layer",
            "Request routing: /v1/charges → Charges Service; /v1/customers → Customers Service",
            "Versioning: /v1 vs /v2 handled at gateway — old clients still work",
            "Observability: every request logged with latency, status, api_key for debugging",
          ],
          outcome: "99.9999% API availability. Thousands of developers, one consistent entry point.",
        },
      },
    ],
  },

  // ─── SECTION 3: DATABASES ─────────────────────────────────────────────────
  {
    id: "c-databases", emoji: "🗄️", label: "Databases", color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0",
    topics: [
      // TOPIC 8
      {
        id: "sql-vs-nosql", title: "SQL vs NoSQL Deep Dive", subtitle: "Choosing the right database is the most critical decision",
        realWorld: "Airbnb uses MySQL + Elasticsearch + Redis + Hadoop — each for different jobs",
        explanation: "SQL databases store structured data in tables with strict schemas and ACID guarantees. NoSQL covers document stores (MongoDB), key-value (Redis), wide-column (Cassandra), and graph (Neo4j). Each solves different problems.",
        analogy: "📚 SQL = library catalog: strict, organized, every book indexed. NoSQL = Pinterest board: flexible, visual, unstructured.",
        concepts: [
          { name: "ACID (SQL)", desc: "Atomicity, Consistency, Isolation, Durability — guarantees for transactions.", icon: "🔒" },
          { name: "BASE (NoSQL)", desc: "Basically Available, Soft state, Eventually consistent.", icon: "⚡" },
          { name: "Indexing", desc: "B-Tree indexes make queries 1000x faster. Wrong indexes kill write performance.", icon: "📑" },
          { name: "Sharding", desc: "Horizontal partitioning: users A-M on shard1, N-Z on shard2.", icon: "🔪" },
        ],
        caseStudy: {
          company: "Airbnb Polyglot Persistence", logo: "🏠", challenge: "8M listings, 150M users, complex search + transactions + analytics",
          approach: [
            "MySQL: Core transactional data — bookings, payments, user accounts (ACID critical)",
            "Elasticsearch: Search listings by location, price, amenities (complex text/geo)",
            "Redis: Sessions, pricing cache, rate limiting (sub-millisecond reads)",
            "Hadoop + Spark: Nightly fraud detection, host analytics, ML features",
            "S3: 5 billion listing photos, documents (cheap, durable blob storage)",
            "Rule: Each microservice owns its own DB — no cross-service DB access",
          ],
          outcome: "1 billion search queries/month. $70B booking value processed without a data integrity issue.",
        },
      },

      // TOPIC 9
      {
        id: "database-replication", title: "Database Replication & Sharding", subtitle: "Scale reads and writes beyond a single machine",
        realWorld: "Facebook runs thousands of MySQL replicas to serve 3B users' reads",
        explanation: "Replication copies data from a primary to one or more replicas. Read replicas serve SELECT queries, reducing primary load. Sharding splits data across multiple primaries for write scalability. Together they handle FAANG-scale read and write loads.",
        analogy: "📰 Replication = printing thousands of copies of today's newspaper. Everyone reads their own copy. Sharding = different print presses handle different sections — sports, politics, business — each independently.",
        concepts: [
          { name: "Primary-Replica Replication", desc: "Primary handles writes. Replicas serve reads. Lag typically <1 second.", icon: "📡" },
          { name: "Replication Lag", desc: "Replica may be seconds behind primary. Never read your own write from replica.", icon: "⏱️" },
          { name: "Horizontal Sharding", desc: "Split data by key: user_id % 4 → 4 shards. Cross-shard joins are expensive.", icon: "🔀" },
          { name: "Consistent Hashing", desc: "Adding a shard remaps only 1/n keys. Naive modulo remaps everything.", icon: "⭕" },
        ],
        caseStudy: {
          company: "GitHub MySQL Scaling", logo: "🐙", challenge: "100M+ repositories, billions of git objects, 99.99% uptime for developer workflows",
          approach: [
            "Primary MySQL per cluster handles all writes",
            "16+ read replicas per cluster for SELECT queries",
            "Replica lag monitoring: if replica > 5s behind, remove from read pool",
            "Vitess (YouTube's MySQL proxy): transparent sharding on top of MySQL",
            "Shard key: repository_id — all data for one repo stays together",
            "Cross-shard aggregates handled in application layer, not DB joins",
          ],
          outcome: "Petabyte-scale MySQL. Zero downtime migrations. 99.99% availability for 100M developers.",
        },
      },

      // TOPIC 10
      {
        id: "consistent-hashing", title: "Consistent Hashing & Partitioning", subtitle: "Distribute data without reshuffling everything",
        realWorld: "Amazon DynamoDB uses consistent hashing for infinite horizontal scaling",
        explanation: "When you add/remove servers, naive hashing (key % n) remaps almost all keys — causing a thundering herd. Consistent hashing places servers on a virtual ring; adding a server only remaps 1/n of the keys.",
        analogy: "🎡 Ferris wheel: each pod is a server. Adding a new pod only shuffles nearby passengers — not everyone on the wheel.",
        concepts: [
          { name: "Hash Ring", desc: "Servers placed on 360° ring. Key mapped to nearest server clockwise.", icon: "⭕" },
          { name: "Virtual Nodes", desc: "Each real server occupies 150 positions on ring — prevents hot spots.", icon: "🎯" },
          { name: "Replication Factor", desc: "Data stored on next 3 servers on ring for fault tolerance.", icon: "📋" },
          { name: "Hot Partition", desc: "Celebrity problem: all traffic hits one shard — fix: random suffix.", icon: "🔥" },
        ],
        caseStudy: {
          company: "Discord Message Storage", logo: "💬", challenge: "100 billion messages stored. 99% reads on recent messages.",
          approach: [
            "Cassandra with consistent hashing as underlying distribution",
            "Partition key: (channel_id, month) — all July 2024 messages for #general together",
            "Virtual nodes: each Cassandra node has 256 virtual tokens on ring",
            "Replication factor 3: every message on 3 different physical servers",
            "Adding new node: only ~1/n_nodes keys remapped, no thundering herd",
            "Hot channel fix: celebrity channels get dedicated Cassandra nodes",
          ],
          outcome: "Petabyte-scale storage. Adding nodes causes <5% performance impact. 99.99% availability.",
        },
      },
    ],
  },

  // ─── SECTION 4: CACHING ───────────────────────────────────────────────────
  {
    id: "c-caching", emoji: "⚡", label: "Caching Strategies", color: "#d97706", bg: "#fffbeb", border: "#fde68a",
    topics: [
      // TOPIC 11
      {
        id: "cache-patterns", title: "Cache Patterns & Eviction", subtitle: "Which pattern prevents the cache stampede?",
        realWorld: "Facebook serves 100B+ cache hits/day via Memcached",
        explanation: "Cache-aside (lazy loading) is most common: check cache, miss → fetch DB → populate cache. Write-through writes to both DB and cache simultaneously. Write-back writes only to cache, flushes to DB async. LRU, LFU, and TTL govern what gets evicted.",
        analogy: "📚 Cache-aside = check your desk (cache), if missing go to library (DB). Write-through = when you write notes, simultaneously update the library's index. Write-back = scribble on desk, file in library later.",
        concepts: [
          { name: "Cache-Aside (Lazy)", desc: "App checks cache → miss → DB → populate cache. Most common pattern.", icon: "🔍" },
          { name: "Write-Through", desc: "Write to cache AND DB synchronously. Always consistent, slower writes.", icon: "✍️" },
          { name: "LRU Eviction", desc: "Least Recently Used evicted first. Keeps hot data alive. Redis default.", icon: "🗑️" },
          { name: "Cache Stampede", desc: "Cache expires → 10,000 requests hit DB simultaneously. Fix: mutex or probabilistic early expiry.", icon: "🐂" },
        ],
        caseStudy: {
          company: "Twitter Home Timeline", logo: "🐦", challenge: "Show 300M users' personalized feeds in <100ms",
          approach: [
            "Cache-aside: Check Redis for precomputed timeline",
            "Cache hit (99%): Return in 5ms — Redis in-memory lookup",
            "Cache miss (1%): Query Postgres for followed users' tweets, compute, cache",
            "Fan-out on write: When Katy Perry tweets, push to 100M followers' caches",
            "Problem: Katy Perry has 100M followers × 10 writes/day = 1B cache writes",
            "Fix: Hybrid model — celebrities' tweets fetched at read time, not fan-out",
          ],
          outcome: "Timeline served in <100ms for 99% of users. Redis cluster holds 100TB of timeline data.",
        },
      },

      // TOPIC 12
      {
        id: "cdn-edge-caching", title: "CDN & Edge Caching", subtitle: "Deliver content at the speed of geography",
        realWorld: "Cloudflare CDN serves 46 million HTTP requests/second across 285 cities",
        explanation: "A CDN caches content at Points of Presence (PoPs) near users globally. Instead of a user in Mumbai hitting a server in Virginia, they hit a Mumbai edge node. Latency drops from 200ms to <10ms. Cache-Control headers tell the CDN how long to keep content.",
        analogy: "📦 CDN = Amazon warehouse network. Instead of shipping from one warehouse (origin), Amazon stores products near you (edge nodes). Package arrives next day, not two weeks.",
        concepts: [
          { name: "Edge Nodes (PoP)", desc: "CDN Points of Presence in 200+ cities. Mumbai users hit Mumbai node.", icon: "📍" },
          { name: "Cache-Control Headers", desc: "max-age=86400 tells CDN to cache for 24 hours before re-fetching.", icon: "⏱️" },
          { name: "Cache Invalidation", desc: "Purge stale content instantly on deploy. Hardest problem in computer science.", icon: "🗑️" },
          { name: "Anycast Routing", desc: "Same IP, nearest datacenter responds. Cloudflare uses this for DDoS resilience.", icon: "🔀" },
        ],
        caseStudy: {
          company: "Hotstar IPL 2023", logo: "🏏", challenge: "32 million concurrent viewers for one cricket match",
          approach: [
            "Video segments cached at 100+ Akamai CDN edge nodes in India",
            "DNS: GeoDNS routes Mumbai users to Mumbai edge, Delhi to Delhi edge",
            "Mumbai PoP serves video: 20ms latency vs 200ms from origin",
            "During ad breaks: edge nodes pre-fetch next 30 seconds of video",
            "Origin server shielded: CDN handles 99% of traffic",
            "Cache hit rate: 98.7% — only 1.3% of requests reach origin",
          ],
          outcome: "32.5M concurrent viewers. Origin server load reduced by 98.7%. Average latency: 18ms.",
        },
      },
    ],
  },

  // ─── SECTION 5: MESSAGING & ASYNC ─────────────────────────────────────────
  {
    id: "c-messaging", emoji: "📨", label: "Messaging & Async", color: "#dc2626", bg: "#fff1f2", border: "#fecdd3",
    topics: [
      // TOPIC 13
      {
        id: "kafka", title: "Kafka & Message Queues", subtitle: "Decouple services with reliable async communication",
        realWorld: "LinkedIn (Kafka's creator) processes 7 trillion messages/day",
        explanation: "Kafka is a distributed commit log: producers append events to partitioned topics, consumers read at their own pace. Unlike message queues that delete after consumption, Kafka retains messages for days — enabling replay, audit trails, and multiple consumer groups.",
        analogy: "📺 TV broadcast: Publisher (TV station) broadcasts once. Unlimited subscribers tune in independently. Miss the show? Rewind (replay from offset). Kafka is a DVR for your data streams.",
        concepts: [
          { name: "Topics & Partitions", desc: "Topic = category. Partitions = parallelism. 100 partitions = 100 parallel consumers max.", icon: "📂" },
          { name: "Consumer Groups", desc: "Multiple apps reading same topic independently. Email + analytics both get OrderPlaced.", icon: "👥" },
          { name: "At-Least-Once Delivery", desc: "Kafka guarantees delivery but may duplicate. Use idempotent consumers.", icon: "📬" },
          { name: "Dead Letter Queue", desc: "Failed messages park here. Prevents one bad message blocking entire queue.", icon: "📮" },
        ],
        caseStudy: {
          company: "Uber Surge Pricing", logo: "🚗", challenge: "Calculate real-time supply/demand for dynamic pricing across 10,000 cities",
          approach: [
            "Driver GPS events → Kafka topic 'driver-locations' (1M events/second)",
            "Rider requests → Kafka topic 'trip-requests'",
            "Surge service consumes both streams, calculates supply/demand ratio per geohash",
            "Pricing service subscribes to surge events → updates prices in Redis",
            "Multiple consumer groups: pricing, dispatch, analytics all read same events",
            "Event replay: re-run surge algorithm against historical data for ML training",
          ],
          outcome: "Real-time surge pricing updated every 60 seconds. Event log used to audit pricing disputes.",
        },
      },

      // TOPIC 14
      {
        id: "event-driven", title: "Event-Driven Architecture", subtitle: "Services react to events, not direct calls",
        realWorld: "Uber processes 1M+ GPS events per second using event-driven architecture",
        explanation: "Instead of Service A calling Service B directly (tight coupling), A publishes an event to a queue, and B consumes it when ready. This enables loose coupling, independent scaling, and natural audit logs.",
        analogy: "📰 Newspaper: Instead of calling every subscriber when news breaks, print the paper (event). Subscribers read when ready. Publisher doesn't know or care who reads.",
        concepts: [
          { name: "Event Producer", desc: "Emits events: 'OrderPlaced', 'UserSignedUp', 'PaymentFailed'.", icon: "📤" },
          { name: "Event Consumer", desc: "Reacts to events: send email, update inventory, charge card.", icon: "📥" },
          { name: "Message Broker", desc: "Kafka, RabbitMQ — reliable delivery between producers and consumers.", icon: "📬" },
          { name: "Event Sourcing", desc: "Store events as source of truth. Rebuild state by replaying events.", icon: "📼" },
        ],
        caseStudy: {
          company: "Uber Real-Time Dispatch", logo: "🚗", challenge: "Match driver to rider in <1 second across 10,000 cities",
          approach: [
            "Driver app emits GPS event every 4 seconds → Kafka topic",
            "Dispatch service consumes GPS stream → updates geospatial index",
            "Rider requests trip → triggers 'TripRequested' event",
            "Matching service subscribes → finds nearest 5 drivers",
            "Driver acceptance emits 'TripAccepted' → all services update state",
            "Event log: complete audit trail for disputes, billing, ML training",
          ],
          outcome: "Sub-second matching at 18M trips/day. Event log used to train ETA prediction models.",
        },
      },
    ],
  },

  // ─── SECTION 6: ARCHITECTURE ──────────────────────────────────────────────
  {
    id: "c-architecture", emoji: "🏛️", label: "Architecture Patterns", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe",
    topics: [
      // TOPIC 15
      {
        id: "monolith-vs-micro", title: "Monolith vs Microservices", subtitle: "One big app or many small ones?",
        realWorld: "Netflix took 7 years to migrate from monolith to 1000+ microservices",
        explanation: "A monolith is a single deployable unit containing all business logic. Microservices split each capability into independent, separately deployable services. The right choice depends on team size, stage, and operational maturity.",
        analogy: "🏪 Monolith = Walmart Supercenter (everything in one store). Microservices = shopping mall (each store independently operated and expanded).",
        concepts: [
          { name: "Monolith", desc: "Single codebase, one deployment. Fast to build, harder to scale.", icon: "🧱" },
          { name: "Microservices", desc: "Each service owns its data, API, and deployment.", icon: "🔗" },
          { name: "Service Mesh", desc: "Infrastructure layer handling service-to-service communication (Istio).", icon: "🕸️" },
          { name: "API Gateway", desc: "Single entry point routing requests to correct service + auth/rate limiting.", icon: "🚪" },
        ],
        caseStudy: {
          company: "Netflix Migration", logo: "🎬", challenge: "Single Java monolith couldn't survive datacenter outages",
          approach: [
            "2008: DVD website crashes — forcing rethink of architecture",
            "Started 7-year journey to microservices on AWS",
            "First split: user authentication service (most stable, isolated)",
            "Then: recommendations, billing, streaming — each separate",
            "Introduced Chaos Monkey: randomly kills services to test resilience",
            "Result: 1000+ microservices, each team deploys independently",
          ],
          outcome: "Zero shared databases between services. 99.99% uptime. 1000+ deployments/day across teams.",
        },
      },

      // TOPIC 16
      {
        id: "rate-limiting", title: "Rate Limiting & Throttling", subtitle: "Protect your system from abuse and overload",
        realWorld: "Twitter's API limits 300 requests/15 minutes. Stripe allows 100 req/sec per key",
        explanation: "Rate limiting controls how many requests a client can make in a time window. It protects against DDoS, abuse, and noisy neighbors. Token bucket, leaky bucket, and sliding window are the three main algorithms — each with different fairness and burst properties.",
        analogy: "🎟️ Concert entry: You can't buy 500 tickets to resell (rate limit). The ticket counter (token bucket) refills at fixed rate. If you rush the door (burst), you spend buffered tokens. Security (throttle) turns you away if too fast.",
        concepts: [
          { name: "Token Bucket", desc: "Tokens refill at fixed rate. Allows bursting up to bucket size. Most common.", icon: "🪣" },
          { name: "Leaky Bucket", desc: "Requests processed at fixed output rate. Smooths bursts. Used in networking.", icon: "💧" },
          { name: "Sliding Window", desc: "Count requests in last N seconds. Fairer than fixed window, more memory.", icon: "🪟" },
          { name: "429 Too Many Requests", desc: "Standard HTTP response. Include Retry-After header for client guidance.", icon: "🛑" },
        ],
        caseStudy: {
          company: "GitHub API Rate Limiting", logo: "🐙", challenge: "10M+ developers making API calls — prevent one bot from DoS-ing everyone",
          approach: [
            "Unauthenticated: 60 req/hour per IP (prevents anonymous abuse)",
            "Authenticated: 5,000 req/hour per OAuth token",
            "GitHub Actions: 15,000 req/hour (CI/CD needs more)",
            "Algorithm: sliding window stored in Redis per token",
            "Headers returned: X-RateLimit-Remaining, X-RateLimit-Reset",
            "Abuse protection: pattern detection — same endpoint 10x/second = block",
          ],
          outcome: "10M+ developers served fairly. Zero DDoS from API abuse. Clear developer experience.",
        },
      },

      // TOPIC 17
      {
        id: "circuit-breaker", title: "Circuit Breaker & Resilience Patterns", subtitle: "Fail fast and recover gracefully",
        realWorld: "Netflix's Hystrix circuit breaker prevented cascade failures across 1000+ services",
        explanation: "When Service A calls Service B and B is slow or failing, A's threads pile up waiting — eventually A fails too. A circuit breaker detects failure, 'trips', and fails fast without waiting. After a timeout, it allows test requests through (half-open), then resets if B recovers.",
        analogy: "⚡ Electrical circuit breaker: When a wire overloads, the breaker trips instantly — protecting everything else. It doesn't wait for the wire to catch fire. Reset when the problem is fixed.",
        concepts: [
          { name: "Closed State", desc: "Normal operation. Requests pass through. Failure rate monitored.", icon: "✅" },
          { name: "Open State", desc: "Too many failures. Requests fail immediately without calling the dependency.", icon: "❌" },
          { name: "Half-Open State", desc: "After timeout, allow limited test requests. If success → close. If fail → open again.", icon: "🔄" },
          { name: "Fallback", desc: "When circuit is open, return cached data, default, or degraded response.", icon: "🛡️" },
        ],
        caseStudy: {
          company: "Netflix Hystrix", logo: "🎬", challenge: "Recommendations service failure was cascading to entire homepage",
          approach: [
            "Recommendations service latency spike → 10,000 threads waiting → homepage down",
            "Hystrix circuit breaker wraps every external call",
            "After 50% error rate in 10 seconds → circuit opens",
            "All calls fail fast immediately → threads freed → homepage recovers",
            "Fallback: return 'popular movies' list (pre-cached) instead of personalized",
            "After 30 seconds, Hystrix allows 1 test request. If success, circuit closes.",
          ],
          outcome: "Homepage stays up even when recommendations service is completely down. Fallback = still useful.",
        },
      },
    ],
  },

  // ─── SECTION 7: NETWORKING & APIs ─────────────────────────────────────────
  {
    id: "c-networking", emoji: "🌐", label: "Networking & APIs", color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc",
    topics: [
      // TOPIC 18
      {
        id: "rest-graphql-grpc", title: "REST vs GraphQL vs gRPC", subtitle: "How should services talk to each other?",
        realWorld: "GitHub moved to GraphQL in 2016 — reduced API calls by 60%",
        explanation: "REST is the web standard: simple, stateless, resource-based URLs. GraphQL lets clients request exactly what they need. gRPC uses binary protobuf and is 5-10× faster than REST, ideal for internal service communication.",
        analogy: "🍽️ REST = fixed menu. GraphQL = build-your-own meal. gRPC = walkie-talkie in the kitchen — fast, direct, internal.",
        concepts: [
          { name: "REST", desc: "Stateless HTTP, resource-based URLs. Simple, universal.", icon: "🌐" },
          { name: "GraphQL", desc: "Query language for APIs. Single endpoint, client defines shape.", icon: "🔷" },
          { name: "gRPC", desc: "Google's RPC framework. Binary protobuf, HTTP/2. 5-10x faster.", icon: "⚡" },
          { name: "WebSockets", desc: "Persistent bidirectional connection. Used for chat, live scores, trading.", icon: "🔌" },
        ],
        caseStudy: {
          company: "GitHub API Evolution", logo: "🐙", challenge: "REST API v3: showing one PR required 6+ separate API calls",
          approach: [
            "Problem: /repos, /pulls, /users, /labels, /comments, /reviews — 6 calls",
            "Moved to GraphQL API v4 in 2016",
            "Mobile app now sends 1 query: 'give me PR + author + labels + comments'",
            "Server returns exactly that — no extra fields, no missing fields",
            "Reduced mobile data usage by 60%",
            "Internal services still use gRPC for performance-critical paths",
          ],
          outcome: "60% fewer API calls on mobile. 40% reduction in data transfer. Faster app.",
        },
      },

      // TOPIC 19
      {
        id: "websockets-sse", title: "WebSockets & Real-Time Communication", subtitle: "Push data to clients the moment it changes",
        realWorld: "Slack delivers messages to 32M daily users in <100ms using WebSockets",
        explanation: "HTTP is request-response: client must ask before server can respond. WebSockets establish a persistent bidirectional connection — server can push data instantly. SSE (Server-Sent Events) is a simpler one-directional alternative for live feeds.",
        analogy: "📞 HTTP = sending letters (client writes, waits for reply). WebSocket = a phone call (both sides speak freely, continuously). SSE = radio broadcast (server transmits, client listens).",
        concepts: [
          { name: "WebSocket Handshake", desc: "Starts as HTTP Upgrade request, switches to WS protocol. Stateful connection.", icon: "🤝" },
          { name: "Long Polling", desc: "Client polls, server holds request open until data available. Hack before WebSockets.", icon: "⏳" },
          { name: "SSE (Server-Sent Events)", desc: "One-directional server push over HTTP. Simpler than WS. Great for live feeds.", icon: "📡" },
          { name: "Connection Scaling", desc: "1M WebSocket connections = 1M open file descriptors. Use dedicated WS servers.", icon: "🔌" },
        ],
        caseStudy: {
          company: "Figma Multiplayer Collaboration", logo: "🎨", challenge: "100 users editing same design file simultaneously — all see changes in real-time",
          approach: [
            "WebSocket connection per browser tab to Figma's WebSocket servers",
            "User drags element → delta event sent via WebSocket to server",
            "Server broadcasts delta to all other connected sessions in same file",
            "Operational Transformation: resolves conflicts when 2 users edit same object",
            "Presence indicators: cursor positions broadcast every 50ms per user",
            "Offline handling: queue changes locally, replay on reconnect",
          ],
          outcome: "<50ms latency for collaborative edits. Teams of 100+ work on same file simultaneously.",
        },
      },
    ],
  },

  // ─── SECTION 8: SECURITY & OBSERVABILITY ──────────────────────────────────
  {
    id: "c-security-obs", emoji: "🔭", label: "Security & Observability", color: "#be185d", bg: "#fdf2f8", border: "#f9a8d4",
    topics: [
      // TOPIC 20
      {
        id: "observability", title: "Observability: Metrics, Logs & Traces", subtitle: "You can't fix what you can't see",
        realWorld: "Datadog monitors 1.5 trillion metrics/day. PagerDuty sends 50M+ alert notifications/year",
        explanation: "Observability is the ability to understand a system's internal state from its external outputs. The three pillars are: Metrics (numerical measurements over time), Logs (timestamped events), and Traces (end-to-end request journey across services). Together they answer: what's broken, where, and why.",
        analogy: "🏥 Doctor's dashboard: vitals (metrics) tell you something's wrong, patient chart (logs) shows what happened, and an MRI (trace) shows exactly where the problem is inside the body.",
        concepts: [
          { name: "Metrics", desc: "Time-series numbers: CPU 80%, requests 1000/s, error_rate 0.1%. Prometheus + Grafana.", icon: "📊" },
          { name: "Structured Logs", desc: "JSON logs: {user_id, action, latency_ms, status}. Searchable in Datadog/Splunk.", icon: "📋" },
          { name: "Distributed Tracing", desc: "One request → 15 services → trace shows full journey with latency per hop. Jaeger/Zipkin.", icon: "🔭" },
          { name: "Alerting", desc: "error_rate > 1% for 5 mins → PagerDuty alert → on-call engineer woken up.", icon: "🚨" },
        ],
        caseStudy: {
          company: "Lyft Observability Stack", logo: "🚕", challenge: "500+ microservices — when a ride fails, which of 500 services caused it?",
          approach: [
            "Every request gets a unique trace_id propagated through all 500 services",
            "Each service logs: {trace_id, service, operation, duration_ms, status}",
            "Distributed trace assembled in Jaeger: see full ride request journey",
            "Metrics: Prometheus scrapes each service every 15s; Grafana shows dashboards",
            "SLO alerting: if p99 latency > 2s for 5 minutes → page on-call engineer",
            "Error budget burn rate: if burning 2% of monthly budget in 1 hour → immediate alert",
          ],
          outcome: "MTTR (Mean Time To Resolution) reduced from 45 min to <8 min. Failures attributed in seconds, not hours.",
        },
      },
    ],
  },
];