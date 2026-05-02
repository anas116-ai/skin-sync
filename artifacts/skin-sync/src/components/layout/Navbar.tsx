import { Link, useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [location] = useLocation();
  const { t } = useLanguage();

  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-serif tracking-tight font-semibold text-primary">
          {t.app_name}
        </Link>
        <nav className="flex gap-6">
          <Link href="/" className={cn(
            "text-sm font-medium transition-colors hover:text-primary",
            location === "/" ? "text-primary" : "text-muted-foreground"
          )}>
            {t.nav_home}
          </Link>
          <Link href="/analyze" className={cn(
            "text-sm font-medium transition-colors hover:text-primary",
            location === "/analyze" ? "text-primary" : "text-muted-foreground"
          )}>
            {t.nav_analyze}
          </Link>
          <Link href="/history" className={cn(
            "text-sm font-medium transition-colors hover:text-primary",
            location === "/history" ? "text-primary" : "text-muted-foreground"
          )}>
            {t.nav_history}
          </Link>
        </nav>
      </div>
    </header>
  );
}
