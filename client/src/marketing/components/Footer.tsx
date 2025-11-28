import { Github, Twitter, Linkedin } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();
  const footerLinks = {
    Product: [
      { name: "Features", href: "#features", comingSoon: false },
      { name: "Pricing", href: "#", comingSoon: true },
      { name: "Documentation", href: "#", comingSoon: true },
      { name: "API", href: "#", comingSoon: true }
    ],
    Company: [
      { name: "About", href: "#", comingSoon: true },
      { name: "Blog", href: "#", comingSoon: true },
      { name: "Careers", href: "#", comingSoon: true },
      { name: "Contact", href: "#", comingSoon: true }
    ],
    Resources: [
      { name: "Community", href: "#", comingSoon: true },
      { name: "Support", href: "#", comingSoon: true },
      { name: "Status", href: "#", comingSoon: true },
      { name: "Partners", href: "#", comingSoon: true }
    ],
    Legal: [
      { name: t('footer.privacy', 'Privacy'), href: '/privacy', comingSoon: false },
      { name: t('footer.impressum', 'Legal Notice'), href: '/impressum', comingSoon: false },
      { name: "Security", href: "#", comingSoon: true },
      { name: "Compliance", href: "#", comingSoon: true }
    ],
  };

  return (
    <footer className="border-t">
      {/* Footer Links */}
      <div className="container mx-auto px-4 max-w-7xl py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-semibold mb-4 text-sm" data-testid={`text-footer-${category.toLowerCase()}`}>
                {category}
              </h3>
              <ul className="space-y-3">
                {links.map((link) => {
                  const linkData = typeof link === 'string' ? { name: link, href: '#', comingSoon: true } : link;
                  return (
                    <li key={linkData.name} className="flex items-center gap-2">
                      <a
                        href={linkData.href}
                        className={`text-sm transition-colors ${
                          linkData.comingSoon
                            ? 'text-muted-foreground/60 cursor-not-allowed'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                        data-testid={`link-${linkData.name.toLowerCase().replace(/\s+/g, '-')}`}
                        onClick={(e) => linkData.comingSoon && e.preventDefault()}
                      >
                        {linkData.name}
                      </a>
                      {linkData.comingSoon && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground border">
                          Soon
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t">
          <p className="text-sm text-muted-foreground" data-testid="text-copyright">
            © 2025 NoCodeReviews. All rights reserved.
          </p>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-social-github"
              className="hover-elevate active-elevate-2"
              onClick={() => window.open('https://github.com/NoCodeReviews/NoCodeReviews-SaaS-Boilerplate', '_blank')}
            >
              <Github className="h-5 w-5" />
              <span className="sr-only">GitHub</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-social-twitter"
              className="hover-elevate active-elevate-2"
              onClick={() => window.open('https://twitter.com/NoCodeReviews', '_blank')}
            >
              <Twitter className="h-5 w-5" />
              <span className="sr-only">Twitter</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-social-linkedin"
              className="hover-elevate active-elevate-2"
              onClick={() => window.open('https://www.linkedin.com/company/nocodereviews', '_blank')}
            >
              <Linkedin className="h-5 w-5" />
              <span className="sr-only">LinkedIn</span>
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}
