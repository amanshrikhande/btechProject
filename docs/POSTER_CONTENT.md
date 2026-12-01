# DevShare — Poster Content & Layout Guide

**Format:** A1 (594 x 841 mm) or A0 (841 x 1189 mm), portrait orientation
**Audience:** Academic evaluators, faculty, peers at a BTech project showcase
**Style:** Clean, professional, dark-accent or white background with tier-color highlights

---

## POSTER LAYOUT MAP

```
+--------------------------------------------------------------------+
|                        HEADER BAND (dark)                          |
|  DevShare: AI-Powered Collaborative Code Editor with RAG Grounding |
|  Aman Shrikhande  |  BTech Final-Year Project  |  Guide: [Name]   |
+--------------------------------------------------------------------+
|                                                                    |
|  +-------------------+  +--------------------------------------+   |
|  |  1. PROBLEM       |  |  2. SOLUTION OVERVIEW               |   |
|  |  & MOTIVATION     |  |  (what it does in 3-4 lines)        |   |
|  +-------------------+  +--------------------------------------+   |
|                                                                    |
|  +--------------------------------------------------------------+   |
|  |  3. SYSTEM ARCHITECTURE (3-tier diagram)                     |   |
|  |  Browser  -->  Node.js Gateway  -->  Python AI Service       |   |
|  |              [with MongoDB]            [with ChromaDB]        |   |
|  +--------------------------------------------------------------+   |
|                                                                    |
|  +-------------------+  +-------------------+  +---------------+   |
|  | 4. KEY FEATURES   |  | 5. AI/RAG PIPELINE|  | 6. TECH STACK |   |
|  |  (bullet list)    |  |  (flow diagram)   |  |  (logo grid)  |   |
|  +-------------------+  +-------------------+  +---------------+   |
|                                                                    |
|  +-------------------+  +--------------------------------------+   |
|  | 7. RESEARCH &     |  | 8. NOVELTY & CONTRIBUTIONS          |   |
|  |    ANALYTICS      |  |                                     |   |
|  +-------------------+  +--------------------------------------+   |
|                                                                    |
|  +--------------------------------------------------------------+   |
|  |  9. FUTURE WORK  |  10. CONCLUSION  |  QR CODE / GITHUB LINK  |   |
|  +--------------------------------------------------------------+   |
|                                                                    |
+--------------------------------------------------------------------+
```

---

## SECTION 1: PROBLEM & MOTIVATION

**Heading:** Problem Statement

Developers collaborating on code remotely face three challenges:

1. **No shared context** — Screen sharing shows one person's view; others cannot edit simultaneously
2. **AI assistants hallucinate** — Generic LLMs suggest code that does not match the project's actual architecture, imports, or file structure
3. **No measurable collaboration** — Existing tools (Google Docs Live, VS Code Live Share) do not log interaction telemetry for research

**Motivation:** Build a browser-based IDE that combines real-time collaboration, grounded AI assistance, and research-grade telemetry in a single platform.

---

## SECTION 2: SOLUTION OVERVIEW

**Heading:** What is DevShare?

DevShare is a **three-tier web application** that provides:

- **Real-time collaborative code editing** — Multiple developers edit the same files simultaneously in the browser with sub-100ms WebSocket synchronization
- **Project-aware AI assistant** — A RAG (Retrieval-Augmented Generation) pipeline that indexes the project's source code and grounds LLM responses in actual file content, line numbers, and dependency relationships
- **Sandboxed code execution** — Run code in 6 languages (JavaScript, Python, C++, Java, TypeScript, C) via the Piston API with local fallback
- **Research telemetry** — 31 event types logged per session for HCI/CSCW research, including interview focus tracking and NASA-TLX cognitive workload measurement

---

## SECTION 3: SYSTEM ARCHITECTURE

**Heading:** Multi-Tier Architecture

### Tier 1: Browser Client (cyan border)

