"use client";

import { useState, useRef } from "react";

const BACKEND_URL = "http://localhost:8000";

export default function Home() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) return setError("Please upload a PDF resume.");
    if (!jobDescription.trim()) return setError("Please enter a job description.");

    setError("");
    setResult(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("job_description", jobDescription);

      const res = await fetch(`${BACKEND_URL}/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        let detail = "Something went wrong.";
        try {
          const data = await res.json();
          detail = data.detail || detail;
        } catch {}
        throw new Error(detail);
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e) {
    const selected = e.target.files[0];
    if (selected && selected.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      setFile(null);
      return;
    }
    setError("");
    setFile(selected || null);
  }

  function getScoreColor(score) {
    if (score >= 75) return "text-emerald-600";
    if (score >= 50) return "text-amber-500";
    return "text-red-500";
  }

  function getScoreBarColor(score) {
    if (score >= 75) return "bg-emerald-500";
    if (score >= 50) return "bg-amber-400";
    return "bg-red-500";
  }

  function getScoreLabel(score) {
    if (score >= 75) return "In Good Shape";
    if (score >= 50) return "Stable Condition";
    return "Needs Urgent Care";
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <header className="bg-[#FFE642] px-8 py-4 flex items-center justify-between shadow-sm">
        {/* Logo + Brand */}
        <div className="flex items-center gap-3">
          <img src="/icon.svg" alt="Dr. Resume Logo" className="w-14 h-14" />
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Dr. Resume</h1>
        </div>

        {/* Nav Links */}
        <nav className="flex items-center gap-8">
          <a href="#" className="text-base font-semibold text-slate-800 hover:text-slate-600 transition-colors">How It Works</a>
          <a href="#" className="text-base font-semibold text-slate-800 hover:text-slate-600 transition-colors">FAQs</a>
          <a href="#" className="text-base font-semibold text-slate-800 hover:text-slate-600 transition-colors">About Us</a>
          <a href="#" className="bg-slate-900 text-[#FFE642] text-sm font-semibold px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors">Get Started</a>
        </nav>
      </header>

      {/* Upload Screen */}
      {!result && (
        <div className="py-12 px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-slate-700 text-lg font-semibold">
                Upload your resume and job description for an instant health screening.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* PDF Upload */}
                <div>
                  <label className="block text-base font-bold text-slate-700 mb-2">
                    Resume (PDF)
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 cursor-pointer hover:border-[#FFE642] hover:bg-[#FFE642]/10 transition-colors"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <svg
                      className="w-10 h-10 text-slate-400 mb-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    {file ? (
                      <p className="text-sm font-medium text-slate-700">{file.name}</p>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-600">
                          Click to upload or drag & drop
                        </p>
                        <p className="text-xs text-slate-400 mt-1">PDF only</p>
                      </>
                    )}
                  </div>
                </div>

                {/* Job Description */}
                <div>
                  <label className="block text-base font-bold text-slate-700 mb-2">
                    Job Description
                  </label>
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the full job description here..."
                    rows={8}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFE642] focus:border-transparent resize-none"
                  />
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-200">
                    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#FFE642] hover:bg-[#f0d800] disabled:opacity-60 text-slate-900 font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        />
                      </svg>
                      Analyzing...
                    </>
                  ) : (
                    "Analyze Resume"
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Results Screen */}
      {result && (
        <div className="py-12 px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Back button */}
            <button
              onClick={() => { setResult(null); setFile(null); setJobDescription(""); }}
              className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Get another diagnosis
            </button>

            {/* Match Score */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Diagnosis</h2>
              <div className="flex items-end gap-4 mb-3">
                <span className={`text-6xl font-bold ${getScoreColor(result.match_score)}`}>
                  {result.match_score}
                </span>
                <div className="mb-2">
                  <span className="text-2xl text-slate-400 font-light">/100</span>
                  <p className={`text-xl font-bold ${getScoreColor(result.match_score)}`}>
                    {getScoreLabel(result.match_score)}
                  </p>
                </div>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${getScoreBarColor(result.match_score)}`}
                  style={{ width: `${result.match_score}%` }}
                />
              </div>
            </div>

            {/* Skills Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                  <h2 className="text-base font-semibold text-slate-800">Healthy Vitals</h2>
                </div>
                {result.matching_skills.length === 0 ? (
                  <p className="text-sm text-slate-400">No matching skills found.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {result.matching_skills.map((skill, i) => (
                      <span key={i} className="bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-1 rounded-full border border-emerald-200">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                  <h2 className="text-base font-semibold text-slate-800">Deficiencies Found</h2>
                </div>
                {result.missing_skills.length === 0 ? (
                  <p className="text-sm text-slate-400">No missing skills — great job!</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {result.missing_skills.map((skill, i) => (
                      <span key={i} className="bg-red-50 text-red-700 text-xs font-medium px-3 py-1 rounded-full border border-red-200">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Suggestions */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-[#FFE642] inline-block" />
                <h2 className="text-base font-semibold text-slate-800">Prescription</h2>
              </div>
              {result.suggestions.length === 0 ? (
                <p className="text-sm text-slate-400">No suggestions at this time.</p>
              ) : (
                <ul className="space-y-3">
                  {result.suggestions.map((suggestion, i) => (
                    <li key={i} className="flex gap-3 text-sm text-slate-700">
                      <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-[#FFE642]/40 text-slate-700 text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* ATS Keywords */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                <h2 className="text-base font-semibold text-slate-800">Lab Results</h2>
              </div>
              {result.ats_keywords.length === 0 ? (
                <p className="text-sm text-slate-400">No ATS keywords found.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {result.ats_keywords.map((keyword, i) => (
                    <span key={i} className="bg-amber-50 text-amber-700 text-xs font-medium px-3 py-1 rounded-full border border-amber-200">
                      {keyword}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
