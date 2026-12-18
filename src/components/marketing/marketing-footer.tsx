import Link from "next/link";

import { BrandLogo } from "@/components/brand";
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
    <footer className="border-t border-white/10 bg-[#171717] text-white">
      <div className="marketing-container py-14 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandLogo href="/" variant="wordmark" surface="dark" />
            <p className="mt-4 max-w-[240px] text-[13.5px] leading-relaxed text-white/45">
              Video meetings with wallet identity and optional on-chain verification.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-[12px] font-medium uppercase tracking-[0.08em] text-white/35">
                {title}
              </h3>
              <ul className="mt-3.5 space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[13.5px] text-white/55 transition-colors hover:text-white"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-[13.5px] text-white/55 transition-colors hover:text-white"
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

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <p className="text-[12.5px] text-white/35">
            © {new Date().getFullYear()} {siteConfig.creator}
          </p>
          <p className="text-[12.5px] text-white/35">
            LiveKit · NEAR · optional AI
          </p>
        </div>
      </div>
    </footer>
  );
}
