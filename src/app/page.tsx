import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import React from "react";

export default async function Home() {
  const session = await getServerSession(authOptions);
  let progress = null;

  if (session?.user) {
    progress = await db.progress.findUnique({
      where: { userId: (session.user as { id: string }).id },
    });
  }

  return (
    <div className="home-wrapper">
      {/* Navigation Header */}
      <header className="nav-header">
        <div className="nav-container">
          <div className="logo-section">
            <span className="logo-glow"></span>
            <span className="logo-text">RAG.<span>edu</span></span>
          </div>
          <nav className="nav-links">
            {session ? (
              <div className="user-nav">
                <span className="user-welcome">
                  Welcome, <strong>{session.user?.name || session.user?.email}</strong>
                </span>
                <Link href="/sandbox" className="btn btn-cyan btn-sm">
                  Enter Sandbox
                </Link>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/api/auth/signout" className="btn btn-secondary btn-sm">
                  Sign Out
                </a>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link href="/login" className="btn btn-secondary btn-sm">
                  Sign In
                </Link>
                <Link href="/register" className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container">
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-badge">
            <span className="badge badge-indigo">Educational Platform</span>
          </div>
          <h1>Learn Retrieval-Augmented Generation</h1>
          <p className="hero-subtitle">
            An interactive sandbox designed to deconstruct the RAG pipeline. 
            Upload files, customize parameters, visualize semantic embeddings, and trace model responses step-by-step.
          </p>

          <div className="hero-actions">
            {session ? (
              <Link href="/sandbox" className="btn btn-cyan btn-lg">
                Launch RAG Workbench
              </Link>
            ) : (
              <div className="hero-cta-group">
                <Link href="/register" className="btn btn-primary btn-lg">
                  Create Sandbox Account
                </Link>
                <Link href="/login" className="btn btn-secondary btn-lg">
                  Sign In to Your Session
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Dashboard/Stats Panel (If authenticated) */}
        {session && progress && (
          <section className="stats-section">
            <h2>Your Sandbox Overview</h2>
            <div className="stats-grid">
              <div className="card stat-card">
                <span className="stat-label">Documents Processed</span>
                <span className="stat-value">{progress.docsUploadedCount}</span>
                <span className="stat-desc">Parsed and vectorized into Pinecone</span>
              </div>
              <div className="card stat-card">
                <span className="stat-label">Queries Run</span>
                <span className="stat-value">{progress.queriesAskedCount}</span>
                <span className="stat-desc">Semantic similarity queries checked</span>
              </div>
              <div className="card stat-card">
                <span className="stat-label">Inspection Nodes Triggered</span>
                <span className="stat-value">{progress.stepsInspectedCount}</span>
                <span className="stat-desc">Human-in-the-loop pauses analyzed</span>
              </div>
            </div>
          </section>
        )}

        {/* Learning Pipeline Overview */}
        <section className="pipeline-overview">
          <h2>Deconstruct the RAG Workflow</h2>
          <p className="section-desc">Our sandbox splits RAG execution into three observable milestones:</p>
          
          <div className="pipeline-grid">
            <div className="card step-card">
              <div className="step-num">01</div>
              <h3>Document Ingestion</h3>
              <p>Upload textbooks or PDFs. Watch them get split using customizable chunks and vectorized into vectors using Gemini 2.5 Flash.</p>
            </div>
            <div className="card step-card">
              <div className="step-num">02</div>
              <h3>Semantic Retrieval</h3>
              <p>Type a question. Observe the system convert queries to vectors and pull matching chunks from Pinecone using similarity scores.</p>
            </div>
            <div className="card step-card">
              <div className="step-num">03</div>
              <h3>Response Generation</h3>
              <p>Inspect the complete prompt sent to the LLM. See how retrieved context grounds Gemini 2.5 Flash to synthesize answers.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="home-footer">
        <p>&copy; 2026 RAG.edu. Built for Educational exploration.</p>
      </footer>

      {/* Local Page Styling */}
      <style>{`
        .home-wrapper {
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
        .user-nav {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }
        .user-welcome {
          font-size: 0.9rem;
          color: hsl(var(--text-secondary));
        }
        .auth-buttons {
          display: flex;
          gap: 0.75rem;
        }
        .btn-sm {
          padding: 0.5rem 1rem;
          font-size: 0.85rem;
        }
        .btn-lg {
          padding: 0.85rem 2rem;
          font-size: 1.05rem;
        }
        .hero {
          text-align: center;
          padding: 6rem 0 4rem;
          max-width: 800px;
          margin: 0 auto;
        }
        .hero-badge {
          margin-bottom: 1.5rem;
        }
        .hero-subtitle {
          font-size: 1.2rem;
          line-height: 1.7;
          margin-bottom: 2.5rem;
          color: hsl(var(--text-secondary));
        }
        .hero-actions {
          display: flex;
          justify-content: center;
          gap: 1rem;
        }
        .hero-cta-group {
          display: flex;
          gap: 1rem;
        }
        .stats-section {
          margin-top: 2rem;
          margin-bottom: 4rem;
        }
        .stats-section h2 {
          text-align: center;
          margin-bottom: 2rem;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }
        .stat-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .stat-label {
          font-size: 0.9rem;
          font-weight: 500;
          color: hsl(var(--text-muted));
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.5rem;
        }
        .stat-value {
          font-size: 3rem;
          font-weight: 700;
          color: hsl(var(--accent-cyan));
          line-height: 1;
          margin-bottom: 0.5rem;
          text-shadow: 0 0 15px hsl(var(--accent-cyan) / 0.2);
        }
        .stat-desc {
          font-size: 0.85rem;
          color: hsl(var(--text-secondary));
        }
        .pipeline-overview {
          margin-bottom: 6rem;
        }
        .pipeline-overview h2 {
          text-align: center;
          margin-bottom: 0.5rem;
        }
        .section-desc {
          text-align: center;
          color: hsl(var(--text-secondary));
          margin-bottom: 3rem;
        }
        .pipeline-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 1.5rem;
        }
        .step-card {
          position: relative;
          overflow: hidden;
        }
        .step-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 4px;
          height: 100%;
          background: hsl(var(--accent-indigo));
        }
        .step-num {
          font-size: 3rem;
          font-weight: 700;
          color: hsl(var(--accent-indigo) / 0.15);
          position: absolute;
          top: 1rem;
          right: 1.5rem;
        }
        .step-card h3 {
          margin-top: 0.5rem;
          margin-bottom: 1rem;
        }
        .home-footer {
          margin-top: auto;
          border-top: 1px solid hsl(var(--border-color));
          padding: 2rem 0;
          text-align: center;
          color: hsl(var(--text-muted));
          font-size: 0.9rem;
        }
      `}</style>
    </div>
  );
}
