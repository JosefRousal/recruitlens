"use client";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState } from "react";
import { UserButton } from "@clerk/nextjs";

interface Screening {
  id: string;
  title: string;
  status: string;
  created_at: string;
  candidates: Array<{ id: string; name: string; score: number | null }>;
}

export default function DashboardPage() {
  const { user, isLoaded } = useUser();
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribeLoading, setSubscribeLoading] = useState(false);
  const [hasSubscription, setHasSubscription] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    fetch("/api/screenings")
      .then((r) => r.json())
      .then((data) => {
        setScreenings(Array.isArray(data) ? data : []);
        setLoading(false);
      });
    fetch("/api/user/subscription")
      .then((r) => r.json())
      .then((d) => setHasSubscription(d.active));
  }, [isLoaded]);

  async function handleSubscribe() {
    setSubscribeLoading(true);
    const res = await fetch("/api/stripe/checkout", { method: "POST" });
    const { url } = await res.json();
    if (url) window.location.href = url;
    else setSubscribeLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl text-gray-900">RecruitLens</Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{user?.emailAddresses[0]?.emailAddress}</span>
          <UserButton />
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-10">
        {hasSubscription === false && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 mb-8 flex items-center justify-between">
            <div>
              <p className="font-semibold text-indigo-900">Start your free trial</p>
              <p className="text-indigo-700 text-sm">7 days free, then $99/month. Cancel anytime.</p>
            </div>
            <button
              onClick={handleSubscribe}
              disabled={subscribeLoading}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-60 text-sm"
            >
              {subscribeLoading ? "Loading..." : "Start free trial"}
            </button>
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Screenings</h1>
          <Link
            href="/screen"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            + New screening
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : screenings.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg mb-4">No screenings yet</p>
            <Link
              href="/screen"
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
            >
              Create your first screening
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {screenings.map((s) => (
              <Link
                key={s.id}
                href={`/screen/${s.id}`}
                className="block bg-white rounded-xl border border-gray-100 p-5 hover:border-indigo-200 hover:shadow-sm transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{s.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">
                      {s.candidates.length} candidate{s.candidates.length !== 1 ? "s" : ""} ·{" "}
                      {new Date(s.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      s.status === "done"
                        ? "bg-green-50 text-green-700"
                        : s.status === "error"
                        ? "bg-red-50 text-red-700"
                        : "bg-yellow-50 text-yellow-700"
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                {s.candidates.length > 0 && (
                  <div className="mt-3 flex gap-2 flex-wrap">
                    {s.candidates
                      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
                      .slice(0, 3)
                      .map((c) => (
                        <span key={c.id} className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-md">
                          {c.name} {c.score != null && `· ${c.score}/10`}
                        </span>
                      ))}
                    {s.candidates.length > 3 && (
                      <span className="text-xs text-gray-400">+{s.candidates.length - 3} more</span>
                    )}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
