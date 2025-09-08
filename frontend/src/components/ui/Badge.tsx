import type { PropsWithChildren, HTMLAttributes } from "react";

type Variant = "success" | "warning" | "neutral";

type BadgeProps = PropsWithChildren<
  HTMLAttributes<HTMLSpanElement> & { variant?: Variant }
>;

const variants: Record<Variant, string> = {
  success: "bg-green-100 text-green-700",
  warning: "bg-amber-100 text-amber-800",
  neutral: "bg-slate-100 text-slate-700",
};

export function Badge({ children, className = "", variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}


