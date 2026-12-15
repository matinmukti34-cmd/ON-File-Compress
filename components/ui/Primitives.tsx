import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium rounded-[var(--radius-md)] transition-colors duration-[var(--duration-fast)] disabled:opacity-50",
          size === "sm" && "min-h-[38px] px-3 text-sm",
          size === "md" && "min-h-[44px] px-4 text-sm",
          size === "lg" && "min-h-[48px] px-5 text-base",
          variant === "primary" &&
            "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)] active:opacity-90",
          variant === "secondary" &&
            "bg-[var(--color-surface-2)] text-[var(--color-text-primary)] border border-[var(--color-border-strong)] hover:bg-[var(--color-surface-3)]",
          variant === "ghost" &&
            "bg-transparent text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]",
          variant === "danger" &&
            "bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] border border-[var(--color-danger-border)] hover:opacity-90",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Surface({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] bg-[var(--color-surface-1)] border border-[var(--color-border)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function StatusBanner({
  tone,
  title,
  children,
  className,
}: {
  tone: "info" | "success" | "warning" | "danger";
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const toneClasses = {
    info: "bg-[var(--color-surface-2)] border-[var(--color-border-strong)] text-[var(--color-text-primary)]",
    success: "bg-[var(--color-success-bg)] border-[var(--color-success-border)] text-[var(--color-success-text)]",
    warning: "bg-[var(--color-warning-bg)] border-[var(--color-warning-border)] text-[var(--color-warning-text)]",
    danger: "bg-[var(--color-danger-bg)] border-[var(--color-danger-border)] text-[var(--color-danger-text)]",
  }[tone];

  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      aria-live={tone === "danger" ? "assertive" : "polite"}
      className={cn(
        "rounded-[var(--radius-md)] border px-4 py-3 text-sm leading-relaxed",
        toneClasses,
        className
      )}
    >
      {title && <p className="font-semibold mb-0.5">{title}</p>}
      <div className="text-[var(--color-text-primary)]">{children}</div>
    </div>
  );
}

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ id, label, helperText, error, className, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--color-text-primary)]"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={cn(
            "w-full min-h-[44px] rounded-[var(--radius-sm)] bg-[var(--input-bg)] border px-3 py-2 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]",
            error ? "border-[var(--color-danger-border)]" : "border-[var(--input-border)]",
            className
          )}
          {...props}
        />
        {error ? (
          <p id={errorId} role="alert" className="text-sm text-[var(--color-danger-text)]">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-[var(--color-text-secondary)]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);
TextInput.displayName = "TextInput";
