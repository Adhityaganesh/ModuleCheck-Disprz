"use client";
import { useState } from "react";

const SAMPLE_MODULE = `Module: Anti-Money Laundering (AML) Compliance Training
Objective: Understand AML regulations and your responsibilities as a bank employee.

What is Money Laundering?
Money laundering is the process of making illegally obtained money appear legitimate. It typically occurs in 3 stages: Placement, Layering, and Integration.

Your Responsibilities:
- Report suspicious transactions above ₹10 lakhs immediately
- Complete KYC verification for all new customers
- Never assist customers in structuring transactions to avoid reporting thresholds
- Report to your compliance officer within 24 hours of identifying suspicious activity

Red Flags to Watch For:
- Large cash transactions with no clear business purpose
- Customers reluctant to provide identification
- Unusual patterns in account activity
- Transactions inconsistent with customer's known business

Penalty for Non-Compliance:
Failure to report suspicious activity can result in termination, civil penalties, and criminal prosecution under the Prevention of Money Laundering Act 2002.

Assessment: You will be tested on this module. A score of 80% or above is required to proceed.`;

type Dimension = {
  name: string;
  score: number;
  reason: string;
  suggestion: string;
};

type Result = {
  dimensions: Dimension[];
  overall_score: number;
  verdict: string;
  summary: string;
};

const verdictConfig = {
  APPROVE: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-800", badge: "bg-emerald-100 text-emerald-700" },
  "NEEDS REVISION": { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-800", badge: "bg-amber-100 text-amber-700" },
  REJECT: { bg: "bg-red-50", border: "border-red-200", text: "text-red-800", badge: "bg-red-100 text-red-700" },
};

const scoreColor = (score: number) => {
  if (score >= 8) return "text-emerald-600";
  if (score >= 6) return "text-amber-600";
  return "text-red-500";
};

const scoreBarColor = (score: number) => {
  if (score >= 8) return "bg-emerald-500";
  if (score >= 6) return "bg-amber-400";
  return "bg-red-400";
};

export default function Home() {
  const [content, setContent] = useState(SAMPLE_MODULE);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleScore = async () => {
    if (!content.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setError("Something went wrong. Check your API key and try again.");
    }
    setLoading(false);
  };

  const verdict = result ? verdictConfig[result.verdict as keyof typeof verdictConfig] : null;

  return (
    <main className="min-h-screen bg-[#f7f7f8]">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 tracking-tight">ModuleCheck</h1>
            <p className="text-xs text-gray-400 mt-0.5">AI quality scoring for L&D compliance modules</p>
          </div>
          <span className="text-xs text-gray-400 border border-gray-200 px-3 py-1 rounded-full">
            Groq · llama-3.3-70b-versatile
          </span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-5">
        {/* Input Card */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="mb-3">
            <label className="text-sm font-medium text-gray-700">Training Module Content</label>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            placeholder="Paste your AI-generated training module here..."
            className="w-full text-sm border border-gray-100 bg-gray-50 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 text-gray-800 placeholder-gray-300 transition"
          />
          <div className="flex items-center justify-between mt-4">
            <span className="text-xs text-gray-300">{content.length} characters</span>
            <button
              onClick={handleScore}
              disabled={loading || !content.trim()}
              className="bg-gray-900 hover:bg-gray-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-medium px-6 py-2.5 rounded-xl transition-colors"
            >
              {loading ? "Analyzing..." : "Score Module"}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 shadow-sm text-center">
            <div className="w-6 h-6 border-2 border-gray-900 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-gray-500 font-medium">Analyzing module quality</p>
            <p className="text-xs text-gray-300 mt-1">Evaluating clarity, compliance, engagement and structure</p>
          </div>
        )}

        {result && verdict && (
          <div className="space-y-4">
            {/* Verdict Banner */}
            <div className={`rounded-2xl border ${verdict.border} ${verdict.bg} p-6 flex items-start justify-between`}>
              <div className="flex-1 pr-6">
                <span className={`text-xs font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full ${verdict.badge}`}>
                  {result.verdict}
                </span>
                <p className={`text-sm mt-3 leading-relaxed ${verdict.text} opacity-80`}>{result.summary}</p>
              </div>
              <div className="text-right shrink-0">
                <div className={`text-5xl font-bold tracking-tight ${verdict.text}`}>
                  {result.overall_score.toFixed(1)}
                </div>
                <div className="text-xs text-gray-400 mt-1">out of 10</div>
              </div>
            </div>

            {/* Dimension Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.dimensions.map((dim) => (
                <div key={dim.name} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">{dim.name}</span>
                    <span className={`text-xl font-bold ${scoreColor(dim.score)}`}>
                      {dim.score}<span className="text-xs text-gray-300 font-normal">/10</span>
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1 mb-4">
                    <div
                      className={`h-1 rounded-full ${scoreBarColor(dim.score)} transition-all`}
                      style={{ width: `${dim.score * 10}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                    <span className="font-medium text-gray-600">Assessment — </span>{dim.reason}
                  </p>
                  <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                    <p className="text-xs text-gray-500 leading-relaxed">
                      <span className="font-medium text-gray-700">Recommendation — </span>{dim.suggestion}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}