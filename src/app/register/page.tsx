"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) {
      setError("Please fill in all required fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const registerRes = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const registerData = await registerRes.json();

      if (!registerRes.ok) {
        setError(registerData.error || "Failed to register account");
        setLoading(false);
        return;
      }

      // Auto-signin after successful registration
      const signinRes = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (signinRes?.error) {
        setError("Account created, but automatic sign-in failed. Please login manually.");
        router.push("/login");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred during signup");
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="card auth-card">
        <div className="auth-header">
          <Link href="/" className="back-link">&larr; Back to Home</Link>
          <h2>Create Sandbox Account</h2>
          <p>Sign up to build, analyze, and run your RAG pipeline</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">Full Name (Optional)</label>
            <input
              id="name"
              type="text"
              placeholder="Alex Student"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address <span className="req">*</span></label>
            <input
              id="email"
              type="email"
              placeholder="student@example.com"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password <span className="req">*</span></label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password <span className="req">*</span></label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              className="input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Registering..." : "Create Account"}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link href="/login">Sign in here</Link>
          </p>
        </div>
      </div>

      <style>{`
        .auth-page-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: hsl(var(--bg-primary));
          padding: 1.5rem;
        }
        .auth-card {
          width: 100%;
          max-width: 440px;
        }
        .auth-header {
          margin-bottom: 1.75rem;
        }
        .back-link {
          font-size: 0.85rem;
          color: hsl(var(--text-muted));
          display: inline-block;
          margin-bottom: 1rem;
        }
        .back-link:hover {
          color: hsl(var(--text-secondary));
        }
        .auth-header h2 {
          margin-bottom: 0.5rem;
        }
        .auth-header p {
          font-size: 0.9rem;
          color: hsl(var(--text-secondary));
          margin: 0;
        }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }
        .req {
          color: hsl(var(--accent-rose));
        }
        .error-banner {
          background: hsl(var(--accent-rose) / 0.15);
          border: 1px solid hsl(var(--accent-rose) / 0.25);
          color: hsl(var(--accent-rose));
          padding: 0.75rem 1rem;
          border-radius: var(--border-radius-md);
          font-size: 0.9rem;
          margin-bottom: 1.5rem;
        }
        .auth-footer {
          margin-top: 1.75rem;
          text-align: center;
          font-size: 0.9rem;
          border-top: 1px solid hsl(var(--border-color));
          padding-top: 1.25rem;
          color: hsl(var(--text-secondary));
        }
      `}</style>
    </div>
  );
}
