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
  questions: Question[];
}

export default function SessionPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.id as string;
  const [session, setSession] = useState<Session | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  type Feedback = {
    score?: number;
    strengths?: string[];
    improvements?: string[];
    modelAnswer?: string;
  };

  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const [error, setError] = useState<string>("");

  // Go errors-handling answer exists as a string for the interview prompt.

  useEffect(() => {
    const t = setTimeout(() => {}, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/sessions/${sessionId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load session");
        setSession(data);
        const firstUnanswered = data.questions.findIndex(
          (q: Question) => !q.answer,
        );
        setCurrentIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Failed to load session";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [sessionId]);

  const handleSubmit = async () => {
    if (!answer.trim()) return;

    setSubmitting(true);
    setFeedback(null);

    // keep user on this page; show validation under the question
    setError("");

    try {
      const token = localStorage.getItem("token");
      const currentQuestion = session!.questions[currentIndex];

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/sessions/${sessionId}/answers`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ questionId: currentQuestion.id, answer }),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        // NestJS validation typically returns { message: string | string[], error, statusCode }
        const dataAny = data as { message?: unknown };
        const msgValue = dataAny?.message;

        const msg =
          typeof msgValue === "string"
            ? msgValue
            : Array.isArray(msgValue)
              ? msgValue.join(", ")
              : ((Array.isArray((msgValue as unknown[] | undefined) ?? [])
                  ? (msgValue as unknown[])[0]
                  : undefined) ?? "Failed to submit answer");

        throw new Error(String(msg));
      }

      setFeedback(data as Feedback);

      setSession((prev) => {
        if (!prev) return prev;
        const updated = [...prev.questions];
        updated[currentIndex] = {
          ...updated[currentIndex],
          answer,
          score: data.score,
        };
        return { ...prev, questions: updated };
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to submit answer";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (session && currentIndex < session.questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setAnswer("");
      setFeedback(null);
    } else {
      router.push(`/session/${sessionId}/results`);
    }
  };

  if (loading)
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Inter', system-ui, sans-serif",
          background: "linear-gradient(135deg, #f0f0ff, #eff6ff)",
        }}
      >
        <p style={{ color: "#6366f1", fontSize: 16 }}>
          Loading your session...
        </p>
      </div>
    );

  if (!session) return null;

  const currentQuestion = session.questions[currentIndex];
  const isLast = currentIndex === session.questions.length - 1;
  const answeredCount = session.questions.filter((q) => q.answer).length;
  const DIFF_COLORS: Record<string, string> = {
    easy: "#22c55e",
    medium: "#f59e0b",
    hard: "#ef4444",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #f0f0ff 0%, #faf5ff 50%, #eff6ff 100%)",
        fontFamily: "'Inter', system-ui, sans-serif",
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 760,
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 32,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            🎯
          </div>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#18181b" }}>
            AI Interview
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: "4px 10px",
              borderRadius: 6,
              background: `${DIFF_COLORS[session.difficulty]}18`,
              color: DIFF_COLORS[session.difficulty],
              textTransform: "capitalize",
            }}
          >
            {session.difficulty}
          </span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 500,
              color: "#71717a",
              background: "#f4f4f5",
              padding: "4px 10px",
              borderRadius: 6,
            }}
          >
            {session.category}
          </span>
        </div>
      </div>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 24,
          }}
        >
          <button
            onClick={() => router.push("/practice")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 14px",
              borderRadius: 12,
              border: "1.5px solid #e4e4e7",
              background: "#fff",
              color: "#4f46e5",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ← Back
          </button>

          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: 13, color: "#71717a" }}>
              Question {currentIndex + 1} of {session.questions.length}
            </span>
            <div style={{ fontSize: 13, color: "#71717a", marginTop: 4 }}>
              {answeredCount} answered
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <div style={{ height: 6, background: "#e4e4e7", borderRadius: 99 }}>
            <div
              style={{
                height: "100%",
                borderRadius: 99,
                background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
                width: `${((currentIndex + 1) / session.questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <div
          style={{
            background: "#fff",
            borderRadius: 20,
            boxShadow: "0 8px 40px rgba(99,102,241,0.10)",
            padding: 36,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#6366f1",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: 12,
            }}
          >
            Question {currentIndex + 1}
          </div>
          <p
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: "#18181b",
              lineHeight: 1.6,
              margin: "0 0 24px",
            }}
          >
            {currentQuestion.question}
          </p>
          {error ? (
            <div
              style={{
                marginBottom: 12,
                padding: "10px 12px",
                borderRadius: 10,
                border: "1px solid #fecaca",
                background: "#fef2f2",
                color: "#dc2626",
                fontSize: 13,
              }}
            >
              {error}
            </div>
          ) : null}
          {!feedback ? (
            <>
              <textarea
                value={answer}
                onChange={(e) => {
                  const v = e.target.value;
                  setAnswer(v);

                  // auto-hide validation message once user types enough
                  if (v.trim().length >= 10) setError("");
                }}
                placeholder="Type your answer here..."
                rows={6}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: 12,
                  border: "1.5px solid #e4e4e7",
                  fontSize: 15,
                  resize: "vertical",
                  outline: "none",
                  fontFamily: "inherit",
                  color: "#18181b",
                  background: "#fafafa",
                  boxSizing: "border-box",
                }}
              />
              <button
                onClick={handleSubmit}
                disabled={submitting || !answer.trim()}
                style={{
                  marginTop: 16,
                  width: "100%",
                  padding: "13px",
                  borderRadius: 12,
                  border: "none",
                  background:
                    submitting || !answer.trim()
                      ? "#a5b4fc"
                      : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "#fff",
                  fontSize: 15,
                  fontWeight: 600,
                  cursor:
                    submitting || !answer.trim() ? "not-allowed" : "pointer",
                }}
              >
                {submitting ? "Evaluating your answer..." : "Submit Answer"}
              </button>
            </>
          ) : (
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  marginBottom: 20,
                  padding: "16px 20px",
                  background: "#f0fdf4",
                  borderRadius: 12,
                  border: "1px solid #bbf7d0",
                }}
              >
                <div
                  style={{ fontSize: 36, fontWeight: 800, color: "#16a34a" }}
                >
                  {feedback.score}
                  <span style={{ fontSize: 18 }}>/10</span>
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: "#15803d" }}>
                    Score
                  </p>
                  <p style={{ margin: 0, fontSize: 12, color: "#16a34a" }}>
                  {(feedback.score ?? 0) >= 8
  ? "Excellent!"
  : (feedback.score ?? 0) >= 6
    ? "Good job!"
                        : "Keep practising!"}
                  </p>
                </div>
              </div>
              {(feedback.strengths?.length ?? 0) > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <p
                    style={{
                      fontWeight: 600,
                      color: "#18181b",
                      marginBottom: 8,
                      fontSize: 14,
                    }}
                  >
                    ✅ Strengths
                  </p>
                  {feedback.strengths?.map((s: string, i: number) => (
                    <p
                      key={i}
                      style={{
                        margin: "4px 0",
                        fontSize: 14,
                        color: "#3f3f46",
                        paddingLeft: 12,
                        borderLeft: "3px solid #22c55e",
                      }}
                    >
                      {s}
                    </p>
                  ))}
                </div>
              )}
              {(feedback.improvements?.length ?? 0) > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <p
                    style={{
                      fontWeight: 600,
                      color: "#18181b",
                      marginBottom: 8,
                      fontSize: 14,
                    }}
                  >
                    💡 Tips to improve
                  </p>
                  {feedback.improvements?.map((t: string, i: number) => (
                    <p
                      key={i}
                      style={{
                        margin: "4px 0",
                        fontSize: 14,
                        color: "#3f3f46",
                        paddingLeft: 12,
                        borderLeft: "3px solid #6366f1",
                      }}
                    >
                      {t}
                    </p>
                  ))}
                </div>
              )}
              {feedback.modelAnswer && (
                <div
                  style={{
                    background: "#f8f8ff",
                    borderRadius: 10,
                    padding: "12px 16px",
                    marginBottom: 20,
                  }}
                >
                  <p
                    style={{
                      fontWeight: 600,
                      color: "#18181b",
                      marginBottom: 6,
                      fontSize: 14,
                    }}
                  >
                    📝 Model Answer
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 14,
                      color: "#52525b",
                      lineHeight: 1.6,
                    }}
                  >
                    {feedback.modelAnswer}
                  </p>
                </div>
              )}
              <button
                onClick={handleNext}
                style={{
                  width: "100%",
                  padding: "13px",
                  borderRadius: 12,
                  border: "none",
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "#fff",
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {isLast ? "View Results →" : "Next Question →"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
