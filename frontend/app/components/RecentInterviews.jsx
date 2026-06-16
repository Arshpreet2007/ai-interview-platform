import { Atom, Hexagon, Network, FileCode2, Lightbulb, BarChart3 } from "lucide-react";

const recent = [
  { label: "React Basics", level: "Easy", levelColor: "bg-green-100 text-green-600", date: "May 14, 2024", score: 92, icon: Atom, iconBg: "bg-sky-100 text-sky-500", ring: "stroke-green-400" },
  { label: "Node.js API Design", level: "Medium", levelColor: "bg-orange-100 text-orange-600", date: "May 13, 2024", score: 78, icon: Hexagon, iconBg: "bg-green-100 text-green-500", ring: "stroke-orange-400" },
  { label: "System Design Basics", level: "Easy", levelColor: "bg-green-100 text-green-600", date: "May 12, 2024", score: 94, icon: Network, iconBg: "bg-purple-100 text-purple-500", ring: "stroke-green-400" },
  { label: "JavaScript Concepts", level: "Medium", levelColor: "bg-orange-100 text-orange-600", date: "May 10, 2024", score: 85, icon: FileCode2, iconBg: "bg-yellow-100 text-yellow-600", ring: "stroke-green-400" },
];

function ScoreRing({ score, ring }) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <svg width="40" height="40" viewBox="0 0 40 40" className="shrink-0">
      <circle cx="20" cy="20" r={radius} fill="none" stroke="#F1F1F1" strokeWidth="4" />
      <circle
        cx="20"
        cy="20"
        r={radius}
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        className={ring}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 20 20)"
      />
      <text x="20" y="24" textAnchor="middle" fontSize="9" fontWeight="600" fill="#374151">
        {score}%
      </text>
    </svg>
  );
}

export default function RecentInterviews() {
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">Recent Interviews</h2>
          <a href="#" className="text-sm font-medium text-indigo-500 hover:underline">
            View all
          </a>
        </div>
        <div className="space-y-4">
          {recent.map((r) => (
            <div key={r.label} className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${r.iconBg}`}>
                <r.icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm text-gray-900">{r.label}</p>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${r.levelColor}`}>
                    {r.level}
                  </span>
                </div>
                <p className="text-xs text-gray-400">{r.date}</p>
              </div>
              <ScoreRing score={r.score} ring={r.ring} />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-indigo-50 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb className="w-4 h-4 text-indigo-500" />
          <h3 className="font-bold text-gray-900">Pro Tip</h3>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Focus on your weak areas identified in previous interviews to improve faster.
        </p>
        <button className="w-full bg-white border border-gray-200 rounded-lg py-2 text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50">
          <BarChart3 className="w-4 h-4" />
          View Analytics
        </button>
      </div>
    </div>
  );
}