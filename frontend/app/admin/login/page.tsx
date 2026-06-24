"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/auth/admin-login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");
      const token = data.token || data.access_token || "";
      const meRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
      const me = await meRes.json();
      if (me.role !== "admin") throw new Error("Access denied. Admins only.");
      localStorage.setItem("admin_token", token);
      router.push("/admin/dashboard");
    } catch (err: any) { setServerError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="h-screen flex items-stretch justify-center bg-white font-[Inter,system-ui,sans-serif]">
      <div className="flex w-full">
        <div className="hidden md:block flex-[1.1] relative overflow-hidden bg-gradient-to-br from-indigo-50 via-violet-50 to-blue-100">
          <Image src="/admin-illustration.png" alt="Admin" fill priority className="object-cover object-center" />
        </div>
        <div className="flex-1 flex items-center justify-center px-6 py-10">
          <div className="w-full max-w-[420px]">
            <div className="text-center mb-9">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mx-auto mb-4 text-2xl">💬</div>
              <p className="font-bold text-gray-900 m-0 text-lg">InterviewAI</p>
              <p className="text-xs text-indigo-500 mt-0.5 mb-7 font-semibold tracking-[0.04em]">ADMIN PANEL</p>
              <h1 className="text-[30px] font-bold text-gray-900 mb-3">Admin Sign In</h1>
              <p className="text-gray-500 text-[15px] leading-relaxed">Manage users, interviews, reports and platform settings.</p>
            </div>

            {serverError && (
              <div className="bg-red-50 border border-red-200 rounded-[10px] px-3.5 py-2.5 text-red-600 text-[13px] mb-5">{serverError}</div>
            )}

            <div className="flex flex-col gap-[18px]">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-gray-700">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className={`w-full px-3.5 py-3 rounded-[10px] border text-sm outline-none ${errors.email ? "border-red-400" : emailHint ? "border-amber-400" : "border-gray-200 focus:border-indigo-500"}`} />
                {emailHint && !errors.email && <span className="text-xs text-amber-600">⚠ {emailHint}</span>}
                {errors.email && <span className="text-xs text-red-500">✗ {errors.email}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-gray-700">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`w-full px-3.5 py-3 rounded-[10px] border text-sm outline-none ${errors.password ? "border-red-400" : "border-gray-200 focus:border-indigo-500"}`} />
                {errors.password && <span className="text-xs text-red-500">✗ {errors.password}</span>}
              </div>

              <button onClick={handleSubmit} disabled={loading}
                className={`mt-1 p-[13px] rounded-[10px] border-none text-white text-[15px] font-semibold ${loading ? "bg-indigo-300 cursor-not-allowed" : "bg-gradient-to-br from-indigo-500 to-violet-500 cursor-pointer"}`}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </div>

            <p className="text-center mt-7 text-gray-500 text-[13px]">
              Not an admin?{" "}
              <span onClick={() => router.push("/login")} className="text-indigo-500 cursor-pointer font-semibold underline">User Login →</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
