# MarketLens AI — AI Marketing & Growth Command Center

**Live Application:** https://marketlens-ai-pi.vercel.app

**MarketLens AI** is a full-stack, hyperlocal AI Marketing & Growth Command Center built for Indian small and medium businesses (SMBs) to move from brand positioning to publish-ready 9:16 UGC Reels, multi-channel campaign execution, deterministic What-If ROI modeling, and funnel diagnostics in a single closed loop.

---

## Problem

Indian SMBs—specialty cafés, ethnic handloom boutiques, functional fitness studios, salons, and local D2C brands—face three compounding growth blockers:

1. **Prohibitive UGC Reel Production Cost**: Hiring freelance videographers, scriptwriters, and editors for high-retention vertical Reels routinely costs ₹15,000–₹40,000/month, pricing out neighborhood businesses operating on ₹8,000–₹20,000 monthly ad budgets.
2. **Generic One-Shot AI Ad Waste**: Copy-pasting generic prompts into chat tools produces bland copy detached from local buyer psychology, neighborhood cues, and vernacular language preferences (`English`, `Hinglish`, `हिंदी`, `मराठी`)—leading to weak 0–3 second hook retention and wasted Meta/Instagram ad spend.
3. **Fragmented Planning, Analytics & Unit-Economics Blindness**: Founders juggle disconnected spreadsheets, caption notes, and ad dashboards with zero closed feedback loop tying funnel drop-offs and break-even economics back into creative iteration.

---

## Chosen Vertical

**Industries — Business Growth, Workflow Automation, Business Analytics & Intelligent Decision-Making**

MarketLens AI targets hyperlocal Indian SMB growth operations across three realistic, pre-calibrated Pune verticals—**Katha Coffee Roasters** (Specialty Café, Koregaon Park, ₹8,000/mo), **KalaVastra Handloom Studio** (Ethnic Boutique, FC Road, ₹15,000/mo), and **ApexFit Functional Studio** (Fitness Studio, Baner, ₹12,000/mo)—unifying brand intelligence, human-in-the-loop vertical video production, ₹ budget allocation, and deterministic ROI coaching inside one accessible workspace.

---

## Solution

MarketLens AI delivers a 4-module closed growth loop synced to a live Business Profile, global 4-language switcher (`EN` | `Hinglish` | `हिंदी` | `मराठी`), and 1-click **Export Full Growth Report (.md)**:

1. **Brand DNA Hub (Tab 1)**: Captures business profile details, local hero offer, monthly ₹ budget, and up to 5 locally compressed product images (PNG/JPEG/WebP, max 2 MB each). Synthesizes a structured Brand DNA blueprint (Positioning, Tone of Voice, 3 Buyer Pain Points, Core USP, 3-Hex Color Palette, and Best Local Posting Times) with instant preset switching across all 3 Indian SMB verticals.
2. **Human-in-the-Loop UGC Reel Studio (Tab 2)**: Generates 3 scored viral hooks (*Curiosity*, *Pain Point*, *Local Offer*) and 2 timed scripts (*Founder Story*, *Fast Product Demo*) with inline scene editing, voice tone & visual theme controls, and two zero-API production modes:
   - **9:16 Smart Fit Video Renderer**: 100% browser-based HTML5 Canvas (`540×960` @ 30fps) + `MediaRecorder` `.webm` exporter with `Auto Smart Fit`, `Fill Frame`, and `Fit + Blur` aspect-ratio framing, 48px safe text margins, Web Speech API voiceover preview, and 1-click **Variant B A/B Hook Export**.
   - **Teleprompter & Smartphone Shoot Guide**: Auto-scrolling teleprompter with 3-2-1 countdown, mirror toggle, speed/font controls, and shot-by-shot camera angle checklist.
