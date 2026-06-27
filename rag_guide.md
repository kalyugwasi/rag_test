# Educational RAG Implementation Guide: 9-Step AI Prompt Series

This guide contains 9 sequential, detailed prompts designed for an AI coding assistant to build the Educational Retrieval-Augmented Generation (RAG) application. Each prompt specifies the context, constraints, and requirements to implement a specific slice of the stack.

---

## Prompt 1: Project Setup and Stack Initialization

### System Prompt / Context
You are a senior frontend/full-stack developer initializing a modern Next.js project. The application's goal is to teach students how RAG works under the hood by exposing the internal state transitions, embeddings, retrieval steps, and prompts.

### Objective
Initialize a Next.js 16 application with React 19, set up the project folder structure, and configure a premium Vanilla CSS styling system.

### Requirements
1. **Framework & Config**:
   - Initialize a Next.js 16 application (using the App Router).
   - Ensure compatibility with React 19 features (like Server Actions, `use`, etc.).
   - Configure TypeScript strictly.
2. **Vanilla CSS Styling (No Tailwind)**:
   - Create a global styling system in `src/app/globals.css` using custom properties (CSS variables).
   - The aesthetic must feel premium, modern, and dark-mode oriented. Use custom gradients, glassmorphism (`backdrop-filter`), subtle borders, and smooth transitions.
   - Define a color system using HSL values (e.g., deep slate backgrounds, neon indigo and cyan accents, and clear status colors).
3. **Folder Structure**:
   - Create directories: `src/app`, `src/components`, `src/lib`, `src/types`, and `src/hooks`.
4. **Dependencies**:
   - Install: `prisma`, `@prisma/client`, `@langchain/langgraph`, `@langchain/google-genai`, `@pinecone-database/pinecone`, `next-auth`, `bcryptjs`, `framer-motion`, and `@langchain/core`.
5. **Output**:
   - The base `layout.tsx` and `page.tsx` displaying a premium welcome screen showing the application title ("RAG Sandbox") and navigation layout.

---

## Prompt 2: Database Modeling and Prisma Schema Setup

### System Prompt / Context
You are a database engineer configuring the relational storage layer for an educational platform. We need to track user login/accounts and, crucially, user progress through the RAG sandbox sessions.

### Objective
Create and migrate a SQLite database schema using Prisma ORM.

### Requirements
1. **Schema Design (`prisma/schema.prisma`)**:
   - Configure the provider as `sqlite`.
   - **`User` Model**: `id` (UUID/String), `email` (unique), `password` (hashed), `name`, `createdAt`, `updatedAt`, and relationship to `Progress`.
   - **`Profile` Model**: `id`, `userId` (FK to User), `avatarUrl`, `preferredChunkSize` (int), `preferredK` (int).
   - **`Progress` Model**: `id`, `userId` (FK to User), `docsUploadedCount` (int), `queriesAskedCount` (int), `stepsInspectedCount` (int), `lastActive` (DateTime).
2. **Prisma Client Utility**:
   - Write a module `src/lib/db.ts` to export a singleton Prisma Client instance to avoid exhausting connection pools during hot reloads in Next.js development.
3. **Migration Plan**:
   - Provide the exact shell commands needed to generate migrations and apply them locally to create `dev.db`.

---

## Prompt 3: NextAuth.js Authentication & Security Config

### System Prompt / Context
You are a security specialist setting up authentication for the RAG sandbox to protect user profiles and progress logs.

### Objective
Configure NextAuth.js using a local database credentials provider, secure APIs, and write registration and login handlers.

### Requirements
1. **NextAuth API Route**:
   - Implement `src/app/api/auth/[...nextauth]/route.ts`.
   - Configure a `CredentialsProvider` that:
     - Expects `email` and `password`.
     - Queries the SQLite database via Prisma.
     - Compares passwords using `bcryptjs`.
     - Returns user ID, email, and name.
   - Set up JWT session strategy and callbacks to append user ID to the token and session.
2. **API Endpoint for Signup**:
   - Implement a Next.js API route / Server Action for registration (`src/app/api/auth/register/route.ts`).
   - Validate input, hash passwords using `bcryptjs` with 10 salt rounds, and insert records into `User`, `Profile`, and `Progress` simultaneously in a database transaction.
3. **Auth Wrapper & Layout**:
   - Create a client-side provider wrapper `src/components/AuthProvider.tsx` exposing NextAuth's `SessionProvider`.
   - Update `src/app/layout.tsx` to wrap the app component tree in the session context.
4. **Middleware Protection**:
   - Implement `src/middleware.ts` to redirect unauthenticated users visiting `/sandbox` or `/api/rag` to the login screen.

---

## Prompt 4: LangGraph State Annotation & Schema Definition

### System Prompt / Context
You are a workflow engineer designing the state orchestration layer of the Educational RAG application. We are using `@langchain/langgraph` to construct a state graph where each node represents a lesson phase that students can pause and inspect.