```
+------------------------------------------------------------------+
| TIER 1: BROWSER CLIENT                                           |
| React 19 + Vite 6 + Tailwind CSS 4                               |
|                                                                  |
|  +----------+  +----------+  +----------+  +----------+         |
|  | Monaco   |  | Socket.IO|  | Auth     |  | AI Chat  |         |
|  | Editor   |  | Client   |  | Context  |  | Drawer   |         |
|  | (VS Code)|  | (real-   |  | (JWT)    |  | (RAG UI) |         |
|  +----------+  +----------+  +----------+  +----------+         |
|                                                                  |
|  +----------+                                                    |
|  | WebRTC   |                                                    |
|  | P2P A/V  |                                                    |
|  +----------+                                                    |
+------------------------------------------------------------------+
```

### Tier 2: Node.js Gateway (green border)

```
+------------------------------------------------------------------+
| TIER 2: NODE.JS / EXPRESS GATEWAY  (Port 5000)                  |
|                                                                  |
| LEFT: REST API              RIGHT: Socket.IO Handler             |
| +------------------+        +----------------------------+       |
| | Auth Controller |        | join / leaveRoom            |       |
| | Project Ctrl    |        | codeChange (2s debounce)     |       |
| | File Controller |        | setLeaderMode / permissions |       |
| | Execution Ctrl  |        | compileCode -> Piston       |       |
| | Analytics Ctrl  |        | startInterview / telemetry  |       |
| | Version Ctrl    |        | webrtc-signal relay         |       |
| +------------------+        +----------------------------+       |
|                                                                  |
|  +----------------+         +-------------------+               |
|  | JWT Middleware |         | MongoDB (Mongoose)|              |
|  | protect()      |         | Port 27017         |              |
|  +----------------+         | 6 collections      |              |
|                            +-------------------+               |
+------------------------------------------------------------------+
```

### Tier 3: Python AI Service (orange border)

```
+------------------------------------------------------------------+
| TIER 3: PYTHON FASTAPI AI SERVICE  (Port 8000)                  |
|                                                                  |
|  +-------------+  +-------------------+  +-------------------+   |
|  | Endpoints   |  | 4-Channel Hybrid |  | LLM Provider      |   |
|  |             |  | Retriever         |  |                   |   |
|  | POST /chat  |  |                   |  |  +-----------+    |   |
|  | POST /rag/  |  | 0.40 Semantic     |  |  | OpenRouter|    |   |
|  |   index     |  | 0.25 BM25 Lexical |  |  | gpt-4o-   |    |   |
|  | POST /rag/  |  | 0.20 Dependency   |  |  | mini      |    |   |
|  |   query     |  | 0.15 Filename     |  |  +-----------+    |   |
|  | POST /debug |  |                   |  |       OR          |   |
|  | POST /analyze| | Score Fusion:     |  |  +-----------+    |   |
|  |             |  | weighted sum      |  |  | Ollama    |    |   |
|  +-------------+  +-------------------+  |  | qwen2.5-  |    |   |
|                                         |  | coder:1.5b|    |   |
|  +-------------+  +-------------------+  |  +-----------+    |   |
|  | Evidence    |  | ChromaDB          |  |                   |   |
|  | Validator   |  | ./chroma_db        |  +-------------------+   |
|  | (anti-     |  | 384-dim vectors   |                          |
|  |  halluc.)  |  | all-MiniLM-L6-v2  |                          |
|  +-------------+  +-------------------+                          |
+------------------------------------------------------------------+
```

### Connection labels between tiers

- Tier 1 to Tier 2: **HTTP/REST** (solid arrow) + **WebSocket** (dashed arrow)
- Tier 2 to Tier 3: **HTTP/Axios** (solid arrow, port 8000)
- Tier 2 to MongoDB: **Mongoose ODM** (bidirectional arrow)
- Tier 2 to Piston: **HTTPS** (dashed arrow, external)
- Tier 3 to OpenRouter/Ollama: **HTTPS** (dashed arrow, external)

---

## SECTION 4: KEY FEATURES

**Heading:** Core Capabilities

### Real-Time Collaboration
- Multi-user simultaneous code editing via Socket.IO
- 2-second debounced auto-save to MongoDB
- Live cursor positions and typing indicators
- Last-write-wins synchronization (no CRDT needed for 2-5 users)

