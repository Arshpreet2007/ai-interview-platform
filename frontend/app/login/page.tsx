
"use client";
import Image from "next/image";
import { useState } from "react";

import { useRouter } from "next/navigation";

function Field({

  label, type = "text", placeholder, value, onChange, error, hint,

}: {

  label: string; type?: string; placeholder?: string;

  value: string; onChange: (val: string) => void; error?: string; hint?: string;

}) {

  const borderClass = error
    ? "border-[1.5px] border-red-400 focus:border-indigo-500"
    : hint
    ? "border-[1.5px] border-amber-500 focus:border-indigo-500"
    : "border-[1.5px] border-zinc-200 focus:border-indigo-500";

  return (

    <div className="flex flex-col gap-1.5">

      <label className="text-[13px] font-medium text-zinc-600">{label}</label>

      <input

        type={type}

        placeholder={placeholder}

        value={value}

        onChange={(e) => onChange(e.target.value)}

        className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 text-zinc-900 ${borderClass}`}

      />

      {hint && !error && (

        <span className="text-xs text-amber-600 flex items-center gap-1">

           {hint}

        </span>

      )}

      {error && (

        <span className="text-xs text-red-500 flex items-center gap-1">

          ✗ {error}

        </span>

      )}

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
  
    const emailHint =
      email && /[A-Z]/.test(email)
        ? "Email should be in lowercase"
        : "";
  
    const emailError = errors.email;
  
    const validate = () => {
      const e: Record<string, string> = {};
  
      if (!email) e.email = "Email is required.";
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
          const res = await fetch("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: email.toLowerCase(),
              password,
              rememberMe,
            }),
          });
      
          const data = await res.json();
      
          if (!res.ok) {
            throw new Error(data.message || "Login failed");
          }
      
          localStorage.setItem(
            "token",
            data.token || data.access_token || ""
          );
      
          router.push("/dashboard");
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

                <h2 className="text-lg font-bold text-gray-900">Welcome back</h2>
              </div>

              <div>
                <div className="flex flex-col gap-4">
                  <Field
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    error={emailError}
                    hint={emailHint}
                  />

                  <Field
                    label="Password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    error={errors.password}
                  />

                  <button
                    onClick={handleSubmit}
                    className="mt-1 p-3 border-none rounded-[10px] bg-gradient-to-br from-indigo-500 to-violet-500 text-white font-semibold text-[15px]"
                  >
                    {loading ? "Signing in..." : "Sign In"}
                  </button>
                </div>

                <p className="text-center text-[13px] text-zinc-500 mt-6">
                  Don't have an account?{" "}
                  <span
                    onClick={() => router.push("/register")}
                    className="text-indigo-500 font-medium cursor-pointer"
                  >
                    Create one
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }