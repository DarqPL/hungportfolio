export type ProjectStatus = "planned" | "in-progress" | "shipped" | "archived";

export type ProjectLink = {
  label: string;
  href: string;
};

export type ProjectMedia = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type ProjectMetric = {
  value: string;
  label: string;
};

export type ProjectHealthExpectation = {
  /** JSON field to inspect in the response body. */
  field: string;
  /** Exact expected value. Omit to only require the field to exist. */
  equals?: string | number | boolean;
  /** Require the field to be a boolean (either true or false). */
  type?: "boolean";
};

export type ProjectHealthCheck = {
  name: string;
  group: string;
  url: string;
  /**
   * Defaults to true. A failing critical check marks the project as down;
   * a failing non-critical check only degrades it.
   */
  critical?: boolean;
  /** When set, the check only passes if the JSON body matches this expectation. */
  expectJson?: ProjectHealthExpectation;
};

export type ProjectHealth = {
  /** Public URL shown on the status dashboard. Defaults to liveDemoUrl or the first check URL. */
  url?: string;
  /** Gatus-compatible status API exposing per-check history. */
  gatusApiUrl?: string;
  /** Direct probes, used when there is no Gatus API or as its fallback. */
  checks?: ProjectHealthCheck[];
  /** Human-readable status page. */
  statusPageUrl?: string;
};

export type Project = {
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  longDescription: string;
  year: string;
  period: string;
  status: ProjectStatus;
  statusNote?: string;
  role: string;
  team?: string;
  contribution?: string;
  technologies: string[];
  features: string[];
  architectureNotes: string[];
  metrics: ProjectMetric[];
  repositoryUrl?: string;
  repositoryLinks?: ProjectLink[];
  liveDemoUrl?: string;
  liveDemoLabel?: string;
  extraLinks?: ProjectLink[];
  health?: ProjectHealth;
  coverImage?: ProjectMedia;
  ogImage?: string;
  gallery?: ProjectMedia[];
  featured: boolean;
  caseStudy?: string;
};

