import Link from "next/link";

import { siteConfig } from "@/config/site";

const footerLinks = {
  Product: [
    { href: "/features", label: "Features" },
    { href: "/verify", label: "Verification" },
    { href: "/pricing", label: "Pricing" },
  ],
  Company: [
    { href: "/about", label: "About" },
    { href: siteConfig.links.near, label: "NEAR Protocol", external: true },
  ],
  App: [
    { href: "/auth/loading", label: "Sign in" },
    { href: "/join-meeting", label: "Join meeting" },
    { href: "/create-meeting?type=instant", label: "Start meeting" },
  ],
};

export function MarketingFooter() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="marketing-container py-12 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link href="/" className="font-semibold tracking-tight">
              Near<span className="text-[hsl(var(--near-brand))]">Meet</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Professional video meetings with AI intelligence and optional on-chain verification.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-sm font-semibold">{title}</h3>
              <ul className="mt-3 space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-8 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {siteConfig.creator}. All rights reserved.
          </p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <span>LiveKit</span>
            <span>·</span>
            <span>NEAR</span>
            <span>·</span>
            <span>OpenAI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
