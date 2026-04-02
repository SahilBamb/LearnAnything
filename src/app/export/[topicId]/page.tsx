"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Certificate } from "@/components/certificate";
import {
  ArrowLeft,
  Download,
  FileText,
  Layers,
  Loader2,
  Award,
  Share2,
  Copy,
  Check,
} from "lucide-react";

interface CertData {
  userName: string;
  topicTitle: string;
  mastery: number;
  coursesCompleted: number;
  date: string;
  topicId: string;
}

export default function ExportPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = use(params);
  const [certData, setCertData] = useState<CertData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [ankiLoading, setAnkiLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"export" | "certificate">("export");

  useEffect(() => {
    fetch(`/api/export/certificate?topicId=${topicId}`)
      .then((r) => r.json())
      .then((d) => setCertData(d))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [topicId]);

  async function handlePdfExport() {
    setPdfLoading(true);
    try {
      const res = await fetch(`/api/export/course-pdf?topicId=${topicId}`);
      if (!res.ok) throw new Error();
      const data = await res.json();

      const { generateCoursePdf } = await import("@/lib/pdf-export");
      const doc = generateCoursePdf(data);
      doc.save(
        `${(data.topicTitle || "course").replace(/\s+/g, "-").toLowerCase()}.pdf`
      );
    } catch {
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  }

  async function handleAnkiExport() {
    setAnkiLoading(true);
    try {
      const res = await fetch(
        `/api/export/flashcards-anki?topicId=${topicId}`
      );
      if (!res.ok) throw new Error();
      const text = await res.text();

      const blob = new Blob([text], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "flashcards-anki.txt";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("No flashcards to export, or export failed.");
    } finally {
      setAnkiLoading(false);
    }
  }

  function handleShareLink() {
    const url = `${window.location.origin}/export/${topicId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Skeleton className="mb-8 h-8 w-32 bg-white/5" />
          <Skeleton className="h-64 w-full rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="relative z-10 mx-auto max-w-3xl px-6 py-12">
        <Link href={`/learn/${topicId}`}>
          <Button
            variant="ghost"
            size="sm"
            className="mb-8 gap-2 text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Course
          </Button>
        </Link>

        {/* Header */}
        <div className="glass rounded-2xl px-6 py-5 mb-6">
          <h1 className="text-2xl font-semibold text-white/90 flex items-center gap-2">
            <Download className="h-6 w-6 text-violet-400" />
            Export & Certificate
          </h1>
          <p className="mt-1 text-sm text-white/40">
            {certData?.topicTitle || "Loading..."}
          </p>
        </div>

        {/* Tab toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("export")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "export"
                ? "bg-violet-500/15 text-violet-400 border border-violet-500/20"
                : "glass text-white/40 hover:text-white/60"
            }`}
          >
            <Download className="h-3.5 w-3.5 inline mr-2" />
            Export
          </button>
          <button
            onClick={() => setActiveTab("certificate")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "certificate"
                ? "bg-violet-500/15 text-violet-400 border border-violet-500/20"
                : "glass text-white/40 hover:text-white/60"
            }`}
          >
            <Award className="h-3.5 w-3.5 inline mr-2" />
            Certificate
          </button>
        </div>

        {activeTab === "export" ? (
          <div className="space-y-4">
            {/* PDF Export */}
            <div className="glass-md rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 shrink-0">
                  <FileText className="h-5 w-5 text-red-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-white/90">
                    Course PDF
                  </h3>
                  <p className="text-sm text-white/40 mt-1">
                    Download the full course with all lessons, examples, takeaways, your notes, and practice problems as a PDF.
                  </p>
                  <Button
                    onClick={handlePdfExport}
                    disabled={pdfLoading}
                    size="sm"
                    className="mt-4 gap-2 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0"
                  >
                    {pdfLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    Download PDF
                  </Button>
                </div>
              </div>
            </div>

            {/* Anki Export */}
            <div className="glass-md rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 shrink-0">
                  <Layers className="h-5 w-5 text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-white/90">
                    Anki Flashcards
                  </h3>
                  <p className="text-sm text-white/40 mt-1">
                    Export all flashcards for this topic in Anki-compatible tab-separated format. Import directly into Anki.
                  </p>
                  <Button
                    onClick={handleAnkiExport}
                    disabled={ankiLoading}
                    size="sm"
                    className="mt-4 gap-2 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0"
                  >
                    {ankiLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    Download Anki File
                  </Button>
                </div>
              </div>
            </div>

            {/* Share Link */}
            <div className="glass-md rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 shrink-0">
                  <Share2 className="h-5 w-5 text-emerald-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-white/90">
                    Share Progress
                  </h3>
                  <p className="text-sm text-white/40 mt-1">
                    Copy a link to this page to share your progress and certificate with others.
                  </p>
                  <Button
                    onClick={handleShareLink}
                    size="sm"
                    className="mt-4 gap-2 glass border-white/10 text-white/70 hover:bg-white/[0.06]"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? "Copied!" : "Copy Link"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : certData ? (
          <Certificate
            userName={certData.userName}
            topicTitle={certData.topicTitle}
            mastery={certData.mastery}
            coursesCompleted={certData.coursesCompleted}
            date={certData.date}
          />
        ) : (
          <div className="glass-md rounded-2xl p-8 text-center">
            <p className="text-white/40">Could not load certificate data.</p>
          </div>
        )}

        <div className="mt-12 text-center">
          <p className="text-xs text-white/15">
            <span className="text-gradient">LearnAnything</span> — AI-powered
            adaptive learning
          </p>
        </div>
      </div>
    </div>
  );
}