### Objective
Define the TypeScript interfaces and the shared graph state schema (`GraphAnnotation`) for our RAG agentic pipeline.

### Requirements
1. **State Interface & Schema**:
   - Create `src/lib/rag/state.ts`.
   - Define the graph state schema using LangGraph's `StateGraph` state annotations.
   - The state must track:
     - `userId` (string): Context of the active student.
     - `documentId` / `fileName` (string): The current document reference.
     - `rawText` (string): Original document contents.
     - `chunks` (string[]): Text segments after splitting.
     - `embeddings` (number[][]): Generated vector arrays for chunks.
     - `query` (string): The student's search query.
     - `queryVector` (number[]): Embedded vector representation of the query.
     - `retrievedContext` (array of objects containing `{ text: string, similarity: number }`): Retrieved Pinecone documents.
     - `generation` (string): The final response synthesized by the AI.
     - `inspectionMode` (boolean): Flag to determine if execution is paused for manual user inspection.
     - `currentStep` (string): The identifier of the node that just completed execution (e.g., `'ingestion'`, `'retrieval'`, `'generation'`).
2. **State Modifiers**:
   - Write clear typing annotations for State updates. Ensure arrays append rather than overwrite where appropriate (like log arrays or histories).

---

## Prompt 5: Vector DB Connection & Gemini Embedding Utilities

### System Prompt / Context
You are an AI engineer setting up external integrations for our RAG pipelines. We are leveraging Pinecone for vector search and Gemini 2.5 Flash via `@langchain/google-genai` for semantic tasks.

### Objective
Create utility classes/helpers to initialize Pinecone and generate text embeddings with Gemini 2.5 Flash.

