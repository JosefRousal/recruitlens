"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface Candidate {
  id: string;
  name: string;
  score: number | null;
  strengths: string[] | null;
  gaps: string[] | null;
  rationale: string | null;
}

interface Screening {
  id: string;
  title: string;
  status: string;
  job_description: string;
  created_at: string;
  candidates: Candidate[];
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score == null) return <span className="text-gray-300">—</span>;
  const color =
    score >= 8
      ? "bg-green-100 text-green-800"
      : score >= 6
      ? "bg-yellow-100 text-yellow-800"
      : "bg-red-100 text-red-800";
  return (
    <span className={`text-sm font-bold px-2.5 py-1 rounded-full ${color}`}>
      {score}/10
    </span>
  );
}

export default function ScreeningResultPage() {
  const { id } = useParams();
  const [screening, setScreening] = useState<Screening | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/screenings/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setScreening(d);
        setLoading(false);
      });
  }, [id]);

  function exportCSV() {
    if (!screening) return;
    const rows = [
      ["Name", "Score", "Strengths", "Gaps", "Rationale"],
      ...screening.candidates.map((c) => [
        c.name,
        c.score ?? "",
        (c.strengths ?? []).join("; "),
        (c.gaps ?? []).join("; "),
        c.rationale ?? "",
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${screening.title.replace(/\s+/g, "-")}.csv`;
    a.click();
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>;
  if (!screening) return <div className="min-h-screen flex items-center justify-center text-gray-400">Not found</div>;

  const sorted = [...screening.candidates].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-gray-400 hover:text-gray-600 text-sm">
          ← Dashboard
        </Link>
        <span className="text-gray-200">/</span>
        <span className="text-sm font-medium text-gray-700 truncate max-w-xs">{screening.title}</span>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{screening.title}</h1>
            <p className="text-sm text-gray-400 mt-1">
              {sorted.length} candidate{sorted.length !== 1 ? "s" : ""} ·{" "}
              {new Date(screening.created_at).toLocaleDateString()}
            </p>
          </div>
          <button
            onClick={exportCSV}
            className="border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Export CSV
          </button>
        </div>

        {screening.status === "processing" && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 text-sm text-yellow-800">
            AI is still processing candidates. Refresh in a few seconds.
          </div>
        )}

        {screening.status === "error" && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-sm text-red-800">
            AI processing failed for this screening. Please try again.
          </div>
        )}

        <div className="space-y-4">
          {sorted.map((c, i) => (
            <div key={c.id} className="bg-white rounded-xl border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-400 w-5">#{i + 1}</span>
                  <h3 className="font-semibold text-gray-900 text-lg">{c.name}</h3>
                </div>
                <ScoreBadge score={c.score} />
              </div>

              {c.rationale && (
                <p className="text-gray-600 text-sm mb-4">{c.rationale}</p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {c.strengths && c.strengths.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2">Strengths</p>
                    <ul className="space-y-1">
                      {c.strengths.map((s, j) => (
                        <li key={j} className="text-sm text-gray-600 flex items-start gap-1.5">
                          <span className="text-green-500 mt-0.5 shrink-0">+</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {c.gaps && c.gaps.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-red-700 uppercase tracking-wide mb-2">Gaps</p>
                    <ul className="space-y-1">
                      {c.gaps.map((g, j) => (
                        <li key={j} className="text-sm text-gray-600 flex items-start gap-1.5">
                          <span className="text-red-400 mt-0.5 shrink-0">−</span>
                          {g}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
