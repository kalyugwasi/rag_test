"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface RetrievedChunk {
  text: string;
  similarity: number;
}

interface RAGState {
  userId?: string;
  documentId?: string;
  fileName?: string;
  rawText?: string;
  chunks?: string[];
  embeddings?: number[][];
  query?: string;
  queryVector?: number[];
  retrievedContext?: RetrievedChunk[];
  generation?: string;
  inspectionMode?: boolean;
  currentStep?: string;
  chunkSize?: number;
  chunkOverlap?: number;
  similarityK?: number;
}

// n8n-style Workflow Graph View
function WorkflowGraphView({
  stage,
  activeIndex,
  fileName,
  chunkSize,
  chunkOverlap,
  similarityK,
  query,
}: {
  stage: "ingesting" | "retrieving" | "generating";
  activeIndex: number;
  fileName?: string;
  chunkSize?: number;
  chunkOverlap?: number;
  similarityK?: number;
  query?: string;
}) {
  const getNodes = () => {
    switch (stage) {
      case "ingesting":
        return [
          {
            title: "Source Document",
            type: "Input",
            icon: "📄",
            desc: fileName || "text_file.txt",
          },
          {
            title: "Recursive Chunker",
            type: "Text Splitter",
            icon: "✂️",
            desc: `Size: ${chunkSize} | Overlap: ${chunkOverlap}`,
          },
          {
            title: "Gemini Embedder",
            type: "Embedding",
            icon: "✨",
            desc: "text-embedding-004",
          },
          {
            title: "Pinecone Index",
            type: "Vector DB",
            icon: "🌲",
            desc: "Upsert vector blocks",
          },
        ];
      case "retrieving":
        return [
          {
            title: "User Query",
            type: "Query Input",
            icon: "🔍",
            desc: query ? `"${query.slice(0, 20)}${query.length > 20 ? "..." : ""}"` : "Query text",
          },
          {
            title: "Query Embedder",
            type: "Embedding",
            icon: "✨",
            desc: "Embed query string",
          },
          {
            title: "Pinecone Search",
            type: "Similarity Search",
            icon: "🌲",
            desc: `Query index (k = ${similarityK})`,
          },
          {
            title: "Context Matches",
            type: "Output Context",
            icon: "📋",
            desc: "Retrieved text chunks",
          },
        ];
      case "generating":
        return [
          {
            title: "Context Chunks",
            type: "Prompt Input",
            icon: "📋",
            desc: "Assemble context blocks",
          },
          {
            title: "Prompt Builder",
            type: "System Prompt",
            icon: "⚙️",
            desc: "Compile system prompts",
          },
          {
            title: "Gemini 2.5 Flash",
            type: "LLM Orchestrator",
            icon: "✨",
            desc: "Single pass synthesis",
          },
          {
            title: "Final Answer",
            type: "Grounded Output",
            icon: "💬",
            desc: "Educational response",
          },
        ];
    }
  };

  const nodes = getNodes();

  const getStageLabel = () => {
    switch (stage) {
      case "ingesting":
        return "Document Ingestion Pipeline";
      case "retrieving":
        return "Semantic Retrieval Pipeline";
      case "generating":
        return "Response Generation Pipeline";
    }
  };

  const getActiveStepLog = () => {
    if (stage === "ingesting") {
      switch (activeIndex) {
        case 0:
          return "Step 1/4: Reading document text and preparing pipeline state...";
        case 1:
          return "Step 2/4: Dividing text content into semantic chunks using RecursiveCharacterTextSplitter...";
        case 2:
          return "Step 3/4: Requesting 768-dimensional vector representations from Gemini Embedding API...";
        case 3:
          return "Step 4/4: Upserting document vector chunks and metadata into Pinecone index...";
        default:
          return "Processing ingestion steps...";
      }
    } else if (stage === "retrieving") {
      switch (activeIndex) {
        case 0:
          return "Step 1/4: Reading search query input and initializing retrieval graph...";
        case 1:
          return "Step 2/4: Converting query text into embedding vector with text-embedding-004...";
        case 2:
          return "Step 3/4: Executing cosine similarity search in Pinecone database...";
        case 3:
          return "Step 4/4: Returning top matches with cosine similarity scores to state...";
        default:
          return "Executing cosine similarity search in Pinecone database...";
      }
    } else {
      switch (activeIndex) {
        case 0:
          return "Step 1/4: Fetching retrieved context chunks from vector search...";
        case 1:
          return "Step 2/4: Injecting context segments into system instructions prompt...";
        case 2:
          return "Step 3/4: Submitting structured prompt to Gemini 2.5 Flash for generation...";
        case 3:
          return "Step 4/4: Synthesizing grounded response and completing pipeline execution...";
        default:
          return "Generating final grounded answer...";
      }
    }
  };

  return (
    <div className="n8n-workspace card">
      <div className="n8n-workspace-header">
        <div className="n8n-pipeline-title">
          <span className="n8n-live-badge">Live Flow</span>
          <h2>{getStageLabel()}</h2>
        </div>
        <p className="n8n-log-text">{getActiveStepLog()}</p>
      </div>

      <div className="n8n-nodes-container">
        <div className="n8n-nodes-row">
          {nodes.map((node, idx) => {
            const isCompleted = idx < activeIndex;
            const isRunning = idx === activeIndex;
            const isPending = idx > activeIndex;

            let nodeClass = "n8n-node";
            if (isCompleted) nodeClass += " completed";
            if (isRunning) nodeClass += " running";
            if (isPending) nodeClass += " pending";

            // Determine custom node header class based on type
            const typeClass = `n8n-type-${node.type.toLowerCase().replace(/\s+/g, "-")}`;

            return (
              <React.Fragment key={idx}>
                {/* Node Card */}
                <div className={nodeClass}>
                  {/* Accent colored top bar */}
                  <div className={`n8n-node-bar ${typeClass}`} />
                  
                  {/* Input / Output ports */}
                  <div className="n8n-port-in" />
                  <div className="n8n-port-out" />

                  <div className="n8n-node-content">
                    <div className="n8n-node-icon-wrapper">
                      <span className="n8n-node-icon">{node.icon}</span>
                    </div>
                    <div className="n8n-node-details">
                      <span className="n8n-node-type-label">{node.type}</span>
                      <h4>{node.title}</h4>
                      <p className="n8n-node-desc" title={node.desc}>{node.desc}</p>
                    </div>
                  </div>

                  {/* Status indicator badge */}
                  <div className="n8n-node-status">
                    {isCompleted && <span className="status-dot dot-completed">✓</span>}
                    {isRunning && <span className="status-dot dot-running"></span>}
                    {isPending && <span className="status-dot dot-pending"></span>}
                  </div>
                </div>

                {/* SVG Arrow Connector (except after last node) */}
                {idx < nodes.length - 1 && (
                  <div className="n8n-connector">
                    <svg width="60" height="24" viewBox="0 0 60 24" className="connector-svg">
                      <path
                        d="M 0 12 H 60"
                        stroke="rgba(255, 255, 255, 0.1)"
                        strokeWidth="3"
                        fill="none"
                      />
                      {/* Animated flow path */}
                      {(isCompleted || isRunning) && (
                        <path
                          d="M 0 12 H 60"
                          stroke={isCompleted ? "hsl(var(--accent-emerald))" : "hsl(var(--accent-cyan))"}
                          strokeWidth="3"
                          fill="none"
                          className="animated-flow"
                          style={{
                            animationDuration: isRunning ? "1s" : "0.5s",
                            strokeDasharray: isRunning ? "6, 6" : "none"
                          }}
                        />
                      )}
                    </svg>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function SandboxPage() {
  // Input parameters
  const [file, setFile] = useState<File | null>(null);
  const [chunkSize, setChunkSize] = useState<number>(500);
  const [chunkOverlap, setChunkOverlap] = useState<number>(50);
  const [similarityK, setSimilarityK] = useState<number>(3);
  const [query, setQuery] = useState<string>("");

  // RAG Pipeline execution states
  const [threadId, setThreadId] = useState<string | null>(null);
  const [ragState, setRagState] = useState<RAGState | null>(null);
  const [nextSteps, setNextSteps] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // n8n pipeline visualization states
  const [activeNodeIndex, setActiveNodeIndex] = useState<number>(0);
  const [executionStage, setExecutionStage] = useState<"none" | "ingesting" | "retrieving" | "generating">("none");

  // UI state controllers
  const [activeTab, setActiveTab] = useState<"visualizer" | "rawState">("visualizer");

  // Auto-advance active node index during loading simulation
  useEffect(() => {
    if (loading && executionStage !== "none") {
      const interval = setInterval(() => {
        setActiveNodeIndex((prev) => {
          if (prev < 2) return prev + 1; // Advance through middle stages, hold before final DB/output stage
          return prev;
        });
      }, 700);
      return () => clearInterval(interval);
    }
  }, [loading, executionStage]);

  // Handle document upload & run ingestion
  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a text file first.");
      return;
    }

    setError("");
    setLoading(true);
    setRagState(null);
    setThreadId(null);
    setExecutionStage("ingesting");
    setActiveNodeIndex(0);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("chunkSize", chunkSize.toString());
    formData.append("chunkOverlap", chunkOverlap.toString());

    try {
      const res = await fetch("/api/rag/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload and ingest document.");
      }

      setActiveNodeIndex(3);
      await new Promise((resolve) => setTimeout(resolve, 800));

      setThreadId(data.threadId);
      setRagState(data.state);
      setNextSteps(data.next || []);
    } catch (err) {
      setError((err as Error).message || "An unexpected error occurred during upload.");
    } finally {
      setLoading(false);
      setExecutionStage("none");
    }
  };

  // Submit search query
  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!threadId || !query) {
      setError("A document must be ingested and query cannot be empty.");
      return;
    }

    setError("");
    setLoading(true);
    setExecutionStage("retrieving");
    setActiveNodeIndex(0);

    try {
      const res = await fetch("/api/rag/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId,
          query,
          similarityK,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to execute query.");
      }

      setActiveNodeIndex(3);
      await new Promise((resolve) => setTimeout(resolve, 800));

      setRagState(data.state);
      setNextSteps(data.next || []);
    } catch (err) {
      setError((err as Error).message || "An unexpected error occurred during querying.");
    } finally {
      setLoading(false);
      setExecutionStage("none");
    }
  };

  // Resume state machine transitions (HITL trigger)
  const handleResume = async (overrides?: Partial<RAGState>) => {
    if (!threadId) return;

    setError("");
    setLoading(true);
    setExecutionStage("generating");
    setActiveNodeIndex(0);

    try {
      const res = await fetch("/api/rag/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId,
          stateUpdates: overrides || {},
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to resume graph execution.");
      }

      setActiveNodeIndex(3);
      await new Promise((resolve) => setTimeout(resolve, 800));

      setRagState(data.state);
      setNextSteps(data.next || []);
    } catch (err) {
      setError((err as Error).message || "An unexpected error occurred during resume.");
    } finally {
      setLoading(false);
      setExecutionStage("none");
    }
  };

  // Helper to determine active stage UI highlights
  const getCurrentStepLabel = () => {
    if (!ragState) return "Ready for Document Ingestion";
    switch (ragState.currentStep) {
      case "init":
        return "Initialization Complete";
      case "ingestion":
        return "Ingested: Document Chunked & Embedded";
      case "retrieval":
        return "Retrieved: Chunks Fetched from Pinecone";
      case "generation":
        return "Generated: Synthesized Response Complete";
      default:
        return "Ready";
    }
  };

  return (
    <div className="sandbox-wrapper">
      {/* Navigation Header */}
      <header className="nav-header">
        <div className="nav-container">
          <div className="logo-section">
            <span className="logo-glow"></span>
            <span className="logo-text">RAG.<span>edu</span></span>
            <span className="badge badge-indigo">Sandbox</span>
          </div>
          <nav className="nav-links">
            <Link href="/" className="btn btn-secondary btn-sm">
              Dashboard Home
            </Link>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/api/auth/signout" className="btn btn-secondary btn-sm">
              Sign Out
            </a>
          </nav>
        </div>
      </header>

      {/* Main Sandbox Grid */}
      <main className="sandbox-content container">
        {/* Left Hand side Panel - Setup Form configurations */}
        <AnimatePresence initial={false}>
          {executionStage === "none" && (
            <motion.section
              initial={{ width: 0, opacity: 0, marginRight: 0 }}
              animate={{ width: 340, opacity: 1, marginRight: 32 }}
              exit={{ width: 0, opacity: 0, marginRight: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
              className="side-panel"
            >
              <div className="card config-card">
                <h3>Pipeline Configuration</h3>
                <p className="card-desc">Set up parameters prior to processing documents.</p>

                <form onSubmit={handleUpload} className="config-form">
                  <div className="form-group">
                    <label htmlFor="file-upload">Select Source File (.txt)</label>
                    <input
                      id="file-upload"
                      type="file"
                      accept=".txt,.md,.json"
                      className="input"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      disabled={loading}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="chunk-size">Chunk Size: {chunkSize} chars</label>
                    <input
                      id="chunk-size"
                      type="range"
                      min="100"
                      max="1500"
                      step="50"
                      value={chunkSize}
                      onChange={(e) => setChunkSize(Number(e.target.value))}
                      disabled={loading}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="chunk-overlap">Chunk Overlap: {chunkOverlap} chars</label>
                    <input
                      id="chunk-overlap"
                      type="range"
                      min="0"
                      max="300"
                      step="10"
                      value={chunkOverlap}
                      onChange={(e) => setChunkOverlap(Number(e.target.value))}
                      disabled={loading}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={loading || !file}>
                    {loading && !threadId ? "Ingesting..." : "Ingest & Vectorize"}
                  </button>
                </form>

                {threadId && (
                  <div className="query-section">
                    <hr className="divider" />
                    <h3>Query Sandbox</h3>
                    <p className="card-desc">Search details once vectorization concludes.</p>

                    <form onSubmit={handleQuery} className="config-form">
                      <div className="form-group">
                        <label htmlFor="query-input">User Search Query</label>
                        <input
                          id="query-input"
                          type="text"
                          placeholder="Ask a question about the file..."
                          className="input"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="similarity-k">Similarity Matches (k): {similarityK}</label>
                        <input
                          id="similarity-k"
                          type="range"
                          min="1"
                          max="10"
                          step="1"
                          value={similarityK}
                          onChange={(e) => setSimilarityK(Number(e.target.value))}
                          disabled={loading}
                        />
                      </div>

                      <button type="submit" className="btn btn-cyan" disabled={loading || !query}>
                        {loading && threadId && ragState?.currentStep === "ingestion" ? "Searching..." : "Execute Search Query"}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Right Hand side Panel - Interactive state visualizers */}
        <motion.section
          layout
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="main-display"
        >
          {executionStage !== "none" ? (
            <WorkflowGraphView
              stage={executionStage}
              activeIndex={activeNodeIndex}
              fileName={file?.name}
              chunkSize={chunkSize}
              chunkOverlap={chunkOverlap}
              similarityK={similarityK}
              query={query}
            />
          ) : (
            <>
              {/* Top Panel - Status bar and step-resumption triggers */}
              <div className="card status-card">
                <div className="status-header">
                  <div>
                    <span className="badge badge-cyan">Pipeline Status</span>
                    <h2>{getCurrentStepLabel()}</h2>
                  </div>
                  
                  {/* HITL Resumption trigger controls */}
                  {nextSteps.length > 0 && nextSteps[0] !== "__end__" && (
                    <div className="resume-controls">
                      <span className="pulse-indicator"></span>
                      <button 
                        onClick={() => handleResume()}
                        className="btn btn-primary btn-pulse"
                        disabled={loading}
                      >
                        Proceed to Next Node &rarr;
                      </button>
                    </div>
                  )}
                </div>

                {error && <div className="error-banner">{error}</div>}
              </div>

              {/* Interactive display boards */}
              {ragState ? (
                <div className="display-board">
                  {/* Visualizer tabs */}
                  <div className="tabs-header">
                    <button
                      className={`tab-btn ${activeTab === "visualizer" ? "active" : ""}`}
                      onClick={() => setActiveTab("visualizer")}
                    >
                      Step Inspection Visualizer
                    </button>
                    <button
                      className={`tab-btn ${activeTab === "rawState" ? "active" : ""}`}
                      onClick={() => setActiveTab("rawState")}
                    >
                      JSON Graph State
                    </button>
                  </div>

                  <div className="tab-content card">
                    <AnimatePresence mode="wait">
                      {activeTab === "visualizer" ? (
                        <motion.div
                          key="visualizer"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="visualizer-content"
                        >
                          {/* INGESTION NODE VISUALIZER */}
                          {ragState.currentStep === "ingestion" && (
                            <div className="node-view">
                              <div className="view-header">
                                <span className="node-badge">Ingestion Agent</span>
                                <h3>Document Text Chunking & Embeddings Output</h3>
                              </div>
                              <p className="section-explain">
                                The document text has been divided into semantic chunks based on character size limits. 
                                Each chunk is passed to Gemini to generate high-dimensional vectors (768 dimensions), 
                                which are indexed in Pinecone.
                              </p>

                              <div className="chunks-list">
                                <h4>Generated Text Chunks ({ragState.chunks?.length ?? 0} total)</h4>
                                <div className="chunks-grid">
                                  {ragState.chunks?.map((chunk, idx) => (
                                    <div key={idx} className="chunk-item card">
                                      <div className="chunk-header">
                                        <span className="chunk-label">Chunk #{idx + 1}</span>
                                        <span className="chunk-size-label">{chunk.length} chars</span>
                                      </div>
                                      <p className="chunk-text">{chunk}</p>
                                      {ragState.embeddings?.[idx] && (
                                        <div className="embedding-viz">
                                          <span className="vector-label">Gemini Embedding Vector (Preview first 10 dims):</span>
                                          <code className="vector-code">
                                            [{ragState.embeddings[idx].slice(0, 10).map(v => v.toFixed(4)).join(", ")}...]
                                          </code>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* RETRIEVAL NODE VISUALIZER */}
                          {ragState.currentStep === "retrieval" && (
                            <div className="node-view">
                              <div className="view-header">
                                <span className="node-badge node-badge-cyan">Retrieval Agent</span>
                                <h3>Pinecone Similarity Search Context Matches</h3>
                              </div>
                              <p className="section-explain">
                                Your search query string is converted to a vector using the same Gemini embedding model. 
                                We query Pinecone to perform similarity calculations, retrieving the closest matching text chunks.
                              </p>

                              <div className="query-vector-preview">
                                <h4>Query Text: &quot;{ragState.query}&quot;</h4>
                                {ragState.queryVector && (
                                  <div className="embedding-viz">
                                    <span className="vector-label">Query Embedding Vector (Preview first 10 dims):</span>
                                    <code className="vector-code">
                                      [{ragState.queryVector.slice(0, 10).map(v => v.toFixed(4)).join(", ")}...]
                                    </code>
                                  </div>
                                )}
                              </div>

                              <div className="retrieved-list">
                                <h4>Nearest Neighbor Text Segments (Top {ragState.similarityK} matches)</h4>
                                <div className="chunks-grid">
                                  {ragState.retrievedContext?.map((match, idx) => (
                                    <div key={idx} className="chunk-item card match-card">
                                      <div className="chunk-header">
                                        <span className="chunk-label match-idx">Match Rank #{idx + 1}</span>
                                        <span className="badge badge-cyan">
                                          Score: {(match.similarity * 100).toFixed(1)}%
                                        </span>
                                      </div>
                                      <p className="chunk-text">{match.text}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* GENERATION NODE VISUALIZER */}
                          {ragState.currentStep === "generation" && (
                            <div className="node-view">
                              <div className="view-header">
                                <span className="node-badge node-badge-indigo">Generation Agent</span>
                                <h3>Synthesized Response grounded by retrieved context</h3>
                              </div>
                              <p className="section-explain">
                                The generation agent compiles the user query and matched segments into a grounded prompt. 
                                Gemini 2.5 Flash processes this prompt to answer without hallucinations.
                              </p>

                              <div className="prompt-preview card">
                                <h4>Constructed Gemini Input Prompt Context:</h4>
                                <pre>
                                  <code>{`You are an educational RAG assistant. Answer the user query using ONLY the provided retrieved context. Be concise, direct, and refer back to context segments to ground your answers.

Retrieved Context Chunks:
--------------------------------------------------
${ragState.retrievedContext?.map((c, i) => `[Chunk #${i + 1} | Score: ${(c.similarity * 100).toFixed(1)}%]\n${c.text}`).join("\n\n")}
--------------------------------------------------

User Query: ${ragState.query}

Helpful Answer:`}</code>
                                </pre>
                              </div>

                              <div className="final-generation">
                                <h4>Synthesized Final Response:</h4>
                                <div className="card answer-card">
                                  <p className="answer-text">{ragState.generation}</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* INITIAL SESSION STATE */}
                          {ragState.currentStep === "init" && (
                            <div className="node-view">
                              <div className="view-header">
                                <span className="node-badge">State Initialization</span>
                                <h3>Document metadata successfully loaded</h3>
                              </div>
                              <p className="section-explain">
                                The RAG state graph was initialized for document <strong>{ragState.fileName}</strong>. 
                                Click &quot;Proceed to Next Node&quot; to start chunking and database upload.
                              </p>
                            </div>
                          )}
                        </motion.div>
                      ) : (
                        <motion.div
                          key="rawState"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="raw-state-content"
                        >
                          <h3>Raw LangGraph Annotations State Output</h3>
                          <p className="section-explain">This board displays the actual JSON object stored inside the active checkpointer thread.</p>
                          <pre className="json-pre">
                            <code>{JSON.stringify(ragState, null, 2)}</code>
                          </pre>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <div className="empty-display card">
                  <span className="visual-icon">&curren;</span>
                  <h3>No Active Sandbox session</h3>
                  <p>Upload a document from the configuration panel to start testing the workflow nodes.</p>
                </div>
              )}
            </>
          )}
        </motion.section>
      </main>

      <style>{`
        .sandbox-wrapper {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .nav-header {
          border-bottom: 1px solid hsl(var(--border-color));
          background: rgba(10, 15, 30, 0.5);
          backdrop-filter: blur(10px);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .nav-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1rem 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .logo-section {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 700;
          font-size: 1.5rem;
          letter-spacing: -0.03em;
        }
        .logo-text span {
          color: hsl(var(--accent-indigo));
        }
        .logo-glow {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: hsl(var(--accent-cyan));
          box-shadow: 0 0 10px hsl(var(--accent-cyan));
        }
        .nav-links {
          display: flex;
          gap: 0.75rem;
        }
        .btn-sm {
          padding: 0.5rem 1rem;
          font-size: 0.85rem;
        }
        .sandbox-content {
          display: flex;
          gap: 2rem;
          margin-top: 1.5rem;
          align-items: start;
        }
        .side-panel {
          width: 340px;
          flex-shrink: 0;
        }
        .main-display {
          flex-grow: 1;
          min-width: 0;
        }
        .config-card {
          position: sticky;
          top: 85px;
        }

        /* n8n-style Workflow Workspace */
        .n8n-workspace {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3.5rem 1.5rem;
          min-height: 480px;
          position: relative;
          background: radial-gradient(circle, rgba(15, 23, 42, 0.95) 0%, rgba(10, 15, 30, 0.98) 100%),
                      url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M 20 0 L 0 0 0 20' fill='none' stroke='rgba(255, 255, 255, 0.035)' stroke-width='1'/%3E%3C/svg%3E");
          border: 1px solid hsl(var(--border-color));
          border-radius: var(--border-radius-lg);
          box-shadow: inset 0 0 40px rgba(0, 0, 0, 0.6);
        }
        .n8n-workspace-header {
          text-align: center;
          margin-bottom: 3rem;
          width: 100%;
        }
        .n8n-pipeline-title {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          margin-bottom: 0.5rem;
        }
        .n8n-pipeline-title h2 {
          margin: 0;
          font-size: 1.6rem;
          background: linear-gradient(135deg, hsl(var(--text-primary)) 30%, hsl(var(--accent-cyan)) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .n8n-live-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.2rem 0.5rem;
          font-size: 0.7rem;
          font-weight: 700;
          color: hsl(var(--accent-cyan));
          background: hsl(var(--accent-cyan) / 0.1);
          border: 1px solid hsl(var(--accent-cyan) / 0.3);
          border-radius: var(--border-radius-sm);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          box-shadow: 0 0 10px hsl(var(--accent-cyan) / 0.15);
          animation: pulseGlow 2s infinite alternate;
        }
        @keyframes pulseGlow {
          0% { box-shadow: 0 0 5px hsl(var(--accent-cyan) / 0.1); opacity: 0.8; }
          100% { box-shadow: 0 0 12px hsl(var(--accent-cyan) / 0.3); opacity: 1; }
        }
        .n8n-log-text {
          font-size: 0.95rem;
          color: hsl(var(--text-secondary));
          margin: 0;
          font-weight: 400;
        }
        .n8n-nodes-container {
          width: 100%;
          overflow-x: auto;
          display: flex;
          justify-content: center;
          padding: 1.5rem 0.5rem;
        }
        .n8n-nodes-row {
          display: flex;
          align-items: center;
          gap: 0;
        }
        .n8n-node {
          position: relative;
          width: 220px;
          background: rgba(15, 23, 42, 0.8);
          border: 1px solid hsl(var(--border-color));
          border-radius: var(--border-radius-md);
          padding: 1rem;
          display: flex;
          flex-direction: column;
          transition: var(--transition-smooth);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(8px);
        }
        .n8n-node-bar {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          border-top-left-radius: var(--border-radius-md);
          border-top-right-radius: var(--border-radius-md);
        }
        /* Colored header bars by type */
        .n8n-type-input, .n8n-type-query-input, .n8n-type-prompt-input {
          background-color: hsl(var(--accent-indigo));
        }
        .n8n-type-text-splitter, .n8n-type-system-prompt {
          background-color: hsl(var(--accent-cyan));
        }
        .n8n-type-embedding, .n8n-type-llm-orchestrator {
          background-color: hsl(var(--accent-emerald));
        }
        .n8n-type-vector-db, .n8n-type-similarity-search, .n8n-type-output-context, .n8n-type-grounded-output {
          background-color: hsl(var(--accent-rose));
        }
        
        .n8n-port-in, .n8n-port-out {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: hsl(var(--bg-tertiary));
          border: 2px solid hsl(var(--border-color));
          z-index: 5;
        }
        .n8n-port-in {
          left: -4px;
        }
        .n8n-port-out {
          right: -4px;
        }
        
        .n8n-node-content {
          display: flex;
          gap: 0.75rem;
          align-items: flex-start;
          margin-bottom: 0.5rem;
        }
        .n8n-node-icon-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: rgba(255, 255, 255, 0.04);
          border-radius: var(--border-radius-sm);
          border: 1px solid rgba(255, 255, 255, 0.08);
          font-size: 1.25rem;
          flex-shrink: 0;
        }
        .n8n-node-details {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .n8n-node-type-label {
          font-size: 0.65rem;
          font-weight: 600;
          color: hsl(var(--text-muted));
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .n8n-node-details h4 {
          font-size: 0.95rem;
          margin: 0 0 0.15rem 0;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .n8n-node-desc {
          font-size: 0.75rem;
          color: hsl(var(--text-muted));
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .n8n-node-status {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          height: 12px;
          margin-top: 0.25rem;
        }
        
        /* Node Execution States */
        .n8n-node.completed {
          border-color: hsl(var(--accent-emerald) / 0.6);
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.15);
        }
        .n8n-node.completed .n8n-port-in, .n8n-node.completed .n8n-port-out {
          border-color: hsl(var(--accent-emerald));
          background: hsl(var(--accent-emerald));
        }
        
        .n8n-node.running {
          border-color: hsl(var(--accent-cyan));
          box-shadow: 0 0 20px hsl(var(--accent-cyan) / 0.35);
          animation: runningPulse 1.5s infinite alternate;
        }
        .n8n-node.running .n8n-port-in, .n8n-node.running .n8n-port-out {
          border-color: hsl(var(--accent-cyan));
          background: hsl(var(--accent-cyan));
        }
        @keyframes runningPulse {
          0% { box-shadow: 0 0 10px hsl(var(--accent-cyan) / 0.15); }
          100% { box-shadow: 0 0 25px hsl(var(--accent-cyan) / 0.45); }
        }
        
        .n8n-node.pending {
          opacity: 0.4;
          box-shadow: none;
        }
        
        /* Status dots */
        .status-dot {
          display: inline-block;
          font-weight: bold;
        }
        .dot-completed {
          color: hsl(var(--accent-emerald));
          font-size: 0.85rem;
        }
        .dot-running {
          width: 8px;
          height: 8px;
          background: hsl(var(--accent-cyan));
          border-radius: 50%;
          box-shadow: 0 0 8px hsl(var(--accent-cyan));
          animation: statusDotPulse 1.2s infinite;
        }
        @keyframes statusDotPulse {
          0% { transform: scale(0.8); opacity: 0.5; }
          50% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(0.8); opacity: 0.5; }
        }
        .dot-pending {
          width: 8px;
          height: 8px;
          background: hsl(var(--border-color));
          border-radius: 50%;
        }
        
        /* Connectors & Dash Flow Animation */
        .n8n-connector {
          display: flex;
          align-items: center;
          width: 60px;
          flex-shrink: 0;
          position: relative;
          z-index: 1;
        }
        .connector-svg {
          overflow: visible;
        }
        .animated-flow {
          stroke-dasharray: 6, 6;
          animation: flowDash 1s linear infinite;
        }
        @keyframes flowDash {
          from {
            stroke-dashoffset: 12;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
        .config-card h3 {
          margin-bottom: 0.25rem;
        }
        .card-desc {
          font-size: 0.85rem;
          color: hsl(var(--text-muted));
          margin-bottom: 1.5rem;
        }
        .config-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .divider {
          border: 0;
          height: 1px;
          background: hsl(var(--border-color));
          margin: 2rem 0 1.5rem;
        }
        .status-card {
          margin-bottom: 1.5rem;
        }
        .status-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }
        .status-header h2 {
          margin-top: 0.5rem;
          font-size: 1.5rem;
        }
        .resume-controls {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .pulse-indicator {
          width: 10px;
          height: 10px;
          background-color: hsl(var(--accent-indigo));
          border-radius: 50%;
          animation: pulse 1.8s infinite;
        }
        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 hsl(var(--accent-indigo) / 0.7);
          }
          70% {
            box-shadow: 0 0 0 10px hsl(var(--accent-indigo) / 0);
          }
          100% {
            box-shadow: 0 0 0 0 hsl(var(--accent-indigo) / 0);
          }
        }
        .btn-pulse {
          box-shadow: 0 4px 14px hsl(var(--accent-indigo) / 0.3);
        }
        .error-banner {
          background: hsl(var(--accent-rose) / 0.15);
          border: 1px solid hsl(var(--accent-rose) / 0.25);
          color: hsl(var(--accent-rose));
          padding: 0.75rem 1rem;
          border-radius: var(--border-radius-md);
          font-size: 0.9rem;
          margin-top: 1rem;
        }
        .empty-display {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 5rem 2rem;
          color: hsl(var(--text-muted));
        }
        .visual-icon {
          font-size: 4rem;
          line-height: 1;
          margin-bottom: 1.5rem;
          color: hsl(var(--border-color));
        }
        .empty-display h3 {
          color: hsl(var(--text-secondary));
          margin-bottom: 0.5rem;
        }
        .tabs-header {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }
        .tab-btn {
          background: transparent;
          border: none;
          color: hsl(var(--text-muted));
          font-family: var(--font-sans);
          font-weight: 500;
          font-size: 0.95rem;
          padding: 0.5rem 1rem;
          cursor: pointer;
          border-radius: var(--border-radius-sm);
          transition: var(--transition-smooth);
        }
        .tab-btn:hover {
          color: hsl(var(--text-secondary));
          background: hsl(var(--bg-secondary));
        }
        .tab-btn.active {
          color: hsl(var(--text-primary));
          background: hsl(var(--bg-tertiary));
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
        }
        .node-view {
          display: flex;
          flex-direction: column;
        }
        .view-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        .node-badge {
          background: hsl(var(--accent-indigo) / 0.15);
          color: hsl(var(--accent-indigo));
          border: 1px solid hsl(var(--accent-indigo) / 0.25);
          padding: 0.25rem 0.5rem;
          font-size: 0.75rem;
          font-weight: 600;
          border-radius: var(--border-radius-sm);
          text-transform: uppercase;
        }
        .node-badge-cyan {
          background: hsl(var(--accent-cyan) / 0.15);
          color: hsl(var(--accent-cyan));
          border: 1px solid hsl(var(--accent-cyan) / 0.25);
        }
        .node-badge-indigo {
          background: hsl(var(--accent-indigo) / 0.15);
          color: hsl(var(--accent-indigo));
          border: 1px solid hsl(var(--accent-indigo) / 0.25);
        }
        .section-explain {
          font-size: 0.95rem;
          color: hsl(var(--text-secondary));
          margin-bottom: 2rem;
          line-height: 1.5;
        }
        .chunks-list, .retrieved-list {
          margin-top: 1rem;
        }
        .chunks-list h4, .retrieved-list h4, .query-vector-preview h4 {
          margin-bottom: 1rem;
          font-size: 1.1rem;
          border-bottom: 1px solid hsl(var(--border-color));
          padding-bottom: 0.5rem;
        }
        .chunks-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }
        .chunk-item {
          background: hsl(var(--bg-secondary));
          padding: 1.25rem;
          border-radius: var(--border-radius-md);
        }
        .chunk-header {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .chunk-label {
          color: hsl(var(--accent-indigo));
        }
        .match-idx {
          color: hsl(var(--accent-cyan));
        }
        .chunk-size-label {
          color: hsl(var(--text-muted));
        }
        .chunk-text {
          font-size: 0.95rem;
          line-height: 1.5;
          margin-bottom: 1rem;
          white-space: pre-wrap;
        }
        .embedding-viz {
          background: hsl(var(--bg-tertiary));
          padding: 0.75rem 1rem;
          border-radius: var(--border-radius-sm);
          border: 1px solid hsl(var(--border-color));
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .vector-label {
          font-size: 0.75rem;
          color: hsl(var(--text-muted));
          font-weight: 500;
        }
        .vector-code {
          font-size: 0.8rem;
          color: hsl(var(--accent-cyan));
          word-break: break-all;
        }
        .query-vector-preview {
          background: hsl(var(--bg-secondary));
          padding: 1.25rem;
          border-radius: var(--border-radius-md);
          margin-bottom: 1.5rem;
        }
        .match-card {
          border-left: 3px solid hsl(var(--accent-cyan));
        }
        .prompt-preview {
          margin-bottom: 1.5rem;
        }
        .prompt-preview pre {
          font-size: 0.8rem;
          max-height: 250px;
          overflow-y: auto;
          white-space: pre-wrap;
        }
        .final-generation {
          margin-top: 1.5rem;
        }
        .answer-card {
          background: hsl(var(--bg-secondary));
          border-left: 4px solid hsl(var(--accent-indigo));
          padding: 1.5rem;
        }
        .answer-text {
          font-size: 1.05rem;
          line-height: 1.6;
          color: hsl(var(--text-primary));
          margin: 0;
          white-space: pre-wrap;
        }
        .json-pre {
          max-height: 600px;
          overflow: auto;
          font-size: 0.8rem;
        }
        @media (max-width: 820px) {
          .sandbox-content {
            flex-direction: column;
          }
          .side-panel {
            width: 100% !important;
            margin-right: 0 !important;
          }
          .config-card {
            position: static;
          }
        }
      `}</style>
    </div>
  );
}