### Requirements
1. **Google GenAI Embeddings**:
   - Implement `src/lib/ai/embeddings.ts`.
   - Configure `GoogleGenAIEmbeddings` strictly utilizing the **Gemini 2.5 Flash** model (or corresponding text embedding model compatible with Google's API, e.g., `text-embedding-004`).
2. **Pinecone Client**:
   - Implement `src/lib/db/pinecone.ts`.
   - Initialize the Pinecone client using environmental variables (`PINECONE_API_KEY`, `PINECONE_INDEX_NAME`).
   - Export utilities:
     - `getVectorIndex()`: returns target index instance.
     - `upsertVectors(vectors: Array<{ id: string, values: number[], metadata: any }>)`.
     - `similaritySearch(vector: number[], topK: number)`: queries Pinecone index and returns matching records with scores.
3. **API Optimization (Batching)**:
   - Implement a batching helper within the embedding service to divide documents into batches (e.g., 20 chunks per API request) before calling Gemini's embedding API. This is critical to bypass free-tier rate limits.

---

## Prompt 6: Document Ingestion Node (Chunking & Embedding Process)

### System Prompt / Context
You are an LLM engineer building the ingestion module for our RAG app. This is the first active worker node in our educational state machine. It handles document parsing, tokenization/chunking, and vector index updates.

### Objective
Implement the LangGraph Ingestion Node that processes incoming documents and saves them to Pinecone.

### Requirements
1. **Ingestion Node Logic**:
   - Create `src/lib/rag/nodes/ingestion.ts` containing the `ingestionNode(state: typeof GraphAnnotation.State)` function.
2. **Semantic Text Chunking**:
   - Use LangChain's `RecursiveCharacterTextSplitter` inside the node.
   - Retrieve `chunkSize` and `chunkOverlap` dynamically from the state (allowing students to override these via the front-end interface).
3. **Embedding Vectorization**:
   - Call the batch embedding utility to vectorize the created chunks using Gemini 2.5 Flash.
4. **Vector Database Insertion**:
   - Transform output vectors and metadata (source filename, chunk text index, chunk content) into Pinecone format.
   - Upsert these vectors to the Pinecone index.
5. **State Update**:
   - Save the text chunks and generated embeddings to the graph state. Set `currentStep = 'ingestion'`.

---

## Prompt 7: Supervisor Agent & Deterministic Orchestration Router

### System Prompt / Context
You are an orchestration engineer designing the routing logic. To manage strict Gemini API quotas and deliver a structured learning path, the router must run programmatically (heuristically) rather than using an LLM to decide the next step.

### Objective
Build the core LangGraph state machine, registering the supervisor router and configuring the pipeline to pause for human-in-the-loop (HITL) step-by-step inspection.

### Requirements
1. **Deterministic Router**:
   - Implement the `supervisorAgent` (router) in `src/lib/rag/nodes/supervisor.ts`.
   - Route logically:
     - If the state contains an un-ingested document (`rawText` is present but `chunks` or `embeddings` are missing), route to the **Ingestion Node**.
     - If a query is submitted (`query` is present) but search results are empty (`retrievedContext` is missing), route to the **Retrieval Node**.
     - If the query is present and `retrievedContext` exists but `generation` is empty, route to the **Generation Node**.
     - If `generation` is populated, route to the `END` of the graph.
2. **LangGraph Pipeline Builder**:
   - Implement `src/lib/rag/graph.ts` to instantiate `StateGraph`.
   - Register nodes: `ingestion`, `retrieval`, `generation`, and the `supervisor`.
   - Add conditional edges originating from the supervisor that run the routing rules.
3. **HITL Interruption**:
   - Configure LangGraph to interrupt and pause execution after the completion of each node. The graph must transition the state to `inspectionMode: true` and write the current state to the client prior to resuming.
   - Provide an API endpoint (`/api/rag/resume`) that takes the modified state and resumes execution from the paused point.

---

## Prompt 8: Retrieval and Generation Nodes

### System Prompt / Context
You are an AI application engineer implementing the final segments of the RAG pipeline: semantic lookup and synthesis.

### Objective
Build the Retrieval Agent and Generation Agent nodes, ensuring optimization strategies to minimize LLM token usage.

### Requirements
1. **Retrieval Agent Node**:
   - Create `src/lib/rag/nodes/retrieval.ts`.
   - Convert the string `state.query` into a vector using the Gemini 2.5 Flash embedding utility.
   - Perform a vector search on the Pinecone index using the query vector.
   - Extract the top-$k$ documents (with $k$ derived from user-tweakable parameters in state).
   - Write the fetched documents (including the text and distance/similarity scores) to `state.retrievedContext` and set `currentStep = 'retrieval'`.
2. **Generation Agent Node**:
   - Create `src/lib/rag/nodes/generation.ts`.
   - Construct a structured prompt instructing the model to synthesize an answer based *only* on the provided context:
     ```text
     You are an educational assistant. Answer the User Query using only the provided Retrieved Context.
     ---
     Retrieved Context:
     {retrievedContext}
     ---
     User Query: {query}
     ---
     Helpful Answer:
     ```
   - Feed the constructed prompt into **Gemini 2.5 Flash** (via `@langchain/google-genai`'s chat interface).
   - Ensure the API is configured with a strict, single-generation pass (no self-refinement iterations) to conserve API quotas.
   - Write the output string to `state.generation` and set `currentStep = 'generation'`.

---

## Prompt 9: Frontend Interface and Step-by-Step HITL Inspection

### System Prompt / Context
You are an interactive UX engineer. The student interface must feel highly interactive, responsive, and visual, presenting the internal mechanics of a RAG pipeline (normally hidden from users).

### Objective
Build the main dashboard UI (`src/app/sandbox/page.tsx`) with dynamic controls, inspection boards, and interactive state management.

### Requirements
1. **Dynamic Visualizer & Execution Layout**:
   - Create a dashboard featuring a configuration side-panel for document uploads and query execution, alongside a main display area.
   - Use **Framer Motion** to drive transitions between three main states:
     - **Idle / Finished**: Sidebar configurations and data results are displayed side-by-side.
     - **Executing (Loading)**: The sidebar panel moves and collapses to the far-left, and a wide-canvas n8n-style node execution workflow takes over the main screen.
     - **Interrupted / Paused (HITL)**: After each LangGraph execution node completes, the sidebar form slides back into place on the left, and the detailed inspector panel is displayed on the right, creating a side-by-side layout.
2. **n8n-style Node Graph & Animated SVG Connectors**:
   - Implement horizontal visual graphs that represent the backend LangGraph nodes. The nodes should look like cards with headers, logos/icons, input/output connection ports, and status indicators showing which node is actively executing.
   - For Ingestion: Document -> Recursive Chunker -> Gemini Embedder -> Pinecone Vector Store.
   - For Retrieval: Query -> Gemini Embedder -> Pinecone Query -> Matches.
   - For Generation: Context & Query -> Prompt Assembly -> Gemini LLM -> Final Response.
   - Draw curves between the input/output ports of these nodes using SVG paths.
   - When a step is loading, animate glowing dots or dashes traveling along the path (utilizing CSS properties like `stroke-dasharray` and `stroke-dashoffset`) to indicate data flow.
3. **State & Metadata Inspection Panels**:
   - **Ingestion Panel**: Visualizes text splitting. Highlight individual chunks and display a portion of the numerical embedding array (vectors) associated with each chunk.
   - **Retrieval Panel**: Displays the retrieved text chunks along with a visual meter representing similarity scores.
   - **Generation Panel**: Shows the raw synthesized system prompt, showing how the query and context are combined.
4. **Human-In-The-Loop Controls**:
   - Include a "Step Detail" container displaying the raw JSON state when paused under `inspectionMode`.
   - Provide interactive parameters to allow a student to tweak $k$ or chunk parameters on-the-fly.
   - Place a prominent "Proceed to Next Step" button that sends the current state back to the `/api/rag/resume` endpoint to trigger the next node in the graph.
5. **API Integration Handler**:
   - Connect file uploads (`/api/rag/upload`) and query submissions to trigger LangGraph instantiation.
