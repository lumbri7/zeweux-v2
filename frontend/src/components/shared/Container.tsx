import { cn } from "@/lib/utils";
import type React from "react";

type ContainerProps = {
  children: React.ReactNode;
  className?: string;
};

export function Container({ children, className }: ContainerProps) {
  return (
    <div className={cn("w-full", className)}>
      {children}
    </div>
  );
}
