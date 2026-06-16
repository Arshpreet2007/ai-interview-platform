import { FileText, TrendingUp, Target, Calendar } from "lucide-react";

const stats = [
  {
    icon: FileText,
    iconBg: "bg-indigo-100 text-indigo-500",
    label: "Total Interviews",
    value: "23",
    sub: "+5 this week",
    subColor: "text-green-500",
  },
  {
    icon: TrendingUp,
    iconBg: "bg-green-100 text-green-500",
    label: "Average Score",
    value: "84%",
    sub: "+8% this week",
    subColor: "text-green-500",
  },
  {
    icon: Target,
    iconBg: "bg-orange-100 text-orange-500",
    label: "Best Topic",
    value: "React",
    sub: "92% score",
    subColor: "text-gray-400",
  },
  {
    icon: Calendar,
    iconBg: "bg-blue-100 text-blue-500",
    label: "Streak",
    value: "7 Days",
    sub: "Keep it up! 🔥",
    subColor: "text-gray-400",
  },
];

export default function StatsCards() {
  return (
    <div className="grid grid-cols-4 gap-4 mb-6">
      {stats.map((s) => (
        <div key={s.label} className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.iconBg}`}>
            <s.icon className="w-5 h-5" />
          </div>
          <p className="text-sm text-gray-500 mb-1">{s.label}</p>
          <p className="text-2xl font-bold text-gray-900 mb-1">{s.value}</p>
          <p className={`text-xs font-medium ${s.subColor}`}>{s.sub}</p>
        </div>
      ))}
    </div>
  );
}