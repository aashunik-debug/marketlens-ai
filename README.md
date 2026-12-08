# MarketLens AI — AI Marketing & Growth Command Center


Markdown
**Live Application:** https://your-actual-url.vercel.app

**MarketLens AI** is a full-stack, hyperlocal AI Marketing & Growth Command Center built for Indian small and medium businesses (SMBs) to move from brand positioning to publish-ready 9:16 UGC Reels, multi-channel campaign execution, and ROI-driven funnel coaching in a single closed loop.

---

## Problem

Indian SMBs—specialty cafés, neighborhood boutiques, fitness studios, salons, and local D2C brands—face three compounding growth blockers:

1. **Prohibitive UGC Reel Production Cost**: Hiring freelance videographers, scriptwriters, and editors for high-retention vertical Reels routinely costs ₹15,000–₹40,000/month, pricing out businesses operating on ₹6,000–₹25,000 monthly marketing budgets.
2. **Generic One-Shot AI Ad Waste**: Copy-pasting generic prompts into chat tools produces bland English copy detached from local buyer psychology, neighborhood cues, and vernacular language preferences (English, Hinglish, Hindi, Marathi)—leading to weak 0–3 second hook retention and wasted Meta/Instagram ad spend.
3. **Fragmented Campaign & Analytics Tools**: Founders juggle disconnected spreadsheets, caption docs, Canva templates, and ad dashboards with zero closed feedback loop linking funnel drop-offs back to creative iteration.

---

## Chosen Vertical

**Industries — Business Growth, Workflow Automation, Business Analytics & Intelligent Decision-Making**

MarketLens AI targets hyperlocal Indian SMB growth operations by unifying brand intelligence, human-in-the-loop short-form video creation, deterministic ₹ budget planning, and ROI diagnostics inside one accessible workspace.

---

## Solution

MarketLens AI delivers a 4-module closed growth loop synced to a live Business Profile and global 4-language switcher (`EN` | `Hinglish` | `हिंदी` | `मराठी`):

1. **Brand DNA Hub (Tab 1)**: Captures business profile details, local offer, monthly ₹ budget, and up to 5 locally compressed product images (PNG/JPEG/WebP). Generates a structured Brand DNA blueprint (Positioning, Tone of Voice, 3 Buyer Pain Points, Core USP, 3-Hex Color Palette, and Best Local Posting Times) with 3 instant Indian SMB demo presets (*Katha Coffee Roasters*, *Zari & Loom Studio*, *IronPulse Fitness*).
2. **Human-in-the-Loop UGC Reel Studio (Tab 2)**: Generates 3 scored viral hooks (*Curiosity*, *Pain Point*, *Local Offer*) and 2 timed scripts (*Founder Story*, *Fast Product Demo*) with inline scene editing, voice tone & visual theme controls, and two zero-API production modes:
   - **9:16 Smart Fit Video Renderer**: 100% browser-based HTML5 Canvas (`540×960` @ 30fps) + `MediaRecorder` exporter with `Auto Smart Fit`, `Fill Frame`, and `Fit + Blur` aspect-ratio framing, 48px safe text margins, Web Speech API voiceover preview, and 1-click **Variant B A/B Hook Export**.
   - **Teleprompter & Smartphone Shoot Guide**: Auto-scrolling teleprompter with 3-2-1 countdown, mirror toggle, speed/font controls, and shot-by-shot camera angle checklist.
3. **Campaign Planner & ₹ Budget Allocator (Tab 3)**: Generates 7-day Launch Sprint or 14-day Festive Push multi-channel schedules (`Instagram Reel`, `WhatsApp`, `Google Business`, `Local Offer`) with 1-click copy buttons, an auto-normalized 100% 4-slider ₹ budget allocator with deterministic Reach/Clicks/Leads/CPL projections, Markdown brief export, and a direct **`Build in UGC Studio →`** handoff on every Reel day card.
4. **Campaign Analytics & AI Growth Coach (Tab 4)**: Tracks Hook A vs Hook B campaign performance via 1-click sample data, manual quick-add entries, or strictly validated CSV upload/download. Renders deterministic KPI cards (Spend, Revenue, ROAS, CPL/CAC + Conversion Rate), interactive Recharts visualizations (Conversion Funnel, Hook A vs B Comparison, Daily Spend vs Revenue), and Gemini-powered **AI Growth Diagnostics** with a **`Fix Weak Hook in UGC Studio →`** button that closes the loop directly back into Tab 2.

---

## Approach

- **Modular React + TypeScript Architecture**: Clean separation of concerns across typed domain models (`src/types.ts`), pure deterministic engines (`src/utils/analytics.ts`, `src/utils/budget.ts`, `src/utils/validation.ts`, `src/utils/videoRenderer.ts`), service clients (`src/services/geminiService.ts`), and per-tab UI modules (`src/components/`).
- **Resilient 3-Model Gemini Fallback Chain**: All AI calls run through server-side Express `/api/*` endpoints using structured JSON `responseSchema` with automatic retry fallback (`gemini-4-hydrogen` → `gemini-3.8-flash` → `gemini-3.5-flash-lite`) plus localized offline fallback strategies so live demos never break under rate limits.
- **Zero-Failure Browser-Side Video Assembly**: Shared `drawImageIn9x16` rendering math drives both the live `<canvas>` preview and `canvas.captureStream(30)` + `MediaRecorder` `.webm` export with automatic MIME codec detection (`vp9` → `vp8` → `webm`), eliminating external video API latency, cost, and timeouts.
- **Deterministic TypeScript Analytics Engine**: All financial KPIs, safe divide-by-zero guards, CSV formula-injection sanitization, and 100%-sum budget splits are computed deterministically in pure TypeScript—never delegated to an LLM—and verified with automated Vitest unit tests.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Backend & AI**: Node.js, Express, Google Gemini API (`@google/genai` with structured JSON `responseSchema`)
- **Data Visualization**: Recharts (Horizontal Funnel Bar Chart, Grouped Hook A/B Bar Chart, Daily Spend vs Revenue Area Chart)
- **Media & Browser APIs**: HTML5 Canvas 2D, `MediaRecorder` API (9:16 `.webm` rendering), Web Speech API (`speechSynthesis`)
- **Testing & Tooling**: Vitest, Vite 8, `tsx`, TypeScript (`tsc --noEmit`)

---

## Assumptions

- **Browser-Side Video Assembly**: Exporting `.webm` reels directly via HTML5 Canvas + `MediaRecorder` avoids paid third-party video rendering APIs, queue delays, and timeout failures during live demos; browsers without `MediaRecorder` support can still use the built-in Teleprompter & Shoot Guide.
- **Synthetic Demo Presets & Sample Results**: The 3 preloaded Indian SMB presets and 7-day Hook A vs Hook B campaign datasets use realistic local synthetic data so users and judges can explore every workflow immediately without connecting live ad accounts.
- **Production Security & API Routing**: Gemini API calls are routed through Express server-side `/api/*` endpoints reading `GEMINI_API_KEY` from environment variables (never exposed in client bundles). Production deployment should layer per-user authentication, persistent database storage, and per-tenant rate limiting in front of these API routes.

---

## Local Setup & Testing

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your Gemini API key:
```bash
cp .env.example .env
# Set GEMINI_API_KEY in .env
```

### 3. Start the Development Server
```bash
npm run dev
```
The full-stack Express + Vite app starts on `http://localhost:3000`.

### 4. Run Automated Unit Tests
```bash
npm test
```

### 5. Typecheck & Production Build
```bash
npm run lint
npm run build
```
