# RYMEC ReClaim-iT: An Explainable, Privacy-Preserving Serverless Architecture for Institutional Lost-and-Found Recovery and Campus Civic Governance

**Karthik H¹, Akash Gouda¹, Siddharth P C¹, Veeresh Mugali¹**  
¹*Department of Computer Science & Engineering, Rao Bahadur Y. Mahabaleswarappa Engineering College (RYMEC), Ballari — 583 104, Karnataka, India*  
*(Affiliated to Visvesvaraya Technological University, Belagavi | Accredited with NAAC 'A+' Grade)*  

**Live Production System:** [https://rymec-reclaim-it.vercel.app](https://rymec-reclaim-it.vercel.app)  
**Source Code Repository:** [https://github.com/Siddharthpc0925/RYMEC_ReClaim-iT_Portal](https://github.com/Siddharthpc0925/RYMEC_ReClaim-iT_Portal)  

---

## Abstract

University campuses represent high-density micro-urban ecosystems in which personal belongings—such as identity cards, scientific instruments, wallets, and mobile electronics—are frequently misplaced across academic blocks, laboratories, cafeterias, and transit zones. Conventional campus recovery relies on unstructured social messaging groups and manual security registers, resulting in rapid information decay, exposure of personally identifiable information (PII), and absence of verifiable chain-of-custody during item handover. This paper presents **RYMEC ReClaim-iT**, an interdisciplinary, privacy-preserving institutional recovery platform that integrates **Computer Science & Engineering** (explainable multi-factor matching algorithms, cryptographic case-sensitive handover verification, serverless cloud architecture), **Human-Computer Interaction** (Liquid Glass refractive interfaces, Canvas dominant-color extraction, Web Speech voice parsing), **Campus Security Governance** (private ID-card concealment, masked communication, anti-fraud rate limiting), and **Behavioral Economics** (Good Samaritan trust scoring and institutional citation certificates). Deployed in production on Vercel Serverless Functions (`api/index.js`) backed by Neon Serverless PostgreSQL (`pg`) and a real-time Gmail SMTP gateway (`rymec.ismart12@gmail.com`), the system demonstrates 100% pass rates across 8 deterministic matching unit tests and 25 end-to-end verification cases while maintaining zero recurring infrastructure cost.

**Keywords:** *Explainable Matching, Serverless Architecture, Campus Security Governance, Privacy-Preserving Systems, Cryptographic Handover Verification, Human-Computer Interaction, Interdisciplinary Computing.*

---

## I. Introduction

### A. Institutional Context and Motivation
Modern engineering institutions operate as complex, multi-zone communities comprising thousands of students, faculty, and administrative staff moving continuously between lecture halls, computing laboratories, central libraries, hostels, and transit bays. Within this dynamic environment, the accidental misplacement of high-value and identity-critical items creates both financial loss and administrative disruption. For example, a misplaced college identity card restricts library access, laboratory entry, and examination verification, while lost calculators or electronics disrupt academic continuity.

Despite widespread smartphone adoption on campuses, lost-and-found workflows remain largely unstandardized. Finders typically broadcast unstructured messages to crowded WhatsApp groups or surrender items to physical security desks without digital indexing. These informal practices exhibit four systemic deficiencies:
1. **Information Decay and Unsearchability**: Broadcast messages are buried within hours and lack structured attributes such as category, dominant color, brand, or campus zone.
2. **Privacy and Identity Exposure**: Posting photographs of found student ID cards or sharing personal mobile numbers on public groups exposes students to identity theft, harassment, and spam.
3. **Absence of Ownership Verification**: Without hidden-detail challenges or cryptographic handover tokens, security personnel or finders cannot reliably verify rightful ownership prior to physical transfer.
4. **Lack of Institutional Prevention Insights**: Manual registers cannot aggregate spatial or temporal loss hotspots to guide campus administration in improving lighting, signage, or CCTV coverage.

### B. Interdisciplinary Scope
Addressing campus item recovery effectively requires an **interdisciplinary synthesis** across four domains:
- **Computer Science & Engineering (CSE)**: Deterministic explainable scoring engines, Levenshtein edit-distance tolerance, SHA-256 case-sensitive token verification, duplicate similarity filtering, and stateless serverless database synchronization.
- **Human-Computer Interaction (HCI) & Design**: Translucent Apple-inspired Liquid Glass UI, client-side Canvas dominant color quantization, voice-to-form natural language parsing, and an interactive 10-zone SVG campus map.
- **Institutional Security & Privacy Governance**: Role-based access control (`STUDENT`, `FACULTY`, `ADMIN`), automatic private concealment of found student ID cards (`is_private = true`), masked in-app chat with mutual consent, and immutable custody audit logs.
- **Civic Behavioral Engineering**: Incentivizing honest reporting through Good Samaritan Trust Points (`+20` per verified return), tiered badges (`FIRST_RETURN`, `HELPER`, `CAMPUS_HERO`), and printable institutional citation certificates.

### C. Contributions of This Work
The primary contributions of this paper are summarized as follows:
1. We formulate an **Explainable Multi-Factor Smart Match Engine** ($U_1$) that pairs `LOST` and `FOUND` reports using five transparent, weighted dimensions with human-readable justification strings.
2. We design a **Cryptographic Handover Protocol** ($U_3$) combining QR Code passes (`QRCodeSVG`) with **6-character unique case-sensitive alphanumeric codes** verified via case-sensitive SHA-256 hashing.
3. We engineer a **Stateless Serverless Persistence Model** tailored for Vercel Serverless Functions and Neon PostgreSQL, eliminating ephemeral container state loss and session-identity drift.
4. We integrate **Real-Time Dual-Channel Notifications** via Gmail SMTP HTML alerts and an interactive in-app **Business Chat & Notification Bot** (`ReClaimChatbot`).

---

## II. Related Work and Comparative Analysis

### A. Existing Approaches
Digital lost-and-found solutions generally fall into three categories:
1. **Ad-Hoc Social Media & Messaging Groups**: Campus Telegram, Discord, or WhatsApp groups offer zero deployment friction but lack structured metadata, automated matching, privacy masking, and custody tracking.
2. **Commercial Venue SaaS Platforms**: Enterprise products (e.g., Crowdfind, Chargerback) target airports, transit authorities, and stadiums. While feature-rich, they incur recurring licensing fees, lack university seat number (USN) mapping, and are not designed for peer-to-peer student-to-student recovery.
3. **Conventional Academic Prototypes**: Student-built CRUD web applications often rely on local storage or single-node servers, lack anti-fraud guards, and use simple numeric OTPs or manual status toggles without cryptographic verification.

### B. Comparative Gap Matrix

| System Dimension | Ad-Hoc Messaging Groups | Commercial Venue SaaS | Typical Academic CRUD | **RYMEC ReClaim-iT (Proposed)** |
| :--- | :---: | :---: | :---: | :---: |
| **Explainable Auto-Matching** | None | Proprietary / Black-box | Keyword SQL `LIKE` | **5-Factor Weighted + Reasons** |
| **ID-Card Privacy Concealment** | Publicly Exposed | Manual Staff Handling | Publicly Listed | **Auto-Private (`is_private`) + Direct Alert** |
| **Handover Verification** | Verbal | Staff ID Check | Manual Toggle | **QR Pass + 6-Char Case-Sensitive SHA-256** |
| **Multimodal Input** | Plain Text / Photo | Form Only | Form Only | **Canvas Color Extractor + Voice Parser + Map** |
| **Serverless Cloud Cost** | Free | High Licensing Fee | Requires VM Hosting | **₹0 (Vercel + Neon Free Tier)** |

---

## III. System Architecture and Interdisciplinary Design

### A. Four-Tier Cloud-Native Architecture
**RYMEC ReClaim-iT** is structured into four decoupled tiers communicating over HTTPS/REST and TLS-encrypted database connections:

```mermaid
flowchart TD
    subgraph Client["1. Presentation & HCI Tier (React 18 + Vite + TypeScript)"]
        UI["Liquid Glass iOS Interface (Light/Dark Theme)"]
        HCI["Canvas Color Quantizer + Web Speech Voice Parser + SVG Campus Map"]
        BOT["In-App Business Chat & Notification Bot (ReClaimChatbot)"]
    end

    subgraph Edge["2. Edge Routing & Security Boundary (Vercel)"]
        CDN["Vercel Global Edge CDN (frontend/dist)"]
        GW["vercel.json Rewrites (/api/* -> /api/index)"]
        AUTH["Async JWT Auth Middleware (Email/USN Neon Lookup)"]
    end

    subgraph Core["3. Serverless Application Tier (api/index.js -> Express 4)"]
        CTRL["REST Controllers (auth, items, claims, handover, chat, admin)"]
        MATCH["Explainable Smart Match Engine (U1)"]
        GUARD["Rate Limiter & Duplicate Similarity Guard (U15)"]
        CRYPTO["6-Char Case-Sensitive Code & SHA-256 Verifier (U3)"]
    end

    subgraph Data["4. Persistence & Notification Tier"]
        NEON[("Neon Serverless PostgreSQL\n(Project: silent-sunset-23677986)")]
        SMTP["Gmail SMTP Gateway\n(rymec.ismart12@gmail.com)"]
    end

    Client -->|HTTPS| Edge
    Edge --> Core
    Core <-->|SSL Pooled SQL| NEON
    Core -->|HTML Alerts & OTP| SMTP
```

### B. Campus Spatial Modeling (10-Zone Partitioning)
To bridge physical campus geography with digital search, RYMEC Ballari is partitioned into 10 canonical zones (`loc-1` through `loc-10`) grouped under parent zones (e.g., *Academic Core*, *Engineering Wings*, *Computing Center*, *Student Amenities*, *Security & Entrance*). Each zone carries normalized 2D coordinates `(x, y)` for interactive SVG map picking (`CampusMapSvg.tsx`) and administrative hotspot heatmap visualization (`AdminDashboard.tsx`).

### C. Interdisciplinary HCI & Accessibility Features
1. **Liquid Glass Design System (`U18`)**: Employs CSS `backdrop-filter: blur(24px) saturate(180%) brightness(1.05)` over animated ambient gradients, paired with high-contrast semantic status pills (`LOST`: Rose `#f43f5e`, `FOUND`: Emerald `#10b981`, `MATCHED`: Amber `#f59e0b`, `CLAIMED`: Sky `#0284c7`, `RETURNED`: Violet `#8b5cf6`).
2. **Photo-First Canvas Color Quantization (`U7`)**: When a user uploads an item photograph, an off-screen HTML5 `<canvas>` downsamples pixel RGB values and maps the dominant cluster to standardized color descriptors, reducing user typing friction and improving match accuracy.
3. **Voice Report Assistant (`U8`)**: Integrates browser Web Speech Recognition so students can dictate item descriptions hands-free, automatically extracting category, color, and location cues.

---

## IV. Algorithmic Design and Security Model

### A. Explainable Smart Match Engine ($U_1$)
Let $L$ denote a `LOST` item and $F$ denote a `FOUND` item. The match engine computes a deterministic score $S(L, F) \in [0, 100]$ as the sum of five interpretable components:

$$S(L, F) = \operatorname{clamp}\Big( S_{\text{cat}}(L, F) + S_{\text{col}}(L, F) + S_{\text{loc}}(L, F) + S_{\text{txt}}(L, F) + S_{\text{time}}(L, F),\; 0,\; 100 \Big)$$

where:
1. **Category Score ($S_{\text{cat}} \in \{0, 35\}$)**: Awards $+35$ points when $\text{norm}(L.\text{category}) = \text{norm}(F.\text{category})$.
2. **Synonym-Aware Color Score ($S_{\text{col}} \in \{0, 15, 20\}$)**: Awards $+20$ points for exact color match and $+15$ points if $(L.\text{colour}, F.\text{colour})$ belong to the same perceptual synonym cluster (e.g., $\{\text{grey}, \text{silver}, \text{ash}\}$, $\{\text{navy}, \text{blue}, \text{azure}\}$).
3. **Spatial Proximity Score ($S_{\text{loc}} \in \{0, 10, 20\}$)**: Awards $+20$ points for identical `location_id` and $+10$ points for identical `location_parent` zone.
4. **Tokenized Text & Brand Overlap ($S_{\text{txt}} \in [0, 15]$)**: Tokenizes `title`, `description`, and `brand` into stopword-filtered sets $T_L$ and $T_F$, awarding $\min(15, 5 \cdot |T_L \cap T_F|)$ points.
5. **Temporal Plausibility ($S_{\text{time}} \in \{-20, 0, 10\}$)**: Let $\Delta t = \text{days}(F.\text{occurred\_at} - L.\text{occurred\_at})$. If $\Delta t < -1$ (found more than one day before it was reported lost), a $-20$ penalty is applied; if $-1 \le \Delta t \le 7$, $+10$ points are awarded.

Pairs achieving $S(L, F) \ge 50$ automatically transition to `MATCHED` status and emit explainable reason lists alongside email and in-app notifications.

### B. Hidden-Detail Challenge & Levenshtein Tolerance ($U_4$)
To prevent opportunistic false claims while accommodating minor spelling variations by stressed students, challenge answers are evaluated using the dynamic programming Levenshtein edit distance $d(a, b)$:

$$d_{i,j} = \begin{cases} \max(i, j) & \text{if } \min(i, j) = 0 \\ \min\big(d_{i-1,j}+1,\; d_{i,j-1}+1,\; d_{i-1,j-1} + \mathbf{1}_{a_i \neq b_j}\big) & \text{otherwise} \end{cases}$$

This allows finders and administrators to review similarity alongside exact challenge proof before approving a claim.

### C. Cryptographic Case-Sensitive Handover Verification ($U_3$)
Traditional 6-digit numeric PINs offer only $10^6$ combinations and are vulnerable to brute-force guessing. **RYMEC ReClaim-iT** generates a 6-character **mixed-case alphanumeric code** from a 54-character unambiguous alphabet $\Sigma$ (excluding visually confusable `0, O, 1, I, l`), yielding:

$$|\Sigma|^6 = 54^6 = 24,794,911,296 \approx 2.48 \times 10^{10} \text{ combinations}$$

Using `crypto.randomBytes(6)`, each code $c$ is hashed with **case-sensitive SHA-256** (`sha256CaseSensitive(c)` without `.toLowerCase()` normalization) and rendered as both a human-readable token and a scannable **QR Code Pass** (`RYMEC-HANDOVER:<c>:<itemId>`) on `/handover`. Upon verification, the backend atomically transitions the item to `RETURNED` in Neon PostgreSQL, appends `HANDOVER_VERIFIED` and `RETURNED` custody events, awards `+20` Trust Points to the finder (`+2` to the claimant), and dispatches resolution emails.

### D. Privacy & Anti-Fraud Controls ($U_2, U_5, U_{15}$)
- **ID-Card Instant Privacy ($U_2$)**: When `category === 'ID card'` and `type === 'FOUND'`, the system extracts `id_roll_no`, flags `is_private = true` (excluding the record from public Browse and Search), and dispatches a private email and dashboard alert directly to the matched student.
- **Masked In-App Chat ($U_5$)**: Parties communicate through profanity-filtered in-app chat; phone numbers and emails remain concealed until both `claimant_contact_shared` and `finder_contact_shared` are `true`.
- **Duplicate & Rate-Limit Guard ($U_{15}$)**: Prevents duplicate report flooding (`HTTP 409`) via same-category token similarity checks and enforces per-user submission rate limits.
- **Stateless Session Integrity**: JWTs bind both `id` and `email`. Middleware (`backend/middleware/auth.js`) resolves users asynchronously from Neon PostgreSQL (`await db.findUser(decoded.email || decoded.id)`), eliminating identity collisions across serverless restarts.

---

## V. Implementation and Cloud Deployment

### A. Serverless Full-Stack Packaging
To eliminate cross-origin latency and unify deployment, both the Vite React SPA and Express backend are hosted under a single Vercel origin (`https://rymec-reclaim-it.vercel.app`):
- **`api/index.js`**: Exports the Express application (`backend/server.js`) directly as a Vercel Serverless Function.
- **`vercel.json`**: Builds `frontend/dist` (`cd frontend && npm install && npm run build`), rewrites `/api/(.*)` to `/api/index`, and routes all client paths to `/index.html`.

### B. Neon PostgreSQL Persistence Lifecycle
In serverless environments, in-memory arrays do not persist across cold starts. Every item query (`GET /api/items`, `GET /api/items/:id`) and mutation (`POST /api/items`, `PUT /api/items/:id`, `DELETE /api/items/:id`, `POST /api/handover/verify`) synchronizes with `public.items` on Neon PostgreSQL (`DATABASE_URL` over SSL pooling). The `handover_code` (`VARCHAR(16)`), `status`, `is_sensitive`, and `images` (`JSONB`) columns ensure full state durability across refreshes and deployments.

### C. Dual-Channel Notifications & Business Chat Bot
1. **Gmail SMTP Gateway (`backend/lib/mailer.js`, `backend/services/emailService.js`)**: Every Lost report, Found report, Claim submission, Claim approval, Handover verification, and Mark Resolved action awaits HTML email delivery via `rymec.ismart12@gmail.com` prior to returning the HTTP response.
2. **In-App Business Chat Bot (`ReClaimChatbot.tsx`)**: Subscribes to `rymec:notification` browser events and polls `/api/notifications` and `/api/items?my_items=true` for signed-in users, surfacing unread alert badges, live item statuses, and 6-character handover codes in 1 click.

### C. Interdisciplinary Feature Matrix ($C_1$–$C_9$ and $U_1$–$U_{18}$)
Table II summarizes how the 27 implemented capabilities map across Computer Science, HCI, Security Governance, and Behavioral Engineering:

| Feature Group | Key Modules | Primary Interdisciplinary Domain |
| :--- | :--- | :--- |
| **Core Recovery ($C_1$–$C_5$)** | `auth.js`, `items.js`, `handover.js`, `MyItems.tsx` | Software Engineering & Serverless Cloud |
| **User Hub & Alerts ($C_6$–$C_7$)** | `Dashboard.tsx`, `mailer.js`, `ReClaimChatbot.tsx` | Human-Computer Interaction & Messaging |
| **Admin & Resilience ($C_8$–$C_9$)** | `AdminDashboard.tsx`, `ToastContext.tsx` | Institutional Governance & UX |
| **Smart Match & Privacy ($U_1$–$U_6$)** | `matching.js`, `db.js`, `MaskedChat.tsx` | Algorithms, Cryptography & Privacy |
| **Multimodal & Spatial ($U_7$–$U_{11}$)** | `colorExtractor.ts`, `voiceParser.ts`, `CampusMapSvg.tsx` | Computer Vision, Speech & Spatial Analytics |
| **Civic Gamification ($U_{12}$–$U_{18}$)** | `Leaderboard.tsx`, `Certificate.tsx`, `duplicateGuard.js` | Behavioral Economics & Anti-Fraud Security |

---

## VI. Experimental Evaluation and Results

### A. Unit Testing of the Explainable Match Engine
The pure matching engine (`backend/lib/matching.js`) was evaluated using Node's built-in `node:test` runner (`backend/tests/matching.test.js`). All **8/8** deterministic test cases passed in `50.5 ms` total suite execution time:

| Test ID | Evaluation Scenario | Expected Behavior | Result |
| :--- | :--- | :--- | :---: |
| **TC-01** | Perfect match (category, color, spot, text, date) | Score $\ge 90$ with full factor explanations | **PASS** |
| **TC-02** | Category match only | Baseline score $< 50$ (no false positive) | **PASS** |
| **TC-03** | Found date precedes lost date by $> 1$ day | Temporal penalty ($-20$) applied | **PASS** |
| **TC-04** | Color synonym pairing (`silver` vs. `grey`) | Synonym bonus ($+15$) awarded | **PASS** |
| **TC-05** | Null, empty, or undefined descriptions | Graceful execution without exceptions | **PASS** |
| **TC-06** | Same parent campus zone, different spots | Zone proximity bonus ($+10$) awarded | **PASS** |
| **TC-07** | Identical title & description tokens | Maximum text similarity ($+15$) awarded | **PASS** |
| **TC-08** | Completely disjoint item attributes | Score $= 0$, empty reasons array | **PASS** |

### B. End-to-End Integration & Cloud Production Verification
All 25 functional, security, and cloud-deployment checks were verified against the live Vercel production deployment (`https://rymec-reclaim-it.vercel.app`) and Neon PostgreSQL database (`silent-sunset-23677986`):
- **Frontend & SPA Routing**: `GET /` and `GET /handover` returned `HTTP 200 OK`.
- **API Health & Live DB Sync**: `GET /api/health` returned `{"status":"ONLINE","app":"RYMEC ReClaim-iT"}`; `GET /api/items` returned live PostgreSQL records across `OPEN` and `RETURNED` statuses.
- **Session & Persistence Reliability**: Refreshing authenticated sessions across multiple Neon user accounts preserved exact user identity (`email` + `id` binding), and newly reported Lost/Found items persisted across page reloads and cold starts.
- **Mark Resolved & Case-Sensitive Handover**: Clicking `Mark resolved` on `/my-items` or `/items/:id` updated `status = 'RETURNED'` in Neon PostgreSQL and dispatched confirmation emails; entering wrong-case 6-character codes on `/handover` was rejected while exact case-sensitive codes completed verification and awarded `+20` points.

### C. Interdisciplinary Impact and Operational Discussion
Beyond algorithmic accuracy, **RYMEC ReClaim-iT** addresses key socio-technical barriers observed on college campuses:
1. **Reduction in Identity Exposure**: By automatically setting `is_private = true` on found student ID cards and concealing reporter/claimant phone numbers behind mutual-consent masked chat, the system eliminates public PII leakage on campus messaging groups.
2. **Accountability via Immutable Custody Logs**: Every state transition (`REPORTED` $\rightarrow$ `MATCHED` $\rightarrow$ `CLAIM_REQUESTED` $\rightarrow$ `CLAIM_APPROVED` $\rightarrow$ `HANDOVER_VERIFIED` $\rightarrow$ `RETURNED`) is timestamped with actor attribution, giving campus security officers a verifiable audit trail.
3. **Behavioral Reinforcement**: Awarding `+20` Good Samaritan Trust Points per verified return and issuing printable institutional Citation Certificates (`Certificate.tsx`) transforms item recovery from an unrewarded chore into a recognized civic contribution.

---

## VII. Conclusion and Future Work

**RYMEC ReClaim-iT** demonstrates how Computer Science & Engineering principles can be combined with HCI design, campus security governance, and behavioral incentives to solve a pervasive institutional problem at zero infrastructure cost. By uniting explainable multi-factor matching, private ID-card concealment, QR and 6-character case-sensitive handover verification, Neon Serverless PostgreSQL persistence, and dual-channel email/bot notifications, the portal establishes an auditable, privacy-first recovery standard for **Rao Bahadur Y. Mahabaleswarappa Engineering College, Ballari**.

**Future Enhancements:**
1. **Multimodal Visual Embeddings**: Incorporating vision-language embeddings to compute visual similarity between lost and found item photographs.
2. **Cloud Object Storage**: Offloading uploaded item images from PostgreSQL `JSONB` to CDN-backed object storage (e.g., Vercel Blob).
3. **WebRTC Camera QR Scanning**: Embedding direct browser camera QR decoding inside `/handover` for security kiosk tablets.

---

## References

1. R. Fielding, "Architectural Styles and the Design of Network-based Software Architectures," Ph.D. dissertation, Univ. of California, Irvine, 2000.
2. V. I. Levenshtein, "Binary codes capable of correcting deletions, insertions, and reversals," *Soviet Physics Doklady*, vol. 10, no. 8, pp. 707–710, 1966.
3. National Institute of Standards and Technology (NIST), "Secure Hash Standard (SHS)," *FIPS PUB 180-4*, Aug. 2015.
4. React Team, *React 18 Documentation*, Meta Open Source. [Online]. Available: https://react.dev
5. Neon Inc., *Neon Serverless PostgreSQL Architecture & Connection Pooling*, 2025. [Online]. Available: https://neon.tech/docs
6. Vercel Inc., *Serverless Functions and Edge Routing Configuration*, 2025. [Online]. Available: https://vercel.com/docs
7. Nodemailer, *SMTP Transport for Node.js Applications*, 2025. [Online]. Available: https://nodemailer.com