export const projects: Project[] = [
  {
    slug: "zalo-lich-am",
    name: "Bot Lịch Âm & Nhắc Giỗ",
    category: "Zalo Bot · Lunar Calendar",
    shortDescription:
      "A production Zalo bot for the Vietnamese lunar calendar: today's date, solar ↔ lunar conversion, Tết countdown, and yearly giỗ reminders at 07:00.",
    longDescription:
      "Bot Lịch Âm & Nhắc Giỗ is a Zalo bot built on the official Zalo Bot Platform and running as a single Spring Boot service on a small VPS. It handles lunar calendar lookups through /homnay, /doi, and /tet, and stores yearly giỗ reminders per chat, delivering them at 07:00 ICT the day before and on the day — behind an idempotent webhook, a transactional outbox, and a monthly quota ledger sized for Zalo's free tier.",
    year: "2027",
    period: "Jan 2027",
    status: "shipped",
    role: "Solo Developer",
    team: "Solo",
    contribution:
      "Designed, built, deployed, and documented the whole project: the Spring Boot bot, lunar calendar engine, PostgreSQL schema, outbox and quota pipeline, Gatus status page, encrypted backups, and runbook.",
    technologies: [
      "Java 21",
      "Spring Boot 4",
      "PostgreSQL 17",
      "Flyway",
      "Spring JDBC",
      "Docker",
      "Caddy",
      "Gatus",
      "Prometheus",
      "GitHub Actions",
      "Testcontainers",
      "Zalo Bot API",
    ],
    features: [
      "Lunar calendar commands: /homnay for today's lunar date and can chi, /doi for solar ↔ lunar conversion, and /tet for the Tết countdown.",
      "Yearly giỗ reminders (/gio) stored per chat and sent at 07:00 ICT the day before and on the day; day 30 falls back to day 29 in a short month.",
      "Works in private chats and Zalo groups, with a one-time welcome and command menu on first contact and friendly menu replies for non-commands.",
      "Quota-aware delivery: a 3,000-messages-per-month ledger, retries with backoff (1m → 6h), Retry-After handling on 429s, and dead-letter after 6 attempts.",
      "Idempotent webhook ingestion: secret-token verification and unique event ids, so Zalo retries never produce duplicate replies.",
      "Production operations: Docker Compose on a Singapore VPS, automatic TLS, a Gatus uptime status page, Prometheus metrics, and nightly encrypted backups with a tested restore.",
    ],
    architectureNotes: [
      "One Spring Boot 4 service on Java 21 with PostgreSQL 17, Flyway, virtual threads, and Spring JDBC — deliberately a single JVM on a small VPS.",
      "Inbound path: webhook → constant-time secret check → one transaction that dedupes event_id, upserts the user, computes the reply, and enqueues it. No Zalo call runs inside the request.",
      "Outbox worker polls every 2 seconds, claims rows with FOR UPDATE SKIP LOCKED, reserves a quota unit, sends through RestClient, and either marks SENT or refunds and retries.",
      "Reminder scheduler runs at 07:00 Asia/Ho_Chi_Minh; every date decision uses an injected Clock and Hồ Ngọc Đức's lunar algorithm, covered by Tết, leap-month, day-30, and round-trip tests.",
      "No Redis, message broker, Quartz, or Kubernetes: the PostgreSQL outbox and quota ledger are enough for 50 users and 3,000 messages a month on the free tier.",
      "Ops: GitHub Actions CI with Testcontainers integration tests, Gatus checks for health, landing page, TLS, and PostgreSQL, plus age-encrypted nightly backups copied to Google Drive.",
    ],
    metrics: [
      { value: "7", label: "bot commands" },
      { value: "50", label: "tests passing" },
      { value: "3,000", label: "monthly message quota" },
    ],
    repositoryUrl: "https://github.com/DarqPL/zalo-lich-am",
    liveDemoUrl: "https://bot.zaloplatforms.com/bots/2990532450412112922",
    liveDemoLabel: "Open in Zalo",
    extraLinks: [
      { label: "Landing page", href: "https://licham.connection-app.online" },
      { label: "Status page", href: "https://statuslicham.connection-app.online" },
    ],
    health: {
      url: "https://licham.connection-app.online",
      gatusApiUrl: "https://statuslicham.connection-app.online/api/v1/endpoints/statuses",
      checks: [
        {
          name: "Health endpoint",
          group: "Fallback",
          url: "https://licham.connection-app.online/actuator/health",
          expectJson: { field: "status", equals: "UP" },
        },
      ],
      statusPageUrl: "https://statuslicham.connection-app.online",
    },
    coverImage: {
      src: "/images/projects/zalo-lich-am.webp",
      alt: "Bot Lịch Âm & Nhắc Giỗ landing page with a Zalo-blue header, bot avatar, and a QR code to open the bot",
      width: 1600,
      height: 1000,
    },
    ogImage: "/images/projects/og/zalo-lich-am.jpg",
    featured: true,
  },
  {
    slug: "learne",
    name: "LearnE",
    category: "AI Learning Platform",
    shortDescription:
      "AI-powered English learning platform with placement testing, adaptive learning paths, an AI tutor, and subscription billing.",
    longDescription:
      "LearnE is an English-learning platform for students, teachers, and administrators, built around a Spring Boot backend and a dedicated Python AI service. It covers placement assessment, personalised learning paths, grammar checks, an AI tutor, teacher-authored courses, content moderation, and subscription payments.",
    year: "2026",
    period: "Aug 2026 – Dec 2026",
    status: "archived",
    statusNote: "Completed capstone — no longer maintained.",
    role: "Backend & AI Engineer",
    team: "2 developers",
    contribution:
      "Owned the Spring Boot backend (about 95% of API commits) and the Python AI service, and contributed to the React web client.",
    technologies: [
      "Java 21",
      "Spring Boot",
      "PostgreSQL",
      "Flyway",
      "Redis",
      "Python",
      "Flask",
      "Cloudinary",
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Docker",
    ],
    features: [
      "Placement testing with CEFR scoring, listening audio, confidence profiles, and attempt history.",
      "AI learning paths, course recommendations, grammar checks, and an AI tutor backed by a multi-model fallback pipeline.",
      "Teacher course builder with lessons, quizzes, audio uploads, ZIP import/export, and editing locks.",
      "Content review and moderation workflows covering course submissions, cover images, and visibility requests.",
      "Subscription plans, coupons, VIP upgrades, and SePay payment confirmation with webhook handling.",
      "Admin dashboards for revenue, students, teachers, plan catalog, and content review.",
      "Student experience with enrollments, progress tracking, mistake review sessions, and notifications.",
    ],
    architectureNotes: [
      "Spring Boot backend on PostgreSQL with 42 Flyway migrations, Redis caching, and Testcontainers-backed integration tests.",
      "Durable background-job queue with encrypted job envelopes, retries, lease and heartbeat recovery, and Micrometer metrics for mail, AI enrichment, and media cleanup.",
      "Flask AI service with versioned prompt/response contracts, internal-token authentication, and multi-model fallback routed through 9router.",
      "Capability-gated AI integration: the backend pauses AI admission when deployed AI contract versions are incompatible, without blocking mail delivery.",
      "React 19 + Vite 8 frontend with separate student, teacher, and admin areas, covered by 80 Vitest and Testing Library test files.",
    ],
    metrics: [
      { value: "42", label: "Flyway migrations" },
      { value: "1,700+", label: "backend test methods" },
      { value: "5", label: "AI endpoints" },
    ],
    repositoryUrl: "https://github.com/DarqPL/learne-api",
    repositoryLinks: [
      { label: "API repo", href: "https://github.com/DarqPL/learne-api" },
      { label: "Web repo", href: "https://github.com/DarqPL/learne-web" },
      { label: "AI repo", href: "https://github.com/DarqPL/learne-ai" },
    ],
    liveDemoUrl: "https://learne.connection-app.online",
    health: {
      url: "https://learne.connection-app.online",
      checks: [
        {
          name: "Web frontend",
          group: "Frontend",
          url: "https://learne.connection-app.online",
        },
        {
          name: "Backend API",
          group: "Backend",
          url: "https://api.connection-app.online/health",
          expectJson: { field: "status", equals: "ok" },
        },
      ],
    },
    coverImage: {
      src: "/images/projects/learne.webp",
      alt: "LearnE sign-in page with a purple AI learning panel and login form",
      width: 1600,
      height: 1000,
    },
    ogImage: "/images/projects/og/learne.jpg",
    featured: true,
  },
  {
    slug: "connection-app",
    name: "ConnectionApp",
    category: "Realtime Communication",
    shortDescription:
      "Realtime messaging and calling platform across web and mobile, with AI-assisted chat and a full admin console.",
    longDescription:
      "ConnectionApp is a realtime communication platform with web and mobile clients. It combines one-to-one and group messaging, audio and video calls, friend and invitation flows, presence, and AI-assisted writing on top of a Spring Boot backend with a hybrid MariaDB + MongoDB data layer.",
    year: "2026",
    period: "Jan 2026 – Jun 2026",
    status: "shipped",
    role: "Team Lead · Full-Stack Developer",
    team: "4 developers",
    contribution:
      "Led the project across backend, web, and mobile (about 63% of the 387 commits), including realtime messaging, call flows, AI features, and the admin console.",
    technologies: [
      "Java 21",
      "Spring Boot",
      "MariaDB",
      "MongoDB",
      "WebSocket / STOMP",
      "Spring Security",
      "AWS S3",
      "React 19",
      "TypeScript",
      "Vite",
      "Expo",
      "React Native",
      "ZegoCloud",
      "Gemini",
      "Docker",
      "GitHub Actions",
    ],
    features: [
      "One-to-one and group messaging with reactions, polls, reminders, pinned messages, recall, search, and unread state.",
      "Realtime presence, typing indicators, and STOMP over WebSocket message delivery.",
      "Voice, video, and group calls through ZegoCloud with call history and timeout handling.",
      "Friend graph, invite links and QR codes, pending-member approval, and owner/co-owner group roles.",
      "JWT authentication with refresh tokens, email OTP signup and password reset, and a manual lock/unlock flow.",
      "Gemini-powered message rewriting and group media safety scanning.",
      "Admin dashboard for stats, users, roles, conversations, and lock or unlock controls.",
      "Shared TypeScript client architecture across a React 19 web app and an Expo React Native app.",
    ],
    architectureNotes: [
      "Hybrid persistence: MariaDB (JPA) for users, friendships, conversations, and calls; MongoDB for high-volume message documents.",
      "STOMP WebSocket endpoints secured with JWT, with server-side presence and typing notification services.",
      "Media uploads stored in AWS S3 with validation and typed attachment metadata.",
      "Docker Compose for the local full stack; GitHub Actions builds the backend and deploys it to EC2 behind nginx with health checks.",
      "Timezone handling normalised to UTC with a dedicated migration script for message timestamps.",
    ],
    metrics: [
      { value: "3", label: "apps — API, web, mobile" },
      { value: "11", label: "REST controllers" },
      { value: "387", label: "commits" },
    ],
    repositoryUrl: "https://github.com/DarqPL/ConnectionApp",
    liveDemoUrl: "https://connection-app-murex.vercel.app",
    health: {
      url: "https://connection-app-murex.vercel.app",
      checks: [
        {
          name: "Web frontend",
          group: "Frontend",
          url: "https://connection-app-murex.vercel.app",
        },
        {
          name: "Backend API & database",
          group: "Backend",
          url: "https://connection-app.online/api/users/username/check?username=healthprobe",
          expectJson: { field: "available", type: "boolean" },
        },
      ],
    },
    coverImage: {
      src: "/images/projects/connection-app.webp",
      alt: "ConnectionApp sign-in page with an illustration of two people chatting on a phone",
      width: 1600,
      height: 1000,
    },
    ogImage: "/images/projects/og/connection-app.jpg",
    featured: true,
  },
  {
    slug: "defi-banking",
    name: "DeFi Banking",
    category: "Web3 · Smart Contracts",
    shortDescription:
      "On-chain term-deposit banking with soulbound NFT certificates, an escrow marketplace, and permissionless auto-renewal.",
    longDescription:
      "A term-deposit banking protocol deployed on Sepolia. Users lock MockUSDC into fixed-term saving plans, receive ERC-721 deposit certificates, and can withdraw, renew, or sell their positions through a built-in escrow marketplace while on-chain reserve accounting keeps promised interest solvent.",
    year: "2026",
    period: "Jul 2026",
    status: "shipped",
    role: "Solo Developer",
    team: "Solo",
    contribution:
      "Designed and built the full stack: smart contracts, test suite, deployment and verification scripts, auto-renew bot, and the React frontend.",
    technologies: [
      "Solidity",
      "Hardhat",
      "OpenZeppelin",
      "ERC-20",
      "ERC-721",
      "Ethers v6",
      "React 19",
      "Vite",
      "Sepolia",
      "Vercel",
    ],
    features: [
      "Fixed-term saving plans: open deposits, withdraw at maturity, or exit early with a penalty.",
      "Soulbound ERC-721 deposit certificates with fully on-chain Base64 JSON metadata.",
      "Escrow marketplace for active deposit NFTs with a terms hash and a no-listing window near maturity.",
      "Manual renewal, interest-only withdrawal with principal renewal, and permissionless auto-renewal after a grace period.",
      "Principal-safe maturity withdrawal with deferred interest claims when the interest vault is underfunded.",
      "Solvency guard that prevents admins from withdrawing liquidity already reserved for promised interest.",
      "MetaMask frontend with user and admin dashboards, plus an off-chain auto-renew bot on Vercel and GitHub Actions.",
    ],
    architectureNotes: [
      "Four contracts with separated responsibilities: SavingCore (principal and deposits), VaultManager (bank interest liquidity), DepositMarketplace (escrow), and MockUSDC (6-decimal test token).",
      "Deposit state is closed before external token transfers, blocking reentrancy and double-withdrawal paths.",
      "Reserve accounting tracks expected interest per deposit so admin withdrawals can only touch surplus vault liquidity.",
      "Deposit certificates are non-transferable outside the marketplace, which acts as the only authorised transfer path.",
      "Auto-renewal is permissionless on-chain and triggered off-chain by a secured API endpoint that skips stale or disabled plans.",
      "97 passing tests with 100% statement, line, and function coverage and 95.45% branch coverage; contracts deployed and verified on Sepolia.",
    ],
    metrics: [
      { value: "97", label: "tests passing" },
      { value: "100%", label: "statement coverage" },
      { value: "4", label: "smart contracts" },
    ],
    repositoryUrl: "https://github.com/DarqPL/DefiBanking-AC",
    liveDemoUrl: "https://defi-banking-ac.vercel.app",
    coverImage: {
      src: "/images/projects/defi-banking.webp",
      alt: "DeFi Banking landing page with a savings certificate hero and wallet overview",
      width: 1600,
      height: 1000,
    },
    ogImage: "/images/projects/og/defi-banking.jpg",
    featured: true,
  },
  {
    slug: "d4c-clothing-shop",
    name: "D4C Clothing Shop",
    category: "Microservices E-commerce",
    shortDescription:
      "Event-driven e-commerce on nine microservices: inventory-safe checkout, SePay QR payments, and instant search.",
    longDescription:
      "A full e-commerce platform built as a microservices monorepo. Spring Cloud Gateway and Eureka front nine polyglot services, while RabbitMQ events drive stock restoration, cart synchronisation, search indexing, notifications, and payment state behind a React 19 storefront.",
    year: "2026",
    period: "Jan 2026 – Jun 2026",
    status: "shipped",
    role: "Backend & Frontend Developer",
    team: "5 developers",
    contribution:
      "Owned CartService price synchronisation and validation, PaymentService QR countdown and idempotent cancellation, SearchService and bulk product import, the cart-to-payment checkout flow, and EC2 deployment configuration.",
    technologies: [
      "Java 21",
      "Spring Boot",
      "Spring Cloud Gateway",
      "Eureka",
      "Node.js",
      "Express",
      "RabbitMQ",
      "MariaDB",
      "DynamoDB",
      "Redis",
      "Typesense",
      "AWS S3",
      "SePay",
      "React 19",
      "TypeScript",
      "Docker",
      "AWS EC2",
    ],
    features: [
      "Product catalog with categories, variants, ZIP/CSV product import, and S3 image storage.",
      "Cart with Redis cache-aside and event-driven price and stock synchronisation.",
      "Checkout with inventory-safe order placement, saga-style stock compensation, and transactional outbox events.",
      "SePay QR payment with server-synced countdown, webhook confirmation, and automatic order status updates.",
      "Typesense-powered instant search kept in sync through RabbitMQ product events.",
      "Personalised recommendations and a Gemini-powered shopping assistant with tool calling.",
      "Admin dashboards, email notifications, rate limiting, circuit breakers, and audit logging at the gateway.",
    ],
    architectureNotes: [
      "Nine backend services behind Spring Cloud Gateway and Eureka: five Java/Spring Boot services and four Node.js/Express services.",
      "Synchronous Feign/REST calls wrapped in Resilience4j and opossum circuit breakers with retries and bulkheads.",
      "Asynchronous RabbitMQ events for email delivery, search indexing, cart synchronisation, and stock restoration.",
      "Transactional outbox with ShedLock in OrderService and PaymentService for reliable event publication after commit.",
      "Polyglot persistence: MariaDB for transactional domains, DynamoDB for catalog and recommendations, Redis for cart caching, Typesense for search, and S3 for media.",
      "Containerised per-service deployment across four EC2 hosts with GitHub Actions CI/CD.",
    ],
    metrics: [
      { value: "9", label: "backend microservices" },
      { value: "645", label: "commits" },
      { value: "4", label: "EC2 hosts" },
    ],
    repositoryUrl: "https://github.com/trgcghai/D4C_Clothing_Shop",
    coverImage: {
      src: "/images/projects/d4c-clothing-shop.webp",
      alt: "Architecture overview of D4C Clothing Shop showing nine microservices behind a Spring Cloud Gateway and RabbitMQ event bus",
      width: 1600,
      height: 1000,
    },
    ogImage: "/images/projects/og/d4c-clothing-shop.jpg",
    featured: true,
  },
];

export const featuredProjects = projects.filter((project) => project.featured);

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}
