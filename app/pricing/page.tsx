"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";

export default function PricingPage() {
  const { isSignedIn } = useUser();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubscribe() {
    if (!isSignedIn) {
      router.push("/sign-up");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/stripe/checkout", { method: "POST" });
    const { url } = await res.json();
    if (url) window.location.href = url;
    else setLoading(false);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl text-gray-900">RecruitLens</Link>
        {isSignedIn ? (
          <Link href="/dashboard" className="text-sm font-medium text-gray-600 hover:text-gray-900">Dashboard</Link>
        ) : (
          <Link href="/sign-in" className="text-sm font-medium text-gray-600 hover:text-gray-900">Sign in</Link>
        )}
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20">
        <h1 className="text-4xl font-bold text-gray-900 mb-3 text-center">Simple pricing</h1>
        <p className="text-gray-500 mb-12 text-center">One plan. Unlimited screening. 7-day free trial.</p>

        <div className="bg-white border-2 border-indigo-600 rounded-2xl p-10 max-w-sm w-full shadow-lg">
          <div className="text-indigo-600 font-semibold text-sm mb-2">Pro — Most Popular</div>
          <div className="text-5xl font-bold text-gray-900 mb-1">$99</div>
          <div className="text-gray-400 mb-8">/month after 7-day free trial</div>

          <ul className="space-y-3 mb-8 text-sm text-gray-600">
            {[
              "Unlimited job posts",
              "Unlimited resumes per screening",
              "AI-powered candidate ranking",
              "Strengths & gaps analysis",
              "CSV export",
              "Email support",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="text-indigo-500 font-bold">✓</span>
                {item}
              </li>
            ))}
          </ul>

          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60"
          >
            {loading ? "Loading..." : "Start free trial"}
          </button>
          <p className="text-center text-xs text-gray-400 mt-3">No credit card required to start</p>
        </div>

        <p className="mt-12 text-sm text-gray-400 max-w-md text-center">
          RecruitLens uses AI as decision support. Always apply your own judgment when making hiring decisions.
        </p>
      </main>
    </div>
  );
}