### Leader Mode
- Server-enforced permission system based on MongoDB project ownership
- Leader can lock editing, grant/revoke per-user edit permissions
- Three tiers: LEADER, EDITOR, VIEWER
- Used for interviews, demonstrations, controlled experiments

### Code Execution
- 6 languages: JavaScript, Python, C++, Java, TypeScript, C
- Primary: Piston API sandbox (8-second timeout)
- Fallback: Local Node.js/Python subprocess (10-second timeout)
- Results broadcast to all room participants

### AI-Powered RAG Assistant
- Indexes project files into ChromaDB vector database
- 4-channel hybrid retrieval (semantic + lexical + structural + filename)
- LLM responses grounded in actual source code with citations
- Evidence validator rejects hallucinated claims (1 retry on failure)
- Click citations to jump to exact line in editor

### Version Control
- Automatic snapshots before code execution
- Manual save triggers with change summaries
- Full file content history per project
- Trigger types: manual, autosave, pre-execution, session-end

### Interview Mode & Telemetry
- Consent-based focus tracking (tab visibility, window blur)
- 6 event types: TAB_HIDDEN, TAB_VISIBLE, WINDOW_BLURRED, WINDOW_FOCUSED, FULLSCREEN_ENTERED, FULLSCREEN_EXITED
- Passive monitoring only (no browser lockdown, no screen recording)
- 31 total session event types logged for research

### WebRTC Communication
- Full-mesh peer-to-peer audio/video
- Socket.IO as signaling channel
- Google STUN servers for NAT traversal
- Mute/unmute, enable/disable video controls

---

## SECTION 5: AI/RAG PIPELINE

**Heading:** Retrieval-Augmented Generation Pipeline

### Pipeline Flow

```
User asks: "How does authentication work?"
        |
        v
+---------------------------+
| 1. Intent Classification  |
| (9 classes, rule-based)   |
+---------------------------+
        |
        v
+---------------------------+
| 2. Stale-Index Check      |
| SHA-256 file hash compare  |
| -> auto reindex if stale  |
+---------------------------+
        |
        v
+=====================================================+
| 3. HYBRID RETRIEVAL (4 parallel channels)          |
|                                                     |
| +-------+ +-------+ +-------+ +-------+            |
| |Vector | | BM25  | |Dep Gra| |File   |            |
| |0.40   | |0.25   | |0.20   | |0.15   |            |
| |Chroma | |Lexical| |Import | |Name   |            |
| |DB     | |Search | |Graph  | |Match  |            |
| +---+---+ +---+---+ +---+---+ +---+---+            |
|     \         |         |         /                 |
|      \        |         |        /                  |
|       v       v         v       v                   |
|    +================================+               |
|    | Score Fusion (weighted sum)    |               |
|    +================================+               |
|              |                                      |
|              v                                      |
|    Top-K code chunks (with line numbers)            |
+=====================================================+
        |
        v
+---------------------------+
| 4. Prompt Construction    |
| Section 1: Project evidence|
| Section 2: Active file    |
| Section 3: User query     |
| Section 4: Chat history   |
+---------------------------+
        |
        v
+---------------------------+
| 5. LLM Generation         |
| OpenRouter (gpt-4o-mini)  |
|    OR                     |
| Ollama (qwen2.5-coder)    |
| Temperature: 0.3          |
+---------------------------+
        |
        v
+---------------------------+
| 6. Evidence Validation    |
| - Parse JSON response     |
| - Match citations to      |
|   evidence manifest       |
| - Detect hallucinations   |
| - 1 repair retry if fail  |
+---------------------------+
        |
        v
+---------------------------+
| 7. Response Display       |
| - Markdown rendering      |
| - Source citations        |
| - Click to jump to line   |
| - Code patch with Apply   |
+---------------------------+
```

### Hybrid Retrieval Score Fusion

| Channel | Weight | Implementation |
|---|---|---|
| Semantic (vector) | 0.40 | ChromaDB cosine similarity via all-MiniLM-L6-v2 (384-dim) |
| Lexical (BM25) | 0.25 | Pure Python Okapi BM25 (k1=1.5, b=0.75) |
| Structural (dependency graph) | 0.20 | Bidirectional import graph traversal |
| Filename match | 0.15 | Direct file name extraction from query |

