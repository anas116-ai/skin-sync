import { Link, useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function Navbar() {
  const [location] = useLocation();
  const { t } = useLanguage();
  const isHome = location === "/";

  return (
    <header
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-500",
        isHome
          ? "bg-black/20 backdrop-blur-xl border-b border-white/5"
          : "bg-background/85 backdrop-blur-md border-b border-border/60"
      )}
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo — Link renders the <a>, so no nested <a> inside */}
        <Link
          href="/"
          className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
        >
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)" }}
          >
            <Sparkles size={13} className="text-white" />
          </div>
          <span
            className={cn(
              "text-lg font-serif font-semibold tracking-tight transition-colors",
              isHome ? "text-white" : "text-primary"
            )}
          >
            {t.app_name}
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1">
          {[
            { href: "/",        label: t.nav_home },
            { href: "/analyze", label: t.nav_analyze },
            { href: "/history", label: t.nav_history },
          ].map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                  isHome
                    ? isActive ? "text-white" : "text-white/55 hover:text-white/90"
                    : isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className={cn(
                      "absolute inset-0 rounded-full",
                      isHome ? "bg-white/10" : "bg-primary/8"
                    )}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}

          {/* CTA pill */}
          <Link
            href="/analyze"
            className={cn(
              "ml-2 px-4 py-1.5 rounded-full text-sm font-semibold text-white transition-all hover:opacity-90",
              location === "/analyze" ? "opacity-0 pointer-events-none" : "opacity-100"
            )}
            style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)" }}
          >
            Try Free →
          </Link>
        </nav>
      </div>
    </header>
  );
}
