"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Mail, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Something went wrong.");
      setSent(true);
    } catch (err: any) {
      setError(err.message);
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

              <h2 className="text-lg font-bold text-gray-900">
                {sent ? "Check your email" : "Forgot password?"}
              </h2>
              <p className="text-sm text-zinc-500 mt-1.5">
                {sent
                  ? "We've sent a password reset link to your email."
                  : "Enter your email and we'll send you a reset link."}
              </p>
            </div>

            {sent ? (
              <div className="flex flex-col items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                  <CheckCircle2 size={32} className="text-emerald-500" />
                </div>
                <p className="text-center text-sm text-zinc-600">
                  If an account with <strong className="text-indigo-600">{email}</strong> exists,
                  you'll receive a password reset link shortly.
                </p>
                <button
                  onClick={() => router.push("/login")}
                  className="mt-2 flex items-center gap-2 text-sm font-medium text-indigo-500 hover:text-indigo-600 transition-colors"
                >
                  <ArrowLeft size={16} /> Back to login
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-medium text-zinc-600">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    placeholder="jane@example.com"
                    className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 text-zinc-900 border-[1.5px] transition-colors ${
                      error
                        ? "border-red-400 focus:border-indigo-500"
                        : "border-zinc-200 focus:border-indigo-500"
                    }`}
                  />
                  {error && (
                    <span className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle size={12} /> {error}
                    </span>
                  )}
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className={`mt-1 flex items-center justify-center gap-2 p-3 rounded-[10px] border-none text-white font-semibold text-[15px] transition-all ${
                    loading
                      ? "bg-indigo-300 cursor-not-allowed"
                      : "bg-gradient-to-br from-indigo-500 to-violet-500 cursor-pointer"
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      <Mail size={16} /> Send Reset Link
                    </>
                  )}
                </button>

                <button
                  onClick={() => router.push("/login")}
                  className="flex items-center justify-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-700 transition-colors mt-2"
                >
                  <ArrowLeft size={14} /> Back to login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}