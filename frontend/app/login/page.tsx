"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

function Field({ label, type = "text", placeholder, value, onChange, error, hint }: {
  label: string; type?: string; placeholder?: string;
  value: string; onChange: (val: string) => void; error?: string; hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-zinc-600">{label}</label>
      <input
        type={type} placeholder={placeholder} value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 text-zinc-900 border-[1.5px] ${
          error ? "border-red-400" : hint ? "border-amber-400" : "border-zinc-200 focus:border-indigo-500"
        }`}
      />
      {hint && !error && <span className="text-xs text-amber-600">⚠ {hint}</span>}
      {error && <span className="text-xs text-red-500">✗ {error}</span>}
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const emailHint = email && /[A-Z]/.test(email) ? "Email should be in lowercase" : "";

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email) e.email = "Email is required.";
    else if (/[A-Z]/.test(email)) e.email = "Email must be lowercase.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email address.";
    else if (email.length > 254) e.email = "Email must be 254 characters or fewer.";
    if (!password) e.password = "Password is required.";
    return e;
  };

  const handleSubmit = async () => {
    setServerError("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.toLowerCase(), password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");
      localStorage.setItem("token", data.token || data.access_token || "");
      router.push("/dashboard");
    } catch (err: any) { setServerError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="h-screen flex items-stretch justify-center bg-white font-[Inter,system-ui,sans-serif]">
      <div className="flex w-full">
        <div className="hidden md:block flex-[1.1] relative overflow-hidden bg-gradient-to-br from-indigo-50 via-violet-50 to-blue-100">
          <Image src="/interview-illustration.png" alt="Interview" fill priority className="object-cover object-center" />
        </div>
        <div className="flex-1 flex items-center justify-center px-6 py-10 overflow-y-auto">
          <div className="w-full max-w-[420px]">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-2.5 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-lg">💬</div>
                <div className="text-left">
                  <p className="font-bold text-gray-900 m-0 text-base">InterviewAI</p>
                  <p className="text-[11px] text-indigo-500 m-0">Practice Smarter. Interview Better.</p>
                </div>
              </div>
              <h2 className="text-lg font-bold text-gray-900">Welcome back</h2>
            </div>

            {serverError && (
              <div className="bg-red-50 border border-red-200 rounded-[10px] px-3.5 py-2.5 text-red-600 text-[13px] mb-5">
                {serverError}
              </div>
            )}

            <div className="flex flex-col gap-4">
              <Field label="Email" type="email" placeholder="jane@example.com"
                value={email} onChange={setEmail} error={errors.email}
                hint={errors.email ? undefined : emailHint} />
              <Field label="Password" type="password" placeholder="Your password"
                value={password} onChange={setPassword} error={errors.password} />

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} className="accent-indigo-500" />
                  <span className="text-xs text-zinc-500">Remember me</span>
                </label>
                <span onClick={() => router.push("/forgot-password")} className="text-xs text-indigo-500 font-medium cursor-pointer">Forgot password?</span>
              </div>

              <button onClick={handleSubmit} disabled={loading}
                className={`mt-1 p-3 border-none rounded-[10px] text-white font-semibold text-[15px] ${loading ? "bg-indigo-300 cursor-not-allowed" : "bg-gradient-to-br from-indigo-500 to-violet-500 cursor-pointer"}`}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </div>

            <p className="text-center text-[13px] text-zinc-500 mt-6">
              Don't have an account?{" "}
              <span onClick={() => router.push("/register")} className="text-indigo-500 font-medium cursor-pointer">Create one</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
