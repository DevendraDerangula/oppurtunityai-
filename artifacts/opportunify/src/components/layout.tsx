import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Briefcase, FileText, Bookmark, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Home", icon: LayoutDashboard },
    { href: "/resume", label: "Resume AI", icon: FileText },
    { href: "/saved", label: "Saved", icon: Bookmark },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-50 bg-transparent">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between max-w-6xl">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-0" data-testid="link-home-logo">
            <span className="font-bold text-[18px] tracking-tight text-foreground">Opportunify</span>
            <span className="font-serif italic text-primary text-[18px] font-bold ml-0.5">AI</span>
          </Link>

          {/* Nav center */}
          <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = location === href || (href !== "/" && location.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm transition-all duration-150",
                    active ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
                  )}
                  data-testid={`nav-link-${label.toLowerCase()}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* BETA badge */}
          <div className="border border-white/20 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-foreground/70">
            Beta
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      <footer className="border-t border-white/6 py-8">
        <div className="container mx-auto px-6 max-w-6xl flex items-center justify-between">
          <div className="flex items-center gap-0">
            <span className="text-sm font-bold text-foreground/40">Opportunify</span>
            <span className="font-serif italic text-primary/60 text-sm font-bold ml-0.5">AI</span>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} · Career intelligence for ambitious students
          </p>
        </div>
      </footer>
    </div>
  );
}
