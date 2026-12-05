# PROJECT REPORT
## RYMEC ReClaim-iT: An Intelligent, Privacy-First Institutional Lost & Found Recovery Portal

---

### Submitted in partial fulfillment of the requirements for the award of the degree of
## BACHELOR OF ENGINEERING
### IN
## COMPUTER SCIENCE & ENGINEERING

**Submitted by:**
- **Karthik H** — Department of Computer Science & Engineering (`@karthikhkarthik92-art`)
- **Akash Gouda** — Department of Computer Science & Engineering (`@akash-gouda`)
- **Siddharth P C** — Department of Computer Science & Engineering (`@siddharthpc0925`)
- **Veeresh Mugali** — Department of Computer Science & Engineering (`@veereshmugali89-bit`)

**Institution:**  
**Rao Bahadur Y. Mahabaleswarappa Engineering College (RYMEC)**  
*Cantonment, Ballari — 583 104, Karnataka, India*  
*Affiliated to Visvesvaraya Technological University (VTU), Belagavi*  
*Approved by AICTE, New Delhi | Accredited by NAAC with 'A+' Grade*  

**Live Production Deployment:** [https://rymec-reclaim-it.vercel.app](https://rymec-reclaim-it.vercel.app)  
**Source Repository:** [https://github.com/Siddharthpc0925/RYMEC_ReClaim-iT_Portal.git](https://github.com/Siddharthpc0925/RYMEC_ReClaim-iT_Portal.git)  

---

## CERTIFICATE

This is to certify that the project work entitled **"RYMEC ReClaim-iT: An Intelligent, Privacy-First Institutional Lost & Found Recovery Portal"** is a bonafide work carried out by **Karthik H**, **Akash Gouda**, **Siddharth P C**, and **Veeresh Mugali** in partial fulfillment for the award of **Bachelor of Engineering in Computer Science & Engineering** of **Visvesvaraya Technological University, Belagavi** during the academic year **2025–2026**. It is certified that all corrections and suggestions indicated for Internal Assessment have been incorporated in the report.

| Signature of Guide | Signature of HOD | Signature of Principal |
| :---: | :---: | :---: |
| *Project Guide* | *Head of Department (CSE)* | *Principal, RYMEC Ballari* |

---

## ACKNOWLEDGEMENT

We express our deep sense of gratitude to the management of **Veerasaiva Vidyavardhaka Sangha, Ballari**, and the **Principal** and **Head of Department of Computer Science & Engineering, RYMEC Ballari**, for providing the institutional infrastructure, guidance, and encouragement needed to design, build, and deploy **RYMEC ReClaim-iT** into live cloud production. We also thank our faculty mentors and campus security personnel for their valuable domain insights on campus custody workflows, student privacy, and physical handover verification.

---

## ABSTRACT

Every semester across university campuses, hundreds of personal belongings—including student ID cards, scientific calculators, wallets, mobile accessories, keys, and academic records—are misplaced or found. Traditional recovery channels rely on fragmented WhatsApp broadcast groups, physical notice boards, or unindexed security desk registers. These ad-hoc mechanisms suffer from four critical failures: rapid message burial, lack of structured search metadata, exposure of personal contact numbers, and absence of cryptographic ownership verification during item handover.

**RYMEC ReClaim-iT** addresses these limitations through a full-stack, cloud-native institutional recovery platform engineered specifically for **Rao Bahadur Y. Mahabaleswarappa Engineering College (RYMEC), Ballari**. The system combines a **React 18 + TypeScript + Tailwind CSS Liquid Glass iOS interface** with a **Node.js / Express REST backend** deployed via **Vercel Serverless Functions (`api/index.js`)** and backed by **Neon Serverless PostgreSQL**.

Key innovations include:
1. **Explainable Smart Match Engine (`U1`)**: A deterministic scoring algorithm evaluating category alignment, synonym-aware color matching, campus zone proximity, temporal plausibility, and token overlap to pair Lost and Found reports with transparent percentage scores and human-readable reasons.
2. **Cryptographic Handover Desk & QR Passes (`U3`)**: Every Lost/Found report and approved claim generates a **6-character unique case-sensitive handover code** and scannable **QR Pass** on `/handover`, verified against SHA-256 case-sensitive hashes before transitioning item status to `RETURNED`.
3. **Hidden-Detail Challenge & Privacy Protection (`U2`, `U4`, `U5`)**: Protects against false claims using Levenshtein-tolerant secret challenge questions, conceals found student ID cards from public search while alerting the owner privately, and enables masked in-app chat until mutual consent.
4. **Real-Time Gmail SMTP Gateway & In-App Business Chat Bot (`C7`)**: Dispatches HTML email notifications via `rymec.ismart12@gmail.com` and pushes live alerts to the in-app Business Chat Bot (`ReClaimChatbot`) on Lost, Found, Claim, and Resolved events.
5. **Multimodal Input & Prevention Analytics (`U7`, `U8`, `U10`, `U11`)**: Supports client-side Canvas dominant-color extraction, Web Speech API voice-to-form parsing, an interactive 10-zone SVG campus map, and administrative hotspot heatmaps.

---

## TABLE OF CONTENTS

1. **Chapter 1: Introduction**
   - 1.1 Background & Institutional Context
   - 1.2 Problem Statement
   - 1.3 Objectives of the Project
   - 1.4 Scope & Boundaries
   - 1.5 Existing System vs. Proposed System
2. **Chapter 2: Literature Survey & Feasibility Study**
   - 2.1 Survey of Existing Campus & Public Lost-and-Found Systems
   - 2.2 Gap Analysis
   - 2.3 Feasibility Study (Technical, Economic, Operational)
3. **Chapter 3: System Requirements Specification (SRS)**
   - 3.1 Hardware & Software Requirements
   - 3.2 Functional Requirements (Core C1–C9 & Unique U1–U18)
   - 3.3 Non-Functional Requirements
   - 3.4 User Roles & Access Control Matrix
4. **Chapter 4: System Architecture & Step-by-Step Block Diagrams**
   - 4.1 High-Level System Architecture
   - 4.2 User Authentication & OTP Verification Flow
   - 4.3 Lost & Found Reporting, Duplicate Guard & Smart Match Engine Flow
   - 4.4 Claim Verification, Handover Desk QR & Mark Resolved Flow
   - 4.5 In-App Business Chat & Notification Bot Flow
   - 4.6 Institutional ID-Card Instant Privacy & Concealment Flow
   - 4.7 Vercel Serverless Deployment & Request Flow
5. **Chapter 5: Database Design & Entity-Relationship Architecture**
   - 5.1 Neon Serverless PostgreSQL Architecture
   - 5.2 Entity-Relationship Diagram
   - 5.3 Table Schemas & Column Specifications
   - 5.4 Data Persistence & Serverless Cold-Start Strategy
6. **Chapter 6: Detailed Module Implementation**
   - 6.1 Authentication, OTP Gateway & Session Binding
   - 6.2 Explainable Smart Match Engine (`backend/lib/matching.js`)
   - 6.3 Duplicate & Fraud Guard (`backend/lib/duplicateGuard.js`)
   - 6.4 Handover Desk QR & 6-Character Case-Sensitive Verification
   - 6.5 Real-Time Gmail SMTP Email & Business Chat Bot Notifications
   - 6.6 Liquid Glass iOS Design System & Interactive Campus Map
7. **Chapter 7: REST API Specification**
   - 7.1 Authentication Endpoints (`/api/auth/*`)
   - 7.2 Items & Location Endpoints (`/api/items/*`)
   - 7.3 Claims & Masked Chat Endpoints (`/api/claims/*`, `/api/chat/*`)
   - 7.4 Handover, Watchlist, Leaderboard & Admin Endpoints
8. **Chapter 8: System Testing & Verification**
   - 8.1 Unit Testing (Explainable Match Engine — 8/8 Passing Cases)
   - 8.2 Integration & End-to-End Test Matrix
   - 8.3 Live Production Verification on Vercel
9. **Chapter 9: Cloud Deployment & DevOps**
   - 9.1 Serverless Express Wrapping (`api/index.js`) & Routing (`vercel.json`)
   - 9.2 Environment Variables & Secrets Management
   - 9.3 Continuous Integration & Git Workflow
10. **Chapter 10: Conclusion, Limitations & Future Enhancements**
    - 10.1 Conclusion
    - 10.2 Current Limitations
    - 10.3 Future Enhancements
    - 10.4 References

---

## CHAPTER 1: INTRODUCTION

### 1.1 Background & Institutional Context
Rao Bahadur Y. Mahabaleswarappa Engineering College (RYMEC), Ballari, hosts thousands of students, faculty members, laboratory staff, and administrative personnel across multiple academic blocks, laboratories, central library halls, cafeterias, sports grounds, and hostels. In high-density academic environments, personal belongings such as smartphones, calculators, Bluetooth earbuds, wallets, water bottles, keys, and college identity cards are frequently misplaced between lectures, examinations, and transit hours.

### 1.2 Problem Statement
Currently, campus lost-and-found recovery relies on informal channels:
- **Unstructured WhatsApp Groups**: Messages scroll past within minutes, lack standardized categories or locations, and cannot be filtered.
- **Physical Notice Boards & Security Registers**: Require physical visits to the main gate desk with no remote searchability or automated matching.
- **Privacy Exposure**: Posting phone numbers or found ID cards publicly exposes student identities and USN/roll numbers to misuse.
- **No Ownership Verification**: Anyone claiming an item at a desk cannot be cryptographically verified against hidden details or a secure handover token.

### 1.3 Objectives of the Project
1. Build a unified, responsive web portal (`https://rymec-reclaim-it.vercel.app`) tailored to RYMEC Ballari's 10 campus zones.
2. Automate Lost-to-Found pairing using an **Explainable Smart Match Engine** with transparent match percentages and reason breakdowns.
3. Enforce ownership security via **Hidden-Detail Challenge Questions**, **QR Code Passes**, and **6-character unique case-sensitive handover codes**.
4. Protect student privacy through **ID-Card Private Concealment** and **Masked In-App Chat**.
5. Deliver reliable **Gmail SMTP email alerts** and **In-App Business Chat Bot** notifications on every Lost, Found, Claim, and Resolved event.
6. Provide administrators with **Hotspot Analytics**, **Custody Audit Logs**, and **Abuse Moderation**.

### 1.4 Scope & Boundaries
- **In Scope**: Student/Faculty/Admin registration and OTP login; Lost/Found reporting with image upload, Canvas color extraction, and Voice input; Browse & Search; Smart Matching; Claim Challenge & Masked Chat; Handover Desk QR & 6-character case-sensitive verification; Mark Resolved persistence in Neon PostgreSQL; Good Samaritan Leaderboard & Citation Certificates; Admin Moderation & Campus Hotspot Analytics.
- **Out of Scope**: Native iOS/Android binaries (covered instead via installable PWA with service worker and offline fallback), external payment processing, and hardware barcode scanners (standard browser/mobile QR + manual 6-char code entry are supported).

### 1.5 Existing System vs. Proposed System

| Dimension | Existing Informal System | Proposed RYMEC ReClaim-iT Portal |
| :--- | :--- | :--- |
| **Discovery** | Manual scrolling through chat groups | Structured filters (Type, Category, 10 Campus Zones, Status, Keyword Search) |
| **Matching** | Manual human memory | Automated Explainable Match Engine (`>= 50%` threshold with scored reasons) |
| **ID Card Safety** | Photos posted publicly exposing USN | Auto-concealed (`is_private = true`), instant private alert to owner |
| **Handover Proof** | Verbal confirmation only | QR Pass + 6-character case-sensitive SHA-256 verified handover code |
| **Notifications** | None or buried chat replies | Real Gmail SMTP emails (`rymec.ismart12@gmail.com`) + Live Business Chat Bot |
| **Persistence** | Ephemeral messages | Dedicated Neon Serverless PostgreSQL (`silent-sunset-23677986`) |

---

## CHAPTER 2: LITERATURE SURVEY & FEASIBILITY STUDY

### 2.1 Survey of Existing Systems
1. **General Classifieds & Social Feeds**: Platforms like campus Telegram/WhatsApp channels provide fast reach but zero schema, zero deduplication, and zero privacy controls.
2. **Enterprise Lost & Found SaaS (e.g., Crowdfind, Chargerback)**: Built for airports and stadiums with high licensing fees, lacking institutional USN/Roll-Number mapping, academic department profiling, and student-run campus zone maps.
3. **Academic Mini-Projects**: Typically store items in local JSON/SQLite without serverless database persistence, lack anti-fraud guards, and verify claims without cryptographic tokens.

### 2.2 Gap Analysis
Existing solutions miss the combination of **explainable matching**, **ID-card privacy concealment**, **case-sensitive QR handover tokens**, **duplicate/fraud rate limiting**, and **serverless cloud persistence** within a zero-cost academic deployment tier.

### 2.3 Feasibility Study
- **Technical Feasibility**: Built on proven, widely supported technologies—React 18, TypeScript, Vite, Node.js, Express, PostgreSQL (`pg`), and Vercel Serverless Functions. All libraries are open-source and production-tested.
- **Economic Feasibility**: Deployed on **Vercel Free Tier** (frontend CDN + serverless backend) and **Neon Serverless PostgreSQL Free Tier**, with **Gmail SMTP** (`rymec.ismart12@gmail.com`), resulting in **₹0 recurring infrastructure cost** for the institution.
- **Operational Feasibility**: Requires zero client installation; accessible on any mobile or desktop browser at `https://rymec-reclaim-it.vercel.app` and installable as a Progressive Web App (PWA).

---

## CHAPTER 3: SYSTEM REQUIREMENTS SPECIFICATION (SRS)

### 3.1 Hardware & Software Requirements

**Development & Server Environment:**
- **Processor**: Intel Core i3 / AMD Ryzen 3 or higher (Cloud: Vercel 2-vCPU, 8 GB RAM build container)
- **Memory**: 4 GB RAM minimum (8 GB recommended for local Vite + Node dev)
- **Runtime**: Node.js v20+ / v24.x
- **Database**: Neon Serverless PostgreSQL 16 (`us-west-2` pooler)
- **Frontend Stack**: React 18.3, TypeScript 5.7, Vite 6.0, Tailwind CSS 3.4, Framer Motion, Lucide React, `qrcode.react`, Recharts
- **Backend Stack**: Express 4.21, `pg` 8.13, `bcryptjs`, `jsonwebtoken`, `nodemailer`, `cors`, `dotenv`

### 3.2 Functional Requirements

#### Core Modules (C1–C9)
- **C1**: Institutional Registration, Login, Email OTP Verification & JWT Session Management
- **C2**: Structured Lost & Found Report Submission with Photo, Color & Location
- **C3**: Public Browse, Multi-Criteria Search & Status Badges (`OPEN`, `MATCHED`, `CLAIMED`, `RETURNED`)
- **C4**: Item Detail View, Custody Timeline & Owner Controls (Mark Resolved / Reopen)
- **C5**: Full Item Status Lifecycle & Neon PostgreSQL Persistence
- **C6**: 7-Tab Personal Dashboard & Account Settings (Profile, Password Change, Helpdesk)
- **C7**: Real-Time Gmail SMTP Email Alerts & In-App Notification Feed
- **C8**: Admin Moderation, User Directory & Abuse Resolution Dashboard
- **C9**: Liquid Glass Skeleton Loaders, Toast Feedback & 404 Handling

#### Unique Innovations (U1–U18)
- **U1**: Explainable Smart Match Engine (`matching.js`)
- **U2**: ID-Card Instant Private Notification & Public Concealment
- **U3**: Handover Desk QR Passes & 6-Character Case-Sensitive Verification
- **U4**: Hidden-Detail Challenge Question with Levenshtein Distance Tolerance
- **U5**: Masked In-App Chat with Mutual Contact-Sharing Consent
- **U6**: Smart Watchlist / Saved Search Alerts
- **U7**: Photo-First Canvas Dominant Color Extractor
- **U8**: Voice Report Assistant (Web Speech API Parser)
- **U9**: Printable Location QR Posters & `/near/:slug` Zone Pages
- **U10**: Interactive 10-Zone Campus SVG Map & Hotspot Heatmap
- **U11**: Administrative Prevention Insights Dashboard
- **U12**: Trust Score, Points Ledger, Badges & Printable Citation Certificate
- **U13**: Shareable Item Cards
- **U14**: Anonymous Security Desk Drop-Off Mode
- **U15**: Duplicate Report Similarity Check & Claim Rate-Limiting Fraud Guard
- **U16**: Maintenance Auto-Expiry & Unclaimed Donation Queue
- **U17**: Installable Progressive Web App (PWA)
- **U18**: Apple iOS Liquid Glass Design System with Light/Dark Theme Toggle

### 3.3 Non-Functional Requirements
- **Security**: `bcryptjs` password hashing (10 salt rounds), HS256 JWT tokens bound by user ID and email, SHA-256 hashing of challenge answers and case-sensitive handover codes, strict exclusion of `password_hash` and `verify_answer_hash` from API responses.
- **Reliability**: Stateless serverless compatibility—every API read/write synchronizes with Neon PostgreSQL so data survives cold starts and page refreshes.
- **Usability**: Sub-second Vite-bundled SPA navigation, accessible keyboard/focus states, mobile bottom navigation, and instant toast feedback.

### 3.4 User Roles & Access Control Matrix

| Capability | Guest | Student / Faculty | Admin (Security Desk) |
| :--- | :---: | :---: | :---: |
| Browse Public Items & Campus Map | ✅ | ✅ | ✅ |
| Report Lost / Found Item | ❌ | ✅ | ✅ |
| View Private ID-Card Reports | ❌ | Only Target Owner / Reporter | ✅ |
| Submit Claim & Challenge Answer | ❌ | ✅ | ✅ |
| Mark Own Report Resolved / Reopen | ❌ | ✅ (Owner Only) | ✅ (All Reports) |
| Verify Handover QR / 6-Char Code | ❌ | ✅ | ✅ |
| Moderate Abuse & View Audit Logs | ❌ | ❌ | ✅ |

---

## CHAPTER 4: SYSTEM ARCHITECTURE & STEP-BY-STEP BLOCK DIAGRAMS

### 4.1 High-Level System Architecture Block Diagram
```mermaid
flowchart TD
    subgraph ClientLayer["🖥️ Frontend Client Tier (Single Page Application)"]
        UI["React 18 + Vite + TypeScript"]
        LG["Liquid Glass iOS Theme Engine"]
        MAP["Interactive Campus SVG Map"]
        AUDIO["Voice Report & Canvas Color Extractor"]
        BOT["In-App Business Chat & Notification Bot"]
    end

    subgraph SecurityGateway["🛡️ Network & Ingestion Boundary"]
        VERCEL["Vercel Edge CDN & Serverless Functions (api/index.js)"]
        JWT_AUTH["JWT Authentication & Institutional Role Guard"]
        RATE["Rate Limiter & Duplicate Guard (U15 Similarity)"]
    end

    subgraph BackendAPI["⚡ Backend Core API Tier (Node.js / Express Engine)"]
        API["REST Controllers (/api/items, /api/claims, /api/auth, /api/handover)"]
        MATCH["Explainable Match Engine (U1 Scoring & Reasons)"]
        CHALLENGE["Hidden-Detail Challenge & Levenshtein Evaluator"]
        OTP_GEN["6-Char Case-Sensitive Handover Code & QR Generator"]
    end

    subgraph ExternalServices["☁️ External Cloud Services & Gateways"]
        NEON[("Dedicated Neon PostgreSQL DB\nProject: silent-sunset-23677986")]
        SMTP["RYMEC-iSMART Gmail Gateway\n(rymec.ismart12@gmail.com)"]
    end

    ClientLayer -->|HTTPS / REST Requests| VERCEL
    VERCEL --> SecurityGateway
    SecurityGateway --> BackendAPI
    BackendAPI <-->|Pooled SQL Queries| NEON
    BackendAPI -->|Real-Time OTP, Lost/Found/Resolved Emails| SMTP
```

### 4.2 User Authentication & OTP Verification Block Diagram
```mermaid
flowchart LR
    U1["👤 Student / Faculty<br>Opens /login or /register"] --> U2["📧 Enter Institutional / Personal Email<br>& USN / Roll Number"]
    U2 --> U3{"Account Exists<br>in Neon PostgreSQL?"}
    U3 -->|New User| U4["📝 Create Account & Hash Password<br>(bcrypt + Save to public.users)"]
    U4 --> U5["📨 Dispatch 6-Digit OTP<br>(Gmail SMTP: rymec.ismart12@gmail.com)"]
    U5 --> U6["🔢 Verify OTP on Orbit Screen<br>(/api/auth/verify-otp)"]
    U3 -->|Existing User| U7["🔐 Verify Password or Login OTP<br>(/api/auth/login)"]
    U6 --> U8["🎫 Issue Signed JWT Token<br>(Bound by User ID & Email)"]
    U7 --> U8
    U8 --> U9["✅ Authenticated Session<br>(Async Neon DB Middleware Check)"]
```

### 4.3 Lost & Found Reporting, Duplicate Guard & Smart Match Engine Block Diagram
```mermaid
flowchart TD
    R1["📝 User Opens /report, /report-lost, or /report-found"] --> R2["🎨 Auto-Extract Dominant Color (Canvas)<br>🎙️ Voice Report Parser + 🗺️ Campus Zone Picker"]
    R2 --> R3["🛡️ Rate Limiter & Duplicate Guard<br>(U15 Similarity Check against Active Items)"]
    R3 -->|Duplicate Detected| R3A["⚠️ Return 409 Warning<br>with Similar Active Report"]
    R3 -->|Unique Report| R4["🔑 Generate Unique 6-Char Case-Sensitive<br>Handover Code (e.g., Ab3Kp9)"]
    R4 --> R5[("💾 Persist Item + handover_code<br>to Neon PostgreSQL public.items")]
    R5 --> R6["⚡ Run Explainable Match Engine (U1)<br>(Category + Color Synonyms + Location + Time)"]
    R6 -->|Score >= 50%| R7["🔗 Pair Opposite Lost/Found Reports<br>& Mark Status = MATCHED"]
    R5 --> R8["📧 Send Confirmation Email<br>(with 6-Char Case-Sensitive Code)"]
    R5 --> R9["🤖 Push Live Alert to In-App<br>Business Chat Bot (ReClaimChatbot)"]
    R7 --> R8
    R7 --> R9
```

### 4.4 Claim Verification, Handover Desk QR & Mark Resolved Block Diagram
```mermaid
flowchart LR
    A["🔍 Claimant Views Item<br>(/items/:id)"] --> B["🔐 Answers Hidden-Detail<br>Challenge Question (U4)"]
    B --> C["📋 Claim Submitted<br>(Email Sent to Finder)"]
    C --> D{"Finder / Admin Decision<br>(/my-items or /dashboard)"}
    D -->|Rejected| D1["❌ Claim Closed & Fraud Guard<br>Penalty Applied if Flagged"]
    D -->|Approved| E["🔑 Generate 6-Char Case-Sensitive Code<br>& QR Pass (Valid 48 hrs)"]
    E --> F["📧 Email + Bot Alert Dispatched<br>to Claimant with Code"]
    F --> G["📱 Handover Desk (/handover)<br>Displays QR Code + 6-Char Code"]
    G --> H["🏢 Physical Meetup at Campus Desk<br>(Scan QR or Enter Case-Sensitive Code)"]
    H --> I["✅ Verify via SHA-256 Case-Sensitive Hash<br>OR Click 'Mark Resolved' in My Items"]
    I --> J[("💾 Update Status = RETURNED<br>in Neon PostgreSQL")]
    J --> K["🏆 +20 Trust Points & Badge<br>+ Email & Bot Confirmation"]
```

### 4.5 In-App Business Chat & Notification Bot Block Diagram
```mermaid
flowchart TD
    B1["⚡ Trigger Event:<br>Lost Report / Found Report / Claim / Resolved"] --> B2["🔔 Backend Writes Notification<br>to Notification Store & Dispatches Email"]
    B1 --> B3["📡 Frontend Dispatches<br>rymec:notification Custom Event"]
    B3 --> B4["🤖 ReClaimChatbot Floating Widget<br>Increments Live Unread Badge"]
    B4 --> B5["👤 Registered Student Opens Bot"]
    B5 --> B6["🔄 Syncs /api/notifications &<br>/api/items?my_items=true"]
    B6 --> B7["💬 Quick Actions:<br>'My Reports' | 'Live Alerts' | 'Handover QR'"]
    B7 --> B8["📋 Displays Live Item Status,<br>6-Char Case-Sensitive Codes & Direct Links"]
```

### 4.6 Institutional ID-Card Instant Privacy & Concealment Block Diagram
```mermaid
flowchart TD
    subgraph FoundFlow["Found ID-Card Ingestion"]
        F1["Finder enters Found Item: Category = 'ID card'"] --> F2["Target USN / Roll No Extracted"]
        F2 --> F3{"Student Profile Exists in Neon DB?"}
    end

    subgraph PrivacyAction["Privacy & Concealment Engine (U2)"]
        F3 -->|Yes| P1["Mark Report as PRIVATE<br>(Hidden from Public Directory & Search)"]
        F3 -->|No| P2["Route to Campus Security Desk for Safe Custody"]
        P1 --> P3["Instant Private Email & In-App Notification dispatched to Student"]
        P3 --> P4["Private Direct Claim Route Generated"]
    end

    subgraph Resolution["Direct Student Retrieval"]
        P4 --> R1["Student Enters Secret Proof / Handover Code"]
        R1 --> R2["Direct Handover without Public Exposure of USN/Name"]
    end
```

### 4.7 Vercel Serverless Deployment & Production Request Flow Block Diagram
```mermaid
flowchart LR
    User["🌐 Student Browser<br>(https://rymec-reclaim-it.vercel.app)"] -->|Static Assets & SPA Routes| CDN["⚡ Vercel Edge CDN<br>(frontend/dist)"]
    User -->|/api/* Requests| Rewrites["🔀 vercel.json Rewrites<br>(/api/* -> /api/index)"]
    Rewrites --> Fn["⚙️ Vercel Serverless Function<br>(api/index.js -> backend/server.js)"]
    Fn <-->|SSL Pooled Connection| Neon[("🗄️ Neon PostgreSQL<br>(DATABASE_URL)")]
    Fn -->|Nodemailer TLS| Gmail["📧 Gmail SMTP Gateway<br>(rymec.ismart12@gmail.com)"]
```

---

## CHAPTER 5: DATABASE DESIGN & ENTITY-RELATIONSHIP ARCHITECTURE

### 5.1 Neon Serverless PostgreSQL Architecture
The database is hosted on **Neon Serverless PostgreSQL** (Project ID: `silent-sunset-23677986`, Branch: `main`) in `us-west-2`, accessed via a pooled SSL connection string (`DATABASE_URL`) using `pg.Pool` (`max: 5`, `connectionTimeoutMillis: 5000`, `idleTimeoutMillis: 10000`).

### 5.2 Entity-Relationship Diagram
```mermaid
erDiagram
    USERS ||--o{ ITEMS : "reports"
    USERS ||--o{ CLAIMS : "submits"
    USERS ||--o{ ABUSE_REPORTS : "flags"
    ITEMS ||--o{ CLAIMS : "claimed_in"
    ITEMS ||--o{ ABUSE_REPORTS : "reported_for"

    USERS {
        int id PK
        string full_name
        string email UK
        string role "STUDENT / FACULTY / ADMIN"
        string usn_roll UK
        string department
        string branch
        boolean is_verified
        int points
    }

    ITEMS {
        string id PK
        string user_id FK
        string type "LOST / FOUND"
        string title
        string category
        text description
        string primary_color
        string brand
        string location_other
        date date_lost_found
        string verify_question
        string verify_answer_hash
        string handover_code "6-Char Case-Sensitive"
        boolean is_private
        string status "OPEN / CLAIMED / RETURNED"
    }

    CLAIMS {
        string id PK
        string item_id FK
        string claimant_id FK
        string answer
        string status "PENDING / APPROVED / REJECTED"
        string handover_code_hash
        timestamp created_at
    }

    ABUSE_REPORTS {
        int id PK
        string item_id FK
        string reporter_id FK
        text reason
        string status "OPEN / RESOLVED"
        timestamp created_at
    }
```

### 5.3 Table Schemas & Column Specifications

#### Table 1: `public.users`
| Column | Type | Constraints / Purpose |
| :--- | :--- | :--- |
| `id` | `integer` | Primary Key (Auto-increment) |
| `full_name` | `varchar` | Display name of student, faculty, or security officer |
| `email` | `varchar` | Unique institutional/personal email used for JWT binding & alerts |
| `password_hash` | `varchar` | `bcryptjs` hash (never exposed to frontend) |
| `role` | `varchar` | Normalized to `STUDENT`, `FACULTY`, or `ADMIN` |
| `usn_roll` | `varchar` | University Seat Number (e.g., `3BR21CS045`, `3VC25CS407`) |
| `department` / `branch` | `varchar` | Academic department |
| `section` / `academic_year` | `varchar` | Section and year of study |
| `hostel_block` | `varchar` | `Day Scholar`, `PG`, or Hostel Block |
| `is_verified` | `boolean` | Email OTP verification status |
| `points` | `integer` | Good Samaritan trust score |

#### Table 2: `public.items`
| Column | Type | Constraints / Purpose |
| :--- | :--- | :--- |
| `id` | `varchar` | Primary Key (e.g., `item-1796112600112`) |
| `type` | `varchar` | `LOST` or `FOUND` |
| `title` | `varchar` | Short descriptive title |
| `category` | `varchar` | Electronics, ID card, Wallets & Bags, Keys, Books, etc. |
| `description` | `text` | Detailed description for search & matching |
| `location_id` | `varchar` | Campus zone ID (`loc-1` to `loc-10`) |
| `location_other` | `varchar` | Custom spot or zone name |
| `date_lost_found` | `date` | Date item was misplaced or found |
| `primary_color` | `varchar` | Dominant color (manual or Canvas-extracted) |
| `brand` | `varchar` | Optional manufacturer/brand |
| `status` | `varchar` | `OPEN`, `MATCHED`, `CLAIMED`, `RETURNED`, `REMOVED` |
| `is_sensitive` | `boolean` | Conceals private ID-card reports from public search |
| `id_roll_no` | `varchar` | Targeted USN for ID-card instant alert |
| `verify_question` | `text` | Hidden-detail challenge question |
| `verify_answer_hash` | `varchar` | SHA-256 hash of expected challenge answer |
| `handover_code` | `varchar(16)` | Unique 6-character case-sensitive handover code |
| `images` | `jsonb` | Array of base64/URL image paths |
| `user_id` | `varchar` | Foreign Key referencing reporter's `users.id` |

### 5.4 Data Persistence & Serverless Cold-Start Strategy
Because Vercel Serverless Functions are stateless across invocations, `backend/lib/db.js` executes `await db.getAllItemsFromDatabase()` (`SELECT * FROM public.items ORDER BY created_at DESC`) before reading, filtering, or updating items (`GET /api/items`, `GET /api/items/:id`, `PUT /api/items/:id`, `DELETE /api/items/:id`, `POST /api/handover/verify`) and commits every mutation with `await db.saveItemToDatabase(item)` using `ON CONFLICT (id) DO UPDATE`.

---

## CHAPTER 6: DETAILED MODULE IMPLEMENTATION

### 6.1 Authentication, OTP Gateway & Session Binding
- **File**: `backend/routes/auth.js`, `backend/middleware/auth.js`, `frontend/src/context/AuthContext.tsx`
- **JWT Binding**: Tokens are signed with `{ id: user.id, email: user.email, role: user.role }` (`7d` expiry). On every protected request, `authenticate` and `optionalAuthenticate` resolve the user asynchronously from Neon PostgreSQL using `await db.findUser(decoded.email || decoded.id)`, preventing ID collisions across environments.
- **OTP Verification**: 6-digit codes are dispatched via `rymec.ismart12@gmail.com` with an HTML template (`createProfessionalOtpTemplate`).

### 6.2 Explainable Smart Match Engine (`backend/lib/matching.js`)
The pure scoring function `scoreMatch(lostItem, foundItem)` computes a bounded score (`0–100`) and an array of human-readable `reasons`:
1. **Category Match (`+35` pts)**: Exact or normalized category equivalence.
2. **Color Match (`+20` pts exact / `+15` pts synonym)**: Synonym map handles `grey`/`silver`/`ash`, `navy`/`blue`/`azure`, `crimson`/`maroon`/`red`, `gold`/`yellow`, etc.
3. **Location Proximity (`+20` pts same spot / `+10` pts same parent zone)**: Evaluates `location_id` and `location_parent`.
4. **Text Similarity (`up to +15` pts)**: Tokenized Jaccard/overlap comparison on `title` + `description` + `brand`.
5. **Temporal Plausibility (`+10` pts within 7 days / `-20` pts penalty)**: Penalizes impossible timelines where the found date precedes the lost date by more than 1 day.
- Pairs scoring `>= 50%` are automatically linked as `MATCHED` and trigger email & in-app alerts.

### 6.3 Duplicate & Fraud Guard (`backend/lib/duplicateGuard.js`)
- **Report Rate Limiting**: Prevents spam submissions per user window.
- **Duplicate Similarity Guard (`U15`)**: Computes token similarity against the user's active reports in the same category and blocks accidental duplicates with HTTP `409`.
- **Claim Fraud Threshold**: Tracks rejected/fraudulent claims and flags abusive accounts.

### 6.4 Handover Desk QR & 6-Character Case-Sensitive Verification
- **Files**: `backend/lib/db.js`, `backend/routes/handover.js`, `backend/routes/claims.js`, `frontend/src/pages/Handover.tsx`
- **Code Generation**: `generateCaseSensitiveCode(6)` uses `crypto.randomBytes(6)` over the 54-character unambiguous mixed-case alphabet `ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789`.
- **Case-Sensitive Hashing**: `sha256CaseSensitive(text)` hashes `text.trim()` *without* lowercasing, guaranteeing strict distinction between uppercase and lowercase characters.
- **QR Pass Display (`/handover`)**: Renders `QRCodeSVG` encoding `RYMEC-HANDOVER:<Code>:<ItemID>` alongside the 6-character code, Copy button, and Quick-Fill button for every active Lost/Found report and Approved Claim.
- **Verification**: Scanning or entering the exact 6-character code transitions the item to `RETURNED` in Neon PostgreSQL, logs `HANDOVER_VERIFIED` and `RETURNED` custody events, awards `+20` points to the finder (`+2` to claimant), and emails both parties.

### 6.5 Real-Time Gmail SMTP Email & Business Chat Bot Notifications
- **Files**: `backend/lib/mailer.js`, `backend/services/emailService.js`, `frontend/src/components/chatbot/ReClaimChatbot.tsx`
- **Email Dispatcher**: `sendEmail()` formats structured HTML alerts and awaits `sendEmailNotification()` over Gmail SMTP (`rymec.ismart12@gmail.com`) before returning the HTTP response (critical for serverless execution). Triggered on Lost Report, Found Report, Private ID-Card Alert, Claim Filed, Claim Approved, Handover Verified, and Mark Resolved.
- **Business Chat Bot**: `ReClaimChatbot.tsx` subscribes to `rymec:notification` browser events, syncs `/api/notifications` and `/api/items?my_items=true` for signed-in users, displays a live unread badge, and provides 1-click **My Reports**, **Live Alerts**, and **Handover QR** actions.

### 6.6 Liquid Glass iOS Design System & Interactive Campus Map
- **Files**: `frontend/src/index.css`, `frontend/src/components/layout/LiquidBackground.tsx`, `frontend/src/components/campus/CampusMapSvg.tsx`
- Uses translucent `backdrop-filter: blur(24px) saturate(180%)` glass cards over drifting color mesh blobs and an interactive 10-zone SVG map of RYMEC Ballari (`loc-1` through `loc-10`).

---

## CHAPTER 7: REST API SPECIFICATION

### 7.1 Authentication Endpoints (`/api/auth/*`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Public | Registers user in Neon DB, hashes password with `bcryptjs`, sends 6-digit OTP email |
| `POST` | `/api/auth/verify-otp` | Public | Verifies 6-digit registration OTP and issues signed JWT |
| `POST` | `/api/auth/resend-otp` | Public | Re-dispatches 6-digit verification OTP |
| `POST` | `/api/auth/login` | Public | Authenticates via email/USN + password or OTP and issues JWT |
| `POST` | `/api/auth/send-login-otp` | Public | Sends passwordless login OTP to registered email |
| `GET` | `/api/auth/me` | JWT | Returns authenticated profile, badges, and unread notification count |
| `PUT` | `/api/auth/profile` | JWT | Updates name, department, section, academic year, and accommodation |
| `PUT` | `/api/auth/change-password` | JWT | Verifies current password and updates `bcryptjs` hash |

### 7.2 Items & Campus Locations Endpoints (`/api/items/*`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/items` | Optional | Queries Neon DB items with filters (`type`, `category`, `location`, `status`, `search`, `my_items`) |
| `GET` | `/api/items/locations/list` | Public | Returns the 10 RYMEC campus zones (`loc-1` to `loc-10`) |
| `GET` | `/api/items/:id` | Optional | Returns full item details, custody timeline, match scores, and owner's `handover_code` |
| `POST` | `/api/items` | JWT | Creates Lost/Found item, generates 6-char case-sensitive code, saves to Neon DB, runs Match Engine, sends confirmation email |
| `PUT` | `/api/items/:id` | JWT | Updates item details or status (`RETURNED` for Mark Resolved / `OPEN` for Reopen), saves to Neon DB, sends resolution email |
| `DELETE` | `/api/items/:id` | JWT | Soft-deletes item (`status = 'REMOVED'`) in Neon DB |
| `POST` | `/api/items/:id/abuse` | JWT | Flags a report for Admin moderation |

### 7.3 Claims, Masked Chat & Handover Endpoints
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/claims` | JWT | Submits claim with challenge answer, notifies finder via email |
| `GET` | `/api/claims/incoming` | JWT | Lists claims on items reported by current user |
| `GET` | `/api/claims/my-claims` | JWT | Lists claims submitted by current user (includes approved 6-char `handover_code`) |
| `POST` | `/api/claims/:id/decide` | JWT | `APPROVE` generates 6-char case-sensitive code & emails claimant; `REJECT` updates status & checks fraud |
| `POST` | `/api/claims/:id/share-contact` | JWT | Toggles mutual contact-sharing consent |
| `GET` | `/api/chat/:claimId` | JWT | Retrieves masked in-app chat messages |
| `POST` | `/api/chat/:claimId` | JWT | Sends profanity-filtered chat message |
| `POST` | `/api/handover/verify` | JWT | Verifies 6-char case-sensitive code, marks item `RETURNED` in Neon DB, awards +20/+2 points, emails parties |

### 7.4 Notifications, Watchlist, Leaderboard, Admin & Health Endpoints
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/notifications` | JWT | Lists user notifications and unread count |
| `PUT` | `/api/notifications/read-all` | JWT | Marks all user notifications as read |
| `GET` / `POST` / `DELETE` | `/api/watchlist` | JWT | Manages saved keyword/category/zone alerts (`U6`) |
| `GET` | `/api/leaderboard` | Public | Returns Good Samaritan rankings & point totals |
| `GET` | `/api/admin/overview` | Admin | Returns hotspot analytics, abuse reports, and audit logs |
| `POST` | `/api/admin/abuse/:id/resolve` | Admin | Marks an abuse report as resolved |
| `GET` | `/api/health` | Public | Health check (`{"status":"ONLINE","app":"RYMEC ReClaim-iT"}`) |

---

## CHAPTER 8: SYSTEM TESTING & VERIFICATION

### 8.1 Unit Testing — Explainable Match Engine (`backend/tests/matching.test.js`)
Executed via `node backend/tests/matching.test.js` using Node's built-in test runner (`node:test`):

| Test Case ID | Test Scenario | Expected Outcome | Observed Result |
| :---: | :--- | :--- | :---: |
| **TC-01** | Perfect match (same category, color, location, text, valid date) | Score `>= 90` with all factor explanations | **PASS** |
| **TC-02** | Same category only, differing color/location/text | Baseline score `< 50` without false positive | **PASS** |
| **TC-03** | Found date precedes lost date by `> 1` day | Temporal plausibility penalty applied | **PASS** |
| **TC-04** | Synonym color pairing (`silver` vs `grey`) | Color synonym points awarded | **PASS** |
| **TC-05** | Null, empty, or undefined descriptions | Graceful handling without exceptions | **PASS** |
| **TC-06** | Same campus parent zone, different specific spots | Partial zone proximity points awarded | **PASS** |
| **TC-07** | Identical titles and descriptions | High text similarity points awarded | **PASS** |
| **TC-08** | Completely unrelated items | Score `0` and empty reasons array | **PASS** |

**Summary:** 8/8 test cases passed (0 failed, 0 skipped).

### 8.2 Integration & End-to-End Verification Matrix
| Workflow | Verification Action | Expected Result | Status |
| :--- | :--- | :--- | :---: |
| **Session Persistence** | Log in as any Neon DB user and refresh page | Session resolves via email/USN without user ID mismatch | **Verified** |
| **Item DB Persistence** | Submit Lost/Found report and refresh browser | Item persists in `public.items` on Neon PostgreSQL | **Verified** |
| **Mark Resolved** | Click `Mark resolved` in `/my-items` or `/items/:id` | Status updates to `RETURNED` in Neon DB & sends email | **Verified** |
| **Handover Desk QR** | Open `/handover`, copy/scan 6-char case-sensitive code & verify | Case-sensitive SHA-256 match marks item `RETURNED` | **Verified** |
| **Email & Bot Alerts** | Submit Lost/Found/Resolved action | Gmail SMTP email dispatched & Business Chat Bot updated | **Verified** |

### 8.3 Live Production Verification on Vercel
- `GET https://rymec-reclaim-it.vercel.app/` &rarr; `200 OK`
- `GET https://rymec-reclaim-it.vercel.app/handover` &rarr; `200 OK`
- `GET https://rymec-reclaim-it.vercel.app/api/health` &rarr; `200 OK` (`{"status":"ONLINE","app":"RYMEC ReClaim-iT"}`)
- `GET https://rymec-reclaim-it.vercel.app/api/items` &rarr; `200 OK` (Live records returned from Neon PostgreSQL)

---

## CHAPTER 9: CLOUD DEPLOYMENT & DEVOPS

### 9.1 Serverless Express Wrapping (`api/index.js`) & Routing (`vercel.json`)
To deploy both the React Vite frontend and Node.js Express backend under a single Vercel origin without CORS friction:
- **`api/index.js`**: Exports the Express `app` (`module.exports = require('../backend/server');`) as a Vercel Serverless Function.
- **`vercel.json`**:
  - `buildCommand`: `"cd frontend && npm install && npm run build"`
  - `outputDirectory`: `"frontend/dist"`
  - `rewrites`: Routes `/api/(.*)` to `/api/index` and all client routes `/((?!api/).*)` to `/index.html` for SPA deep linking.

### 9.2 Environment Variables & Secrets Management
Configured securely in **Vercel Production Environment Variables** (never committed to Git):
- `DATABASE_URL`: Neon PostgreSQL pooled SSL URI
- `JWT_SECRET`: Secret signing key for HS256 JWT tokens
- `NODE_ENV`: `production`
- `SMTP_USER` / `SMTP_PASS`: Official RYMEC-iSMART Gmail SMTP credentials (`rymec.ismart12@gmail.com`)

### 9.3 Version Control & Collaboration Workflow
- Hosted on GitHub at **[https://github.com/Siddharthpc0925/RYMEC_ReClaim-iT_Portal.git](https://github.com/Siddharthpc0925/RYMEC_ReClaim-iT_Portal.git)** (`main` branch).
- Deployed via `vercel deploy --prod --yes` with automated build verification (`frontend/dist` + `/api/index`).

---

## CHAPTER 10: CONCLUSION, LIMITATIONS & FUTURE ENHANCEMENTS

### 10.1 Conclusion
**RYMEC ReClaim-iT** successfully transforms fragmented campus lost-and-found communication into a structured, accountable, privacy-preserving digital recovery platform. By uniting an **Explainable Smart Match Engine**, **ID-Card Private Concealment**, **QR Code & 6-Character Case-Sensitive Handover Verification**, **Neon Serverless PostgreSQL Persistence**, **Real-Time Gmail SMTP Alerts**, and an **In-App Business Chat Bot** inside an Apple-inspired **Liquid Glass iOS UI**, the portal delivers measurable value to students, faculty, and campus security at **Rao Bahadur Y. Mahabaleswarappa Engineering College, Ballari**.

### 10.2 Current Limitations
1. Uploaded images are stored as base64 strings inside `public.items.images` (`jsonb`) rather than dedicated object/CDN blob storage.
2. In-memory auxiliary collections (such as transient audit logs and watchlist alerts) reset on serverless cold starts unless backed by dedicated PostgreSQL tables.
3. Email delivery depends on Gmail SMTP rate limits for high-volume bursts.

### 10.3 Future Enhancements
1. **Cloud Object Storage (Vercel Blob / S3)**: Offload item photographs from `jsonb` to CDN-backed object storage for faster image loading.
2. **Full PostgreSQL Persistence for Claims, Chat & Watchlists**: Migrate auxiliary in-memory arrays into dedicated Neon tables.
3. **AI Visual Similarity Matching**: Integrate multimodal embeddings to match lost and found item photos visually in addition to metadata scoring.
4. **In-Browser Camera QR Scanner**: Embed live WebRTC camera QR scanning directly inside `/handover` for security desk tablets.

### 10.4 References
1. React 18 Documentation — [https://react.dev](https://react.dev)
2. Express.js Framework Guide — [https://expressjs.com](https://expressjs.com)
3. Neon Serverless PostgreSQL Documentation — [https://neon.tech/docs](https://neon.tech/docs)
4. Vercel Serverless Functions & Rewrites — [https://vercel.com/docs](https://vercel.com/docs)
5. Nodemailer SMTP Transport — [https://nodemailer.com](https://nodemailer.com)
6. `qrcode.react` SVG QR Generator — [https://github.com/zpao/qrcode.react](https://github.com/zpao/qrcode.react)

---

## APPENDIX A: CORE ALGORITHMS & PSEUDOCODE

### A.1 Explainable Smart Match Engine (`backend/lib/matching.js`)
The Explainable Smart Match Engine evaluates every newly submitted report against all active (`OPEN` or `MATCHED`) reports of the opposite type (`LOST` vs `FOUND`). Unlike opaque black-box classifiers, every point awarded is accompanied by a human-readable explanation string stored in `match.reasons`.

```text
ALGORITHM: ScoreMatch(lostItem, foundItem)
INPUT:  lostItem (Object), foundItem (Object)
OUTPUT: { score: Integer [0..100], reasons: List<String> }

BEGIN
  score <- 0
  reasons <- []

  // 1. Category Alignment (Max 35 pts)
  IF Normalize(lostItem.category) == Normalize(foundItem.category) THEN
    score <- score + 35
    reasons.APPEND("Exact category match: " + lostItem.category + " (+35)")
  END IF

  // 2. Color & Synonym Alignment (Max 20 pts)
  c1 <- Normalize(lostItem.colour)
  c2 <- Normalize(foundItem.colour)
  IF c1 != "" AND c2 != "" THEN
    IF c1 == c2 THEN
      score <- score + 20
      reasons.APPEND("Exact color match: " + c1 + " (+20)")
    ELSE IF AreColorSynonyms(c1, c2) THEN
      score <- score + 15
      reasons.APPEND("Similar color family (" + c1 + " ~ " + c2 + ") (+15)")
    END IF
  END IF

  // 3. Campus Location Proximity (Max 20 pts)
  IF lostItem.location_id != NULL AND lostItem.location_id == foundItem.location_id THEN
    score <- score + 20
    reasons.APPEND("Same campus spot (+20)")
  ELSE IF lostItem.location_parent != NULL AND lostItem.location_parent == foundItem.location_parent THEN
    score <- score + 10
    reasons.APPEND("Same campus parent zone: " + lostItem.location_parent + " (+10)")
  END IF

  // 4. Tokenized Text & Brand Similarity (Max 15 pts)
  tokens1 <- Tokenize(lostItem.title + " " + lostItem.description + " " + lostItem.brand)
  tokens2 <- Tokenize(foundItem.title + " " + foundItem.description + " " + foundItem.brand)
  overlap <- Intersection(tokens1, tokens2)
  IF SIZE(overlap) > 0 THEN
    textPts <- MIN(15, SIZE(overlap) * 5)
    score <- score + textPts
    reasons.APPEND("Shared keywords (" + JOIN(overlap, ", ") + ") (+" + textPts + ")")
  END IF

  // 5. Temporal Plausibility (+10 pts or -20 pts penalty)
  diffDays <- (Date(foundItem.occurred_at) - Date(lostItem.occurred_at)) / ONE_DAY
  IF diffDays < -1 THEN
    score <- MAX(0, score - 20)
    reasons.APPEND("Timeline warning: Found date precedes lost date (-20)")
  ELSE IF diffDays >= -1 AND diffDays <= 7 THEN
    score <- score + 10
    reasons.APPEND("Reported within plausible recovery window (+10)")
  END IF

  RETURN { score: CLAMP(score, 0, 100), reasons: reasons }
END
```

### A.2 Case-Sensitive 6-Character Handover Code & SHA-256 Verification
```text
ALGORITHM: GenerateCaseSensitiveCode(length = 6)
CONSTANT ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"
BEGIN
  bytes <- CryptoRandomBytes(length)
  code <- ""
  FOR i FROM 0 TO length - 1 DO
    code <- code + ALPHABET[bytes[i] MOD LENGTH(ALPHABET)]
  END FOR
  RETURN code
END

ALGORITHM: VerifyHandoverCode(enteredCode, verifierUser)
BEGIN
  cleanCode <- TRIM(enteredCode) // Preserves exact uppercase/lowercase characters
  caseHash <- SHA256(cleanCode)  // No toLowerCase() applied!

  SYNC items FROM NeonPostgreSQL("SELECT * FROM public.items")
  claim <- FIND approved claim WHERE handover_code == cleanCode OR handover_code_hash == caseHash
  IF claim EXISTS THEN
    IF NOW() > claim.handover_expires_at THEN RETURN ERROR("Expired") END IF
    item <- FIND item WHERE id == claim.item_id
  ELSE
    item <- FIND active item WHERE (handover_code OR DeriveDeterministicCode(id)) == cleanCode
  END IF

  IF item == NULL THEN RETURN ERROR("Invalid case-sensitive handover code") END IF
  item.status <- "RETURNED"
  PERSIST item TO NeonPostgreSQL
  LOG custody events ("HANDOVER_VERIFIED", "RETURNED")
  AWARD +20 Trust Points to finder (+2 to claimant)
  DISPATCH Gmail SMTP Confirmation Email & In-App Notification
  RETURN SUCCESS(item)
END
```

### A.3 Levenshtein Edit Distance for Hidden-Detail Challenge Tolerance
```text
ALGORITHM: LevenshteinDistance(a, b)
INPUT:  Two strings a, b
OUTPUT: Minimum single-character edits (insertions, deletions, substitutions)

BEGIN
  s1 <- LOWER(TRIM(a)); s2 <- LOWER(TRIM(b))
  m <- LENGTH(s1); n <- LENGTH(s2)
  CREATE dp[0..m][0..n]
  FOR i FROM 0 TO m: dp[i][0] <- i
  FOR j FROM 0 TO n: dp[0][j] <- j
  FOR i FROM 1 TO m:
    FOR j FROM 1 TO n:
      IF s1[i-1] == s2[j-1] THEN dp[i][j] <- dp[i-1][j-1]
      ELSE dp[i][j] <- 1 + MIN(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])
    END FOR
  END FOR
  RETURN dp[m][n]
END
```

### A.4 Duplicate Report Guard (`backend/lib/duplicateGuard.js`)
Before inserting a new item, `checkDuplicateReport(userId, newItem, existingItems)` filters active reports created by `userId` in the same `category`, computes Jaccard token similarity across `title` + `description`, and rejects submissions exceeding the similarity threshold with HTTP `409 Conflict` so the board remains clean and spam-free.

---

## APPENDIX B: COMPLETE SQL DDL & DATA DICTIONARY

### B.1 PostgreSQL Schema DDL (Neon Cloud)
```sql
CREATE TABLE IF NOT EXISTS public.users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(64) DEFAULT 'student',
  usn_roll VARCHAR(64),
  department VARCHAR(255),
  branch VARCHAR(255),
  section VARCHAR(32),
  academic_year VARCHAR(64),
  hostel_block VARCHAR(255),
  designation VARCHAR(128),
  is_verified BOOLEAN DEFAULT FALSE,
  verification_code VARCHAR(16),
  avatar_url TEXT,
  points INTEGER DEFAULT 0,
  fraud_claims INTEGER DEFAULT 0,
  flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.items (
  id VARCHAR(128) PRIMARY KEY,
  type VARCHAR(16) NOT NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(128) NOT NULL,
  description TEXT NOT NULL,
  location_id VARCHAR(64),
  location_other VARCHAR(255),
  date_lost_found DATE,
  time_slot VARCHAR(64),
  primary_color VARCHAR(64),
  secondary_color VARCHAR(64),
  brand VARCHAR(128),
  identifying_mark TEXT,
  status VARCHAR(32) DEFAULT 'OPEN',
  is_high_value BOOLEAN DEFAULT FALSE,
  is_sensitive BOOLEAN DEFAULT FALSE,
  id_roll_no VARCHAR(64),
  verify_question TEXT,
  verify_answer_hash VARCHAR(128),
  handover_code VARCHAR(16),
  images JSONB DEFAULT '[]'::jsonb,
  user_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.claims (
  id VARCHAR(128) PRIMARY KEY,
  item_id VARCHAR(128) NOT NULL,
  claimant_id VARCHAR(64) NOT NULL,
  message TEXT,
  answer TEXT,
  status VARCHAR(32) DEFAULT 'PENDING',
  handover_code_hash VARCHAR(128),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.abuse_reports (
  id SERIAL PRIMARY KEY,
  item_id VARCHAR(128) NOT NULL,
  reporter_id VARCHAR(64) NOT NULL,
  reason TEXT NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### B.2 Campus Zone Reference Table (`locations` in `backend/lib/db.js`)
| Location ID | Slug | Campus Location Name | Parent Zone | Coordinates `(x, y)` |
| :--- | :--- | :--- | :--- | :---: |
| `loc-1` | `library` | Central Library & Reading Hall | Academic Core | `(28.5, 35.0)` |
| `loc-2` | `canteen` | Campus Canteen & Cafeteria | Student Amenities | `(62.0, 48.0)` |
| `loc-3` | `main-gate` | RYMEC Main Arch Gate | Security & Entrance | `(50.0, 92.0)` |
| `loc-4` | `bus-bay` | College Bus Bay & Parking | Transit Zone | `(82.0, 75.0)` |
| `loc-5` | `block-mech` | Mechanical Block & Workshops | Engineering Wings | `(22.0, 65.0)` |
| `loc-6` | `block-ee` | Electrical & Electronics Block | Engineering Wings | `(42.0, 60.0)` |
| `loc-7` | `cs-it-labs` | CS & IT Laboratory Complex | Computing Center | `(38.0, 25.0)` |
| `loc-8` | `auditorium` | Sir M. Visvesvaraya Auditorium | Central Facility | `(70.0, 28.0)` |
| `loc-9` | `sports-ground` | Sports Pavilion & Cricket Ground | Athletics Zone | `(80.0, 18.0)` |
| `loc-10` | `hostel-road` | Hostel Avenue & Gym Block | Residential Zone | `(15.0, 85.0)` |

---

## APPENDIX C: DETAILED USE CASE SPECIFICATIONS (UC-01 TO UC-10)

### UC-01: Institutional Registration & Email OTP Verification
- **Actor**: Student or Faculty Member
- **Precondition**: Valid institutional or personal email and USN/Roll Number.
- **Main Flow**:
  1. User opens `/register`, enters full name, email, USN, role (`STUDENT` / `FACULTY`), department, section, academic year, accommodation, and password.
  2. Backend hashes password using `bcryptjs`, saves record in `public.users`, generates a 6-digit OTP, and dispatches an HTML email via `rymec.ismart12@gmail.com`.
  3. User enters OTP in `OtpOrbitVerification.tsx`; backend verifies OTP, sets `is_verified = true`, and returns a signed JWT.
- **Postcondition**: User is authenticated and redirected to `/dashboard`.

### UC-02: Reporting a Lost Item with Multimodal Input
- **Actor**: Registered User
- **Main Flow**:
  1. User navigates to `/report-lost` or `/report?type=LOST`.
  2. User uploads an image (dominant color auto-extracted via Canvas API) or uses the Voice Report Assistant.
  3. User selects campus zone on the interactive SVG map or dropdown.
  4. Backend validates fields, runs Duplicate Guard (`U15`), generates a 6-character case-sensitive `handover_code`, inserts into `public.items`, runs Match Engine (`U1`), sends confirmation email, and pushes a live alert to `ReClaimChatbot`.

### UC-03: Reporting a Found Student ID Card (Private Mode)
- **Actor**: Finder (Student/Faculty/Security)
- **Main Flow**:
  1. Finder selects Category `ID card`, Type `FOUND`, and enters the printed USN/Roll Number.
  2. Backend detects `id_roll_no`, sets `is_private = true` (concealed from public Browse), matches the USN in `public.users`, and sends a private email + in-app alert directly to the owner.

### UC-04: Submitting & Reviewing an Ownership Claim
- **Actor**: Claimant & Finder
- **Main Flow**:
  1. Claimant opens `/items/:id`, reads the finder's hidden challenge question, and submits proof.
  2. Finder reviews incoming claims on `/my-items` or `/dashboard` and clicks **Approve**.
  3. Backend generates a 6-character case-sensitive handover code, hashes it with `sha256CaseSensitive`, sets item status to `CLAIMED` in Neon DB, and emails the claimant.

### UC-05: Handover Desk QR & Case-Sensitive Code Verification
- **Actor**: Finder, Claimant, or Security Officer
- **Main Flow**:
  1. User opens `/handover`, views their QR Pass (`QRCodeSVG`) and 6-character case-sensitive code (e.g., `Ab3Kp9`).
  2. At physical meetup, the code is scanned or typed into the terminal.
  3. Backend verifies exact case-sensitive match, updates `status = 'RETURNED'` in Neon DB, awards `+20` points to finder and `+2` to claimant, and sends resolution emails.

### UC-06: One-Click "Mark Resolved" from My Items / Item Detail
- **Actor**: Item Owner or Admin
- **Main Flow**:
  1. Owner clicks **Mark resolved** on `/my-items` or **Mark Resolved (Returned)** on `/items/:id`.
  2. `PUT /api/items/:id` loads the item from Neon DB, updates `status = 'RETURNED'`, persists via `saveItemToDatabase`, logs a custody event, notifies `ReClaimChatbot`, and sends a confirmation email.

### UC-07: In-App Business Chat & Notification Bot
- **Actor**: Registered Student / Faculty
- **Main Flow**:
  1. User clicks the floating bot icon (`ReClaimChatbot`).
  2. Bot greets the user by name and USN, syncs `/api/notifications`, displays live Lost/Found/Resolved alerts, and responds to quick-action pills (**My Reports**, **Live Alerts**, **Handover QR**).

### UC-08: Masked In-App Chat with Mutual Consent
- **Actor**: Claimant & Finder
- **Main Flow**:
  1. Both parties exchange profanity-filtered messages inside `MaskedChat.tsx` without exposing phone numbers or emails.
  2. Only when both parties click **Share Contact**, backend reveals contact details.

### UC-09: Smart Watchlist & Location QR Posters
- **Actor**: Student / Admin
- **Main Flow**:
  1. Student saves keyword/category/zone alerts on `/dashboard` (`U6`).
  2. Admin generates printable campus zone QR posters (`/admin/posters`) linking to `/near/:slug` (`U9`).

### UC-10: Administrative Moderation, Hotspot Analytics & Citation Certificates
- **Actor**: Admin / Good Samaritan Finder
- **Main Flow**:
  1. Admin inspects campus loss hotspots and resolves abuse flags on `/admin`.
  2. Finders with verified returns download their official RYMEC Citation Certificate on `/certificate`.

---

## APPENDIX D: FRONTEND & BACKEND MODULE CATALOG

### D.1 Frontend Pages (`frontend/src/pages/`)
| File | Route | Primary Responsibility |
| :--- | :--- | :--- |
| `Home.tsx` | `/` | Hero showcase, live item directory, filter bar, stats strip |
| `Browse.tsx` | `/browse` | Dedicated searchable item catalog with category/location/status filters |
| `Report.tsx` | `/report` | Unified Lost/Found report wizard with voice & color extraction |
| `ReportLost.tsx` | `/report-lost` | Dedicated Lost item submission page with bot notification dispatch |
| `ReportFound.tsx` | `/report-found` | Dedicated Found item submission page with bot notification dispatch |
| `ItemDetail.tsx` | `/items/:id` | Full metadata, match ring, custody log, challenge claim form, owner QR & Mark Resolved |
| `MyItems.tsx` | `/my-items` | User's reports (`All`/`Active`/`Resolved`), Mark Resolved / Reopen, incoming & submitted claims |
| `Handover.tsx` | `/handover` | Handover Desk displaying QR Passes + 6-char case-sensitive codes & verification terminal |
| `Dashboard.tsx` | `/dashboard` | 7-tab user hub (Reports, My Claims, Incoming, Watchlist, Points, Notifications, Settings) |
| `NearLocation.tsx` | `/near/:slug` | Campus zone landing page for QR posters |
| `Leaderboard.tsx` | `/leaderboard` | Good Samaritan rankings and badges |
| `Certificate.tsx` | `/certificate` | Printable institutional Citation of Honor |
| `AdminDashboard.tsx` | `/admin` | Hotspot charts, user directory, abuse resolution, audit logs |
| `AdminPosters.tsx` | `/admin/posters` | Printable campus zone QR poster generator |
| `Login.tsx` / `Register.tsx` | `/login`, `/register` | Liquid Glass auth with password & email OTP flows |

### D.2 Backend Modules (`backend/`)
| File | Responsibility |
| :--- | :--- |
| `server.js` | Express app configuration, CORS, JSON limits, route mounting, `/api/health` |
| `lib/db.js` | Neon PostgreSQL pool, user/item mapping, `verifyHandover`, `generateCaseSensitiveCode`, `sha256CaseSensitive` |
| `lib/matching.js` | Pure Explainable Smart Match Engine (`scoreMatch`) |
| `lib/duplicateGuard.js` | Rate limiting, duplicate similarity guard, fraud claim threshold |
| `lib/mailer.js` | HTML email builder wrapping `emailService.sendEmailNotification` |
| `services/emailService.js` | Nodemailer Gmail SMTP transporter (`rymec.ismart12@gmail.com`) & OTP template |
| `middleware/auth.js` | Async JWT verification bound to Neon DB user lookup |
| `routes/*.js` | REST controllers for `auth`, `items`, `claims`, `handover`, `chat`, `notifications`, `watchlist`, `leaderboard`, `admin`, `maintenance` |

---

## APPENDIX E: COMPREHENSIVE 25-CASE TEST MATRIX

| ID | Category | Test Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **T01** | Unit | Match Engine exact category + color + spot + text | Score `>= 90` | **PASS** |
| **T02** | Unit | Match Engine category only | Score `< 50` (no false match) | **PASS** |
| **T03** | Unit | Found date before lost date by `> 1` day | `-20` penalty applied | **PASS** |
| **T04** | Unit | Color synonym (`silver` vs `grey`) | `+15` synonym score | **PASS** |
| **T05** | Unit | Null/undefined descriptions | No runtime crash | **PASS** |
| **T06** | Unit | Same parent campus zone | `+10` proximity score | **PASS** |
| **T07** | Unit | Identical title & description tokens | `+15` text score | **PASS** |
| **T08** | Unit | Disjoint items | Score `0`, empty reasons | **PASS** |
| **T09** | Auth | Register new student with valid email & USN | User saved in Neon DB + OTP sent | **PASS** |
| **T10** | Auth | Login & refresh browser as ID 16 or ID 19 | Correct user stays logged in (no Akshay mismatch) | **PASS** |
| **T11** | Auth | Protected endpoint without JWT | HTTP `401 Unauthorized` | **PASS** |
| **T12** | Items | Report Lost item and refresh browser | Item persists in Neon DB & displays on reload | **PASS** |
| **T13** | Items | Report Found item with missing description | Friendly `400` validation error | **PASS** |
| **T14** | Items | Duplicate report in same category | HTTP `409` Duplicate Warning | **PASS** |
| **T15** | Items | Found ID card with target USN | `is_private = true`, hidden from Browse, private alert sent | **PASS** |
| **T16** | Items | Click `Mark resolved` in `/my-items` | `PUT /api/items/:id` updates Neon DB to `RETURNED` + email | **PASS** |
| **T17** | Items | Click `Reopen` on resolved report | Status returns to `OPEN` in Neon DB | **PASS** |
| **T18** | Handover | Open `/handover` while signed in | Displays `QRCodeSVG` + 6-char case-sensitive code | **PASS** |
| **T19** | Handover | Enter wrong-case 6-char code (e.g., `ab3kp9` for `Ab3Kp9`) | Rejected (strictly case-sensitive) | **PASS** |
| **T20** | Handover | Enter exact case-sensitive code or scan QR payload | Item marked `RETURNED`, +20 pts awarded, email sent | **PASS** |
| **T21** | Claims | Submit claim & approve by finder | Generates 6-char case-sensitive code + emails claimant | **PASS** |
| **T22** | Email | Submit Lost, Found, or Resolved action | HTML email dispatched via `rymec.ismart12@gmail.com` | **PASS** |
| **T23** | Bot | Submit Lost/Found/Resolved while logged in | `ReClaimChatbot` displays live notification & badge | **PASS** |
| **T24** | Cloud | `GET https://rymec-reclaim-it.vercel.app/api/health` | HTTP `200 OK`, `"status": "ONLINE"` | **PASS** |
| **T25** | Cloud | `GET https://rymec-reclaim-it.vercel.app/handover` | HTTP `200 OK` SPA route served cleanly | **PASS** |

---

## APPENDIX F: VIVA-VOCE & MENTOR PRESENTATION Q&A

**Q1. Why did you choose Vercel Serverless Functions + Neon PostgreSQL over a traditional single-server deployment?**  
A: Vercel provides global Edge CDN caching for the React/Vite bundle and zero-config Node.js Serverless Functions (`api/index.js`), while Neon provides serverless connection-pooled PostgreSQL with instant branching and zero idle cost.

**Q2. How does your Explainable Smart Match Engine differ from black-box AI matching?**  
A: Every match score (`0–100%`) is deterministically computed from five auditable factors (category, color/synonyms, campus zone proximity, token overlap, and timeline plausibility) and returns explicit `reasons` strings so students and security staff know *why* two items were paired.

**Q3. How do you prevent someone from guessing a handover code or falsifying a claim?**  
A: Handover codes are 6-character mixed-case alphanumeric tokens (`54^6` ≈ 24.8 billion combinations), hashed with case-sensitive SHA-256 (`sha256CaseSensitive`), and paired with a hidden-detail challenge question (`U4`) and rate-limited duplicate/fraud guards (`U15`).

**Q4. Why do items never disappear on page refresh in your serverless deployment?**  
A: Every item read (`GET /api/items`, `GET /api/items/:id`) and status mutation (`POST`, `PUT`, `DELETE`, `POST /api/handover/verify`) synchronizes directly with `public.items` in Neon PostgreSQL rather than relying solely on ephemeral container memory.

**Q5. How are student privacy and ID cards protected?**  
A: Found ID cards with a roll number are automatically flagged `is_private = true`, excluded from public search/browse endpoints, and routed privately to the matched student's email and notification inbox. User contact details in claim chats remain masked until both parties grant mutual consent.

**Q6. How do notifications reach students reliably?**  
A: Every Lost, Found, Claim, and Resolved event awaits HTML email dispatch via Gmail SMTP (`rymec.ismart12@gmail.com`) before completing the serverless response, and updates the in-app **Business Chat Bot** (`ReClaimChatbot`) in real time.
