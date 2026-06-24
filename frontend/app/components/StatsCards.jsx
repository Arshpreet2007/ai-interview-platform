"use client";
import { useEffect, useState } from "react";
import { FileText, TrendingUp, Target, Calendar } from "lucide-react";

interface StatsData {
  totalSessions: number;
  completedSessions: number;
  avgScore: number;
  bestTopic: string;
  bestTopicScore: number;
  streak: number;
}

export default function StatsCards() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const fetchStats = async (fromDate?: string, toDate?: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("admin_token");
      const params = new URLSearchParams();
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      const url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/stats${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStats({
          totalSessions: data.totalSessions ?? 0,
          completedSessions: data.completedSessions ?? 0,
          avgScore: data.avgScore ?? 0,
          bestTopic: data.bestTopic ?? "N/A",
          bestTopicScore: data.bestTopicScore ?? 0,
          streak: data.streak ?? 0,
        });
      }
    } catch (e) {
      console.error("Failed to fetch stats", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const cards = [
    {
      icon: FileText,
      iconBg: "bg-indigo-100 text-indigo-500",
      label: "Total Interviews",
      value: loading ? "..." : String(stats?.totalSessions ?? 0),
      sub: loading ? "" : `${stats?.completedSessions ?? 0} completed`,
      subColor: "text-green-500",
    },
    {
      icon: TrendingUp,
      iconBg: "bg-green-100 text-green-500",
      label: "Average Score",
      value: loading ? "..." : stats?.avgScore ? `${stats.avgScore}%` : "N/A",
      sub: loading ? "" : "across all sessions",
      subColor: "text-green-500",
    },
    {
      icon: Target,
      iconBg: "bg-orange-100 text-orange-500",
      label: "Best Topic",
      value: loading ? "..." : stats?.bestTopic ?? "N/A",
      sub: loading ? "" : stats?.bestTopicScore ? `${stats.bestTopicScore}% score` : "",
      subColor: "text-gray-400",
    },
    {
      icon: Calendar,
      iconBg: "bg-blue-100 text-blue-500",
      label: "Streak",
      value: loading ? "..." : `${stats?.streak ?? 0} Days`,
      sub: (stats?.streak ?? 0) > 0 ? "Keep it up! 🔥" : "Start your streak!",
      subColor: "text-gray-400",
    },
  ];

  return (
    <div className="mb-6">
      {/* Date filter */}
      <div className="flex items-center gap-3 mb-4 p-3 bg-white rounded-2xl border border-gray-100 w-fit">
        <span className="text-sm text-gray-500">📅</span>
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="text-sm text-gray-700 border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-indigo-400"
        />
        <span className="text-gray-300">–</span>
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="text-sm text-gray-700 border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-indigo-400"
        />
        <button
          onClick={() => {
            if (from && to) fetchStats(from, to);
            else fetchStats();
          }}
          className="text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 px-4 py-1.5 rounded-lg transition-colors"
        >
          Apply
        </button>
        {(from || to) && (
          <button
            onClick={() => { setFrom(""); setTo(""); fetchStats(); }}
            className="text-sm text-gray-400 hover:text-gray-600"
          >
            Clear
          </button>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4">
        {cards.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-5 border border-gray-100">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.iconBg}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <p className="text-sm text-gray-500 mb-1">{s.label}</p>
            <p className={`text-2xl font-bold text-gray-900 mb-1 ${loading ? "animate-pulse" : ""}`}>
              {s.value}
            </p>
            <p className={`text-xs font-medium ${s.subColor}`}>{s.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}