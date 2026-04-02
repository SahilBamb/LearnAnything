"use client";

import { useRef } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CertificateProps {
  userName: string;
  topicTitle: string;
  mastery: number;
  coursesCompleted: number;
  date: string;
}

export function Certificate({
  userName,
  topicTitle,
  mastery,
  coursesCompleted,
  date,
}: CertificateProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  function handleDownload() {
    if (!svgRef.current) return;

    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 850;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      const link = document.createElement("a");
      link.download = `certificate-${topicTitle.replace(/\s+/g, "-").toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  }

  const masteryColor =
    mastery >= 80 ? "#34d399" : mastery >= 50 ? "#fbbf24" : "#a78bfa";

  return (
    <div>
      <svg
        ref={svgRef}
        viewBox="0 0 1200 850"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full rounded-2xl border border-white/[0.06] shadow-2xl"
      >
        <defs>
          <linearGradient id="bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06060b" />
            <stop offset="50%" stopColor="#0c0c18" />
            <stop offset="100%" stopColor="#06060b" />
          </linearGradient>
          <linearGradient id="accent-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <radialGradient id="glow-1" cx="20%" cy="30%" r="40%">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glow-2" cx="80%" cy="70%" r="35%">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Background */}
        <rect width="1200" height="850" fill="url(#bg-grad)" />
        <rect width="1200" height="850" fill="url(#glow-1)" />
        <rect width="1200" height="850" fill="url(#glow-2)" />

        {/* Border */}
        <rect
          x="30" y="30" width="1140" height="790" rx="20"
          fill="none" stroke="#a78bfa" strokeOpacity="0.15" strokeWidth="1"
        />
        <rect
          x="45" y="45" width="1110" height="760" rx="16"
          fill="none" stroke="#a78bfa" strokeOpacity="0.08" strokeWidth="0.5"
        />

        {/* Top accent line */}
        <rect x="200" y="50" width="800" height="3" rx="1.5" fill="url(#accent-grad)" opacity="0.6" />

        {/* Certificate heading */}
        <text
          x="600" y="160" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="16" fontWeight="500"
          fill="#a78bfa" letterSpacing="6" opacity="0.7"
        >
          CERTIFICATE OF LEARNING
        </text>

        {/* Decorative line */}
        <line x1="450" y1="185" x2="750" y2="185" stroke="#a78bfa" strokeOpacity="0.2" strokeWidth="1" />

        {/* Name */}
        <text
          x="600" y="260" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="42" fontWeight="700"
          fill="#e8e8ed"
        >
          {userName}
        </text>

        {/* Has demonstrated */}
        <text
          x="600" y="310" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="15" fontWeight="400"
          fill="#7a7a8e"
        >
          has demonstrated knowledge and understanding in
        </text>

        {/* Topic */}
        <text
          x="600" y="380" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="34" fontWeight="600"
          fill="#a78bfa"
        >
          {topicTitle.length > 40 ? topicTitle.slice(0, 40) + "..." : topicTitle}
        </text>

        {/* Stats */}
        <text
          x="400" y="470" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="48" fontWeight="700"
          fill={masteryColor}
        >
          {mastery}%
        </text>
        <text
          x="400" y="500" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="13" fontWeight="500"
          fill="#7a7a8e"
        >
          MASTERY SCORE
        </text>

        <text
          x="800" y="470" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="48" fontWeight="700"
          fill="#e8e8ed"
        >
          {coursesCompleted}
        </text>
        <text
          x="800" y="500" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="13" fontWeight="500"
          fill="#7a7a8e"
        >
          {coursesCompleted === 1 ? "COURSE COMPLETED" : "COURSES COMPLETED"}
        </text>

        {/* Divider */}
        <line x1="250" y1="550" x2="950" y2="550" stroke="#a78bfa" strokeOpacity="0.1" strokeWidth="1" />

        {/* Date */}
        <text
          x="600" y="610" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="400"
          fill="#7a7a8e"
        >
          Issued on {date}
        </text>

        {/* Bottom accent */}
        <rect x="200" y="795" width="800" height="3" rx="1.5" fill="url(#accent-grad)" opacity="0.4" />

        {/* Brand */}
        <text
          x="600" y="750" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="600"
          fill="#a78bfa" opacity="0.5"
        >
          LearnAnything
        </text>
        <text
          x="600" y="772" textAnchor="middle"
          fontFamily="system-ui, sans-serif" fontSize="10" fontWeight="400"
          fill="#7a7a8e" opacity="0.4"
        >
          AI-powered adaptive learning
        </text>
      </svg>

      <div className="mt-4 flex justify-center">
        <Button
          onClick={handleDownload}
          className="gap-2 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0"
        >
          <Download className="h-4 w-4" />
          Download Certificate
        </Button>
      </div>
    </div>
  );
}
