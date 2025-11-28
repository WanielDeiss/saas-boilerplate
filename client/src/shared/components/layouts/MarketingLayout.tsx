import { Link } from "wouter";
import { ThemeToggle } from "../ThemeToggle";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { Button } from "../ui/button";

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex h-16 items-center justify-between">
            <a href="#" className="text-xl font-bold" data-testid="link-logo">
              NoCodeReviews
            </a>
            <div className="flex items-center gap-2">
              <nav className="hidden md:flex gap-6 mr-4">
                <a
                  href="#features"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  data-testid="link-features"
                >
                  Features
                </a>
              </nav>
              <div className="hidden sm:flex items-center gap-2">
                <ThemeToggle />
                <LanguageSwitcher />
              </div>
              <Button
                variant="ghost"
                asChild
                data-testid="button-login"
                className="hover-elevate active-elevate-2 hidden sm:inline-flex"
              >
                <Link href="/login">Login</Link>
              </Button>
              <Button
                asChild
                data-testid="button-signup"
                className="hover-elevate active-elevate-2"
              >
                <Link href="/register">Start Tour</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
