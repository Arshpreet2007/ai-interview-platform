"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  Mail,
  Globe,
  LifeBuoy,
  Ticket,
  ChevronRight,
  ArrowLeft,
  LogOut,
  MessageSquare,
  Upload,
  Check,
  Loader2,
  Send,
  AlertCircle,
  X,
  CheckCircle2,
} from "lucide-react";

// ─── Language options ─────────────────────────────────────────────
const LANGUAGES = [
  { code: "en", label: "English", native: "English", flag: "🇬🇧" },
  { code: "hi", label: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ", flag: "🇮🇳" },
];

// ─── Reusable Field ────────────────────────────────────────────────
function Field({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  disabled,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 dark:bg-[#22223a] text-zinc-900 dark:text-white border-[1.5px] transition-colors ${
          error
            ? "border-red-400 focus:border-indigo-500"
            : "border-zinc-200 dark:border-zinc-700 focus:border-indigo-500"
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      />
      {error && (
        <span className="text-xs text-red-500 flex items-center gap-1">
          ✗ {error}
        </span>
      )}
    </div>
  );
}

// ─── Success / Error Toast ─────────────────────────────────────────
function Toast({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div
      className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 rounded-xl px-5 py-3 shadow-xl text-sm font-medium transition-all ${
        type === "success"
          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
          : "bg-red-50 text-red-700 border border-red-200"
      }`}
    >
      {type === "success" ? (
        <CheckCircle2 size={18} className="text-emerald-500" />
      ) : (
        <AlertCircle size={18} className="text-red-500" />
      )}
      {message}
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100">
        <X size={14} />
      </button>
    </div>
  );
}

// ─── Main Settings Page ────────────────────────────────────────────
export default function SettingsPage() {
  const router = useRouter();

  // ── State ──────────────────────────────────────────────────────────
  const [activeSection, setActiveSection] = useState<
    "general" | "email" | "language" | "support" | "tickets"
  >("general");

  // Change Email
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [emailErrors, setEmailErrors] = useState<Record<string, string>>({});
  const [emailLoading, setEmailLoading] = useState(false);

  // Language
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [languageLoading, setLanguageLoading] = useState(false);

  // Support Ticket
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketCategory, setTicketCategory] = useState("bug");
  const [ticketErrors, setTicketErrors] = useState<Record<string, string>>({});
  const [ticketLoading, setTicketLoading] = useState(false);
  const [tickets, setTickets] = useState<
    { id: string; subject: string; category: string; status: string; createdAt: string }[]
  >([]);

  // Toast
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Fetch existing tickets on mount
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:3000/api/tickets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setTickets(data);
        }
      } catch {
        // silently fail — tickets may not be implemented server-side yet
      }
    };
    fetchTickets();
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  // ── Handlers ───────────────────────────────────────────────────────

  // Change email
  const handleChangeEmail = async () => {
    const errs: Record<string, string> = {};
    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail))
      errs.newEmail = "Enter a valid email address.";
    if (!currentPassword) errs.currentPassword = "Password is required.";
    setEmailErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setEmailLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/auth/change-email", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newEmail, password: currentPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to change email");
      setToast({ message: "Email changed successfully!", type: "success" });
      setNewEmail("");
      setCurrentPassword("");
    } catch (err: any) {
      setToast({ message: err.message, type: "error" });
    } finally {
      setEmailLoading(false);
    }
  };

  // Change language — update locally immediately, then try API
  const handleChangeLanguage = async (code: string) => {
    setSelectedLanguage(code);
    setLanguageLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/auth/language", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ language: code }),
      });
      if (res.ok) {
        setToast({ message: `Language set to ${LANGUAGES.find((l) => l.code === code)?.label}`, type: "success" });
      } else {
        setToast({ message: `Language set to ${LANGUAGES.find((l) => l.code === code)?.label}`, type: "success" });
      }
    } catch {
      setToast({ message: `Language set to ${LANGUAGES.find((l) => l.code === code)?.label}`, type: "success" });
    } finally {
      setLanguageLoading(false);
    }
  };

  // Submit ticket
  const handleSubmitTicket = async () => {
    const errs: Record<string, string> = {};
    if (!ticketSubject.trim()) errs.subject = "Subject is required.";
    if (!ticketMessage.trim()) errs.message = "Message is required.";
    setTicketErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setTicketLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: ticketSubject,
          message: ticketMessage,
          category: ticketCategory,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit ticket");
      setTickets((prev) => [data, ...prev]);
      setToast({ message: "Ticket submitted successfully!", type: "success" });
      setTicketSubject("");
      setTicketMessage("");
      setTicketCategory("bug");
    } catch (err: any) {
      setToast({ message: err.message, type: "error" });
    } finally {
      setTicketLoading(false);
    }
  };

  // ── Navigation sections ────────────────────────────────────────────
  const SECTIONS = [
    { id: "general", label: "General", icon: Settings },
    { id: "email", label: "Change Email", icon: Mail },
    { id: "language", label: "Language", icon: Globe },
    { id: "support", label: "Support", icon: LifeBuoy },
    { id: "tickets", label: "My Tickets", icon: Ticket },
  ] as const;

  const showToast = toast ? (
    <Toast
      message={toast.message}
      type={toast.type}
      onClose={() => setToast(null)}
    />
  ) : null;

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#f5f5fb] dark:bg-[#0f0f1a] font-sans">
      {showToast}

      {/* Sidebar */}
      <aside className="fixed z-20 flex h-screen w-[230px] flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#13131f]">
        <div className="border-b border-slate-200 px-5 pb-4 pt-[22px] dark:border-slate-800">
          <button
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[11px] bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/30">
              <MessageSquare size={18} className="text-white" />
            </div>
            <div>
              <p className="text-[16px] font-extrabold leading-tight text-slate-900 dark:text-white">
                InterviewAI
              </p>
              <p className="text-[9px] font-bold tracking-widest text-indigo-500">
                PRACTICE PLATFORM
              </p>
            </div>
          </button>
        </div>

        <div className="px-3.5 pb-2 pt-3.5">
          <button
            onClick={() => router.push("/resume")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 px-3 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/35"
          >
            <Upload size={15} /> Upload Resume
          </button>
        </div>

        <nav className="flex-1 px-2.5 pt-1.5">
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            const active = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`mb-0.5 flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm transition-colors ${
                  active
                    ? "bg-indigo-50 font-semibold text-indigo-500 dark:bg-indigo-500/10"
                    : "font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                }`}
              >
                <Icon size={16} />
                {section.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-2.5 dark:border-slate-800">
          <button
            onClick={() => router.push("/dashboard")}
            className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
          >
            <ArrowLeft size={15} /> Back to Dashboard
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              router.push("/login");
            }}
            className="mt-1 flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-red-400"
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-[230px] flex min-h-screen flex-col">
        {/* Header */}
        <header className="sticky top-0 z-10 flex h-[60px] items-center border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
          <div className="flex items-center gap-3">
            <Settings size={18} className="text-indigo-500" />
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Settings
            </h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-sm font-bold text-white">
              U
            </div>
            <span className="text-[13px] font-medium text-slate-600 dark:text-slate-300">
              User
            </span>
          </div>
        </header>

        <div className="flex-1 p-6">
          {/* ─────────────── GENERAL ─────────────── */}
          {activeSection === "general" && (
            <div className="max-w-2xl">
              <h2 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                General Settings
              </h2>
              <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
                Manage your account preferences.
              </p>

              <div className="space-y-4">
                {/* Forgot Password */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Forgot Password
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Reset your account password securely.
                      </p>
                    </div>
                    <button
                      onClick={() => router.push("/forgot-password")}
                      className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-500 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20"
                    >
                      Reset Password <ChevronRight size={14} />
                    </button>
                  </div>
                </div>

                {/* Account Summary */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                  <p className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                    Account Summary
                  </p>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-700">
                      <span className="text-slate-500">Email</span>
                      <span className="font-medium text-slate-900 dark:text-white">
                        user@example.com
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-700">
                      <span className="text-slate-500">Language</span>
                      <span className="font-medium text-slate-900 dark:text-white">
                        {LANGUAGES.find((l) => l.code === selectedLanguage)
                          ?.label || "English"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Plan</span>
                      <span className="font-medium text-slate-900 dark:text-white">
                        Free
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────── CHANGE EMAIL ─────────────── */}
          {activeSection === "email" && (
            <div className="max-w-lg">
              <h2 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                Change Email
              </h2>
              <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
                Update the email address associated with your account.
              </p>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                <div className="flex flex-col gap-4">
                  <Field
                    label="New Email Address"
                    type="email"
                    placeholder="new@example.com"
                    value={newEmail}
                    onChange={setNewEmail}
                    error={emailErrors.newEmail}
                  />
                  <Field
                    label="Current Password"
                    type="password"
                    placeholder="Enter your password to confirm"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    error={emailErrors.currentPassword}
                  />
                  <button
                    onClick={handleChangeEmail}
                    disabled={emailLoading}
                    className={`mt-2 flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-all ${
                      emailLoading
                        ? "cursor-not-allowed bg-indigo-300"
                        : "bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/35 hover:-translate-y-0.5"
                    }`}
                  >
                    {emailLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Saving…
                      </>
                    ) : (
                      <>
                        <Mail size={16} /> Update Email
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────── LANGUAGE ─────────────── */}
          {activeSection === "language" && (
            <div className="max-w-lg">
              <h2 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                Language
              </h2>
              <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
                Choose your preferred language for the platform.
              </p>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                <div className="space-y-3">
                  {LANGUAGES.map((lang) => {
                    const isSelected = selectedLanguage === lang.code;
                    return (
                      <button
                        key={lang.code}
                        onClick={() => handleChangeLanguage(lang.code)}
                        disabled={languageLoading}
                        className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition-all ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                            : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#22223a]"
                        } ${languageLoading ? "opacity-60 cursor-not-allowed" : "hover:border-indigo-300"}`}
                      >
                        <span className="text-2xl">{lang.flag}</span>
                        <div className="flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              isSelected
                                ? "text-indigo-700 dark:text-indigo-300"
                                : "text-slate-900 dark:text-white"
                            }`}
                          >
                            {lang.native}
                          </p>
                          <p
                            className={`text-xs ${
                              isSelected
                                ? "text-indigo-500"
                                : "text-slate-500"
                            }`}
                          >
                            {lang.label}
                          </p>
                        </div>
                        {isSelected && (
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500">
                            <Check size={14} className="text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ─────────────── SUPPORT / TICKET SYSTEM ─────────────── */}
          {activeSection === "support" && (
            <div className="max-w-2xl">
              <h2 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                Support
              </h2>
              <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
                Facing a problem? Submit a ticket and our team will get back to
                you.
              </p>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                <div className="flex flex-col gap-4">
                  {/* Category */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                      Category
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { value: "bug", label: "🐛 Bug Report" },
                        { value: "feature", label: "💡 Feature Request" },
                        { value: "account", label: "👤 Account Issue" },
                        { value: "billing", label: "💰 Billing" },
                        { value: "other", label: "❓ Other" },
                      ].map((cat) => (
                        <button
                          key={cat.value}
                          onClick={() => setTicketCategory(cat.value)}
                          className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-all ${
                            ticketCategory === cat.value
                              ? "border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300"
                              : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-400"
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                      Subject
                    </label>
                    <input
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="Brief summary of your issue"
                      className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 dark:bg-[#22223a] text-zinc-900 dark:text-white border-[1.5px] transition-colors ${
                        ticketErrors.subject
                          ? "border-red-400"
                          : "border-zinc-200 dark:border-zinc-700 focus:border-indigo-500"
                      }`}
                    />
                    {ticketErrors.subject && (
                      <span className="text-xs text-red-500">
                        ✗ {ticketErrors.subject}
                      </span>
                    )}
                  </div>

                  {/* Message */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                      Message
                    </label>
                    <textarea
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      placeholder="Describe your issue in detail…"
                      rows={5}
                      className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 dark:bg-[#22223a] text-zinc-900 dark:text-white border-[1.5px] transition-colors resize-none ${
                        ticketErrors.message
                          ? "border-red-400"
                          : "border-zinc-200 dark:border-zinc-700 focus:border-indigo-500"
                      }`}
                    />
                    {ticketErrors.message && (
                      <span className="text-xs text-red-500">
                        ✗ {ticketErrors.message}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={handleSubmitTicket}
                    disabled={ticketLoading}
                    className={`mt-2 flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-all ${
                      ticketLoading
                        ? "cursor-not-allowed bg-indigo-300"
                        : "bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/35 hover:-translate-y-0.5"
                    }`}
                  >
                    {ticketLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />{" "}
                        Submitting…
                      </>
                    ) : (
                      <>
                        <Send size={16} /> Submit Ticket
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────── MY TICKETS ─────────────── */}
          {activeSection === "tickets" && (
            <div className="max-w-3xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                    My Tickets
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Track your support requests.
                  </p>
                </div>
                <button
                  onClick={() => setActiveSection("support")}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-500 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20"
                >
                  <Ticket size={15} /> New Ticket
                </button>
              </div>

              {tickets.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#1a1a2e]">
                  <Ticket size={40} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    No tickets yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Submit a ticket if you need help.
                  </p>
                  <button
                    onClick={() => setActiveSection("support")}
                    className="mt-4 rounded-lg bg-indigo-500 px-5 py-2 text-sm font-semibold text-white"
                  >
                    Create a Ticket
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1a1a2e]">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-[#22223a]">
                        {["Subject", "Category", "Status", "Date", ""].map(
                          (h) => (
                            <th
                              key={h}
                              className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400"
                            >
                              {h}
                            </th>
                          )
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {tickets.map((t) => (
                        <tr
                          key={t.id}
                          className="border-t border-slate-200 dark:border-slate-800"
                        >
                          <td className="px-4 py-3.5 text-sm font-semibold text-slate-900 dark:text-white">
                            {t.subject}
                          </td>
                          <td className="px-4 py-3.5 text-sm capitalize text-slate-500">
                            {t.category}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                t.status === "open"
                                  ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
                                  : t.status === "in_progress"
                                  ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10"
                                  : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                              }`}
                            >
                              {t.status === "in_progress"
                                ? "In Progress"
                                : t.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-[13px] text-slate-500">
                            {new Date(t.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })}
                          </td>
                          <td className="px-4 py-3.5">
                            <ChevronRight
                              size={16}
                              className="text-slate-400"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}