"use client";

import React from "react";

interface GradientBlobProps {
  variant: "lavender" | "violet" | "pink" | "dark";
  className?: string;
  style?: React.CSSProperties;
  animate?: boolean;
}

const gradientMap = {
  lavender: "linear-gradient(135deg, #B8B2FF 0%, #7B6CFF 100%)",
  violet: "linear-gradient(135deg, #7B6CFF 0%, #5C4DFF 100%)",
  pink: "linear-gradient(135deg, #F2C2FF 0%, #B8B2FF 100%)",
  dark: "linear-gradient(135deg, #1a1f3a 0%, #0B0F1F 100%)",
};

export const GradientBlob: React.FC<GradientBlobProps> = ({
  variant,
  className = "",
  style = {},
  animate = true,
}) => {
  return (
    <div
      className={`absolute rounded-full blur-3xl pointer-events-none ${
        animate ? "animate-blob-drift" : ""
      } ${className}`}
      style={{
        background: gradientMap[variant],
        ...style,
      }}
    />
  );
};

export default GradientBlob;
