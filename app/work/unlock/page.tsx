"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function UnlockContent() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/work/rio-tinto-tasklist-agent";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/work/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      router.push(redirect);
    } else {
      setError(true);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center" style={{ background: "#faf9f6" }}>
      <div style={{ maxWidth: "360px", width: "100%", padding: "0 24px" }}>
        <p style={{ fontFamily: "var(--font-inter)", fontSize: "11px", letterSpacing: "0.19em", textTransform: "uppercase", color: "#66675f", fontWeight: 600, marginBottom: "16px" }}>Case Studies</p>
        <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: "32px", lineHeight: 1.08, letterSpacing: "-0.045em", color: "#20211e", marginBottom: "32px" }}>
          Password required.
        </h1>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(false); }}
            placeholder="Enter password"
            autoFocus
            style={{
              width: "100%",
              padding: "12px 0",
              fontFamily: "var(--font-inter)",
              fontSize: "15px",
              color: "#20211e",
              background: "transparent",
              border: "none",
              borderBottom: `1px solid ${error ? "#c0392b" : "#d8d7d0"}`,
              outline: "none",
              marginBottom: "8px",
            }}
          />
          {error && (
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "12px", color: "#c0392b", marginBottom: "16px" }}>Incorrect password.</p>
          )}
          <button
            type="submit"
            style={{
              marginTop: "24px",
              fontFamily: "var(--font-inter)",
              fontSize: "11px",
              letterSpacing: "0.19em",
              textTransform: "uppercase",
              color: "#20211e",
              background: "transparent",
              border: "1px solid #d8d7d0",
              padding: "10px 24px",
              cursor: "pointer",
            }}
          >
            Unlock
          </button>
        </form>
      </div>
    </main>
  );
}

export default function UnlockPage() {
  return (
    <Suspense>
      <UnlockContent />
    </Suspense>
  );
}
