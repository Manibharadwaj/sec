// src/components/ui/badge.tsx
import React from "react";
import { cn } from "@/lib/utils"; // Make sure you have this utility or replace with className directly

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "danger";
}

export const Badge = ({ className, variant = "default", ...props }: BadgeProps) => {
  const variantClass = {
    default: "bg-gray-200 text-black",
    success: "bg-green-500 text-white",
    danger: "bg-red-500 text-white",
  }[variant];

  return (
    <span
      className={cn("px-2 py-1 rounded text-sm font-medium", variantClass, className)}
      {...props}
    />
  );
};