import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Briefcase, FileText, Bookmark, LayoutDashboard, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Home", icon: LayoutDashboard },
    { href: "/resume", label: "Resume AI", icon: FileText },
    { href: "/saved", label: "Saved", icon: Bookmark },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Rainbow animated top bar */}
      <div
        className="h-[3px] w-full shrink-0"
        style={{
          background: "linear-gradient(90deg, hsl(190 90% 55%), hsl(250 80% 65%), hsl(330 80% 60%), hsl(40 90% 60%), hsl(190 90% 55%))",
          backgroundSize: "300% 100%",
          animation: "gradient-shift 4s linear infinite",
        }}
      />

      <header className="sticky top-0 z-50 w-full border-b border-primary/10 bg-background/75 backdrop-blur-2xl">
        {/* Glow line under nav */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group" data-testid="link-home-logo">
            <div className="relative">
              <div className="absolute -inset-1.5 rounded-xl bg-primary/25 blur-md opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-[0_0_18px_hsl(var(--primary)/0.55)] group-hover:shadow-[0_0_32px_hsl(var(--primary)/0.9)] transition-all duration-300">
                <Briefcase className="w-5 h-5" />
              </div>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-black text-xl tracking-tight text-foreground group-hover:text-primary transition-colors duration-200">
                Opportunify
              </span>
              <span className="text-[9px] font-black uppercase tracking-[0.18em] text-primary/60">
                Career Intel
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location === item.href ||
                (item.href !== "/" && location.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200",
                    isActive
                      ? "text-primary bg-primary/8"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                  data-testid={`nav-link-${item.label.toLowerCase()}`}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4 transition-all",
                      isActive && "drop-shadow-[0_0_5px_hsl(var(--primary))]"
                    )}
                  />
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      <footer className="py-8 border-t border-border/30 relative overflow-hidden bg-background/50">
        <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent pointer-events-none" />
        <div className="container mx-auto px-4 relative">
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-primary/15 border border-primary/20 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-primary" />
              </div>
              <span className="font-black text-sm tracking-wide text-foreground/50">Opportunify</span>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              &copy; {new Date().getFullYear()} Opportunify &mdash; Real-time career intelligence for ambitious students.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
