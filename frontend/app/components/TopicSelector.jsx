"use client";

import { useState } from "react";
import {
  Atom,
  Hexagon,
  Network,
  Database,
  FileCode2,
  FileType2,
  CircuitBoard,
  Infinity as InfinityIcon,
  Smile,
  Meh,
  Target,
} from "lucide-react";

const topics = [
  { label: "React", desc: "Frontend Library", icon: Atom, iconBg: "bg-sky-100 text-sky-500" },
  { label: "Node.js", desc: "Backend Runtime", icon: Hexagon, iconBg: "bg-green-100 text-green-500" },
  { label: "System Design", desc: "Architecture", icon: Network, iconBg: "bg-purple-100 text-purple-500" },
  { label: "Databases", desc: "SQL & NoSQL", icon: Database, iconBg: "bg-orange-100 text-orange-500" },
  { label: "JavaScript", desc: "Programming Language", icon: FileCode2, iconBg: "bg-yellow-100 text-yellow-600" },
  { label: "TypeScript", desc: "Typed JavaScript", icon: FileType2, iconBg: "bg-blue-100 text-blue-500" },
  { label: "Python", desc: "Programming Language", icon: CircuitBoard, iconBg: "bg-indigo-100 text-indigo-500" },
  { label: "DevOps", desc: "Tools & Practices", icon: InfinityIcon, iconBg: "bg-gray-100 text-gray-500" },
];

const difficulties = [
  { label: "Easy", desc: "Fundamentals & basics", icon: Smile, color: "border-green-200 bg-green-50 text-green-600" },
  { label: "Medium", desc: "Practical scenarios", icon: Meh, color: "border-orange-200 bg-orange-50 text-orange-600" },
  { label: "Hard", desc: "Advanced concepts", icon: Target, color: "border-red-200 bg-red-50 text-red-600" },
];

export default function TopicSelector() {
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">Choose a Topic</h2>
        <a href="#" className="text-sm font-medium text-indigo-500 hover:underline">
          View all topics
        </a>
      </div>

      {/* Topic grid */}
      <div className="grid grid-cols-4 gap-3 mb-8">
        {topics.map((t) => (
          <button
            key={t.label}
            onClick={() => setSelectedTopic(t.label)}
            className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-colors ${
              selectedTopic === t.label
                ? "border-indigo-400 bg-indigo-50"
                : "border-gray-100 hover:border-gray-200"
            }`}
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${t.iconBg}`}>
              <t.icon className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">{t.label}</p>
              <p className="text-xs text-gray-400">{t.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Difficulty */}
      <h2 className="text-lg font-bold text-gray-900 mb-4">Select Difficulty</h2>
      <div className="grid grid-cols-3 gap-4 mb-6">
        {difficulties.map((d) => (
          <button
            key={d.label}
            onClick={() => setSelectedDifficulty(d.label)}
            className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-colors ${
              selectedDifficulty === d.label ? d.color + " border-2" : "border border-gray-100"
            }`}
          >
            <d.icon className="w-5 h-5 mt-0.5" />
            <div>
              <p className="font-semibold text-gray-900">{d.label}</p>
              <p className="text-xs text-gray-400">{d.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Start Interview button */}
      <button className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl py-3 flex items-center justify-center gap-2 transition-colors">
        Start Interview →
      </button>
    </div>
  );
}