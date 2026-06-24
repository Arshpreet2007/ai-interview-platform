"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

interface Question {
  id: string;
  question: string;
  order: number;
  answer?: string;
  score?: number;
  feedback?: string;
}

interface Session {
  id: string;
  category: string;
  difficulty: string;
  status: string;
  score?: number;
  questions: Question[];
}

export default function ResultsPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.id as string;
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/sessions/${sessionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load results");
        setSession(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [sessionId]);

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Inter', system-ui, sans-serif", background: "linear-gradient(135deg, #f0f0ff, #eff6ff)" }}>
      <p style={{ color: "#6366f1", fontSize: 16 }}>Loading results...</p>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Inter', system-ui, sans-serif" }}>
      <p style={{ color: "#ef4444" }}>{error}</p>
    </div>
  );

  if (!session) return null;

  const answeredQuestions = session.questions.filter(q => q.answer);
  const avgScore = answeredQuestions.length
    ? Math.round(answeredQuestions.reduce((sum, q) => sum + (q.score ?? 0), 0) / answeredQuestions.length)
    : 0;

  const getScoreColor = (score: number) => {
    if (score >= 8) return "#16a34a";
    if (score >= 6) return "#d97706";
    return "#dc2626";
  };

  const getScoreBg = (score: number) => {
    if (score >= 8) return "#f0fdf4";
    if (score >= 6) return "#fffbeb";
    return "#fef2f2";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 8) return "Excellent! 🎉";
    if (score >= 6) return "Good job! 👍";
    if (score >= 4) return "Keep practising! 💪";
    return "Needs improvement 📚";
  };

  const DIFF_COLORS: Record<string, string> = { easy: "#22c55e", medium: "#f59e0b", hard: "#ef4444" };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f0ff 0%, #faf5ff 50%, #eff6ff 100%)",
      fontFamily: "'Inter', system-ui, sans-serif", padding: 24 }}>

      {/* Header */}
      <div style={{ maxWidth: 760, margin: "0 auto", display: "flex",
        justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🎯</div>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#18181b" }}>AI Interview</span>
        </div>
        <button onClick={() => router.push("/dashboard")} style={{
          padding: "8px 16px", borderRadius: 8, border: "1.5px solid #e4e4e7",
          background: "#fff", color: "#71717a", fontSize: 13, cursor: "pointer" }}>
          New Session
        </button>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        {/* Overall Score */}
        <div style={{ background: "#fff", borderRadius: 20,
          boxShadow: "0 8px 40px rgba(99,102,241,0.10)", padding: 36, marginBottom: 24, textAlign: "center" }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#6366f1", textTransform: "uppercase",
            letterSpacing: "0.08em", marginBottom: 16 }}>Session Complete</p>
          <div style={{ fontSize: 72, fontWeight: 800, color: getScoreColor(avgScore), lineHeight: 1 }}>
            {avgScore}<span style={{ fontSize: 32 }}>/10</span>
          </div>
          <p style={{ fontSize: 18, fontWeight: 600, color: "#18181b", marginTop: 12 }}>
            {getScoreLabel(avgScore)}
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 16 }}>
            <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 6,
              background: `${DIFF_COLORS[session.difficulty]}18`, color: DIFF_COLORS[session.difficulty],
              textTransform: "capitalize" }}>{session.difficulty}</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: "#71717a",
              background: "#f4f4f5", padding: "4px 10px", borderRadius: 6 }}>{session.category}</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: "#71717a",
              background: "#f4f4f5", padding: "4px 10px", borderRadius: 6 }}>
              {answeredQuestions.length}/{session.questions.length} answered
            </span>
          </div>
        </div>

        {/* Per Question Results */}
        <h2 style={{ fontSize: 16, fontWeight: 700, color: "#18181b", marginBottom: 16 }}>
          Question Breakdown
        </h2>
        {session.questions.map((q, i) => {
          const fb = q.feedback ? (() => { try { return JSON.parse(q.feedback!); } catch { return null; } })() : null;
          return (
            <div key={q.id} style={{ background: "#fff", borderRadius: 16,
              boxShadow: "0 4px 20px rgba(99,102,241,0.07)", padding: 24, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#6366f1",
                  textTransform: "uppercase", letterSpacing: "0.08em" }}>Q{i + 1}</span>
                {q.score !== undefined && q.score !== null ? (
                  <span style={{ fontSize: 15, fontWeight: 700, color: getScoreColor(q.score),
                    background: getScoreBg(q.score), padding: "4px 12px", borderRadius: 8 }}>
                    {q.score}/10
                  </span>
                ) : (
                  <span style={{ fontSize: 12, color: "#a1a1aa", background: "#f4f4f5",
                    padding: "4px 12px", borderRadius: 8 }}>Not answered</span>
                )}
              </div>
              <p style={{ fontSize: 15, fontWeight: 600, color: "#18181b", margin: "0 0 12px", lineHeight: 1.5 }}>
                {q.question}
              </p>
              {q.answer && (
                <div style={{ background: "#fafafa", borderRadius: 10, padding: "10px 14px", marginBottom: 12 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#71717a", marginBottom: 4 }}>YOUR ANSWER</p>
                  <p style={{ fontSize: 14, color: "#3f3f46", margin: 0, lineHeight: 1.5 }}>{q.answer}</p>
                </div>
              )}
              {fb && (
                <>
                  {fb.strengths?.length > 0 && (
                    <div style={{ marginBottom: 10 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#16a34a", marginBottom: 6 }}>✅ STRENGTHS</p>
                      {fb.strengths.map((s: string, idx: number) => (
                        <p key={idx} style={{ margin: "3px 0", fontSize: 13, color: "#3f3f46",
                          paddingLeft: 10, borderLeft: "2px solid #22c55e" }}>{s}</p>
                      ))}
                    </div>
                  )}
                  {fb.tips?.length > 0 && (
                    <div style={{ marginBottom: 10 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#6366f1", marginBottom: 6 }}>💡 TIPS</p>
                      {fb.tips.map((t: string, idx: number) => (
                        <p key={idx} style={{ margin: "3px 0", fontSize: 13, color: "#3f3f46",
                          paddingLeft: 10, borderLeft: "2px solid #6366f1" }}>{t}</p>
                      ))}
                    </div>
                  )}
                  {fb.modelAnswer && (
                    <div style={{ background: "#f8f8ff", borderRadius: 8, padding: "10px 14px" }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#71717a", marginBottom: 4 }}>📝 MODEL ANSWER</p>
                      <p style={{ fontSize: 13, color: "#52525b", margin: 0, lineHeight: 1.5 }}>{fb.modelAnswer}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}

        {/* Actions */}
        {/* Actions */}
<div style={{ display: "flex", gap: 12, marginTop: 8, marginBottom: 40 }}>
  <button onClick={() => router.push("/dashboard?tab=history")} style={{
    flex: 1, padding: "13px", borderRadius: 12, border: "1.5px solid #e4e4e7",
    background: "#fff", color: "#6366f1", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
    ← Back to History
  </button>
  <button onClick={() => router.push("/dashboard?tab=practice")} style={{
    flex: 1, padding: "13px", borderRadius: 12, border: "none",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
    Start New Session →
  </button>
</div>
      </div>
    </div>
  );
}