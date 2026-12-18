"use client";

import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import * as React from "react";

import { cn } from "@/lib/utils";

export type BrandLogoProps = {
  href?: string | null;
  /** Icon only, or icon + wordmark text */
  variant?: "mark" | "wordmark";
  /** Force a surface so we pick the right asset before theme hydrates */
  surface?: "auto" | "light" | "dark";
  className?: string;
  priority?: boolean;
};

const SIZES = {
  mark: { width: 28, height: 28 },
  wordmark: { width: 28, height: 28 },
} as const;

export function BrandLogo({
  href = "/",
  variant = "wordmark",
  surface = "auto",
  className,
  priority = false,
}: BrandLogoProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark =
    surface === "dark"
      ? true
      : surface === "light"
        ? false
        : mounted
          ? resolvedTheme === "dark"
          : false;

  // Transparent camera mark works on both light and dark
  const src = "/brand/icon-dark.svg";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src={src}
        alt={variant === "mark" ? "NearMeet" : ""}
        width={SIZES[variant].width}
        height={SIZES[variant].height}
        className={cn("shrink-0", variant === "wordmark" ? "h-6 w-6" : "h-7 w-7")}
        priority={priority}
      />
      {variant === "wordmark" && (
        <span
          className={cn(
            // near.com wordmark: Figtree 500, optical tracking, never bold
            "near-wordmark inline-flex items-baseline text-[1.3rem] sm:text-[1.45rem]",
            isDark ? "text-white" : "text-[#171717]",
          )}
          aria-label="nearmeet"
        >
          <span>near</span>
          <span className={isDark ? "text-white/75" : "text-[#171717]/75"}>meet</span>
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center" aria-label="NearMeet home">
      {content}
    </Link>
  );
}

/** Full horizontal lockup from brand kit (light backgrounds). */
export function BrandLogoLockup({
  href = "/",
  className,
  priority = false,
}: {
  href?: string | null;
  className?: string;
  priority?: boolean;
}) {
  const image = (
    <Image
      src="/brand/logo.svg"
      alt="NearMeet"
      width={160}
      height={48}
      className={cn("h-8 w-auto", className)}
      priority={priority}
    />
  );

  if (!href) return image;

  return (
    <Link href={href} className="inline-flex items-center" aria-label="NearMeet home">
      {image}
    </Link>
  );
}
