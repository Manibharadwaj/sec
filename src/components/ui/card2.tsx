import * as React from "react";
import { cn } from "@/lib/utils";

export const Card2 = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("rounded-xl border-2 border-dashed bg-yellow-50 p-6 shadow-lg", className)}
      {...props}
    />
  )
);
Card2.displayName = "Card2";

export const Card2Content = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("text-gray-800", className)} {...props} />
  )
);
Card2Content.displayName = "Card2Content";