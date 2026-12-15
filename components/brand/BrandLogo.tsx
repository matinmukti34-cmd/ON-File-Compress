import { cn } from "@/lib/utils";

interface BrandLogoProps {
  showWordmark?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Custom geometric SVG mark representing an image frame with inward compression
 * chevrons and folded corner. Recognizable at 16px favicon and 28px header sizes.
 */
export function BrandLogo({ showWordmark = true, size = "md", className }: BrandLogoProps) {
  const iconPx = size === "sm" ? 24 : 28;

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={iconPx}
        height={iconPx}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M5 6.5C5 5.11929 6.11929 4 7.5 4H19.5L27 11.5V25.5C27 26.8807 25.8807 28 24.5 28H7.5C6.11929 28 5 26.8807 5 25.5V6.5Z"
          fill="var(--color-surface-2)"
          stroke="var(--color-border-strong)"
          strokeWidth="2"
        />
        <path
          d="M19 4V11.5C19 11.7761 19.2239 12 19.5 12H27"
          stroke="var(--color-border-strong)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 15.5L14 19L10.5 22.5"
          stroke="var(--color-brand)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.5 15.5L18 19L21.5 22.5"
          stroke="var(--color-brand)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="15" y="16" width="2" height="6" rx="1" fill="var(--color-text-primary)" />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            "font-bold tracking-tight text-[var(--color-text-primary)]",
            size === "sm" ? "text-base" : "text-lg"
          )}
          style={{ fontFamily: "var(--font-display)" }}
        >
          ON File Compress
        </span>
      )}
    </span>
  );
}
