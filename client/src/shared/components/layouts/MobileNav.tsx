import { Menu } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  Home,
  Bot,
  CreditCard,
  Shield,
  Users,
  UsersRound,
  KanbanSquare,
  BarChart3,
  Calendar,
  FolderOpen,
  Bell,
  Users2,
  Receipt,
  BookOpen,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/components/ui/sheet";
import { Button } from "@/shared/components/ui/button";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Separator } from "@/shared/components/ui/separator";
import { useAuth } from "@/shared/hooks/use-auth";
import { cn } from "@/shared/lib/utils";

const navigation = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
    translationKey: "navigation.dashboard" as const,
  },
  {
    title: "CRM",
    url: "/crm",
    icon: UsersRound,
    translationKey: "navigation.crm" as const,
  },
  {
    title: "Projects",
    url: "/projects",
    icon: KanbanSquare,
    translationKey: "navigation.projects" as const,
  },
  {
    title: "Analytics",
    url: "/analytics",
    icon: BarChart3,
    translationKey: "navigation.analytics" as const,
  },
  {
    title: "Calendar",
    url: "/calendar",
    icon: Calendar,
    translationKey: "navigation.calendar" as const,
  },
  {
    title: "Files",
    url: "/files",
    icon: FolderOpen,
    translationKey: "navigation.files" as const,
  },
  {
    title: "Expenses",
    url: "/expenses",
    icon: Receipt,
    translationKey: "navigation.expenses" as const,
  },
  {
    title: "Knowledge Base",
    url: "/knowledge-base",
    icon: BookOpen,
    translationKey: "navigation.knowledgeBase" as const,
  },
  {
    title: "Team",
    url: "/team",
    icon: Users2,
    translationKey: "navigation.team" as const,
  },
  {
    title: "Notifications",
    url: "/notifications",
    icon: Bell,
    translationKey: "navigation.notifications" as const,
  },
  {
    title: "AI Agent",
    url: "/agent",
    icon: Bot,
    translationKey: "navigation.agent" as const,
  },
];

const adminNavigation = [
  {
    title: "Admin Dashboard",
    url: "/admin",
    icon: Shield,
    translationKey: "admin.dashboard" as const,
  },
  {
    title: "User Management",
    url: "/admin/users",
    icon: Users,
    translationKey: "admin.userManagement" as const,
  },
  {
    title: "Subscriptions",
    url: "/admin/subscriptions",
    icon: CreditCard,
    translationKey: "admin.subscriptions" as const,
  },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const { t } = useTranslation();
  const { user } = useAuth();

  if (!user) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Open navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <SheetHeader className="p-6 border-b">
          <SheetTitle>
            <div className="flex items-center gap-2">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <span className="text-lg font-bold">NC</span>
              </div>
              <div className="text-left">
                <div className="font-semibold">NoCodeReviews</div>
                <div className="text-xs text-muted-foreground font-normal">
                  SaaS Platform
                </div>
              </div>
            </div>
          </SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-5rem)]">
          <nav className="flex flex-col gap-1 p-4">
            {navigation.map((item) => (
              <Link
                key={item.url}
                href={item.url}
                onClick={() => setOpen(false)}
              >
                <button
                  className={cn(
                    "flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition-colors",
                    "hover:bg-accent hover:text-accent-foreground",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    location === item.url &&
                      "bg-accent text-accent-foreground font-medium"
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  <span>{t(item.translationKey)}</span>
                </button>
              </Link>
            ))}

            {user.role === "admin" && (
              <>
                <Separator className="my-2" />
                <div className="px-3 py-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {t("admin.title")}
                  </p>
                </div>
                {adminNavigation.map((item) => (
                  <Link
                    key={item.url}
                    href={item.url}
                    onClick={() => setOpen(false)}
                  >
                    <button
                      className={cn(
                        "flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition-colors",
                        "hover:bg-accent hover:text-accent-foreground",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        location === item.url &&
                          "bg-accent text-accent-foreground font-medium"
                      )}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      <span>{t(item.translationKey)}</span>
                    </button>
                  </Link>
                ))}
              </>
            )}
          </nav>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
