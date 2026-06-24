"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

// ✅ Field component OUTSIDE to prevent re-render focus loss
function Field({
  label, name, type = "text", placeholder, value, onChange, error,
}: {
  label: string; name: string; type?: string; placeholder?: string;
  value: string; onChange: (val: string) => void; error?: string;
}) {
  const borderClass = error
    ? "border-[1.5px] border-red-400 focus:border-indigo-500"
    : "border-[1.5px] border-zinc-200 focus:border-indigo-500";

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-zinc-600 tracking-[0.01em]">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 text-zinc-900 ${borderClass}`}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const validate = () => {
    const e: Record<string, string> = {};
    const trimmed = fullName.trim();
    if (!trimmed || trimmed.length < 2) e.fullName = "Full name must be at least 2 characters.";
    else if (trimmed.length > 50) e.fullName = "Full name must be 50 characters or fewer.";
    else if (!/^[a-zA-Z\s'\-]+$/.test(trimmed)) e.fullName = "Name may only contain letters, spaces, hyphens and apostrophes.";
    if (!email) e.email = "Email is required.";
    else if (/[A-Z]/.test(email)) e.email = "Email must be lowercase.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email address.";
    else if (email.length > 254) e.email = "Email must be 254 characters or fewer.";
    if (!password || password.length < 8) e.password = "Password must be at least 8 characters.";
    else if (password.length > 72) e.password = "Password must be 72 characters or fewer.";
    else if (/^\s|\s$/.test(password)) e.password = "Password must not have leading or trailing spaces.";
    else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d\s]).*$/.test(password))
      e.password = "Must include uppercase, lowercase, digit, and symbol.";
    if (password !== confirmPassword) e.confirmPassword = "Passwords do not match.";
    if (!acceptTerms) e.acceptTerms = "You must accept the terms and conditions.";
    return e;
  };

  const handleSubmit = async () => {
    setServerError("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, acceptTerms }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");
      router.push("/login");
    } catch (err: any) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-stretch justify-center bg-white font-[Inter,system-ui,sans-serif]">
      <div className="flex w-full">
        {/* LEFT SIDE — full-bleed image panel */}
        <div className="hidden md:block flex-[1.1] relative overflow-hidden bg-gradient-to-br from-indigo-50 via-violet-50 to-blue-100">
          <Image
            src="/interview-illustration.png"
            alt="Interview"
            fill
            priority
            className="object-cover object-center"
          />
        </div>

        {/* RIGHT SIDE — form panel */}
        <div className="flex-1 flex items-center justify-center px-6 py-10 overflow-y-auto">
          <div className="w-full max-w-[420px]">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-2.5 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-lg">
                  💬
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-900 m-0 text-base">
                    InterviewAI
                  </p>
                  <p className="text-[11px] text-indigo-500 m-0">
                    Practice Smarter. Interview Better.
                  </p>
                </div>
              </div>

              <h2 className="text-lg font-bold text-gray-900">Create your account</h2>
              <p className="text-sm text-zinc-500 mt-1.5">
                Start practising interviews with AI
              </p>
            </div>

            {serverError && (
              <div className="bg-red-50 border border-red-200 rounded-[10px] px-3.5 py-2.5 text-red-600 text-[13px] mb-5">
                {serverError}
              </div>
            )}

            <div className="flex flex-col gap-4">
              <Field
                label="Full Name"
                name="fullName"
                placeholder="Jane Smith"
                value={fullName}
                onChange={setFullName}
                error={errors.fullName}
              />

              <Field
                label="Email"
                name="email"
                type="email"
                placeholder="jane@example.com"
                value={email}
                onChange={setEmail}
                error={errors.email}
              />

              <Field
                label="Password"
                name="password"
                type="password"
                placeholder="Min 8 chars"
                value={password}
                onChange={setPassword}
                error={errors.password}
              />

              <Field
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                error={errors.confirmPassword}
              />

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="w-4 h-4 accent-indigo-500"
                />

                <span className="text-[13px] text-zinc-600">
                  I accept the terms and conditions
                </span>
              </label>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className={`p-3 rounded-[10px] border-none text-white text-[15px] font-semibold ${
                  loading
                    ? "bg-indigo-300 cursor-not-allowed"
                    : "bg-gradient-to-br from-indigo-500 to-violet-500 cursor-pointer"
                }`}
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </div>

            <p className="text-center text-[13px] text-zinc-500 mt-6">
              Already have an account?{" "}
              <span
                onClick={() => router.push("/login")}
                className="text-indigo-500 font-medium cursor-pointer"
              >
                Sign in
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}