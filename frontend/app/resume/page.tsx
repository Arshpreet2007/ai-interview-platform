"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function ResumePage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);

  const handleFile = (f: File) => {
    setError(""); setResult(null);
    if (f.type !== "application/pdf") { setError("Only PDF files are allowed."); return; }
    if (f.size > 5 * 1024 * 1024) { setError("File must be 5 MB or smaller."); return; }
    if (f.size < 1024) { setError("File is too small or empty."); return; }
    setFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true); setError("");
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/resume/upload`, {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");
      setResult(data); setFile(null);
    } catch (err: any) { setError(err.message); } finally { setUploading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f7ff", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <nav style={{ background: "#fff", borderBottom: "1px solid #ede9fe", padding: "0 32px", height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 10, boxShadow: "0 1px 12px rgba(99,102,241,0.07)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
            boxShadow: "0 4px 12px rgba(99,102,241,0.3)" }}>🎯</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "#18181b", letterSpacing: "-0.02em" }}>InterviewAI</div>
            <div style={{ fontSize: 10, color: "#8b5cf6", fontWeight: 700, letterSpacing: "0.08em" }}>PRACTICE PLATFORM</div>
          </div>
        </div>
        <button onClick={() => router.push("/dashboard")} style={{ padding: "8px 20px", borderRadius: 10,
          border: "1.5px solid #ede9fe", background: "#fff", color: "#6366f1", fontSize: 13,
          fontWeight: 600, cursor: "pointer" }}>Dashboard</button>
      </nav>

      <div style={{ maxWidth: 640, margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#ede9fe",
            borderRadius: 99, padding: "4px 14px", marginBottom: 16 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#6366f1" }}>Resume Upload</span>
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: "#18181b", margin: "0 0 8px", letterSpacing: "-0.03em" }}>
            Upload your resume
          </h1>
          <p style={{ fontSize: 15, color: "#71717a", margin: 0 }}>
            We'll analyse it with AI so your interview questions match your background and experience.
          </p>
        </div>

        <div style={{ background: "#fff", borderRadius: 24, boxShadow: "0 8px 48px rgba(99,102,241,0.10)",
          padding: "40px", marginBottom: 24, border: "1px solid #ede9fe" }}>
          <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)} onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            style={{ border: dragging ? "2px dashed #6366f1" : file ? "2px dashed #22c55e" : "2px dashed #c7d2fe",
              borderRadius: 16, padding: "48px 24px", textAlign: "center", cursor: "pointer",
              background: dragging ? "#eef2ff" : file ? "#f0fdf4" : "#fafafe",
              transition: "all 0.2s", marginBottom: 24 }}>
            <input ref={fileRef} type="file" accept=".pdf,application/pdf" style={{ display: "none" }}
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            <div style={{ fontSize: 40, marginBottom: 12 }}>{file ? "PDF Selected" : "Click or drag to upload"}</div>
            {file ? (
              <>
                <p style={{ fontSize: 15, fontWeight: 700, color: "#16a34a", margin: "0 0 4px" }}>{file.name}</p>
                <p style={{ fontSize: 13, color: "#71717a", margin: 0 }}>{(file.size / 1024).toFixed(1)} KB · Click to change</p>
              </>
            ) : (
              <>
                <p style={{ fontSize: 15, fontWeight: 600, color: "#18181b", margin: "0 0 6px" }}>Drop your PDF here or click to browse</p>
                <p style={{ fontSize: 13, color: "#71717a", margin: 0 }}>PDF only · Max 5 MB · Up to 10 pages</p>
              </>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
            {["PDF files only", "Max 5 MB size", "Up to 10 pages", "7 uploads per day"].map((text, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px",
                background: "#fafafe", borderRadius: 10, border: "1px solid #ede9fe" }}>
                <span style={{ fontSize: 13, color: "#52525b", fontWeight: 500 }}>✓ {text}</span>
              </div>
            ))}
          </div>

          {error && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12,
            padding: "12px 16px", color: "#dc2626", fontSize: 13, marginBottom: 20 }}>✗ {error}</div>}

          <button onClick={handleUpload} disabled={!file || uploading} style={{
            width: "100%", padding: "16px", borderRadius: 14, border: "none",
            background: !file || uploading ? "#a5b4fc" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
            color: "#fff", fontSize: 16, fontWeight: 700,
            cursor: !file || uploading ? "not-allowed" : "pointer",
            boxShadow: !file || uploading ? "none" : "0 4px 20px rgba(99,102,241,0.35)" }}>
            {uploading ? "Analysing your resume..." : "Upload & Analyse →"}
          </button>
        </div>

        {result && (
          <div style={{ background: "#fff", borderRadius: 24, boxShadow: "0 8px 48px rgba(99,102,241,0.10)",
            padding: "36px", border: "1px solid #ede9fe" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f0fdf4",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>✓</div>
              <div>
                <p style={{ fontWeight: 700, color: "#16a34a", margin: 0, fontSize: 15 }}>Resume analysed successfully!</p>
                <p style={{ fontSize: 12, color: "#71717a", margin: 0 }}>{result.uploadsRemainingToday} uploads remaining today</p>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
              {[
                { label: "Role", value: result.parsed?.role ?? "—" },
                { label: "Level", value: result.parsed?.level ?? "—" },
                { label: "Experience", value: result.parsed?.years ? `${result.parsed.years} years` : "—" },
                { label: "Pages", value: `${result.pages} page${result.pages !== 1 ? "s" : ""}` },
              ].map((item, i) => (
                <div key={i} style={{ padding: "14px 16px", background: "#fafafe", borderRadius: 12, border: "1px solid #ede9fe" }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: "#8b5cf6", textTransform: "uppercase",
                    letterSpacing: "0.06em", margin: "0 0 4px" }}>{item.label}</p>
                  <p style={{ fontSize: 15, fontWeight: 600, color: "#18181b", margin: 0, textTransform: "capitalize" }}>{item.value}</p>
                </div>
              ))}
            </div>
            {result.parsed?.skills?.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#18181b", marginBottom: 10 }}>Detected Skills</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {result.parsed.skills.map((skill: string, i: number) => (
                    <span key={i} style={{ padding: "4px 12px", borderRadius: 99, fontSize: 12, fontWeight: 600,
                      background: "#ede9fe", color: "#6366f1" }}>{skill}</span>
                  ))}
                </div>
              </div>
            )}
            <button onClick={() => router.push("/dashboard")} style={{
              width: "100%", padding: "13px", borderRadius: 12, border: "none",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
              Go to Dashboard →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
