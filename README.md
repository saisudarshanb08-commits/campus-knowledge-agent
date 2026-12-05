# 🎓 Campus Knowledge Agent

> **BMSCE ACM Student Chapter — Neural Nexus 10-Hour Hackathon (5 December 2026)**  
> **Track 01:** AI, Agentic Systems & Intelligent Automation

A grounded, zero-hallucination campus policy and academic assistant that answers student questions **strictly from verified college documents** with verbatim source citations, confidence guardrails, closest-related fallback sections, multilanguage responses, and custom document uploads.

🌐 **Live Public Demo:** [https://campus-knowledge-agent.web.app](https://campus-knowledge-agent.web.app)  
📦 **GitHub Repository:** [https://github.com/saisudarshanb08-commits/campus-knowledge-agent](https://github.com/saisudarshanb08-commits/campus-knowledge-agent)

---

## ✨ Key Features

- **Strict Grounded RAG (`Strict Docs Only` vs. `Guided Summary`):** Answers queries using only uploaded or preloaded campus documents—never fabricating policies.
- **Verbatim Evidence & Citations:** Displays exact quoted snippets, document titles, and section numbers alongside every verified answer.
- **Zero-Hallucination "Not Found" Guardrail:** Explicitly flags out-of-scope queries (e.g., Wi-Fi passwords or hostel pet rules) as **Not Found in Docs** while surfacing **Closest Related Sections** so students still get helpful context.
- **Multi-Language Support:** Instant responses in **English, Kannada, Hindi, and Telugu** grounded in English source documents.
- **Dynamic Document Ingestion:** Upload custom `.txt`, `.md`, or `.json` campus circulars directly in the browser with instant chunking and `localStorage` persistence.
- **Clickable Follow-Up Exploration:** Auto-generates contextual follow-up questions to drill deeper into attendance rules, exam condonation, hostel curfews, and library fines.
- **Resilient Inference Pipeline:** Automatic retry and fallback across Gemini models (`gemini-3.5-flash-lite` → `gemini-2.5-flash-lite` → `gemini-3-flash-preview`) to prevent traffic-spike interruptions during live usage.

---

## 🏗️ System Architecture

```text
┌───────────────────────────┐     ┌────────────────────────────────────┐
│  Campus Knowledge Base    │     │  User Query & Controls             │
│  • Preloaded BMSCE Docs   │     │  • Question + Category Filter      │
│  • Uploaded Circulars     │     │  • Language (EN / KN / HI / TE)    │
│  (Client localStorage)    │     │  • Strict Docs / Guided Summary    │
└─────────────┬─────────────┘     └─────────────────┬──────────────────┘
              │                                     │
              ▼                                     ▼
┌──────────────────────────────────────────────────────────────────────┐
│  Client-Side Chunking & Context Retrieval Engine (React + Vite)      │
│  • Filters documents by selected category                            │
│  • Extracts relevant policy chunks & metadata                        │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│  Google Gemini API (@google/genai SDK)                               │
│  • Primary: gemini-3.5-flash-lite (with auto-retry & fallback)       │
│  • Enforces Strict Grounding System Prompt + Structured JSON Schema  │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│  Structured Grounded Response UI (Neo-Brutalist / Positivus Theme)   │
│  1. Verified Answer Card (or "Not Found in Docs" Alert)              │
│  2. Supporting Verbatim Snippet Cards (Doc Title + Section + Quote)  │
│  3. Expandable "Closest Related Sections" Accordion                  │
│  4. Clickable Follow-Up Question Chips                               │
└──────────────────────────────────────────────────────────────────────┘
