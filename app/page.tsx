"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type AnalysisResult = {
  score: number;
  strengths: string[];
  gaps: string[];
  advice: string;
};

export default function App() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [jobDescription, setJobDescription] = useState<string>("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = window.localStorage.getItem("skillgap_token");
    if (!token) {
      router.replace("/login");
      return;
    }
    setIsCheckingAuth(false);
  }, [router]);

  const handleAnalyze = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!resumeFile || !jobDescription.trim()) {
      setError("Please upload a resume and paste a job description.");
      return;
    }

    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("jobDescription", jobDescription);

      const token = window.localStorage.getItem("skillgap_token");

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : undefined,
        body: formData,
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(data?.error || "Failed to analyze resume.");
      }

      const data = (await response.json()) as AnalysisResult;
      setResult(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem("skillgap_token");
    router.push("/login");
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 md:p-14 font-sans">
        <div className="max-w-5xl mx-auto text-gray-500 text-base">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8 md:p-14 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex justify-end gap-2 mb-6">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-200 text-gray-600 bg-white"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-gray-800 text-white"
            >
              Logout
            </button>
          </div>
          <h1 className="text-5xl font-extrabold text-indigo-600 mb-3">
            SkillGap AI
          </h1>
          <p className="text-gray-500 text-lg">
            Compare your resume against any job post instantly.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          <form
            onSubmit={handleAnalyze}
            className="bg-white p-7 rounded-2xl shadow-sm border border-gray-200 space-y-5"
          >
            <h2 className="text-xl font-bold mb-2 text-gray-800">
              Input Details
            </h2>

            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">
                Upload Resume (PDF)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                  const file = event.target.files?.[0] ?? null;
                  setResumeFile(file);
                }}
                className="w-full text-base text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-base file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>

            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">
                Job Description
              </label>
              <textarea
                rows={6}
                placeholder="Paste the job requirements here..."
                className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-base text-gray-900 placeholder:text-gray-400"
                value={jobDescription}
                onChange={(event) => setJobDescription(event.target.value)}
              />
            </div>

            {error && (
              <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!resumeFile || !jobDescription || isLoading}
              className="w-full bg-indigo-600 text-white py-3.5 rounded-xl text-base font-bold hover:bg-indigo-700 disabled:bg-gray-300 transition-colors"
            >
              {isLoading ? "Analyzing..." : "Find Gaps"}
            </button>
          </form>

          <div className="space-y-4">
            {!result && !isLoading && (
              <div className="h-full flex items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center text-gray-400">
                Upload your resume and paste a job description to see the
                analysis.
              </div>
            )}

            {isLoading && (
              <div className="animate-pulse space-y-4">
                <div className="h-28 bg-gray-200 rounded-2xl" />
                <div className="h-52 bg-gray-200 rounded-2xl" />
              </div>
            )}

            {result && (
              <div className="space-y-4">
                <div className="bg-indigo-600 text-white p-6 rounded-2xl shadow-lg">
                  <p className="text-xs uppercase tracking-widest font-bold opacity-80">
                    Match Score
                  </p>
                  <h3 className="text-5xl font-black">{result.score}%</h3>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                  <h4 className="text-sm font-bold text-gray-400 uppercase mb-4">
                    Skill Breakdown
                  </h4>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-bold text-emerald-600 mb-2">
                        Strengths
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {result.strengths?.map((strength) => (
                          <span
                            key={strength}
                            className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg text-xs font-semibold"
                          >
                            {strength}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-rose-600 mb-2">
                        Missing Skills
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {result.gaps?.map((gap) => (
                          <span
                            key={gap}
                            className="bg-rose-50 text-rose-700 px-3 py-1 rounded-lg text-xs font-semibold"
                          >
                            {gap}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <p className="text-sm text-gray-600 italic">
                        &quot;{result.advice}&quot;
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}