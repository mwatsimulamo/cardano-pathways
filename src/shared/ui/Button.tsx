import type { ReactNode } from "react";
import { Link } from "react-router";

type ButtonVariant = "primary" | "secondary";

interface ButtonProps {
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
  to: string;
}

export function Button({
  variant = "primary",
  children,
  className = "",
  to,
}: ButtonProps) {
  const classes =
    `${variant === "primary" ? "btn-primary" : "btn-secondary"} ${className}`.trim();

  return (
    <Link to={to} className={classes}>
      {children}
    </Link>
  );
}
