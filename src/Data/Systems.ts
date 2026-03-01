import type { SystemDesign } from "../Types/globaltypes";

export const SYSTEMS: SystemDesign[] = [
  // ─── 01. RATE LIMITER ──────────────────────────────────────────────────────
  {
    id: "rate-limiter",
    num: "01",
    title: "Rate Limiter",
    subtitle: "Protect APIs from abuse and overload",
    emoji: "🛑",
    color: "#dc2626",
    bg: "#fef2f2",
    border: "#fecaca",
    tag: "Foundational",
    scale: "Millions of API keys · 100K+ QPS protection",
    requirements: {
      functional: [
        "Limit number of requests per user/IP in a time window",
        "Support multiple strategies: per-user, per-IP, per-API-key",
        "Return 429 Too Many Requests with Retry-After header",
        "Support different limits per endpoint (e.g., /login vs /search)",
        "Allow burst above limit for short spikes",
      ],
      nonFunctional: [
        "Decision latency < 5ms (must not slow API calls)",
        "Distributed: same user hits any server — same counter",
        "Eventually consistent across nodes acceptable",
        "99.99% availability — rate limiter failure must not block traffic",
      ],
    },
    estimation: [
      "API QPS: 100K requests/sec across all users",
      "Unique API keys: 1M active keys",
      "Redis keys: 1M × 1 key/user = 1M Redis entries (~100MB RAM)",
      "Redis ops: 2 ops/request (GET + INCR) × 100K = 200K Redis ops/sec",
      "Latency budget: API call ~200ms total; rate limiter must add <5ms",
    ],
    components: [
      { name: "Client", type: "client", x: 10, y: 100 },
      { name: "API Gateway", type: "lb", x: 100, y: 100 },
      { name: "Rate Limit Middleware", type: "server", x: 195, y: 60 },
      { name: "Redis Cluster", type: "cache", x: 295, y: 60 },
      { name: "App Servers", type: "server", x: 295, y: 140 },
      { name: "Config Service", type: "server", x: 195, y: 160 },
    ],
    deepDive: [
      {
        title: "Token Bucket Algorithm (Recommended)",
        detail:
          "Each user has a bucket with max N tokens. Tokens refill at R rate/second.\n\nRedis implementation (Lua script — atomic):\n1. GET current_tokens, last_refill_time\n2. Compute elapsed = now - last_refill\n3. Add tokens: new_tokens = min(max, current + elapsed × rate)\n4. If new_tokens >= 1: deduct 1, allow request\n5. Else: return 429\n\nLua atomicity ensures no race condition — no two requests can simultaneously pass when only 1 token remains.\n\nStripe uses token bucket. Burst: bucket can fill up to 100 tokens, allowing short bursts before throttling.",
      },
      {
        title: "Sliding Window Log vs Fixed Window",
        detail:
          "Fixed Window: counter resets every minute. Problem: user sends 100 at 00:59 and 100 at 01:01 → 200 requests in 2 seconds. Boundary exploit.\n\nSliding Window Log: store timestamp of every request. Count requests in [now-60s, now]. Accurate but memory-intensive: 100 requests/user × 1M users = 100M entries.\n\nSliding Window Counter (hybrid): blend current and previous window counters using time overlap percentage. Approximation is <1% off. Low memory. This is what Cloudflare and Twitter use.",
      },
      {
        title: "Distributed Rate Limiting with Redis",
        detail:
          "Problem: 10 app servers, each with local counter → 10× the real limit can pass.\n\nSolution: Centralized Redis counter. All app servers hit Redis for every request.\n\nRedis Cluster: shard by user_id → each shard owns 1/N of keys. Consistent hashing ensures same user → same Redis shard → accurate count.\n\nFallback: if Redis is down → fail open (allow requests) or fail closed (block all). Stripe fails open: never block paying customers due to rate limiter outage.",
      },
    ],
    interview: [
      {
        q: "How do you prevent race conditions in distributed rate limiting?",
        a:
          "Use Redis Lua scripts — they run atomically on a single Redis node. The entire check-and-decrement sequence runs as one operation. No two concurrent requests can read the same token count and both decrement. Alternative: Redis INCR with EXPIRE (atomic by design) for simple fixed windows.",
      },
      {
        q: "What happens if your Redis rate limiter goes down?",
        a:
          "Fail-open strategy: if Redis is unreachable, allow the request through. Never block legitimate users due to limiter infrastructure failure. Log all fail-open events for audit. Add circuit breaker: if Redis failure rate > 50% → enable emergency pass-through mode with local approximate counters as backup.",
      },
      {
        q: "How would you support different rate limits per API endpoint?",
        a:
          "Config Service stores rules: { endpoint: '/login', limit: 5, window: 60s }, { endpoint: '/search', limit: 100, window: 60s }. API Gateway loads config into memory (cached, refreshed every 60s). Rate limit key = hash(user_id + endpoint) — separate bucket per endpoint per user. Stripe has 7 different limit tiers across their 100+ endpoints.",
      },
    ],
  },

  // ─── 02. TYPEAHEAD / SEARCH AUTOCOMPLETE ───────────────────────────────────
  {
    id: "typeahead",
    num: "02",
    title: "Typeahead Search",
    subtitle: "Google-style search autocomplete in <50ms",
    emoji: "🔍",
    color: "#4285f4",
    bg: "#f0f4ff",
    border: "#c7d7fc",
    tag: "Foundational",
    scale: "10B queries/day · <100ms p99 latency",
    requirements: {
      functional: [
        "Return top 10 suggestions as user types each character",
        "Suggestions ranked by popularity/frequency",
        "Support personalized suggestions based on user history",
        "Handle typos and fuzzy matching",
        "Real-time trending: breaking news terms appear within 10 minutes",
      ],
      nonFunctional: [
        "p99 latency < 100ms end-to-end (browser to browser)",
        "Availability 99.99% — autocomplete failure degrades gracefully",
        "10B queries/day = ~115K QPS globally",
        "Support 50 languages, 200 countries",
      ],
    },
    estimation: [
      "Queries: 10B/day ÷ 86400 = ~115K QPS",
      "Average query length: 4 characters → 4× QPS per full search = 460K trie lookups/sec",
      "Trie storage: top 1M search terms × 10 suggestions each × 100B = ~1 GB per language",
      "Cache hit target: 95% from CDN/edge cache — only 5% reach backend",
      "Update frequency: rebuild trie every 1 hour from aggregated logs",
    ],
    components: [
      { name: "Browser", type: "client", x: 10, y: 100 },
      { name: "CDN / Edge Cache", type: "cdn", x: 100, y: 70 },
      { name: "API Gateway", type: "lb", x: 100, y: 140 },
      { name: "Trie Service", type: "server", x: 200, y: 70 },
      { name: "Redis Prefix Cache", type: "cache", x: 200, y: 140 },
      { name: "Aggregation Workers", type: "server", x: 295, y: 70 },
      { name: "Kafka Query Logs", type: "queue", x: 295, y: 140 },
    ],
    deepDive: [
      {
        title: "Trie Data Structure for Prefix Matching",
        detail:
          "Trie (prefix tree): each node is a character, path from root = prefix.\n\nEach node stores: top-10 suggestions for that prefix, sorted by search frequency.\n\n'ap' node → [apple, app, appstore, april, ...]\n\nLookup: O(prefix_length) — always constant. For 'app' (3 chars): 3 pointer traversals → return stored list.\n\nStorage optimization: compress single-child chains (PATRICIA trie). 'apr' → 'april' = 3 nodes not 5.\n\nGoogle keeps the full trie in-memory (sharded across servers). ~10GB per language.",
      },
      {
        title: "Data Pipeline: How Suggestions Stay Fresh",
        detail:
          "Every query logged to Kafka: {query, user_id, timestamp, selected_suggestion}.\n\nSpark batch job (hourly): aggregate query counts, apply time-decay (last hour worth 2×), remove offensive terms through blocklist filter.\n\nOutput: top-10 suggestions per prefix → uploaded to distributed trie.\n\nRolling update: swap trie servers one by one (Blue/Green) — zero downtime.\n\nTrending (real-time): Flink streaming job detects spikes (+10× volume in 10 min) → Redis override cache for trending prefixes. Breaking news: 'earthquake' appears in suggestions within 5 minutes.",
      },
      {
        title: "CDN Edge Caching — Why 95% Never Reach Backend",
        detail:
          "Key insight: 'ap', 'app', 'appl', 'apple' are the same for every user.\n\nCDN cache key = prefix + language + country. Cache TTL = 60 seconds.\n\nSince 95% of queries are common prefixes → edge cache serves them.\n\nPersonalization: After CDN returns top-10, JavaScript client re-ranks using localStorage history. No server call for personalization — zero latency.\n\nDebouncing: client waits 100ms after last keystroke before API call. User types 'apple' in 300ms → only 'apple' query sent, not each character.",
      },
    ],
    interview: [
      {
        q: "How do you keep suggestions fresh when news breaks?",
        a:
          "Two-layer approach: (1) Batch pipeline: hourly Spark job rebuilds trie from aggregate logs — handles slow-trending terms. (2) Real-time override: Flink detects query volume spike (+10× in 10 min) → writes directly to Redis override cache → API service checks Redis before trie. Breaking news terms appear in <5 minutes via real-time path.",
      },
      {
        q: "How would you shard the trie for global scale?",
        a:
          "Shard by prefix range: A-F on shard 1, G-L on shard 2, etc. API Gateway knows shard map, routes 'apple' → shard 1. Each shard replicated 3× for availability. For uneven distribution (more 'a' queries than 'z') → split hot shards further: A-D, E-F as separate shards. Consistent hashing with virtual nodes handles rebalancing.",
      },
      {
        q: "How do you handle 50 languages with different character sets?",
        a:
          "Separate trie per language, deployed in regional clusters. Hindi trie deployed in Mumbai + Singapore. API Gateway routes by Accept-Language header. Shared infrastructure but independent data. RTL languages (Arabic, Hebrew) same architecture, reversed prefix logic. CJK (Chinese/Japanese): character-level trie, not byte-level — tokenizer runs before trie lookup.",
      },
    ],
  },

  // ─── 03. NOTIFICATION SYSTEM ───────────────────────────────────────────────
  {
    id: "notification-system",
    num: "03",
    title: "Notification System",
    subtitle: "Push, Email, SMS at billions of messages/day",
    emoji: "🔔",
    color: "#f59e0b",
    bg: "#fffbeb",
    border: "#fde68a",
    tag: "Foundational",
    scale: "1B+ notifications/day · Push + Email + SMS",
    requirements: {
      functional: [
        "Send push notifications (iOS APNs, Android FCM)",
        "Send emails (transactional + marketing)",
        "Send SMS for OTP and alerts",
        "User preference management: opt-in/out per channel",
        "Notification scheduling: send at 9am in user's timezone",
        "Retry on failure with exponential backoff",
      ],
      nonFunctional: [
        "Critical notifications (OTP, payment) delivered < 5 seconds",
        "Marketing notifications delivered within 1 hour of schedule",
        "At-least-once delivery guarantee",
        "Deduplication: same notification not delivered twice",
      ],
    },
    estimation: [
      "Total notifications: 1B/day = ~11,500/second",
      "Channel split: 70% push (8K/s), 20% email (2.3K/s), 10% SMS (1.1K/s)",
      "Email: SendGrid handles 100K/sec — one integration handles all volume",
      "Push: APNs/FCM handle up to 1M/sec — partitioned by app + device type",
      "Storage: notification metadata 500B × 1B = 500 GB/day (log retention 30 days = 15 TB)",
    ],
    components: [
      { name: "Triggering Services", type: "client", x: 10, y: 100 },
      { name: "Notification Service", type: "server", x: 100, y: 100 },
      { name: "Kafka Topics", type: "queue", x: 195, y: 60 },
      { name: "Push Worker", type: "server", x: 295, y: 30 },
      { name: "Email Worker", type: "server", x: 295, y: 90 },
      { name: "SMS Worker", type: "server", x: 295, y: 150 },
      { name: "APNs / FCM", type: "server", x: 375, y: 30 },
      { name: "SendGrid", type: "server", x: 375, y: 90 },
      { name: "Twilio", type: "server", x: 375, y: 150 },
      { name: "User Pref DB", type: "db", x: 195, y: 160 },
    ],
    deepDive: [
      {
        title: "Kafka-Based Fan-out Architecture",
        detail:
          "When payment service needs to notify user: it publishes one event to Kafka: { user_id, type: 'PAYMENT_SUCCESS', data: {...} }.\n\nNotification Service consumes → looks up user preferences (DB + Redis cache): Does user want push? Email? SMS? Not opted out?\n\nPublishes to channel-specific Kafka topics: notifications.push, notifications.email, notifications.sms.\n\nChannel workers consume independently → call APNs/FCM/SendGrid/Twilio.\n\nDecoupling: if SMS is down, push and email continue unaffected. Each channel scales independently.",
      },
      {
        title: "Retry & Dead Letter Queue",
        detail:
          "APNs/FCM returns failure (device offline, token expired) → worker retries with exponential backoff: 1s → 2s → 4s → 8s → 16s → give up.\n\nAfter 5 retries: move to Dead Letter Queue (DLQ) Kafka topic.\n\nDLQ processor: logs failure, triggers alert if DLQ fills up, allows manual replay after fixing root cause.\n\nIdempotency: every notification has notification_id. Before sending, check Redis: 'notification:{id}:sent' exists? If yes: skip (deduplication). After send: SET 'notification:{id}:sent' EX 86400.",
      },
      {
        title: "Timezone-Aware Scheduling",
        detail:
          "Marketing team schedules: 'Send promo at 9am in each user's local timezone.'\n\nScheduler pre-computes: group users by timezone offset (-12 to +14 → 27 windows).\n\nEnqueues batches to Kafka at the right UTC time for each offset group.\n\n1B users ÷ 27 timezones ≈ 37M users/batch. Each batch spread over 1 hour to avoid thundering herd.\n\nResult: notification lands at 9am ±15 minutes for every user regardless of timezone.",
      },
    ],
    interview: [
      {
        q: "How do you guarantee at-least-once delivery without duplicates?",
        a:
          "At-least-once: Kafka consumer commits offset only AFTER successful send to APNs/FCM. If worker crashes mid-send, it reprocesses. Deduplication: before every send, check Redis SET NX with notification_id (TTL 24h). If key exists, skip. This idempotency layer prevents duplicate delivery even if Kafka message is consumed twice.",
      },
      {
        q: "How would you handle a surge — Black Friday email blast to 100M users?",
        a:
          "Pre-schedule in batches: don't enqueue all 100M at once. Load them into Kafka 1M at a time over 2 hours. Email workers auto-scale with Kubernetes HPA. Rate limit SendGrid API calls to stay under their 100K/min threshold. Monitor delivery rate in real-time — if bounce rate > 5% pause and investigate before continuing.",
      },
      {
        q: "What happens when APNs token for a device expires?",
        a:
          "APNs returns 410 Gone or BadDeviceToken error. Worker removes the stale token from User Devices DB immediately. If user logs back in → fresh APNs token registered. Until then: no push to that device, fall back to email if user preference allows. Token refresh: mobile SDK registers new token on every app launch — always fresh in DB.",
      },
    ],
  },

  // ─── 04. WEB CRAWLER ───────────────────────────────────────────────────────
  {
    id: "web-crawler",
    num: "04",
    title: "Web Crawler",
    subtitle: "Index the entire internet for search",
    emoji: "🕷️",
    color: "#0891b2",
    bg: "#ecfeff",
    border: "#a5f3fc",
    tag: "Complex",
    scale: "5B pages · 1T URLs crawled/month",
    requirements: {
      functional: [
        "Crawl and store web pages at internet scale",
        "Prioritize fresh content and high-PageRank pages",
        "Respect robots.txt and crawl-delay directives",
        "Detect and skip duplicate content",
        "Re-crawl pages based on change frequency",
        "Extract links from pages to discover new URLs",
      ],
      nonFunctional: [
        "Crawl rate: 1,000 pages/second per crawler instance",
        "Scale to 5B unique pages, 1T URL frontier",
        "Politeness: max 1 request/second per domain",
        "Deduplication: don't process same URL twice",
      ],
    },
    estimation: [
      "Target pages: 5B unique URLs",
      "Crawl rate needed: 5B ÷ (30 days × 86400) = ~1,900 pages/sec",
      "Avg page size: 100 KB → 1,900 × 100KB = 190 MB/sec download bandwidth",
      "URL frontier (queue): 1T URLs × 100B each = ~100 TB",
      "Content store: 5B pages × 100KB = 500 TB compressed HTML",
    ],
    components: [
      { name: "URL Frontier Queue", type: "queue", x: 10, y: 80 },
      { name: "Crawler Workers", type: "server", x: 110, y: 80 },
      { name: "DNS Cache", type: "cache", x: 110, y: 160 },
      { name: "Content Store (S3)", type: "db", x: 210, y: 50 },
      { name: "Dedupe Service", type: "server", x: 210, y: 120 },
      { name: "Link Extractor", type: "server", x: 210, y: 185 },
      { name: "URL Scheduler", type: "server", x: 310, y: 100 },
    ],
    deepDive: [
      {
        title: "URL Frontier — Priority Queue at Scale",
        detail:
          "Problem: 1 trillion URLs, must crawl high-value pages first, must respect per-domain politeness.\n\nTwo-level queue system:\nFront queues (priority): 5 queues, each prioritized by PageRank + freshness score. High PR pages → queue 0 (crawl every day). Low PR → queue 4 (crawl every month).\n\nBack queues (politeness): one queue per domain. Ensures max 1 request/sec to google.com, 0.5/sec to small blogs.\n\nQueue selector: pick a back queue whose domain's crawl-delay has elapsed. Never two requests to same domain simultaneously.\n\nStorage: Apache Kafka for queues at trillion-URL scale. Partitioned by domain hash.",
      },
      {
        title: "Deduplication — Bloom Filter + SimHash",
        detail:
          "URL deduplication: before enqueuing URL, check Bloom Filter (3GB for 1B URLs, 1% false positive). If probably seen → skip. If definitely new → crawl. Bloom Filter never has false negatives.\n\nContent deduplication: two different URLs may have same content (mirrors, syndicated articles). SimHash: hash the page → if Hamming distance < 3 from any stored hash → near-duplicate, discard. Stored in Redis.\n\nGoogle estimates 30% of the web is near-duplicate content. Without this, you waste 30% of storage and index quality suffers.",
      },
      {
        title: "robots.txt and Crawl Politeness",
        detail:
          "robots.txt: fetch once per domain at startup, cache for 24 hours. If /products is disallowed: never add those URLs to frontier.\n\nCrawl-delay directive: 'Crawl-delay: 10' → 10 second gap between requests to that domain. Per-domain back queues enforce this.\n\nUser-Agent: identify as 'Googlebot/2.1' (for Google). Webmasters can block specific bots.\n\nRate limiting: even without robots.txt, cap at 1 req/sec/domain. Monitor for 429 responses → automatically slow down. Aggressive crawling causes legal issues (LinkedIn vs hiQ).",
      },
    ],
    interview: [
      {
        q: "How do you detect and avoid crawling duplicate content?",
        a:
          "Two layers: (1) URL-level: Bloom Filter checks before enqueue — 3GB filter handles 1B URLs with 1% false positive rate. False positives skip a valid URL — acceptable. (2) Content-level: SimHash fingerprint of page content. Pages with Hamming distance <3 are near-duplicates. Store fingerprints in Redis. Discard duplicate content, keep canonical URL.",
      },
      {
        q: "How would you prioritize which pages to crawl first?",
        a:
          "Priority score = f(PageRank, freshness_score, domain_authority). PageRank estimated from inbound link count. Freshness: pages with sitemap change frequency 'daily' get higher score. Domain authority: nytimes.com > unknown-blog.com. Score determines which front queue the URL enters. Queue 0 (score > 0.9) crawled every 24h. Queue 4 (score < 0.1) crawled monthly.",
      },
      {
        q: "How do you respect politeness while maintaining crawl speed?",
        a:
          "Per-domain back queues: each domain gets its own queue. Crawler picks from a domain only if time since last request > crawl-delay. Multiple worker threads — while domain A is in cooldown, crawl domain B, C, D. With 10,000 worker threads and 1-second politeness per domain: 10,000 domains × 1 req/sec = 10,000 pages/sec throughput. Politeness and speed are not in conflict at scale.",
      },
    ],
  },

  // ─── 05. DISTRIBUTED CACHE ─────────────────────────────────────────────────
  {
    id: "distributed-cache",
    num: "05",
    title: "Distributed Cache",
    subtitle: "Build your own Redis-like system",
    emoji: "⚡",
    color: "#d97706",
    bg: "#fffbeb",
    border: "#fde68a",
    tag: "Foundational",
    scale: "Millions of ops/sec · Sub-millisecond latency",
    requirements: {
      functional: [
        "GET and SET key-value pairs with TTL",
        "Support data structures: strings, hashes, lists, sorted sets",
        "Eviction policies: LRU, LFU, TTL-based",
        "Horizontal scaling: add/remove nodes without reshuffling all data",
        "Replication for fault tolerance",
        "Pub/Sub for event broadcasting",
      ],
      nonFunctional: [
        "Read/write latency < 1ms (in-memory)",
        "Throughput: 1M ops/sec per node",
        "Zero data loss on single-node failure (with replication)",
        "Rebalancing when node added must complete < 60 seconds",
      ],
    },
    estimation: [
      "Read QPS: 500K/sec, Write QPS: 100K/sec — 5:1 read ratio",
      "Dataset: 100 GB hot data → 10 nodes × 10 GB RAM each",
      "Replication: 3 replicas × 100 GB = 300 GB total memory across cluster",
      "Network: 500K × 1KB avg value = 500 MB/sec — 4 Gbps NIC per node",
      "Node capacity: single Redis node handles 1M ops/sec (single-threaded event loop)",
    ],
    components: [
      { name: "Client SDK", type: "client", x: 10, y: 100 },
      { name: "Cluster Router", type: "lb", x: 100, y: 100 },
      { name: "Cache Node 1", type: "cache", x: 200, y: 40 },
      { name: "Cache Node 2", type: "cache", x: 200, y: 100 },
      { name: "Cache Node 3", type: "cache", x: 200, y: 160 },
      { name: "Replica 1", type: "cache", x: 300, y: 40 },
      { name: "Replica 2", type: "cache", x: 300, y: 100 },
      { name: "Replica 3", type: "cache", x: 300, y: 160 },
    ],
    deepDive: [
      {
        title: "Consistent Hashing for Key Distribution",
        detail:
          "Hash ring: 0 to 2^32 - 1. Each node occupies 150 virtual positions (vnodes) on ring.\n\nKey lookup: hash(key) → find nearest vnode clockwise → that node owns the key.\n\nAdding a node: it takes over some vnodes from neighbors. Only ~1/N of keys remapped. No thundering herd.\n\nRemoving a node: its vnodes distributed to neighbors. Client SDK maintains ring map locally — no hop to router for every read.\n\nRedis Cluster uses hash slots (16,384 slots) instead of full consistent hashing. Same concept, discrete implementation.",
      },
      {
        title: "LRU Eviction — Approximated for Speed",
        detail:
          "Exact LRU requires a doubly-linked list + hashmap: O(1) get and evict. At 1M ops/sec, maintaining linked list is expensive.\n\nRedis approximation: randomly sample 5 keys → evict the least recently used among those 5. With 10 samples, approximation is very close to true LRU.\n\nLFU (Least Frequently Used): tracks access count. Better for skewed workloads: if a viral tweet was read 1M times yesterday but nothing today, LFU evicts it first. LRU would keep it (recently read). Choose LFU when popularity patterns change over time.",
      },
      {
        title: "Replication and Consistency",
        detail:
          "Primary-Replica: every write goes to primary. Primary asynchronously replicates to replicas.\n\nAsync replication: primary returns OK before replicas confirm → possible data loss if primary crashes mid-replication. Used when: stale reads acceptable, high write throughput needed.\n\nSync replication: primary waits for 1 replica to confirm before returning OK. At most 1 replica's writes lost on failure. Latency penalty: +network RTT to replicas.\n\nSentinel: monitors primary, auto-promotes replica if primary down. Failover in <30 seconds. Client reconnects to new primary.",
      },
    ],
    interview: [
      {
        q: "How do you handle cache stampede when a hot key expires?",
        a:
          "Three strategies: (1) Mutex lock: first miss acquires a Redis lock, fetches DB, populates cache. Other requests wait. (2) Probabilistic early expiry: before key expires, with probability p = (current_time - expiry + delta) / delta, pre-fetch in background. No thundering herd because pre-fetch happens before expiry. (3) Infinite TTL + background refresh: hot keys never expire, background job refreshes them every N seconds.",
      },
      {
        q: "How do you ensure data doesn't get lost during node failure?",
        a:
          "Replication with write concern=1: every write replicated to at least 1 replica before ACK. If primary fails, replica promotes to primary with full data. Combination with AOF (Append-Only File): every write command persisted to disk. On restart: replay AOF to reconstruct dataset. RDB snapshots: full dataset dump every 15 minutes as backup. Together: RPO (data loss) < 15 minutes. RTO (recovery time) < 30 seconds.",
      },
      {
        q: "How would you shard 1 TB of data across 100 nodes?",
        a:
          "Consistent hashing with 150 vnodes per node = 15,000 total vnodes across the ring. 1TB / 100 nodes = 10GB per node. Client SDK hashes key, maps to vnode, maps to server — single lookup, no central coordinator. For hot keys: scatter with key suffix (user:123:shard0 to user:123:shard9) spread across 10 nodes, aggregate on read. Replication factor 3: each key on 3 consecutive nodes on ring.",
      },
    ],
  },

  // ─── 06. STOCK EXCHANGE / TRADING SYSTEM ───────────────────────────────────
  {
    id: "stock-exchange",
    num: "06",
    title: "Stock Exchange",
    subtitle: "Order matching, real-time trades, market data",
    emoji: "📈",
    color: "#059669",
    bg: "#f0fdf4",
    border: "#bbf7d0",
    tag: "Mission Critical",
    scale: "NYSE: 2.8B shares/day · Microsecond latency",
    requirements: {
      functional: [
        "Place buy/sell orders (market, limit, stop-loss)",
        "Match orders in price-time priority (FIFO)",
        "Real-time market data feed to all clients",
        "Trade settlement and confirmation",
        "Order book display: bid/ask prices with depth",
        "Cancel or modify pending orders",
      ],
      nonFunctional: [
        "Order matching latency < 1 millisecond (often microseconds)",
        "Strict FIFO ordering — no fairness violations",
        "Zero data loss — every trade auditable",
        "Market data broadcast to 100K clients in < 10ms",
      ],
    },
    estimation: [
      "Order rate: NYSE processes 2.8B shares/day, ~100K orders/sec at peak",
      "Order book depth: top 20 price levels × 2 sides (bid/ask) = 40 entries per symbol",
      "Symbols: ~8,000 listed stocks — 8,000 order books in memory",
      "Market data: every trade + order book change → broadcast to 100K subscribers",
      "Storage: trade records 200B × 100K/sec × 86400 = ~1.7 TB/day",
    ],
    components: [
      { name: "Trading Clients", type: "client", x: 10, y: 100 },
      { name: "Order Gateway", type: "lb", x: 95, y: 100 },
      { name: "Risk Check Engine", type: "server", x: 185, y: 60 },
      { name: "Matching Engine", type: "server", x: 185, y: 130 },
      { name: "Order Book (RAM)", type: "cache", x: 280, y: 90 },
      { name: "Market Data Publisher", type: "server", x: 280, y: 160 },
      { name: "Trade DB (PostgreSQL)", type: "db", x: 370, y: 100 },
    ],
    deepDive: [
      {
        title: "Matching Engine — The Core",
        detail:
          "Order book per symbol: two sorted data structures.\nBid side: max-heap (highest bid at top).\nAsk side: min-heap (lowest ask at top).\n\nMatching logic: When new BUY order arrives at price P:\n1. Check ask min-heap: is lowest ask ≤ P?\n2. Yes: match! Trade = min(buy_qty, ask_qty).\n3. Remaining quantity → either fulfilled or rest stays on book.\n\nFIFO: same price → earlier order matched first (timestamp as tiebreaker in heap).\n\nAll in-memory: 8,000 order books × 40 levels × 500B = ~160 MB. Trivial. Speed comes from in-memory operations — no DB calls in hot path.",
      },
      {
        title: "Event Sourcing for Auditability",
        detail:
          "Every order event logged to immutable append-only log BEFORE processing.\n\nLog entry: { order_id, symbol, side, price, qty, timestamp, event_type }.\n\nMatching engine is a pure state machine: given the log replay, always produces identical results.\n\nRegulatory requirement: SEC requires full audit trail. Event log = complete record.\n\nRecovery: if matching engine crashes → replay log → exact order book state reconstructed. LMAX Disruptor (Java): ring buffer at 6M orders/sec, used by many exchanges.",
      },
      {
        title: "Market Data Feed — Low Latency Broadcast",
        detail:
          "Every trade + order book update → published to Market Data Publisher.\n\nProtocol: UDP multicast, not TCP unicast. One packet → all 100K subscribers receive simultaneously. TCP would require 100K separate connections and 100K writes.\n\nMulticast group: subscribers join 'AAPL market data' multicast group → receive all AAPL updates.\n\nFIX protocol: Financial Information eXchange — industry standard for order/trade messages.\n\nColocation: HFT firms place servers in same datacenter as exchange. Round trip: 50 microseconds vs 5 milliseconds for external. Speed of light limits — proximity matters.",
      },
    ],
    interview: [
      {
        q: "How do you achieve microsecond matching latency?",
        a:
          "Everything in-memory — no database calls in the matching hot path. Single-threaded matching engine (no lock contention). LMAX Disruptor ring buffer: producers/consumers communicate via shared memory array, no queuing overhead. Kernel bypass networking (DPDK/RDMA): skip OS network stack → 1μs vs 50μs. Pre-allocated memory pools — no garbage collection pauses.",
      },
      {
        q: "How do you guarantee strict FIFO ordering of orders?",
        a:
          "Single-threaded matching engine: one thread processes orders sequentially — no concurrency, no reordering. Orders receive sequence number at gateway (atomic counter). Matching engine processes in sequence order. If two orders arrive at same price: earlier timestamp wins, timestamp is part of heap sort key. Immutable event log is ground truth — any dispute resolved by replaying log.",
      },
      {
        q: "How would you handle a matching engine crash mid-trade?",
        a:
          "Write-ahead log (WAL): before processing any order, write to append-only log on disk. If crash occurs: replay log from last checkpoint. Since matching engine is deterministic — same log replay = same order book state. Checkpoint every 100ms: snapshot full order book to disk. Recovery: load last checkpoint + replay events since checkpoint. Recovery time < 1 second.",
      },
    ],
  },

  // ─── 07. GOOGLE DRIVE / FILE STORAGE ───────────────────────────────────────
  {
    id: "google-drive",
    num: "07",
    title: "Google Drive / File Storage",
    subtitle: "Upload, sync, share files across devices",
    emoji: "📁",
    color: "#1967d2",
    bg: "#e8f0fe",
    border: "#aecbfa",
    tag: "Complex",
    scale: "1B users · 15 GB free each · Exabyte scale",
    requirements: {
      functional: [
        "Upload files up to 5 TB",
        "Download and preview files (docs, images, videos)",
        "Sync across multiple devices in real-time",
        "Share files/folders with permission levels (view, comment, edit)",
        "Version history: restore previous file versions",
        "Real-time collaborative editing (Google Docs integration)",
      ],
      nonFunctional: [
        "Durability: 99.9999999% (nine nines) — data never lost",
        "Availability: 99.99% for upload/download",
        "Sync latency < 5 seconds after file change",
        "Deduplication: same file uploaded by 1M users stored once",
      ],
    },
    estimation: [
      "Users: 1B users × 15 GB = 15 exabytes total storage",
      "Active uploads: 1% of users upload/day = 10M uploads/day = ~115 uploads/sec",
      "Average file size: 5 MB → 115 × 5MB = 575 MB/sec ingestion",
      "Deduplication benefit: 30% of files are duplicates → saves 4.5 exabytes",
      "Metadata DB: 10M uploads/day × 365 × 5 years × 500B = ~9 TB metadata",
    ],
    components: [
      { name: "Client (Desktop/Mobile)", type: "client", x: 10, y: 100 },
      { name: "API Gateway", type: "lb", x: 100, y: 100 },
      { name: "Upload Service", type: "server", x: 195, y: 55 },
      { name: "Metadata Service", type: "server", x: 195, y: 130 },
      { name: "Block Storage (GCS)", type: "db", x: 295, y: 55 },
      { name: "PostgreSQL Metadata", type: "db", x: 295, y: 130 },
      { name: "Sync Service", type: "server", x: 195, y: 195 },
      { name: "CDN", type: "cdn", x: 295, y: 195 },
    ],
    deepDive: [
      {
        title: "Chunked Upload with Deduplication",
        detail:
          "Large files split into 4MB chunks on client before upload.\n\nFor each chunk: compute SHA-256 hash.\nQuery Chunk Registry: does this hash exist in storage?\nIf yes: reference existing chunk (no upload needed).\nIf no: upload chunk to GCS.\n\nFile = ordered list of chunk hashes.\n\nDeduplication: if 1M users upload same 100MB ISO file → stored once (25 chunks × 4MB). Saves 99.9999% of storage for identical files.\n\nResumable uploads: if connection drops at chunk 47 of 100 — resume from chunk 48. Client tracks which chunks confirmed.",
      },
      {
        title: "Multi-Device Sync Architecture",
        detail:
          "Client syncs via long-polling or WebSocket to Sync Service.\n\nFile change on Desktop:\n1. Desktop client detects file save (OS filesystem watcher inotify/FSEvents)\n2. Chunked upload of changed chunks only (delta sync)\n3. Update metadata: file version incremented\n4. Sync Service broadcasts change event to all user's active sessions\n5. Mobile client receives event → downloads changed chunks\n\nConflict resolution: if Desktop and Mobile edit same file while offline:\nLast-write-wins for simple files.\nGoogle Docs: Operational Transformation merges concurrent edits without conflicts.",
      },
      {
        title: "Version History Storage",
        detail:
          "Each file version stored as a new set of chunk references — not a full copy.\n\nVersion 1: [chunk_A, chunk_B, chunk_C]\nVersion 2 (only middle paragraph changed): [chunk_A, chunk_D, chunk_C]\n\nStorage cost of version 2 = only chunk_D (1 new chunk). chunk_A and chunk_C shared across versions.\n\nMetadata table: file_id, version_number, chunk_list, created_at, size.\n\nRetention: Google Drive keeps all versions for 30 days, then compresses to monthly snapshots. Paid plans get unlimited version history.",
      },
    ],
    interview: [
      {
        q: "How do you ensure a file is never lost even after hardware failure?",
        a:
          "GCS (Google Cloud Storage) replication: every chunk written to 3 geographically separated datacenters before returning 200. Reed-Solomon erasure coding: 6 data shards + 3 parity shards across 9 storage nodes — any 3 can fail and data is recovered. Checksum verification: SHA-256 hash checked on every read. Bit rot detection. This achieves 11 nines durability.",
      },
      {
        q: "How does sync work efficiently when a large file changes only slightly?",
        a:
          "Client-side chunking: file split into 4MB chunks. On change, client computes SHA-256 for each chunk. Only chunks with new hashes are uploaded. A 1GB file where only 1 paragraph changed = 4MB upload, not 1GB. Rsync algorithm: rolling checksum computes changed regions at byte level, even within chunks. Bandwidth savings: typically 95% less data transferred for incremental changes.",
      },
      {
        q: "How would you implement file sharing permissions?",
        a:
          "Access Control List (ACL) table: { file_id, user_id (or group_id), permission_level: [view, comment, edit, owner] }. Share link: generate signed token encoding { file_id, permission, expiry }. Token validated at API gateway without DB lookup. Hierarchical permissions: folder permission inherited by files — denormalized into Redis on permission change for fast lookup. Google Drive also supports domain-wide sharing for Google Workspace.",
      },
    ],
  },

  // ─── 08. RIDE-SHARING MAPS & ETA ───────────────────────────────────────────
  {
    id: "maps-eta",
    num: "08",
    title: "Maps & ETA Engine",
    subtitle: "Real-time routing, traffic, and predictions",
    emoji: "🗺️",
    color: "#4caf50",
    bg: "#f1f8e9",
    border: "#c5e1a5",
    tag: "Real-time Geo",
    scale: "Google Maps: 1B users · 50M km of roads",
    requirements: {
      functional: [
        "Route calculation between two points (fastest, shortest, avoid tolls)",
        "Real-time traffic integration (slow down routes in traffic)",
        "ETA prediction with live conditions",
        "Turn-by-turn navigation with voice",
        "Alternative routes display",
        "Support walking, cycling, transit, driving modes",
      ],
      nonFunctional: [
        "Route calculation < 200ms for any two points on Earth",
        "ETA accuracy: within 10% of actual travel time",
        "Traffic updates reflected in routing within 1 minute",
        "Offline maps: pre-downloaded region works without internet",
      ],
    },
    estimation: [
      "Route requests: 1B users × 5 requests/day = 5B/day = ~58K QPS",
      "Road graph: 50M km of roads, 700M nodes, 2.5B edges worldwide",
      "Graph storage: 700M nodes × 50B = 35 GB compressed in RAM",
      "Traffic updates: 100M probe vehicles × 1 GPS/sec = 100M events/sec",
      "Tile cache: world map at zoom 15 = 4.7B tiles × 50KB = ~235 TB",
    ],
    components: [
      { name: "Mobile App", type: "client", x: 10, y: 100 },
      { name: "API Gateway", type: "lb", x: 100, y: 100 },
      { name: "Routing Service", type: "server", x: 190, y: 60 },
      { name: "Traffic Service", type: "server", x: 190, y: 130 },
      { name: "Road Graph (RAM)", type: "cache", x: 290, y: 60 },
      { name: "Kafka GPS Stream", type: "queue", x: 290, y: 130 },
      { name: "ETA ML Service", type: "server", x: 190, y: 195 },
      { name: "Tile CDN", type: "cdn", x: 290, y: 195 },
    ],
    deepDive: [
      {
        title: "Dijkstra + Contraction Hierarchies for Fast Routing",
        detail:
          "Problem: Dijkstra on 700M nodes = too slow (O(E log V) ≈ billions of ops).\n\nContraction Hierarchies (CH): pre-process graph by 'contracting' less important nodes.\nHighway nodes (major highways) placed higher in hierarchy.\nShortcuts added: if A→B→C, and B is unimportant, add direct edge A→C with combined weight.\n\nAt query time: bidirectional Dijkstra from source and destination, only relaxes upward edges toward hierarchy top.\nResult: 1,000× faster than plain Dijkstra. Route across USA: <10ms.\n\nHierarchy precomputed nightly. When road closes: mark edge weight = infinity, partial recomputation only.",
      },
      {
        title: "Real-Time Traffic from Probe Vehicles",
        detail:
          "Every smartphone with Google Maps running sends GPS ping every 5 seconds (anonymized).\n\nKafka processes 100M pings/sec → Flink streaming job:\n1. Group GPS pings by road segment (H3 hexagons)\n2. Compute average speed per segment in last 5 minutes\n3. Compare to historical baseline speed\n4. Congestion level: free-flow / moderate / heavy / standstill\n\nTraffic layer stored in Redis: road_segment_id → { speed_kmh, congestion_level, updated_at }.\n\nRouting service queries Redis traffic before edge weight computation: effective_weight = distance / current_speed.",
      },
      {
        title: "ETA Prediction — ML Over Historical Data",
        detail:
          "Basic ETA: sum of (edge_distance / current_speed) for all edges on route. Poor accuracy.\n\nML ETA (Google's DeepETA): neural network trained on billions of historical trips.\nFeatures: route distance, current traffic per segment, day of week, hour, weather, historical travel times on same route/time.\n\nOutput: predicted travel time with confidence interval.\n\nAccuracy: 90% of ETAs within 10% of actual. Basic model was 80%.\n\nContinual learning: every completed trip (actual time vs predicted) used as training data. Model retrained weekly.",
      },
    ],
    interview: [
      {
        q: "How do you route across an entire country in under 200ms?",
        a:
          "Contraction Hierarchies: precompute a hierarchical graph where major highways are 'higher'. Bidirectional Dijkstra from source and destination, only traversing up-hierarchy edges. Meets in the middle at major highway. Pre-computed shortcuts mean we skip millions of local road nodes. NY to LA: <10ms query time. Precomputation: 6 hours nightly on distributed Spark cluster.",
      },
      {
        q: "How do you keep traffic data fresh from 100M probes?",
        a:
          "100M GPS events/sec → Kafka with 1,000 partitions (partitioned by road segment H3 cell). Flink streaming: 30-second tumbling windows per segment → compute mean speed. Significant speed change (>20% from historical) → immediately update Redis. Non-significant: batch update every 5 minutes. Traffic state in Redis: 50M road segments × 50B = ~2.5 GB — fits in memory.",
      },
      {
        q: "How does offline maps work technically?",
        a:
          "User downloads region: client requests tile bundle for bounding box at all zoom levels from CDN. Tiles stored in SQLite database on device. Road graph for region: serialized protobuf, stored locally. Routing runs on-device with downloaded graph (Contraction Hierarchies still applicable at regional scale). Traffic: not available offline. ETA: falls back to historical averages baked into edge weights during download. Works 100% without internet for navigation.",
      },
    ],
  },

  // ─── 09. FOOD DELIVERY (DOORDASH / SWIGGY) ─────────────────────────────────
  {
    id: "food-delivery",
    num: "09",
    title: "Food Delivery Platform",
    subtitle: "Like DoorDash — order, assign, track, deliver",
    emoji: "🍕",
    color: "#e53e3e",
    bg: "#fff5f5",
    border: "#fed7d7",
    tag: "Real-time Geo",
    scale: "DoorDash: 37M orders/month · 7M Dashers",
    requirements: {
      functional: [
        "Browse restaurants by location, cuisine, rating",
        "Add items to cart and place order",
        "Restaurant accepts order and starts preparation",
        "Assign nearest available dasher to pick up",
        "Real-time order tracking: restaurant → dasher → door",
        "Payment processing and receipts",
        "Ratings for restaurant and dasher",
      ],
      nonFunctional: [
        "Dasher assigned < 30 seconds after restaurant accepts",
        "Real-time tracking updates every 5 seconds",
        "Menu search results < 200ms",
        "Order status visible to customer, restaurant, dasher simultaneously",
      ],
    },
    estimation: [
      "Orders: 37M/month = ~14 orders/sec (peak 3× = 42 orders/sec)",
      "Active dashers during peak: 1M dashers × GPS every 5s = 200K GPS events/sec",
      "Restaurant search QPS: 10× order rate = ~420 search QPS",
      "Order tracking WebSockets: 37M active orders/month, peak concurrent: ~500K",
      "Storage: order record 2KB × 37M × 12 months = ~888 GB/year",
    ],
    components: [
      { name: "Customer App", type: "client", x: 10, y: 60 },
      { name: "Restaurant App", type: "client", x: 10, y: 130 },
      { name: "Dasher App", type: "client", x: 10, y: 195 },
      { name: "API Gateway", type: "lb", x: 100, y: 130 },
      { name: "Order Service", type: "server", x: 195, y: 80 },
      { name: "Dispatch Service", type: "server", x: 195, y: 155 },
      { name: "Redis GeoIndex", type: "cache", x: 295, y: 80 },
      { name: "Postgres Orders", type: "db", x: 295, y: 155 },
      { name: "Kafka Events", type: "queue", x: 195, y: 215 },
    ],
    deepDive: [
      {
        title: "Order State Machine",
        detail:
          "Order progresses through strict states:\nPLACED → ACCEPTED → PREPARING → READY_FOR_PICKUP → PICKED_UP → DELIVERED.\n\nEach transition is a Kafka event. All parties (customer, restaurant, dasher) subscribe to their order's events via WebSocket.\n\nState stored in Postgres: orders table with status column. State transitions validated (can't go PLACED → DELIVERED).\n\nTimeout handling: if restaurant doesn't ACCEPT within 5 minutes → auto-cancel + notify customer + re-search restaurants.\n\nSaga pattern: if payment fails after order placed → compensating transaction cancels order and sends failure notification.",
      },
      {
        title: "Dasher Dispatch — Intelligent Assignment",
        detail:
          "When order is READY_FOR_PICKUP:\n1. Redis GEORADIUS: find all dashers within 3 km in AVAILABLE state.\n2. Score each dasher: score = (1/distance) × acceptance_rate × dasher_rating.\n3. Send dispatch offer to top 3 simultaneously (first to accept wins).\n4. Offer timeout: 30 seconds. If all decline → expand to 5 km.\n\nPre-dispatch: DoorDash actually dispatches dasher to restaurant BEFORE food is ready, using ML to predict restaurant preparation time. Dasher arrives right as food is ready — minimizes wait time.\n\nHot zones: dashers incentivized to stay in zones with predicted high order density (shown as heat map in app).",
      },
      {
        title: "Real-Time Order Tracking",
        detail:
          "Dasher app sends GPS every 5 seconds → Location Service → Kafka → Trip Tracker.\n\nTrip Tracker pushes location to customer's WebSocket connection: { dasher_lat, dasher_lng, eta_minutes }.\n\nETA computation: A* routing from dasher's current location to restaurant, then to customer. Re-computed every GPS ping.\n\nCustomer sees smooth movement (not jumpy 5-second updates): client interpolates dasher position between GPS pings using speed + bearing.\n\nPrivacy: customer only sees dasher location after PICKED_UP state. Before that, only 'Your food is being prepared'.",
      },
    ],
    interview: [
      {
        q: "How do you find the best dasher to assign in under 30 seconds?",
        a:
          "Redis GEORADIUS finds all available dashers within 3km in O(log N). Score each: weighted function of proximity, acceptance rate, completion rate, active orders. Send offer to top 3 simultaneously — first accept wins, others get cancellation. If none accept in 30s: expand radius + increase incentive pay. Redis GeoIndex updated every 5s as dashers move. Entire dispatch decision: <100ms.",
      },
      {
        q: "How do you handle order state visibility for 3 different apps simultaneously?",
        a:
          "Event-driven: every order state change publishes to Kafka topic 'order-events'. Three consumers: Customer WebSocket service, Restaurant WebSocket service, Dasher WebSocket service. Each maintains persistent WebSocket connections per active order. State machine in Postgres is source of truth. WebSocket is the delivery mechanism. If WebSocket disconnects: on reconnect, fetch current state from Postgres and resume listening.",
      },
      {
        q: "How do you prevent a dasher from being assigned two orders simultaneously?",
        a:
          "Dasher status is a Redis key: dasher:{id}:status = AVAILABLE | DISPATCHED | DELIVERING. Assignment uses Redis SETNX (SET if Not eXists) + Lua script atomically: check status = AVAILABLE, if yes set to DISPATCHED. Atomic check-and-set prevents race condition where two order services simultaneously assign same dasher. After delivery complete: dasher app sends AVAILABLE event, status reset in Redis.",
      },
    ],
  },

  // ─── 10. E-COMMERCE / AMAZON ───────────────────────────────────────────────
  {
    id: "ecommerce",
    num: "10",
    title: "E-Commerce Platform",
    subtitle: "Like Amazon — catalog, cart, orders, inventory",
    emoji: "🛒",
    color: "#ff9900",
    bg: "#fff8f0",
    border: "#ffd999",
    tag: "Complex",
    scale: "Amazon: 1.6M orders/day · 350M products",
    requirements: {
      functional: [
        "Browse and search product catalog (350M SKUs)",
        "Product detail pages with inventory count",
        "Shopping cart with price calculation",
        "Place orders with payment processing",
        "Inventory management and reservation",
        "Order tracking and fulfillment",
        "Recommendations: 'Customers also bought'",
      ],
      nonFunctional: [
        "Product page load < 200ms (p99)",
        "Cart operations < 100ms",
        "Inventory accuracy: oversell rate < 0.1%",
        "99.99% availability during peak (Prime Day, Black Friday)",
      ],
    },
    estimation: [
      "Page views: 2.5B/day = ~29K QPS",
      "Orders: 1.6M/day = ~18.5 orders/sec (Prime Day: 3× = ~55/sec)",
      "Product catalog: 350M SKUs × 5KB = ~1.75 TB product data",
      "Search: 29K QPS → Elasticsearch cluster handling full-text + filter queries",
      "Inventory DB: 350M SKUs × 200B = ~70 GB — fits in memory with Redis caching",
    ],
    components: [
      { name: "Browser / App", type: "client", x: 10, y: 100 },
      { name: "CDN + API GW", type: "cdn", x: 100, y: 60 },
      { name: "Product Service", type: "server", x: 195, y: 45 },
      { name: "Search (Elasticsearch)", type: "server", x: 195, y: 105 },
      { name: "Cart Service", type: "server", x: 195, y: 165 },
      { name: "Order Service", type: "server", x: 295, y: 105 },
      { name: "Inventory DB", type: "db", x: 295, y: 165 },
      { name: "Redis Cache", type: "cache", x: 295, y: 45 },
      { name: "Payment Service", type: "server", x: 375, y: 105 },
    ],
    deepDive: [
      {
        title: "Inventory Reservation — Preventing Oversell",
        detail:
          "Naive: SELECT stock FROM inventory WHERE product_id=X; if stock > 0, UPDATE SET stock=stock-1.\nProblem: 10,000 concurrent buyers of last iPhone — all read stock=1, all decrement → stock=-9,999.\n\nSolution: Optimistic locking.\nUPDATE inventory SET stock=stock-1, version=version+1 WHERE product_id=X AND version=V AND stock>0.\nIf 0 rows updated: someone else bought it first → retry or show 'out of stock'.\n\nAlternative: Redis DECR. Atomic decrement. If result < 0: INCR back and reject. Stock lives in Redis (fast), persisted to DB async.\n\nTwo-phase reserve: Add to cart → reserve inventory (soft hold, 15-min TTL). Checkout → confirm reservation → deduct from DB. Abandoned carts: TTL releases hold automatically.",
      },
      {
        title: "Product Search — Elasticsearch at Scale",
        detail:
          "Product data indexed in Elasticsearch: title, description, brand, category, attributes.\n\nSearch query: 'red nike running shoes size 10' → multi-field query with boosting (title match > description match).\n\nFiltering: price range, brand, rating, Prime eligibility — Elasticsearch filter context (cached).\n\nRanking: base relevance score × business rank (sponsored > Prime > others).\n\nAggregations: facets (count per brand, per price range) computed in same query — one round trip.\n\nIndex updates: product catalog changes go to Kafka → Elasticsearch consumer. Real-time for price updates (< 1 min). Eventual for catalog metadata.",
      },
      {
        title: "Product Page — Parallel Microservice Calls",
        detail:
          "Product detail page needs: product data, inventory, price, reviews, recommendations, sponsored ads.\n\nNaive: sequential calls = 200ms + 50ms + 30ms + 100ms = 380ms. Too slow.\n\nParallel: all 6 services called simultaneously with Promise.all(). Return page when slowest responds.\n\nTimeout: ad service > 50ms → show page without ads (non-critical). Reviews > 100ms → show 'Loading...' skeleton.\n\nAmazon's rule: 100ms extra latency = 1% revenue loss. Every parallel call and timeout is tuned for this budget.",
      },
    ],
    interview: [
      {
        q: "How do you prevent overselling on flash sales (1M buyers for 100 units)?",
        a:
          "Redis atomic DECR: stock counter in Redis. DECR product:{id}:stock → if result >= 0, allow purchase. If result < 0, INCR back and reject. All 1M concurrent requests serialized by Redis single-threaded execution — only 100 succeed. Async: write confirmed sale to Postgres. Rate limiting on flash sale endpoints: queue buyers into virtual waiting room, release in batches.",
      },
      {
        q: "How do you handle the shopping cart across sessions and devices?",
        a:
          "Cart stored in Redis: key = cart:{user_id}, value = HashMap{product_id: quantity}. Session-independent: same key regardless of device. Anonymous cart: keyed by session_id, merged into user cart on login. TTL 30 days on anonymous, no TTL on logged-in. Persistent backup in DynamoDB: if Redis evicts, rebuild from DynamoDB. Cart reads always from Redis (fast), async flush to DynamoDB for durability.",
      },
      {
        q: "How would you design the recommendations system for 'customers also bought'?",
        a:
          "Offline training: Spark MLlib collaborative filtering on purchase history. Item-item matrix: products frequently bought together. Stored in Redis: product:{id}:also_bought → [product_ids]. Updated daily. Online serving: product page loads → LRANGE product:{id}:also_bought 0 9 → 10ms Redis lookup. Personalization layer: re-rank the 10 candidates by user's purchase history. A/B test recommendation algorithms — click-through rate and conversion rate are primary metrics.",
      },
    ],
  },

  // ─── 11. LIVE STREAMING (TWITCH) ───────────────────────────────────────────
  {
    id: "live-streaming",
    num: "11",
    title: "Live Streaming Platform",
    subtitle: "Like Twitch — broadcast to millions in real-time",
    emoji: "📺",
    color: "#9146ff",
    bg: "#f5f0ff",
    border: "#d4bbff",
    tag: "Media Heavy",
    scale: "Twitch: 140K concurrent streams · 30M daily viewers",
    requirements: {
      functional: [
        "Stream live video to unlimited concurrent viewers",
        "Ultra-low latency mode for interactive streams",
        "Live chat messages (1K msgs/sec on popular streams)",
        "Stream recording and VOD playback",
        "Channel subscriptions and gifted subs",
        "Viewer counts in real-time",
      ],
      nonFunctional: [
        "Stream latency < 5 seconds to viewers globally (standard)",
        "Ultra-low latency mode < 1 second",
        "Support 1M concurrent viewers on one stream",
        "Stream must not buffer more than 2 seconds",
      ],
    },
    estimation: [
      "Concurrent streams: 140K streamers broadcast simultaneously",
      "Concurrent viewers: 30M viewers watching 140K streams",
      "Ingest bandwidth: 140K streams × 6 Mbps = 840 Gbps ingest",
      "Egress bandwidth: 30M viewers × 4 Mbps = 120 Tbps egress",
      "Chat messages: popular stream = 1K msgs/sec → 30M viewers × 1 msg/min avg = 500K msgs/sec total",
    ],
    components: [
      { name: "Streamer (OBS)", type: "client", x: 10, y: 60 },
      { name: "Ingest Servers (RTMP)", type: "server", x: 100, y: 60 },
      { name: "Transcoding Farm", type: "server", x: 195, y: 60 },
      { name: "CDN Edge Network", type: "cdn", x: 295, y: 60 },
      { name: "Viewers", type: "client", x: 375, y: 60 },
      { name: "Chat Service", type: "server", x: 195, y: 150 },
      { name: "Kafka", type: "queue", x: 100, y: 150 },
      { name: "Redis Pub/Sub", type: "cache", x: 295, y: 150 },
    ],
    deepDive: [
      {
        title: "RTMP Ingest → HLS Transcoding Pipeline",
        detail:
          "Streamer uses OBS software → sends RTMP (Real-Time Messaging Protocol) stream to nearest Twitch ingest server.\n\nIngest server receives raw stream → transcodes to 5 quality levels (1080p60, 720p60, 480p, 360p, 160p) in real-time.\n\nHLS (HTTP Live Streaming): each quality level segmented into 2-second .ts chunks.\nM3U8 playlist updated every 2 seconds with new chunk URL.\n\nChunks pushed to CDN origin → pulled to edge nodes on first viewer request.\n\nLatency sources: Encoder buffer (2s) + Ingest processing (1s) + CDN propagation (1s) + Player buffer (2s) = ~6 seconds total. Ultra-low latency mode reduces each step.",
      },
      {
        title: "Live Chat at 1,000 Messages/Second",
        detail:
          "Challenge: 1M viewers, all wanting to send/receive chat in the same room.\n\nArchitecture: Chat Gateway servers maintain WebSocket connection per viewer.\n\nMessage send: viewer → WebSocket → Chat Service → Kafka topic (channel_id).\n\nFan-out: Chat consumers read Kafka → Redis Pub/Sub channel per stream → all Chat Gateway servers subscribed → broadcast to their local viewers.\n\nMessage rate limiting: each viewer limited to 1 message/second (regular), 5/second (subscriber). Prevents spam floods.\n\nBot filtering: toxicity ML model scores messages, auto-deletes rule violations before distribution.\n\nPopular stream pruning: if chat > 500 msgs/sec, randomly sample 20% of messages for non-subscribers (chat too fast to read anyway).",
      },
      {
        title: "Viewer Count — Approximate at Scale",
        detail:
          "Exact count: every WebSocket connection = 1 viewer. But 1M connections across 100 Chat Gateway servers — who aggregates?\n\nSolution: HyperLogLog (HLL) in Redis. Each Chat Gateway server: PFADD stream:{id}:viewers {viewer_id} every 30 seconds. PFCOUNT stream:{id}:viewers → ±0.81% error. Counting 1M viewers → accurate to ±8,100.\n\nMerge across servers: PFMERGE command combines HLL structures from all servers.\n\nUpdate frequency: viewer count UI updated every 30 seconds (exact real-time count unnecessary).\n\nBig streamers: Ninja had 635K concurrent viewers. HLL counted 634,872 — acceptable error.",
      },
    ],
    interview: [
      {
        q: "How do you scale to 1M concurrent viewers on one stream?",
        a:
          "CDN is the answer. Streamer sends 1 stream to ingest. Ingest produces 5 quality HLS streams. CDN edge nodes (1,000+ locations) cache 2-second chunks. 1M viewers distributed globally — each viewer hits their nearest edge node. Edge node serves locally cached chunks without contacting origin. Effective: ingest handles 1 stream, CDN handles 1M viewers. Origin to CDN: 1 copy. CDN to viewers: 1M copies from edge.",
      },
      {
        q: "How do you implement ultra-low latency (<1 second) streaming?",
        a:
          "LL-HLS (Low-Latency HLS): partial segments published every 200ms instead of full 2-second chunks. Blocking playlist reload: client asks for next segment, server holds response until it's ready (no polling). Delta playlists: only changed playlist lines sent, not full playlist. CMAF (Common Media Application Format): enables streaming from ingest to edge in one protocol. Combined: encoder → CDN → viewer in <1 second. Trade-off: 3× higher CDN load, less buffering resilience.",
      },
      {
        q: "How do you handle a streamer's internet connection dropping?",
        a:
          "Ingest server detects RTMP connection drop. Streams a 'reconnecting' slate image to CDN for 30 seconds (instead of buffering error for viewers). Streamer's OBS automatically reconnects to nearest ingest server. Ingest server resumes stream — new RTMP connection, same stream_id. CDN switches back from slate to live stream. If reconnect > 30 seconds: stream ends, save VOD of what was captured. Viewer sees <30 second interruption on successful reconnect.",
      },
    ],
  },

  // ─── 12. HOTEL / FLIGHT BOOKING ────────────────────────────────────────────
  {
    id: "booking-system",
    num: "12",
    title: "Hotel / Flight Booking",
    subtitle: "Like Booking.com — search, reserve, pay",
    emoji: "✈️",
    color: "#003580",
    bg: "#f0f4ff",
    border: "#b3c6ff",
    tag: "Complex",
    scale: "Booking.com: 1.5M room nights/day",
    requirements: {
      functional: [
        "Search hotels/flights by location, dates, guests",
        "Real-time availability and pricing",
        "Reserve a room/seat (hold for 15 minutes)",
        "Complete booking with payment",
        "Cancellation and refund management",
        "Reviews and ratings",
      ],
      nonFunctional: [
        "Search results < 500ms with real-time availability",
        "No double bookings (two users can't book same room on same night)",
        "Availability data fresh within 5 minutes",
        "Handle 10,000 concurrent booking transactions",
      ],
    },
    estimation: [
      "Room nights: 1.5M/day = ~17 bookings/sec (peak 5× = 85/sec)",
      "Search QPS: 100× booking rate = 8,500 search QPS",
      "Hotels: 29M listings × room types × dates → billions of availability records",
      "Availability cache: 1M popular hotel+date combos × 200B = 200 MB Redis",
      "Booking record: 2KB × 1.5M/day × 365 = ~1 TB/year",
    ],
    components: [
      { name: "Customer Browser/App", type: "client", x: 10, y: 100 },
      { name: "Search API GW", type: "lb", x: 100, y: 100 },
      { name: "Search Service", type: "server", x: 195, y: 55 },
      { name: "Availability Service", type: "server", x: 195, y: 130 },
      { name: "Booking Service", type: "server", x: 195, y: 195 },
      { name: "Elasticsearch Hotels", type: "db", x: 295, y: 55 },
      { name: "Redis Availability", type: "cache", x: 295, y: 130 },
      { name: "Postgres Bookings", type: "db", x: 295, y: 195 },
    ],
    deepDive: [
      {
        title: "Preventing Double Booking — Temporal Locking",
        detail:
          "Problem: Room 101 on Dec 25. Two users book simultaneously → both get confirmation → one shows up to no room.\n\nSolution: Database-level serialization.\n\nAvailability table: { hotel_id, room_id, date, status: AVAILABLE/RESERVED/BOOKED }.\n\nBooking flow:\n1. BEGIN TRANSACTION\n2. SELECT FOR UPDATE WHERE room_id=101 AND date='2024-12-25' AND status='AVAILABLE' (row-level lock)\n3. If found: UPDATE status='RESERVED', reservation_expiry=now()+15min\n4. COMMIT\n\nSELECT FOR UPDATE holds row lock — concurrent booking waits. First transaction wins, second sees RESERVED status → returns 'no longer available'.\n\nReservation TTL: if payment not completed in 15 minutes → background job sets status back to AVAILABLE.",
      },
      {
        title: "Availability Search — Hybrid Cache Strategy",
        detail:
          "Availability for 29M hotels × 365 days = billions of records. Can't fit all in memory.\n\nHot path (popular hotels, near-future dates): cached in Redis with 5-minute TTL. Paris hotels for New Year's Eve in Redis — high search volume.\n\nCold path: query Postgres with date-range index.\n\nSearch flow:\n1. Elasticsearch: find hotels matching location, amenities, price range → returns hotel_ids.\n2. Availability Service: for each hotel_id, check Redis. Miss → query Postgres → populate Redis.\n3. Return only hotels with available rooms for requested dates.\n\nChannel Manager: hotels connect their own PMS (Property Management System) via API. Availability updates flow in via Kafka → invalidate Redis cache.",
      },
      {
        title: "Pricing — Dynamic and Competitive",
        detail:
          "Hotel pricing is complex: base rate + seasonal adjustment + occupancy-based surge + competitor pricing.\n\nOccupancy-based: if hotel 80% booked for a date → increase price 20%.\n\nCompetitor scraping: legal scraping of competitor prices → store in Postgres → pricing engine computes competitiveness score.\n\nPricing service: request rate × base_price × occupancy_multiplier × competitor_adjustment.\n\nCache: price per hotel per date cached in Redis (TTL 5 min). Price requests don't hit DB on every search.\n\nFlash deals: hotel marks rooms as flash-deal → higher sort ranking + special badge → drives bookings during low occupancy.",
      },
    ],
    interview: [
      {
        q: "How do you prevent two users booking the same room on the same night?",
        a:
          "SELECT FOR UPDATE on the availability row within a database transaction. The row-level lock ensures only one transaction can update that row at a time. First user's transaction commits → status=RESERVED. Second user's SELECT FOR UPDATE blocks, then sees RESERVED → returns 'unavailable'. Alternative for extreme scale: Redis SETNX as distributed lock per (room_id, date) before DB update.",
      },
      {
        q: "How do you keep availability fresh across 29M hotels and their own systems?",
        a:
          "Channel Manager integration: hotels connect their Property Management Systems (Booking.com's connectivity API). Availability changes in hotel PMS → webhook to Booking.com → Kafka → Availability Service → update Postgres → invalidate Redis cache. For hotels without API: manual calendar sync or iCal export. Overbooking buffer: some hotels allow 2% overbooking (known no-show rate). Relocation clause in booking terms covers rare conflicts.",
      },
      {
        q: "How do you handle the '15-minute hold' timeout on reservations?",
        a:
          "Reservation created with expiry_at = now() + 15 minutes stored in Postgres. Delayed job queue (Sidekiq/Celery): on reservation create, enqueue 'expire_reservation' job scheduled at expiry_at. Job runs: checks if reservation still RESERVED (not BOOKED or CANCELLED) → if yes, SET status=AVAILABLE. Redis TTL as backup: also set TTL key 'reservation:{id}' = 15min. On payment: DELETE the Redis key + cancel scheduled job. Two-layer safety: prevents reservation leak if job queue fails.",
      },
    ],
  },

  // ─── 13. SOCIAL MEDIA NEWS FEED ────────────────────────────────────────────
  {
    id: "news-feed",
    num: "13",
    title: "News Feed System",
    subtitle: "Facebook-style ranked, personalized feed",
    emoji: "📰",
    color: "#1877f2",
    bg: "#f0f5ff",
    border: "#b3ccff",
    tag: "Complex",
    scale: "Facebook: 3B users · 500B feed impressions/day",
    requirements: {
      functional: [
        "Personalized feed from friends, pages, groups",
        "ML-ranked: not purely chronological",
        "Support text, photos, videos, links, polls",
        "Like, comment, share, hide, report actions",
        "Real-time: new posts appear without refresh",
        "Infinite scroll: load more as user scrolls",
      ],
      nonFunctional: [
        "Feed load < 200ms for 1B daily active users",
        "New content appears within 60 seconds of posting",
        "Ranking model updated every few hours without downtime",
        "3B users — zero shared infrastructure between user feeds",
      ],
    },
    estimation: [
      "DAU: 2B users each loading feed 5×/day = 10B feed loads/day = ~115K QPS",
      "Posts: 3B users × 1 post/5 days = 600M posts/day = 7K posts/sec",
      "Fan-out: avg 500 friends, 1 post → 500 feed cache writes = 3.5M writes/sec",
      "Feed cache: 2B users × 100 post IDs × 8B each = 1.6 TB Redis",
      "Ranking: ML model runs on top-500 candidates → top-100 shown",
    ],
    components: [
      { name: "Mobile App", type: "client", x: 10, y: 100 },
      { name: "API Gateway", type: "lb", x: 100, y: 100 },
      { name: "Feed Service", type: "server", x: 195, y: 55 },
      { name: "Ranking Service (ML)", type: "server", x: 195, y: 130 },
      { name: "Redis Feed Cache", type: "cache", x: 295, y: 55 },
      { name: "Graph DB (TAO)", type: "db", x: 295, y: 130 },
      { name: "Post Store", type: "db", x: 295, y: 190 },
      { name: "Kafka Fan-out", type: "queue", x: 195, y: 195 },
    ],
    deepDive: [
      {
        title: "Feed Generation — Fan-out on Write with ML Ranking",
        detail:
          "Post created → Kafka event.\nFan-out workers: read poster's friend list from Social Graph (TAO) → write post_id to each friend's Redis feed list (LPUSH, keep last 500).\n\nFeed load:\n1. LRANGE feed:{user_id} 0 499 → 500 post IDs from Redis (< 5ms)\n2. Batch fetch post content from Post Store (parallel)\n3. ML Ranking: score each post on 100+ signals: affinity to poster, content type preference, post age, engagement velocity\n4. Return top 20 ranked posts\n5. Next scroll: return next 20\n\nML signals: 'Alice comments on Bob's photos 80% of the time' → affinity score high → Bob's photos ranked higher for Alice.",
      },
      {
        title: "Celebrity Fan-out Problem — Hybrid Model",
        detail:
          "Obama posts → 130M followers. Fan-out at 100K writes/sec takes 1,300 seconds. Not real-time.\n\nHybrid fan-out (Facebook's actual approach):\n- Regular user post: fan-out on write to all friends' caches.\n- Celebrity post: fan-out on read — celebrity's posts fetched at feed load time and merged.\n\nMerge at read time: fetch user's fan-out cache + fetch recent posts from followed celebrities (Redis list per celebrity) + merge + rank.\n\nEdge case: if you follow 500 celebrities → 500 Redis lookups → parallel, < 50ms.\n\nStore: celebrity_posts:{celebrity_id} Redis sorted set, score=timestamp. ZREVRANGE gets latest.",
      },
      {
        title: "Real-Time Feed Updates Without Refresh",
        detail:
          "Long-polling: client sends request, server holds it for up to 30 seconds. If new post arrives → return immediately. If timeout → return empty, client re-polls.\n\nServer-Sent Events (SSE): unidirectional server push over HTTP. Server pushes new_post_available event → client requests new feed items.\n\nReal-time flow: friend posts → fan-out → insert to user's Redis feed → SSE push to user's open connection → client prepends new post at top.\n\nUser sees 'John and 3 others posted' notification at top of feed without refreshing. Click to reveal.",
      },
    ],
    interview: [
      {
        q: "How does Facebook's ML ranking work for feed ordering?",
        a:
          "Two-stage: (1) Retrieval — fetch 500 candidate posts from feed cache. Fast, no ML. (2) Ranking — score each candidate on 100+ features: affinity score (how often you interact with this person), post engagement rate in first 10 minutes, content type match (you watch 80% of videos vs 20% of links), post freshness, negative signals (you hid this person's posts before). XGBoost model trained on billions of engagement labels. Output: ranked list, top 20 shown. Re-trained every 24 hours.",
      },
      {
        q: "How do you handle feed consistency — you post but don't see it immediately?",
        a:
          "Read-your-own-write consistency: after posting, your own feed fetch hits the primary DB (not replica) for 5 seconds. Or: immediately prepend your own post to your local Redis feed cache before fan-out completes. Other users may see it with 1-60 second delay (fan-out time). This is acceptable eventual consistency — telling the user 'Your post was shared' is sufficient, others will see it shortly.",
      },
      {
        q: "How do you keep 2B feed caches from going stale?",
        a:
          "Feeds don't need strict freshness — slight staleness (1-5 minutes) is acceptable. Cache-aside with TTL: Redis feed lists have 24-hour TTL. On cache miss (user inactive for 24h): rebuild feed from social graph query. New posts: fan-out pushes to active user caches within 60 seconds. Inactive users (haven't opened app in 24h): their cache expired, rebuilt fresh on next open. Saves fan-out writes to 90% of users who aren't currently active.",
      },
    ],
  },

  // ─── 14. TICKET BOOKING (BOOK MY SHOW) ─────────────────────────────────────
  {
    id: "ticket-booking",
    num: "14",
    title: "Ticket Booking System",
    subtitle: "Like BookMyShow — concerts, movies, sports",
    emoji: "🎟️",
    color: "#e53e3e",
    bg: "#fff5f5",
    border: "#fed7d7",
    tag: "Mission Critical",
    scale: "10M users competing for 50K seats in seconds",
    requirements: {
      functional: [
        "Browse events: movies, concerts, sports",
        "Seat map with real-time availability",
        "Select specific seats and hold for 10 minutes",
        "Complete purchase with payment",
        "E-ticket generation with QR code",
        "Cancellation and refund",
      ],
      nonFunctional: [
        "Zero double-booking — every seat sold exactly once",
        "Handle 1M concurrent users during popular event on-sale",
        "Seat availability refreshed within 1 second",
        "System stays up even if payment gateway degrades",
      ],
    },
    estimation: [
      "Peak event (Taylor Swift): 1M users competing for 50K seats in 60 seconds",
      "Peak QPS: 1M ÷ 60 = ~16,600 requests/sec just for seat selection",
      "Seat holds: 50K seats × 10min hold = Redis keys with TTL",
      "Normal traffic: 100K QPS across all events",
      "Storage: ticket record 500B × 50M tickets/year = 25 GB/year",
    ],
    components: [
      { name: "User Browser/App", type: "client", x: 10, y: 100 },
      { name: "Virtual Waiting Room", type: "server", x: 100, y: 60 },
      { name: "API Gateway", type: "lb", x: 100, y: 140 },
      { name: "Seat Service", type: "server", x: 195, y: 80 },
      { name: "Booking Service", type: "server", x: 195, y: 155 },
      { name: "Redis Seat State", type: "cache", x: 295, y: 80 },
      { name: "Postgres Bookings", type: "db", x: 295, y: 155 },
      { name: "Payment Service", type: "server", x: 375, y: 115 },
    ],
    deepDive: [
      {
        title: "Virtual Waiting Room — Managing the Stampede",
        detail:
          "Problem: 1M users hit booking page simultaneously → 1M concurrent DB transactions → database melts.\n\nSolution: Virtual Waiting Room (Cloudflare Waiting Room / custom implementation).\n\nOn sale time (10:00 AM sharp): all users redirected to waiting room page.\nWaiting room issues virtual queue position.\nEvery 5 seconds: release N users into the booking site (N = server capacity).\n\nImplementation: Redis sorted set 'waitingroom:{event_id}' with score=arrival_timestamp. ZADD to join queue. Every 5s: ZPOPMIN N → release those users with a signed JWT (valid 10 min).\n\nAPI Gateway validates JWT before allowing booking. No JWT = stay in waiting room.\n\nThis is exactly how Taylor Swift Eras Tour ticket sales worked on Ticketmaster.",
      },
      {
        title: "Seat Hold — Atomic Reservation",
        detail:
          "Seat states: AVAILABLE → HELD → BOOKED → CANCELLED.\n\nSeat map in Redis Hash: seat:{event_id}:{row}:{number} → { status, user_id, held_until }.\n\nHold flow (Lua script — atomic):\n1. HGET seat status → if not AVAILABLE, return error\n2. HSET seat status=HELD, user_id=U, held_until=now+600s\n3. SET hold:{event_id}:{seat_id}:{user_id} = 1 EX 600 (TTL key)\n\nRelease flow: TTL expires → background script detects → HSET status=AVAILABLE.\n\nBooking: confirm hold, charge payment, HSET status=BOOKED, write to Postgres.\n\nConcurrency: Lua script runs atomically on Redis single-thread. 1M concurrent users: Redis serializes all seat operations. First user holds seat. All others see HELD.",
      },
      {
        title: "Seat Map Real-Time Updates",
        detail:
          "Problem: 50,000 seats, 1M users watching the map — they need to see seats go red as others hold them.\n\nWebSocket per user → Seat Map Service.\n\nWhen seat transitions to HELD: publish event to Redis Pub/Sub channel 'seatmap:{event_id}'.\n\nSeat Map Service subscribed → receives hold event → broadcasts to all 1M WebSocket connections: { seat: 'A14', status: 'held' }.\n\nClient receives → marks seat red instantly on SVG seat map.\n\nAt 1M WebSockets × 50K seat events: careful throttling needed. Batch seat updates: instead of 1 WebSocket message per seat, batch 100 seat updates every 100ms → 1M × (50K/100 batches) = acceptable.\n\nDelta compression: only changed seats sent, not full 50K seat state.",
      },
    ],
    interview: [
      {
        q: "How do you prevent 1M users from crashing your database on a popular on-sale?",
        a:
          "Virtual waiting room: all 1M users queue at the edge (Cloudflare CDN level, not your servers). Only N users/second admitted to the actual booking flow, where N matches your server capacity. Seat state lives in Redis (not DB) for hot path — Redis handles 1M ops/sec easily. DB only written on confirmed bookings (17/sec), not on every hold request (16,600/sec).",
      },
      {
        q: "How do you guarantee no seat is double-booked?",
        a:
          "Redis Lua script atomically checks-and-sets seat status. Since Redis is single-threaded, the Lua script runs without interruption — no two scripts can run simultaneously for the same seat. First request: status=AVAILABLE → set HELD. All concurrent requests for same seat: status=HELD → rejected. Database constraint as backup: UNIQUE(event_id, seat_id, booking_id) — if two writes somehow reach DB, constraint rejects duplicate.",
      },
      {
        q: "What happens if payment fails after seat is held?",
        a:
          "Seat hold has a 10-minute TTL in Redis. Payment must complete within 10 minutes. If payment fails: return error to user, prompt to retry (different card, etc.). Hold remains valid for remaining TTL — user can retry. If user abandons or 10 minutes expire: TTL key expires → background cleanup job detects → SET seat status=AVAILABLE. Seat re-enters pool. Refund not needed (payment failed, not charged).",
      },
    ],
  },

  // ─── 15. LOGGING & MONITORING SYSTEM ───────────────────────────────────────
  {
    id: "logging-monitoring",
    num: "15",
    title: "Distributed Logging & Monitoring",
    subtitle: "Like Datadog — metrics, logs, alerts at scale",
    emoji: "📊",
    color: "#774aa4",
    bg: "#f5f0ff",
    border: "#d4b8ff",
    tag: "Infrastructure",
    scale: "Datadog: 1.5 trillion metrics/day · 20K customers",
    requirements: {
      functional: [
        "Collect metrics (CPU, memory, request rate) from all services",
        "Centralized log aggregation from all servers",
        "Distributed tracing: end-to-end request journeys",
        "Alerting: notify on-call when thresholds breached",
        "Dashboards: real-time graphs and historical analysis",
        "Log search: full-text search across petabytes of logs",
      ],
      nonFunctional: [
        "Metric ingestion < 30 second delay",
        "Log search results < 5 seconds across petabytes",
        "Alert delivery < 60 seconds after threshold breach",
        "Never lose critical logs — durable ingestion pipeline",
      ],
    },
    estimation: [
      "Metrics: 1.5 trillion/day = ~17M metrics/sec",
      "Logs: 100 services × 1K log lines/sec = 100K log lines/sec",
      "Log volume: 100K × 500B avg = 50 MB/sec = 4 TB/day",
      "Metric storage: time-series DB, 1 year retention = ~50 PB",
      "Traces: 1M requests/sec × 10 spans each = 10M spans/sec",
    ],
    components: [
      { name: "Services / Agents", type: "client", x: 10, y: 100 },
      { name: "Kafka Ingest", type: "queue", x: 100, y: 100 },
      { name: "Metric Processor", type: "server", x: 195, y: 55 },
      { name: "Log Processor", type: "server", x: 195, y: 125 },
      { name: "Trace Processor", type: "server", x: 195, y: 195 },
      { name: "TimescaleDB / M3", type: "db", x: 295, y: 55 },
      { name: "Elasticsearch Logs", type: "db", x: 295, y: 125 },
      { name: "Cassandra Traces", type: "db", x: 295, y: 195 },
      { name: "Alert Engine", type: "server", x: 375, y: 100 },
    ],
    deepDive: [
      {
        title: "Time-Series Metric Storage",
        detail:
          "Metrics are append-only time-series: { metric_name, tags, timestamp, value }.\n\nNaive storage in Postgres: one row per data point. 17M metrics/sec → 1.5T rows/day. Query: SELECT avg(cpu) WHERE host='server-1' AND time > now()-1h → full table scan.\n\nTime-series DBs (InfluxDB, M3, TimescaleDB): optimized for append-only time-series.\nChunk by time: data for last hour in hot storage (memory), older compressed on disk.\nDownsampling: 1-second granularity for 24h, 1-minute for 30d, 1-hour for 1 year. Old raw data deleted.\nCompression: timestamp delta encoding + Gorilla float compression → 10× compression ratio.",
      },
      {
        title: "Log Pipeline — From Service to Search",
        detail:
          "Log agent on each server (Fluentd/Vector): tails log files, structured as JSON, ships to Kafka.\n\nKafka buffers: if Elasticsearch is slow, Kafka holds logs (7-day retention). No log loss.\n\nLog processor: consume Kafka → parse, enrich (add service name, region, env), normalize.\n\nElasticsearch: sharded by date (index: logs-2024-12-25). Old indices moved to warm/cold storage.\n\nLog search: full-text inverted index. Query 'error payment timeout' across 1 month → 3 seconds.\n\nHot/cold tiering: last 7 days on SSD (fast). 7-90 days on HDD. 90+ days on S3 (cold, slow but cheap).",
      },
      {
        title: "Alerting Engine — No Missed Alerts",
        detail:
          "Alert rules: 'CPU > 80% for 5 minutes → page on-call'.\n\nAlerts evaluated every 60 seconds: Flink streaming job reads metric stream → evaluates all active alert rules → if threshold breached → publish alert event.\n\nDeduplication: if CPU stays high for 1 hour → 1 alert, not 60. Track FIRING state in Redis per alert rule per host.\n\nEscalation: if on-call doesn't acknowledge in 5 minutes → escalate to secondary. PagerDuty integration handles escalation trees.\n\nMissed alert prevention: alert system itself monitored. Watchdog: if alert evaluator misses a heartbeat for 2 minutes → wake up secondary alert system.",
      },
    ],
    interview: [
      {
        q: "How do you store 1.5 trillion metrics/day cost-effectively?",
        a:
          "Tiered storage with downsampling: keep raw 1-second granularity for 24 hours in memory (hot). After 24h: downsample to 1-minute resolution and move to SSD (warm). After 30 days: downsample to 1-hour and move to object storage like S3 (cold). Gorilla compression: Facebook's algorithm compresses time-series 10×. XOR encoding of consecutive floats. Result: 1.5T metrics/day → ~150 GB/day compressed.",
      },
      {
        q: "How do you enable full-text log search across petabytes in < 5 seconds?",
        a:
          "Elasticsearch with time-based index sharding: each day is one index. Query with time filter: only searches relevant day's shards. Inverted index: every word in every log line indexed. 'error payment' query → intersect postings lists for both terms → milliseconds. Hot/cold tiering: recent logs on SSD, older on HDD. Query routing: if searching last 24h → only hit SSD nodes. Hot data searches: < 1 second. Cold data (30 days ago): 3-5 seconds.",
      },
      {
        q: "How do distributed traces connect across 50 microservices?",
        a:
          "Trace propagation via HTTP headers: when Service A calls Service B, it passes X-Trace-ID and X-Span-ID headers. Service B creates a child span with parent_id = A's span_id. Every service logs its span to Kafka → Trace Processor → Cassandra (partitioned by trace_id). When you view a trace: query Cassandra by trace_id → all spans across all services → reconstruct tree. OpenTelemetry: industry-standard SDK for trace propagation, auto-instruments popular frameworks.",
      },
    ],
  },

  // ─── 16. UNIQUE ID GENERATOR ───────────────────────────────────────────────
  {
    id: "unique-id-generator",
    num: "16",
    title: "Unique ID Generator",
    subtitle: "Twitter Snowflake — distributed, sortable IDs",
    emoji: "🔢",
    color: "#1da1f2",
    bg: "#f0faff",
    border: "#b3e4ff",
    tag: "Foundational",
    scale: "Twitter: 100B+ Snowflake IDs generated/day",
    requirements: {
      functional: [
        "Generate globally unique IDs with no central coordination",
        "IDs must be sortable by time (newer ID > older ID numerically)",
        "Support multiple data centers and machines",
        "No duplicate IDs even across thousands of servers",
        "IDs must be 64-bit integers (fits in most DB schemas)",
      ],
      nonFunctional: [
        "Generation throughput: 100K IDs/second per node",
        "No network calls — generation must be local",
        "Monotonically increasing within same millisecond",
        "Clock drift tolerance without duplicates",
      ],
    },
    estimation: [
      "Twitter generates ~100B IDs/day = ~1.16M IDs/sec across all servers",
      "Per server: 1.16M ÷ 1,000 servers = 1,160 IDs/sec/server (well within 4,096/ms capacity)",
      "Snowflake bit layout: 41 bits timestamp + 10 bits machine_id + 12 bits sequence",
      "Timestamp bits: 2^41 ms = 69 years of unique timestamps from epoch",
      "Sequence bits: 2^12 = 4,096 unique IDs per millisecond per machine",
    ],
    components: [
      { name: "Service A (needs IDs)", type: "client", x: 10, y: 80 },
      { name: "Service B (needs IDs)", type: "client", x: 10, y: 160 },
      { name: "Snowflake Node 1", type: "server", x: 150, y: 60 },
      { name: "Snowflake Node 2", type: "server", x: 150, y: 130 },
      { name: "Snowflake Node 3", type: "server", x: 150, y: 195 },
      { name: "ZooKeeper (Machine IDs)", type: "db", x: 295, y: 130 },
    ],
    deepDive: [
      {
        title: "Snowflake 64-bit Layout",
        detail:
          "Bit structure (left to right):\n• 1 bit: reserved (always 0, keeps ID positive)\n• 41 bits: milliseconds since custom epoch (Nov 4, 2010 for Twitter)\n  → 2^41 ms = 2,199,023,255,551 ms = 69.7 years\n• 10 bits: machine ID (datacenter_id: 5 bits + worker_id: 5 bits)\n  → 2^10 = 1,024 unique machines\n• 12 bits: sequence number within same millisecond\n  → 2^12 = 4,096 IDs per ms per machine\n\nTotal: 1,024 machines × 4,096/ms = 4.1M IDs/ms globally = 4.1B IDs/sec.\n\nSortable: higher bits are time, so IDs generated later are always numerically larger.",
      },
      {
        title: "Machine ID Assignment via ZooKeeper",
        detail:
          "Problem: how does each Snowflake node know its 10-bit machine ID without conflicts?\n\nZooKeeper (distributed coordination service):\n1. Snowflake node starts up → connects to ZooKeeper\n2. Creates ephemeral sequential node: /snowflake/workers/worker-N\n3. ZooKeeper assigns N atomically (no two nodes get same N)\n4. Node reads N → uses as machine_id in bit layout\n5. Node dies → ephemeral node deleted → N available for reuse\n\nAlternative (no ZooKeeper): pre-assign machine IDs via config management (Puppet/Chef). Simpler, but manual management needed when scaling.",
      },
      {
        title: "Clock Drift — The Hard Problem",
        detail:
          "NTP (Network Time Protocol) can move clocks backward to sync. If Snowflake generates ID at t=1000ms, clock drifts back to t=998ms → next ID has earlier timestamp → sequence overlap → DUPLICATE ID.\n\nSolutions:\n1. Detect clock drift: if current_time < last_generated_time → wait until clock catches up before generating.\n2. Log and alert: clock drift > 2ms → alarm. Investigate NTP configuration.\n3. Sequence overflow: if 4,096 IDs generated in same ms → wait for next ms (spin wait).\n\nReal drift: servers drift ~1ms/minute. NTP syncs every minute. Max drift before correction: ~1ms. Snowflake guards against this with wait-on-backward-clock logic.",
      },
    ],
    interview: [
      {
        q: "Why are time-sortable IDs important in a database?",
        a:
          "B-Tree index insertion: if IDs are random (UUID), each insert goes to a random B-Tree leaf → cache miss, page split, slow writes at scale. Time-sorted IDs always insert at the rightmost leaf → sequential writes → cache-friendly → MySQL InnoDB inserts 3× faster with Snowflake IDs vs UUIDs. Also enables range queries: SELECT * WHERE id > snowflake_at(yesterday) efficiently uses index to find all records from yesterday.",
      },
      {
        q: "What happens if two servers generate IDs at exactly the same millisecond?",
        a:
          "Machine ID bits differentiate them. Server 1 (machine_id=1) generates ID with bits [...timestamp...][0000000001][sequence]. Server 2 (machine_id=2) generates ID with bits [...timestamp...][0000000010][sequence]. Even with identical timestamp, machine_id makes the IDs globally unique. Within same machine: sequence counter ensures uniqueness up to 4,096 IDs/ms.",
      },
      {
        q: "How would you handle 10 years from now when the timestamp bits overflow?",
        a:
          "41-bit timestamp from 2010 epoch gives 69 years → overflow in 2079. When building today: use 2024 epoch → 69 more years (2093). For longer life: use 42 bits timestamp (138 years from epoch). Trade-off: 1 fewer sequence bit (2,048 IDs/ms/machine). Another option: migrate ID format before overflow (big systems like Twitter do format migrations). UUID alternative: 128-bit UUIDs never overflow but lose sortability.",
      },
    ],
  },

  // ─── 17. DISTRIBUTED MESSAGE QUEUE ─────────────────────────────────────────
  {
    id: "message-queue",
    num: "17",
    title: "Distributed Message Queue",
    subtitle: "Build your own Kafka from scratch",
    emoji: "📬",
    color: "#231f20",
    bg: "#f7f7f7",
    border: "#d0d0d0",
    tag: "Infrastructure",
    scale: "Kafka: 7 trillion messages/day at LinkedIn",
    requirements: {
      functional: [
        "Producers publish messages to named topics",
        "Consumers subscribe to topics and read messages",
        "At-least-once delivery guarantee",
        "Message retention: keep messages for 7 days",
        "Multiple consumer groups reading same topic independently",
        "Message ordering within a partition",
        "Replay: consumer can re-read from any offset",
      ],
      nonFunctional: [
        "Write throughput: 1M messages/sec per broker",
        "Read throughput: fan-out to 100 consumer groups",
        "Message durability: zero loss on single broker failure",
        "P99 write latency < 10ms",
      ],
    },
    estimation: [
      "Write: 1M messages/sec × 1KB avg = 1 GB/sec ingest per broker",
      "7-day retention: 1 GB/sec × 86400 × 7 = ~600 TB storage per broker cluster",
      "Partitions: 1,000 partitions per cluster for parallelism",
      "Replication: 3 replicas × 600 TB = 1.8 PB total storage",
      "Consumer fan-out: 100 consumer groups × 1M messages/sec = 100M reads/sec (served from page cache)",
    ],
    components: [
      { name: "Producers", type: "client", x: 10, y: 100 },
      { name: "Broker 1 (Leader)", type: "server", x: 130, y: 55 },
      { name: "Broker 2 (Follower)", type: "server", x: 130, y: 130 },
      { name: "Broker 3 (Follower)", type: "server", x: 130, y: 200 },
      { name: "ZooKeeper / KRaft", type: "db", x: 240, y: 130 },
      { name: "Consumer Group A", type: "client", x: 350, y: 80 },
      { name: "Consumer Group B", type: "client", x: 350, y: 165 },
    ],
    deepDive: [
      {
        title: "Partition Architecture for Parallelism",
        detail:
          "Topic split into N partitions. Each partition is an append-only log on disk.\n\nOrdering: guaranteed within a partition. NOT guaranteed across partitions.\n\nParallelism: N consumers in a group can each read one partition simultaneously. 100 partitions → up to 100 parallel consumers.\n\nProducer routing: hash(message_key) % N → routes same key to same partition. All events for user_id=123 → partition 7 → ordered processing.\n\nStorage: partition is a sequence of segment files on disk. Active segment: current writes. Older segments: immutable, served from page cache.\n\nSegment size: Kafka default 1 GB per segment. Older than retention period → deleted.",
      },
      {
        title: "Replication for Durability",
        detail:
          "Each partition has 1 leader + N-1 followers (default N=3).\n\nProducer writes to leader only. Leader writes to its local log. Followers pull from leader and replicate.\n\nAck modes:\n• acks=0: fire and forget. Fastest, no durability.\n• acks=1: leader confirms write. Fast, leader crash = loss.\n• acks=all: all in-sync replicas (ISR) confirm. Slowest, zero data loss guarantee.\n\nISR (In-Sync Replicas): followers that are caught up within 10 seconds. If follower falls behind → removed from ISR. Leader only waits for ISR.\n\nFailover: if leader dies → ZooKeeper detects → elects new leader from ISR within 30 seconds. New leader has all committed messages.",
      },
      {
        title: "Zero-Copy for High-Throughput Reads",
        detail:
          "Naive consumer read: Disk → OS buffer → Kernel space → User space (Kafka JVM) → Kernel space → Network.\n4 copies.\n\nKafka zero-copy: sendfile() syscall → Disk → OS page cache → Network card DMA. 0 copies through user space.\n\nResult: single broker reads 600 MB/sec from disk. With zero-copy: serves 100 consumer groups reading same partition — OS page cache shared across all reads. 100 consumer groups cost almost same as 1 in terms of disk I/O.\n\nThis is why Kafka can fan-out to many consumers with minimal overhead. The OS page cache is doing the heavy lifting.",
      },
    ],
    interview: [
      {
        q: "How do you guarantee at-least-once delivery without duplicates?",
        a:
          "At-least-once: consumer commits offset only after successfully processing message. If consumer crashes mid-process: on restart, re-read from last committed offset → message processed again. Idempotent consumers: each message has message_id. Consumer checks Redis before processing: 'processed:{message_id}' → if exists, skip. This upgrades at-least-once to effectively-once. Kafka exactly-once: transactional producer + consumer in same transaction. Complex, 30% throughput overhead.",
      },
      {
        q: "How does adding a consumer to a consumer group work?",
        a:
          "Consumer group rebalance: when a consumer joins or leaves, Kafka re-assigns partitions across all consumers. Group Coordinator broker manages rebalance. Each consumer gets a subset of partitions (N partitions / C consumers). Consumer reads only its assigned partitions. If 100 partitions, 10 consumers → 10 partitions each. Adding 11th consumer: rebalance → some consumers get 9 partitions, some get 10. More consumers than partitions → extra consumers idle.",
      },
      {
        q: "How do you handle a slow consumer without blocking other consumers?",
        a:
          "Consumer groups are independent. Consumer Group A reading at 1M/sec, Consumer Group B at 10K/sec (slow). Each group tracks its own offset per partition. Slow Group B just falls behind — doesn't affect Group A. Kafka retains messages for 7 days, Group B can catch up. Alert: if consumer lag (leader offset - consumer offset) > 1M messages → alert the team. Max consumers: if lag keeps growing and never decreasing → add consumers to group or optimize consumer code.",
      },
    ],
  },
];