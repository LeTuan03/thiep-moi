"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import type { CSSProperties } from "react";

const PARTICLES: Array<{
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
}> = [
  { left: "8%", top: "24%", size: 5, duration: 9, delay: 0, drift: 16, opacity: 0.5 },
  { left: "16%", top: "68%", size: 4, duration: 11, delay: 1.4, drift: -12, opacity: 0.45 },
  { left: "26%", top: "40%", size: 6, duration: 10, delay: 2.8, drift: 10, opacity: 0.35 },
  { left: "38%", top: "82%", size: 4, duration: 12, delay: 0.6, drift: 18, opacity: 0.45 },
  { left: "52%", top: "18%", size: 5, duration: 9.5, delay: 3.1, drift: -15, opacity: 0.4 },
  { left: "64%", top: "74%", size: 7, duration: 13, delay: 1.8, drift: 12, opacity: 0.32 },
  { left: "75%", top: "30%", size: 4, duration: 8.5, delay: 0.4, drift: -10, opacity: 0.5 },
  { left: "84%", top: "58%", size: 6, duration: 11.5, delay: 2.2, drift: 14, opacity: 0.38 },
  { left: "92%", top: "22%", size: 4, duration: 10, delay: 3.8, drift: -16, opacity: 0.45 },
  { left: "90%", top: "84%", size: 5, duration: 9, delay: 1.1, drift: -10, opacity: 0.4 },
];

export function AmbientBackdrop() {
  const { scrollYProgress } = useScroll();
  const topOrnamentY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const bottomOrnamentY = useTransform(scrollYProgress, [0, 1], [0, 32]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {/* Subtle radial parallax gold halos */}
      <motion.div
        style={{ y: topOrnamentY }}
        className="absolute -top-32 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,198,106,0.28)_0%,rgba(232,198,106,0)_68%)]"
      />
      <motion.div
        style={{ y: bottomOrnamentY }}
        className="absolute -bottom-40 left-1/2 h-[380px] w-[700px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(201,154,53,0.18)_0%,rgba(201,154,53,0)_70%)]"
      />

      {/* Delicate corner botanical gold rings (subtle on mobile, richer on desktop) */}
      <motion.svg
        style={{ y: topOrnamentY }}
        viewBox="0 0 220 220"
        className="absolute -top-8 -left-8 h-44 w-44 text-gold/25 sm:h-60 sm:w-60"
        fill="none"
      >
        <path
          d="M0 190C52 182 96 146 112 96C124 58 144 26 196 0"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M0 156C40 150 76 122 90 80C102 44 122 18 164 0"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeDasharray="4 4"
        />
        <circle cx="112" cy="96" r="2.5" fill="currentColor" />
        <circle cx="90" cy="80" r="2" fill="currentColor" />
      </motion.svg>

      <motion.svg
        style={{ y: bottomOrnamentY }}
        viewBox="0 0 220 220"
        className="absolute -right-8 -bottom-8 h-44 w-44 rotate-180 text-gold/25 sm:h-60 sm:w-60"
        fill="none"
      >
        <path
          d="M0 190C52 182 96 146 112 96C124 58 144 26 196 0"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M0 156C40 150 76 122 90 80C102 44 122 18 164 0"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeDasharray="4 4"
        />
        <circle cx="112" cy="96" r="2.5" fill="currentColor" />
        <circle cx="90" cy="80" r="2" fill="currentColor" />
      </motion.svg>

      {/* Subtle floating golden light particles */}
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="gold-particle"
          style={
            {
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              "--p-duration": `${p.duration}s`,
              "--p-delay": `${p.delay}s`,
              "--p-drift": `${p.drift}px`,
              "--p-opacity": `${p.opacity}`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