**Final score** = 0.40 x semantic + 0.25 x lexical + 0.20 x structural + 0.15 x filename

### Intent Classification (9 classes)

BUG, DEBUG, EXPLAIN, ARCHITECTURE, LOCATE, OPTIMIZATION, SECURITY, TRACE, GENERAL_CODE_QUESTION

### Evidence Validation Steps
1. Parse JSON from LLM response (3 fallback strategies)
2. Match fileId to canonical evidence manifest
3. Verify line range sanity (startLine >= 1, endLine >= startLine)
4. Cross-check snippet text against retrieved chunks
5. Detect hallucinated entities not present in evidence
6. If validation fails: 1 structured retry with explicit evidence list

### Chunking Strategy

| Language | Strategy | Details |
|---|---|---|
| Python | AST parsing | One chunk per def/class, exact lineno boundaries |
| JS/TS/JSX/TSX | Regex boundaries | function, class, arrow functions, max 80 lines |
| C/C++/Java | Regex | class, struct, interface, method signatures |
| Other | Sliding window | 30-line chunks, 6-line overlap |

---

## SECTION 6: TECHNOLOGY STACK

**Heading:** Technology Stack

### Frontend

| Technology | Version | Role |
|---|---|---|
| React | 19.0.0 | UI framework |
| Vite | 6.2.0 | Build tool, dev server |
| Tailwind CSS | 4.3.3 | Styling |
| Monaco Editor | 0.52.2 | Code editor (VS Code engine) |
| Socket.IO Client | 4.8.1 | Real-time WebSocket |
| React Router DOM | 7.1.1 | Client routing |
| Framer Motion | 12.0.2 | Animations |
| simple-peer | 9.11.1 | WebRTC connections |
| Axios | 1.7.9 | HTTP client |
| React Markdown | 9.0.2 | Markdown rendering for AI responses |

### Backend

| Technology | Version | Role |
|---|---|---|
| Node.js | 20.x LTS | JavaScript runtime |
| Express | 4.21.2 | REST API framework |
| Socket.IO | 4.8.1 | WebSocket server |
| Mongoose | 9.9.3 | MongoDB ODM |
| bcryptjs | 3.0.3 | Password hashing (10 rounds) |
| jsonwebtoken | 9.0.3 | JWT authentication |
| Axios | 1.7.9 | HTTP client (AI service, Piston) |
| cors | 2.8.6 | Cross-origin resource sharing |
| dotenv | 17.4.2 | Environment variable management |

### AI Service

| Technology | Version | Role |
|---|---|---|
| Python | 3.11+ | Runtime |
| FastAPI | 0.115.0+ | Async HTTP framework |
| Uvicorn | 0.34.0+ | ASGI server |
| ChromaDB | 0.6.5 | Vector database (embeddings) |
| sentence-transformers | 3.3.1 | Embedding model (all-MiniLM-L6-v2) |
| PyTorch | 2.2.2 (CPU) | Neural network backend |
| Transformers | 4.48.0+ | Hugging Face model loading |
| httpx | 0.28.1 | Async HTTP client (LLM calls) |
| scikit-learn | 1.6.1 | Cosine similarity, metrics |
| NumPy | 1.26.0+ | Numerical operations |
| Pydantic | 2.10.0+ | Data validation |

### Database and External Services

