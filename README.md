# RYMEC ReClaim-iT: Campus Lost & Found Portal
> **Veerasaiva Vidyavardhaka Sangha's**  
> **Rao Bahadur Y. Mahabaleswarappa Engineering College (RYMEC), Ballari**  
> *Affiliated to Visvesvaraya Technological University (VTU), Belagavi | Approved by AICTE, New Delhi | Accredited by NAAC with 'A+' Grade*
---

## 🌐 Live Production Website
[![Live Website](https://img.shields.io/badge/Live%20Website-rymec--reclaim--it.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://rymec-reclaim-it.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-RYMEC__ReClaim--iT__Portal-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Siddharthpc0925/RYMEC_ReClaim-iT_Portal)

### 🔗 **Live Website URL**: [https://rymec-reclaim-it.vercel.app](https://rymec-reclaim-it.vercel.app)
### 📦 **GitHub Repository**: [https://github.com/Siddharthpc0925/RYMEC_ReClaim-iT_Portal.git](https://github.com/Siddharthpc0925/RYMEC_ReClaim-iT_Portal.git)

The official live cloud deployment of **RYMEC ReClaim-iT** is hosted 24/7 on **Vercel**:
👉 **[Access RYMEC ReClaim-iT Live Portal](https://rymec-reclaim-it.vercel.app)**

---

## 🎯 Problem Statement & Mission
On most college campuses, lost phones, student ID cards, wallets, and calculators are communicated through informal WhatsApp messages or paper notices. These posts get buried within hours, lack essential details or photos, cannot be searched, reveal personal phone numbers to strangers, and provide zero verification of ownership before handing over items.

**RYMEC ReClaim-iT** solves this by providing a unified, secure campus recovery portal that:
1. Lets students report Lost/Found items through a structured form with automated colour detection and campus map picking.
2. Automatically pairs Lost and Found reports using an **Explainable Smart Match Engine** that details why items match.
3. Protects ownership through a **Hidden-Detail Challenge Question**, **QR Code Passes**, and a cryptographic **6-Character Case-Sensitive Handover Code**.
4. Safeguards student privacy with **Masked In-App Chat** and **Instant Private ID-Card Notifications**.
5. Gives college administration deep **Prevention Insights & Hotspot Heatmaps** to prevent campus losses.
6. Delivers real-time **Gmail SMTP Email Alerts** (`rymec.ismart12@gmail.com`) and **In-App Business Chat Bot Notifications** for every Lost, Found, Claim, and Resolved report.

---

## 📐 System Architecture & Workflow Block Diagrams

### 1. High-Level System Architecture Block Diagram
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

---

### 2. Step-by-Step User Authentication & OTP Verification Block Diagram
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

---

### 3. Step-by-Step Lost & Found Reporting, Duplicate Guard & Smart Match Engine Block Diagram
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

---

### 4. Step-by-Step Claim Verification, Handover Desk QR & Mark Resolved Block Diagram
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

---

### 5. In-App Business Chat & Notification Bot Block Diagram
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

---

### 6. Institutional ID-Card Instant Notification & Privacy Block Diagram
```mermaid
flowchart TD
    subgraph FoundFlow["Found ID-Card Ingestion"]
        F1["Finder enters Found Item: Category = 'ID card'"] --> F2["Target USN / Roll No Extracted"]
        F2 --> F3{"Student Profile Exists in Neon DB?"}
    end

    subgraph PrivacyAction["Privacy & Concealment Engine (U2)"]
        F3 -->|Yes| P1["Mark Report as PRIVATE<br>(Hidden from Public Directory & Search)"]
        F3 -->|No| P2["Route to Campus Security Desk for Safe Custody"]
        P1 --> P3["Instant Private Notification dispatched to Student"]
        P3 --> P4["Private Direct Claim Route Generated"]
    end

    subgraph Resolution["Direct Student Retrieval"]
        P4 --> R1["Student Enters Secret Proof / Handover PIN"]
        R1 --> R2["Direct Handover without Public Exposure of USN/Name"]
    end
```

---

### 7. Database Entity-Relationship Block Diagram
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

---

### 8. Vercel Serverless Deployment & Production Request Flow Block Diagram
```mermaid
flowchart LR
    User["🌐 Student Browser<br>(https://rymec-reclaim-it.vercel.app)"] -->|Static Assets & SPA Routes| CDN["⚡ Vercel Edge CDN<br>(frontend/dist)"]
    User -->|/api/* Requests| Rewrites["🔀 vercel.json Rewrites<br>(/api/* -> /api/index)"]
    Rewrites --> Fn["⚙️ Vercel Serverless Function<br>(api/index.js -> backend/server.js)"]
    Fn <-->|SSL Pooled Connection| Neon[("🗄️ Neon PostgreSQL<br>(DATABASE_URL)")]
    Fn -->|Nodemailer TLS| Gmail["📧 Gmail SMTP Gateway<br>(rymec.ismart12@gmail.com)"]
```

---

## 💎 Liquid Glass iOS Design System
The entire portal is built with an Apple-like Liquid Glass interface:
- **Translucent Refractive Layers**: `backdrop-filter: blur(24px) saturate(180%) brightness(1.05)` with specular borders and inner highlights.
- **Dynamic Colored Mesh Background**: 5 large color blobs (indigo, violet, cyan, pink, amber) drifting with smooth CSS keyframes, blended over the official aerial view of the RYMEC campus (`/images/rymec-campus.png`).
- **Status Colors**: Lost (Rose `#f43f5e`), Found (Emerald `#10b981`), Matched (Amber `#f59e0b`), Claimed (Sky `#0284c7`), Returned (Violet `#8b5cf6`).
- **Interactive SVG Campus Map**: 10 distinct RYMEC campus zones (Library, Canteen, Main Gate, Bus Bay, Mechanical Block, Electrical Block, CS & IT Labs, Auditorium, Sports Ground, Hostel Block).
- **Light & Dark Mode**: Persistent theme toggle with seamless contrast adjustment.

---

## 🚀 Quick Start & Launch

### Prerequisites
- Node.js (v18+)

### Running Preview Services
To start both the Backend API (port 5000) and the Frontend Live Preview (port 5173) simultaneously:

```bash
# Using root preview script
npm run dev

# Or directly on Windows
start.bat
```

Open your browser at: **`http://localhost:5173`**

### Running Unit Tests
To verify the pure Explainable Match Engine:
```bash
npm run test
```

---

## 🛡️ Authentication & Account Settings
- **Email-Based Sign-In**: Login using your College or Personal Email ID (`student@rymec.edu.in` or `your.name@gmail.com`).
- **Real OTP Email Verification**: 6-digit authentication codes dispatched directly from `rymec.ismart12@gmail.com`.
- **Institutional Roles**: Distinct academic workflows for **Student** and **Faculty Member**.
- **Accommodation Profiling**: Categorized into **Day Scholar**, **PG**, or **Hostel**.
- **Academic Department Selection**: Computer Science, ECE, EEE, Mechanical, Civil, ISE, and AI & ML.
- **Account Settings in Dashboard**:
  - Live profile information management (Legal Name, Department, Section, Academic Year, Accommodation).
  - Security & Password change portal with bcrypt cryptographic hashing.
  - Direct Grievance & Helpdesk escalation to `rymec.ismart12@gmail.com`.

---

## 📋 Complete Feature-to-File Checklist

### Core Features (C1 – C9)
- **C1: Register / Login / Logout**: `backend/routes/auth.js`, `frontend/src/pages/Login.tsx`, `frontend/src/pages/Register.tsx`, `frontend/src/context/AuthContext.tsx`
- **C2: Structured Report Form**: `frontend/src/pages/Report.tsx`, `backend/routes/items.js`
- **C3: Browse & Search with Status Badges**: `frontend/src/pages/Browse.tsx`, `frontend/src/components/items/ItemCard.tsx`
- **C4: Item Detail & Timeline**: `frontend/src/pages/ItemDetail.tsx`, `backend/lib/db.js`
- **C5: Status Lifecycle**: `backend/routes/items.js`, `backend/routes/handover.js`
- **C6: My Dashboard (7 Tabs including Account Settings)**: `frontend/src/pages/Dashboard.tsx`
- **C7: Real-Time Email Notifications & Business Chat Bot**: `backend/lib/mailer.js`, `backend/services/emailService.js`, `backend/routes/notifications.js`, `frontend/src/components/chatbot/ReClaimChatbot.tsx`, `frontend/src/components/layout/Navbar.tsx`
- **C8: Admin Dashboard**: `frontend/src/pages/AdminDashboard.tsx`, `backend/routes/admin.js`
- **C9: Glass Skeletons, Toasts & 404**: `frontend/src/context/ToastContext.tsx`, `frontend/src/pages/NotFound.tsx`, `frontend/src/index.css`

### The 18 Unique Features (U1 – U18)
- **U1: Explainable Smart Match Engine**: `backend/lib/matching.js`, `backend/tests/matching.test.js`, `frontend/src/components/items/MatchRing.tsx`
- **U2: ID-Card Instant Notify**: `backend/routes/items.js`, `frontend/src/pages/Report.tsx`
- **U3: Handover QR Pass, 6-Char Case-Sensitive Code & Custody Log**: `backend/lib/db.js`, `backend/routes/handover.js`, `frontend/src/pages/Handover.tsx`
- **U4: Hidden-Detail Challenge Question**: `backend/lib/db.js` (`levenshteinDistance`), `frontend/src/pages/ItemDetail.tsx`, `frontend/src/pages/Dashboard.tsx`
- **U5: Masked In-App Chat**: `backend/routes/chat.js`, `frontend/src/components/chat/MaskedChat.tsx`
- **U6: Smart Watchlist (Saved Alerts)**: `backend/routes/watchlist.js`, `frontend/src/pages/Dashboard.tsx`
- **U7: Photo-First Canvas Dominant Colour**: `frontend/src/lib/colorExtractor.ts`, `frontend/src/pages/Report.tsx`
- **U8: Voice Report Assistant**: `frontend/src/lib/voiceParser.ts`, `frontend/src/pages/Report.tsx`
- **U9: Location QR Posters & /near route**: `frontend/src/pages/NearLocation.tsx`, `frontend/src/pages/AdminPosters.tsx`
- **U10: Interactive Campus Map & Heatmap**: `frontend/src/components/campus/CampusMapSvg.tsx`, `frontend/src/pages/AdminDashboard.tsx`
- **U11: Prevention Insights Dashboard**: `backend/routes/admin.js`, `frontend/src/pages/AdminDashboard.tsx`
- **U12: Trust Score, Points, Badges & Citation Certificate**: `backend/routes/leaderboard.js`, `frontend/src/pages/Leaderboard.tsx`, `frontend/src/pages/Certificate.tsx`
- **U13: WhatsApp-Friendly Share Cards**: `frontend/src/components/items/ShareModal.tsx`
- **U14: Anonymous Drop-Off Mode**: `backend/routes/items.js`, `frontend/src/pages/Report.tsx`
- **U15: Duplicate & Fraud Guard**: `backend/lib/duplicateGuard.js`, `backend/routes/claims.js`
- **U16: Auto-Expiry, Reminders & Donation**: `backend/routes/maintenance.js`, `frontend/src/pages/AdminDashboard.tsx`
- **U17: Installable PWA with Push**: `frontend/public/manifest.json`, `frontend/public/sw.js`, `frontend/public/offline.html`
- **U18: Liquid Glass Interface**: `frontend/src/index.css`, `frontend/tailwind.config.js`, `frontend/src/components/layout/LiquidBackground.tsx`

---

## 🏛️ Comprehensive Documentation
Detailed project documentation is available in the `/docs` directory:
- [Multidisciplinary CSE Journal Paper (8–10 Pages) (`docs/JOURNAL_PAPER.md`)](./docs/JOURNAL_PAPER.md)
- [Complete Project Report (~60 Pages) (`docs/PROJECT_REPORT.md`)](./docs/PROJECT_REPORT.md)
- [Database ER Diagram (`docs/ER_DIAGRAM.md`)](./docs/ER_DIAGRAM.md)
- [Use Cases & Walkthroughs (`docs/USE_CASES.md`)](./docs/USE_CASES.md)
- [Data Flow Diagrams (`docs/DATA_FLOW.md`)](./docs/DATA_FLOW.md)
- [Test Cases Matrix (`docs/TEST_CASES.md`)](./docs/TEST_CASES.md)

---

## 👥 Project Team & Contributors
This project was architected, engineered, and evaluated by final-year students of the **Department of Computer Science & Engineering**, **Rao Bahadur Y. Mahabaleswarappa Engineering College (RYMEC)**, Ballari.

| Contributor | GitHub Profile | Role & Primary Responsibilities | Institutional Department |
| :--- | :--- | :--- | :--- |
| <img src="https://github.com/karthikhkarthik92-art.png" width="48" height="48" style="border-radius:50%"/> <br> **Karthik H** | [@karthikhkarthik92-art](https://github.com/karthikhkarthik92-art) | **Core Contributor — Algorithmic Match Engine & Custody Architecture** <br> • Pure explainable scoring engine (`lib/matching.ts`) <br> • 6-Digit SHA-256 handover verification & QR lifecycle <br> • Custody timeline & custody events logging | Computer Science & Engineering, RYMEC |
| <img src="https://github.com/akash-gouda.png" width="48" height="48" style="border-radius:50%"/> <br> **Akash Gouda** | [@akash-gouda](https://github.com/akash-gouda) | **Core Contributor — Full-Stack Integration & Database Services** <br> • Express REST APIs & Supabase PostgreSQL integration <br> • Private ID-card instant resolution & masking <br> • Watchlist triggers & notification services | Computer Science & Engineering, RYMEC |
| <img src="https://github.com/siddharthpc0925.png" width="48" height="48" style="border-radius:50%"/> <br> **Siddharth P C** | [@siddharthpc0925](https://github.com/siddharthpc0925) | **Core Contributor — UI/UX Design & Liquid Glass Components** <br> • Apple iOS Liquid Glass UI system & animations <br> • Pebble pill filters, responsive item directory & cards <br> • Photo dominant color extractor & canvas quantization | Computer Science & Engineering, RYMEC |
| <img src="https://github.com/veereshmugali89-bit.png" width="48" height="48" style="border-radius:50%"/> <br> **Veeresh Mugali** | [@veereshmugali89-bit](https://github.com/veereshmugali89-bit) | **Core Contributor — Verification, QA & Security Desk Portal** <br> • Security desk handover verification & admin core <br> • Hidden-detail challenge question & Levenshtein matching <br> • End-to-end testing, role guards & abuse reporting | Computer Science & Engineering, RYMEC |

---

### 🏛️ Institutional Credit & Governance
**Rao Bahadur Y. Mahabaleswarappa Engineering College (RYMEC)**  
*Affiliated to Visvesvaraya Technological University (VTU), Belagavi • Approved by AICTE, New Delhi • Accredited by NAAC with 'A+' Grade*  
**Campus:** Cantonment, Ballari — 583 104, Karnataka, India  
**Parent Management:** Veerasaiva Vidyavardhaka Sangha, Ballari (Estd. 1916 / College Estd. 1980)  
**Official Email Gateway:** `rymec.ismart12@gmail.com`
