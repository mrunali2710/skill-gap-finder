"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type HistoryItem = {
  id: string;
  createdAt: string;
  score: number;
  strengths: string[];
  gaps: string[];
  advice: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = window.localStorage.getItem("skillgap_token");
    if (!token) {
      router.push("/login");
      return;
    }

    const load = async () => {
      try {
        const response = await fetch("/api/history", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | HistoryItem[]
          | null;

        if (!response.ok || !Array.isArray(data)) {
          const message =
            (data as { error?: string } | null)?.error ||
            "Failed to load history.";
          throw new Error(message);
        }

        setItems(data);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Something went wrong.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [router]);

  const handleLogout = () => {
    window.localStorage.removeItem("skillgap_token");
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 md:p-14 font-sans">
      <div className="max-w-5xl mx-auto space-y-7">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold text-indigo-600">
            Your Analyses
          </h1>
          <div className="space-x-2">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="px-4 py-2.5 text-sm font-semibold rounded-xl border border-gray-200 text-gray-600"
            >
              New Analysis
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 text-sm font-semibold rounded-xl bg-gray-800 text-white"
            >
              Logout
            </button>
          </div>
        </div>

        {isLoading && <p className="text-gray-500 text-sm">Loading history...</p>}
        {error && (
          <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {!isLoading && !error && items.length === 0 && (
          <p className="text-sm text-gray-500">
            You don&apos;t have any saved analyses yet.
          </p>
        )}

        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white p-7 rounded-2xl shadow-sm border border-gray-200 space-y-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">
                  {new Date(item.createdAt).toLocaleString()}
                </p>
                <p className="text-xl font-bold text-indigo-600">
                  {item.score}% match
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs font-bold text-emerald-600 mb-1">
                    Strengths
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.strengths.map((s) => (
                      <span
                        key={s}
                        className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg text-xs font-semibold"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-rose-600 mb-1">
                    Gaps
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.gaps.map((g) => (
                      <span
                        key={g}
                        className="bg-rose-50 text-rose-700 px-3 py-1 rounded-lg text-xs font-semibold"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="pt-2 border-t border-gray-100">
                  <p className="text-sm text-gray-600 italic">
                    &quot;{item.advice}&quot;
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