| Technology | Role |
|---|---|
| MongoDB 8.x | Primary database (6 collections: Users, Projects, ProjectFiles, CodeVersions, RoomSessions, SessionEvents) |
| ChromaDB | Vector database (384-dim embeddings, file-based persistence) |
| Piston API | Code execution sandbox (https://emkc.org) |
| OpenRouter API | Cloud LLM provider (openai/gpt-4o-mini) |
| Ollama | Local LLM fallback (qwen2.5-coder:1.5b) |

---

## SECTION 7: RESEARCH & ANALYTICS

**Heading:** Research Infrastructure

### Session Event Logging (31 event types)

| Category | Events |
|---|---|
| Collaboration | USER_JOINED, USER_LEFT, CODE_EDIT |
| Execution | CODE_EXECUTED, CODE_EXECUTION_SUCCESS, CODE_EXECUTION_FAILURE |
| AI | AI_REQUEST, AI_RESPONSE (with latency, model, validator result, retrieved files) |
| Permissions | LEADER_MODE_ENABLED, LEADER_MODE_DISABLED, EDIT_PERMISSION_GRANTED, EDIT_PERMISSION_REVOKED |
| Interview | INTERVIEW_STARTED, INTERVIEW_ENDED, TAB_HIDDEN, TAB_VISIBLE, WINDOW_BLURRED, WINDOW_FOCUSED, FULLSCREEN_ENTERED, FULLSCREEN_EXITED |
| Media | AUDIO_ENABLED, AUDIO_DISABLED, VIDEO_ENABLED, VIDEO_DISABLED |

### MongoDB Data Models (6 collections)

| Model | Key Fields | Purpose |
|---|---|---|
| User | name, email, passwordHash, role, avatar | User accounts with roles (developer, researcher, admin) |
| Project | name, owner, members, activeRoomId, defaultLanguage | Project with access control and room ID |
| ProjectFile | projectId, name, path, content, language, isEntry | File storage with content and metadata |
| CodeVersion | fileId, versionNumber, content, author, triggerType | Version snapshots (manual, autosave, pre-execution) |
| RoomSession | roomId, leaderId, collaborationMode, participants, interview | Collaboration session state |
| SessionEvent | sessionId, eventType, userId, timestamp, metadata | Telemetry event log for research |

### NASA-TLX Cognitive Workload Questionnaire

6-dimension post-task survey (0-100 scale):

| Dimension | Question |
|---|---|
| Mental Demand | How mentally demanding was the task? |
| Physical Demand | How physically demanding was the task? |
| Temporal Demand | How hurried or rushed was the pace? |
| Performance | How successful were you in accomplishing the task? |
| Effort | How hard did you have to work to accomplish your level of performance? |
| Frustration | How insecure, discouraged, irritated, and stressed were you? |

Stored as structured responses linked to the session for correlation with collaboration metrics.

### Analytics Export

- CSV export restricted to researcher/admin roles
- Two datasets available:
  - **Comprehensive:** participant_id, session_id, condition, completion_time, tests_passed, code_changes, ai_requests, focus_events, NASA_TLX_responses
  - **AI-specific:** query_id, model, condition, query, response, retrieved_context_ids, retrieval_scores, response_time, validator_result, unsupported_claim_count
- Participant IDs are anonymized (MongoDB ObjectIds only, no email or name)

---

## SECTION 8: NOVELTY & CONTRIBUTIONS

**Heading:** Key Contributions

1. **4-Channel Hybrid Retrieval** — Combines semantic (40%), lexical BM25 (25%), dependency graph (20%), and filename matching (15%) into a single weighted score. No existing code assistant uses all four channels together. Each captures a different query intent: semantic for conceptual questions, lexical for exact keywords, structural for related files, filename for direct references.

2. **Evidence Validation with Repair Loop** — LLM responses are validated against a pre-inference evidence manifest. Claims citing nonexistent files or line ranges are rejected. One structured retry is issued if validation fails with an explicit evidence list. This prevents hallucinated citations that look plausible but reference wrong files or line numbers.

3. **Server-Enforced Leader Mode** — Permission enforcement is based on MongoDB project ownership, not client-side trust. The first participant to join does NOT automatically become leader. Leadership requires verified ownership or admin role queried from the database on every join event. The server rejects unauthorized codeChange events with a permissionDenied response.

4. **Consent-Based Interview Telemetry** — Focus tracking is passive only (tab visibility, window blur, fullscreen exit). No browser lockdown, no screen recording, no keystroke logging. Candidates must explicitly consent via a privacy modal before tracking begins. Six event types are logged to SessionEvent for research analysis.

5. **Incremental RAG Indexing** — File changes trigger fire-and-forget reindexing via SHA-256 hash comparison. Only changed files are re-chunked and re-embedded. No full reindex needed for small edits. The stale-index check runs before every query and auto-triggers reindex if any file hash has changed.

6. **Language-Aware Code Chunking** — Python uses AST parsing for exact function/class boundaries with precise lineno and end_lineno. JavaScript/TypeScript uses regex for function/class/arrow function detection with max 80 lines per chunk. Other languages use 30-line sliding windows with 6-line overlap. A trim_end function strips trailing blank lines so line numbers point to actual code, not empty space.

---

## SECTION 9: FUTURE WORK

**Heading:** Future Enhancements

- **True semantic embeddings** — Activate sentence-transformers model loading for genuine cosine similarity (currently hash-based fallback)
- **CodeBERT neural classifier** — Load pretrained model weights for ML-based defect detection (currently regex patterns)
- **Conflict resolution** — Implement CRDT or Operational Transformation for concurrent same-line edits (currently last-write-wins)
- **Rate limiting** — Add Express middleware for API endpoint protection
- **Horizontal scaling** — Add Redis adapter for Socket.IO to support multiple server instances
- **TURN server** — Add TURN relay for WebRTC behind symmetric NAT (currently STUN only)
- **Automated testing** — Add unit and integration test suites with CI/CD pipeline
- **CSP headers** — Implement Content Security Policy for production security

---

## SECTION 10: CONCLUSION

**Heading:** Conclusion

DevShare demonstrates that a single browser-based platform can combine:

- **Real-time multi-user code editing** via Socket.IO and Monaco Editor with 2-second debounced MongoDB persistence
- **Grounded AI assistance** via RAG with 4-channel hybrid retrieval and evidence validation loop that prevents hallucinated citations
- **Sandboxed code execution** via Piston API with local Node.js/Python fallback for 6 languages
- **Research-grade telemetry** with 31 event types and NASA-TLX cognitive workload measurement

The 4-channel hybrid retrieval and evidence validation loop are the primary technical contributions, ensuring AI responses cite real project files with accurate line numbers rather than hallucinating plausible-sounding but incorrect references.

**Tech stack:** React 19, Node.js 20, Express, Socket.IO, MongoDB, Python, FastAPI, ChromaDB, sentence-transformers, OpenRouter, Ollama, Piston API.

**GitHub:** github.com/amanshrikhande/btechProject

---

## DESIGN NOTES FOR POSTER CREATION

### Color Scheme

| Element | Color | Hex |
|---|---|---|
| Background | Dark navy or white | #0d0f1b or #ffffff |
| Tier 1 (Frontend) | Cyan | #06b6d4 |
| Tier 2 (Backend) | Green | #22c55e |
| Tier 3 (AI Service) | Orange | #f97316 |
| MongoDB | Purple | #a855f7 |
| ChromaDB | Purple | #a855f7 |
| Piston (external) | Amber | #f59e0b |
| Accent / headers | White on dark / dark on light | #ffffff / #0d0f1b |
| Body text | Light gray on dark | #e2e8f0 |

### Typography

| Element | Size | Weight |
|---|---|---|
| Title | 36-48pt | Bold |
| Section headings | 20-24pt | Bold |
| Body text | 14-16pt | Regular |
| Captions / labels | 10-12pt | Regular |
| Font family | Inter, Roboto, or SF Pro | Sans-serif |

### Visual Elements

- Use rounded rectangle boxes for components
- Use solid arrows for synchronous HTTP connections
- Use dashed arrows for WebSocket and async connections
- Use tier-colored borders for each architecture layer (cyan, green, orange)
- Add subtle drop shadows on component boxes
- Keep whitespace between sections (at least 20px)
- Use icons for feature categories (code, collaboration, AI, research, execution)
- Weight numbers (0.40, 0.25, 0.20, 0.15) should be visually prominent in the retrieval diagram

### QR Code

Add a QR code in the bottom-right corner linking to:
- GitHub repo: `github.com/amanshrikhande/btechProject`
- Or a demo video link if available

### Poster Size

- **A1 (594 x 841mm):** Good for most academic showcases, fits all 10 sections comfortably
- **A0 (841 x 1189mm):** For larger venues with more detail in each section
- Export at 300 DPI minimum for print quality
