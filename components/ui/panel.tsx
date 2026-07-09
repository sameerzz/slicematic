import { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Panel({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl2 border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur",
        className
      )}
    >
      {children}
    </div>
  );
}