3. **Campaign Planner & ₹ Budget Allocator (Tab 3)**: Generates 7-day Launch Sprint or 14-day Festive Push multi-channel schedules (`Instagram Reel`, `WhatsApp`, `Google Business`, `Local Offer`) with 1-click copy buttons, an auto-normalized 100% 4-slider ₹ budget allocator with deterministic Reach/Clicks/Leads/CPL projections, Markdown brief export, and a direct **`Build in UGC Studio →`** handoff on every Reel day card.
4. **Campaign Analytics, What-If ROI Simulator & AI Growth Coach (Tab 4)**: Tracks Hook A vs Hook B campaign performance via 1-click sample data, manual quick-add entries, or strictly validated CSV upload/download. Renders deterministic KPI cards (Spend, Revenue, ROAS, CPL/CAC + Conversion Rate), interactive Recharts visualizations (Conversion Funnel, Hook A vs B Comparison, Daily Spend vs Revenue), an interactive **What-If Growth & Break-Even Simulator** (Monthly Ad Spend, Hook CTR/Retention Lift %, Average Order Value, Profit Margin % → Projected ROAS, CPL, Net Profit & Break-Even Orders), and Gemini-powered **AI Growth Diagnostics** with a **`Fix Weak Hook in UGC Studio →`** button that closes the loop directly back into Tab 2.
5. **1-Click Full Executive Growth Report (`.md`)**: Available from the persistent Sidebar, compiling Brand DNA, selected UGC Hook & Timed Script, Campaign Sprint Schedule, Deterministic KPI Scorecard, and AI Growth Coach Action Plan into a clean, XSS-sanitized Markdown report.

### Closed-Loop Growth Architecture

```text
+-----------------------+       Brand DNA + Palette        +----------------------------+
|  Tab 1: Brand DNA Hub | -------------------------------> |  Tab 2: UGC Reel Studio    |
|  3 Pune SMB Presets   |                                  |  3 Scored Hooks + 2 Scripts|
|  & Visual Asset Store | <---- Global Language (4x) ----> |  9:16 Canvas WebM & A/B    |
+-----------+-----------+                                  +-------------+--------------+
            |                                                            ^
            | Budget & Goal Sync                      Build in UGC Studio|  Fix Weak Hook
            v                                                            |  in UGC Studio
+-----------+---------------+      7/14-Day Sprint         +-------------+--------------+
| Tab 3: Campaign Planner   | ---------------------------> | Tab 4: Campaign Analytics  |
| 100% Auto-Normalized ₹    |                              | Deterministic KPIs + CSV   |
| Allocator & Daily Cards   |                              | What-If Simulator + Coach  |
+---------------------------+                              +-------------+--------------+
                                                                         |
                          +----------------------------------------------+
                          v
          [ 1-Click Export Full Growth Report (.md) ]
```

### Problem-to-Module Traceability

| Indian SMB Pain Point | MarketLens AI Module | Deterministic / Technical Safeguard |
| :--- | :--- | :--- |
| Expensive external video shoots | Tab 2: 9:16 Canvas + `MediaRecorder` + Teleprompter | Zero external video API cost; `Auto Smart Fit` prevents aspect distortion |
| Weak 0–3s hooks & generic English copy | Tab 1 Brand DNA + Tab 2 Scored Hooks + 4-Language Switch | `EN` / `Hinglish` / `हिंदी` / `मराठी` support with 3-model Gemini fallback |
| Unbalanced ad spend on tight ₹ budgets | Tab 3: Auto-Normalized 100% ₹ Budget Allocator | Pure TypeScript math (`src/utils/budget.ts`) with exact 100% sum invariant |
| Blindness to profitability & break-even | Tab 4: What-If Growth & Break-Even Simulator | Pure TypeScript engine (`src/utils/simulator.ts`) guarded against ÷0 / `NaN` |
| Disconnected analytics & creative fixes | Cross-Tab Handoff (`ugcHandoff`) + Full `.md` Report Export | Atomic `triggerId` handoff + XSS-sanitized executive Markdown compiler |

---

## Approach

