import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "outlined";
}

export default function Card({ className, variant = "default", children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl transition-all duration-200",
        variant === "default" && "bg-gray-800 shadow-lg shadow-black/20",
        variant === "outlined" && "border-2 border-gray-700 bg-transparent",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
