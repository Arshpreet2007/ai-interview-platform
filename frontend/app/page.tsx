"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [health, setHealth] = useState<{ status: string; database: string; timestamp: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/health`)
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black min-h-screen">
      <main className="flex flex-col items-center gap-6 p-12 bg-white dark:bg-zinc-900 rounded-2xl shadow-md">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Backend Health Check
        </h1>
        {!health && !error && (
          <p className="text-zinc-400">Calling api/health...</p>
        )}
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-6 py-4 text-red-700">
            Error: {error}
          </div>
        )}
        {health && (
          <div className="rounded-lg bg-green-50 border border-green-200 px-6 py-4 flex flex-col gap-2 text-sm">
            <p>Status: {health.status}</p>
            <p>Database: {health.database}</p>
            <p>Timestamp: {new Date(health.timestamp).toLocaleString()}</p>
          </div>
        )}
      </main>
    </div>
  );
}