- **Modular React + TypeScript Architecture**: Clean separation across typed domain models (`src/types.ts`), pure deterministic engines (`src/utils/analytics.ts`, `src/utils/budget.ts`, `src/utils/simulator.ts`, `src/utils/reportExporter.ts`, `src/utils/validation.ts`, `src/utils/reelRenderer.ts`), custom lifecycle hooks (`src/hooks/useDebouncedEffect.ts`, `src/hooks/useUgcPreviewEngine.ts`), service clients (`src/services/geminiService.ts`), and focused sub-components under `src/components/{brand-dna,ugc,planner,analytics}/`.
- **Resilient 3-Model Gemini Fallback Chain + Stale-Request Protection**: All AI calls run through Express `/api/*` endpoints using structured JSON `responseSchema` with automatic retry fallback (`gemini-4-hydrogen` → `gemini-3.8-flash` → `gemini-3.5-flash-lite`), a 5-minute TTL response cache with in-flight request deduplication, `AbortController` + `createRequestSequenceGuard()` race-condition protection, and localized offline fallbacks.
- **Leak-Free Browser Media Lifecycle**: Live preview `requestAnimationFrame` loops, Web Speech synthesis, `MediaRecorder` timers/tracks, and generated `.webm` Blob URLs are explicitly aborted and revoked (`URL.revokeObjectURL`) on replacement and component unmount.
- **Deterministic Financial & Security Engineering**: All KPIs, What-If break-even math, CSV formula-injection neutralization, image MIME/size limits, and Markdown XSS sanitization execute in pure, unit-tested TypeScript—never delegated to an LLM.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Backend & AI**: Node.js, Express, Google Gemini API (`@google/genai` with structured JSON `responseSchema`)
- **Data Visualization**: Recharts (Horizontal Funnel Bar Chart, Grouped Hook A/B Bar Chart, Daily Spend vs Revenue Area Chart)
- **Media & Browser APIs**: HTML5 Canvas 2D (`540×960` @ 30fps), `MediaRecorder` API (`.webm`), Web Speech API (`speechSynthesis`)
- **Testing, Quality & CI**: Vitest, Vite 8 (manual vendor chunk splitting + `React.lazy`), GitHub Actions CI (`.github/workflows/ci.yml`), Vercel Security Headers (`vercel.json`)

---

## Engineering Benchmarks

- **Automated Testing**: **9 Vitest test suites / 83 deterministic passing tests** (`analytics`, `budget`, `simulator`, `reportExporter`, `validation`, `videoRenderer`, `workflow`, `demoPresets`, `geminiService`) executing in ~2.5s.
- **Bundle & Code-Splitting**: All 4 workspace tabs are lazy-loaded via `React.lazy` + `Suspense`, keeping the initial entry bundle at **127.68 kB (39.15 kB gzip)** with **zero Vite warnings** and every production JS chunk strictly under **500 kB**:
  - `index.js`: 127.68 kB (39.15 kB gzip)
  - `BrandDnaHub`: 35.12 kB (6.77 kB gzip)
  - `CampaignPlanner`: 28.18 kB (5.81 kB gzip)
  - `CampaignAnalytics`: 67.25 kB (11.95 kB gzip)
  - `UgcReelStudio`: 76.22 kB (17.08 kB gzip)
  - `vendor-icons`: 13.25 kB | `vendor-react`: 394.88 kB | `vendor-charts`: 494.81 kB
- **Security & Accessibility**: Zero hardcoded secrets, zero `dangerouslySetInnerHTML`/`eval`/`new Function`, strict CSP & security headers in `vercel.json`, skip-navigation link, ARIA tablist/dialog/radiogroup semantics, and `focus-visible` keyboard focus rings throughout.

---

## Assumptions

- **Browser MediaRecorder Support**: Client-side `.webm` video rendering relies on `HTMLCanvasElement.captureStream` and `MediaRecorder` (supported in modern Chromium, Firefox, and Edge browsers); browsers without `MediaRecorder` gracefully show an actionable notice while keeping live Canvas preview and Teleprompter Shoot Mode fully functional.
- **API Key Availability & Offline Resilience**: Live Gemini synthesis uses `GEMINI_API_KEY` (server-side in `.env` / AI Studio Secrets / Vercel Environment Variables). If the key is absent or rate-limited, MarketLens AI falls back automatically to rich, vertical-specific local data without breaking user flows.
- **Currency & Hyperlocal Benchmarks**: Funnel conversion rates, CPM/CPL heuristics, and break-even defaults are calibrated for Indian Tier-1/Tier-2 local SMB Instagram Reels and WhatsApp commerce benchmarks priced in Indian Rupees (`₹`).

---

## Local Setup & Verification

```bash
# 1. Install dependencies (uses .npmrc legacy-peer-deps=true)
npm install

# 2. Configure environment variables
cp .env.example .env
# Add your GEMINI_API_KEY in .env

# 3. Run the full verification pipeline (Typecheck + 83 Unit Tests + Production Build)
npm run verify

# 4. Start the full-stack development server on http://localhost:3000
npm run dev
```
