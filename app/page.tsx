"use client";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";

export default function Home() {
  const { isSignedIn } = useAuth();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="font-bold text-xl text-gray-900">RecruitLens</div>
        <div className="flex items-center gap-4">
          {isSignedIn ? (
            <Link
              href="/dashboard"
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/sign-in" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Get started free
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
          <span className="w-2 h-2 bg-indigo-500 rounded-full" />
          7-day free trial — no credit card required
        </div>
        <h1 className="text-5xl font-bold text-gray-900 max-w-2xl leading-tight mb-6">
          Screen 20 resumes in{" "}
          <span className="text-indigo-600">60 seconds</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-xl mb-10">
          Upload your job description and candidate resumes. RecruitLens ranks every
          candidate with AI-powered rationale so you only interview the right people.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/sign-up"
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl text-lg font-semibold hover:bg-indigo-700 transition-colors"
          >
            Start for free
          </Link>
          <Link
            href="/pricing"
            className="border border-gray-200 text-gray-700 px-8 py-3 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            See pricing
          </Link>
        </div>

        <p className="mt-10 text-sm text-gray-400">$99/month after trial — unlimited job posts &amp; resumes</p>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl w-full text-left">
          {[
            {
              icon: "⚡",
              title: "Instant ranking",
              desc: "Claude AI reads and ranks every resume against your job description in seconds.",
            },
            {
              icon: "📊",
              title: "Written rationale",
              desc: "Get a 1-10 score plus strengths, gaps, and a summary for each candidate.",
            },
            {
              icon: "📥",
              title: "CSV export",
              desc: "Download results as a spreadsheet to share with your hiring team.",
            },
          ].map((f) => (
            <div key={f.title} className="bg-gray-50 rounded-xl p-6">
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-gray-100 px-6 py-8 text-center text-sm text-gray-400">
        &copy; {new Date().getFullYear()} RecruitLens. AI decision support — not a replacement for human judgment.
      </footer>
    </div>
  );
}
