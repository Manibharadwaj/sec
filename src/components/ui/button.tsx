// src/components/ui/button.tsx
import { cn } from "@/lib/utils";

export function Button({ children, className, ...props }: any) {
  return (
    <button className={cn("px-4 py-2 rounded bg-blue-600 text-white", className)} {...props}>
      {children}
    </button>
  );
}