"use client";

import React from "react";
import { GradientBlob } from "./gradient-blob";

interface BackgroundProps {
  variant?: "light" | "dark";
  children: React.ReactNode;
  className?: string;
  blobs?: Array<{
    variant: "lavender" | "violet" | "pink" | "dark";
    position: string;
    size: string;
    opacity?: number;
    animate?: boolean;
  }>;
  showGrid?: boolean;
}

const defaultLightBlobs = [
  {
    variant: "lavender" as const,
    position: "-left-[10vw] -top-[18vh]",
    size: "w-[42vw] h-[42vw]",
    opacity: 0.55,
  },
  {
    variant: "violet" as const,
    position: "-right-[12vw] top-[10vh]",
    size: "w-[38vw] h-[38vw]",
    opacity: 0.45,
    animate: false,
  },
  {
    variant: "pink" as const,
    position: "left-[18vw] -bottom-[22vh]",
    size: "w-[46vw] h-[46vw]",
    opacity: 0.35,
    animate: false,
  },
];

const defaultDarkBlobs = [
  {
    variant: "dark" as const,
    position: "-left-[12vw] -top-[10vh]",
    size: "w-[44vw] h-[44vw]",
    opacity: 0.35,
  },
  {
    variant: "violet" as const,
    position: "-right-[10vw] -bottom-[14vh]",
    size: "w-[40vw] h-[40vw]",
    opacity: 0.3,
    animate: false,
  },
];

export const Background: React.FC<BackgroundProps> = ({
  variant = "light",
  children,
  className = "",
  blobs,
  showGrid = true,
}) => {
  const activeBlobs =
    blobs || (variant === "light" ? defaultLightBlobs : defaultDarkBlobs);
  const bgClass = variant === "light" ? "bg-entero-bg" : "bg-entero-dark";
  const showDottedGrid = showGrid && variant === "light";

  return (
    <div
      className={`relative min-h-screen overflow-hidden ${bgClass} ${className}`}
    >
      {/* Dotted grid pattern */}
      {showDottedGrid && (
        <div className="absolute inset-0 dotted-grid opacity-20 pointer-events-none" />
      )}

      {/* Gradient blobs */}
      {activeBlobs.map((blob, index) => (
        <GradientBlob
          key={index}
          variant={blob.variant}
          className={`${blob.position} ${blob.size}`}
          style={{ opacity: blob.opacity || 0.5 }}
          animate={blob.animate !== false}
        />
      ))}

      {/* Content */}
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
};

export default Background;
