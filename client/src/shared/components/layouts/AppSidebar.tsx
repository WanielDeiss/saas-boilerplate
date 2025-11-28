import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Home,
  Settings,
  Bot,
  CreditCard,
  LogOut,
  Shield,
  Users,
  ChevronUp,
  Palette,
  UsersRound,
  KanbanSquare,
  BarChart3,
  Calendar,
  FolderOpen,
  Bell,
  Users2,
  Receipt,
  BookOpen,
  PanelLeft,
  ChevronLeft,
  ChevronRight,
  Info,
  MoreVertical,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarRail,
  useSidebar,
} from "@/shared/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { useAuth } from "@/shared/hooks/use-auth";
import { ThemeToggle } from "../ThemeToggle";
import { LanguageSwitcher } from "../LanguageSwitcher";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";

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

// Admin navigation - filter out theme settings in production
const getAdminNavigation = (): Array<{
  title: string;
  url: string;
  icon: any;
  translationKey: "admin.dashboard" | "admin.userManagement" | "admin.subscriptions" | "admin.themeSettings";
}> => {
  const baseAdminNav: Array<{
    title: string;
    url: string;
    icon: any;
    translationKey: "admin.dashboard" | "admin.userManagement" | "admin.subscriptions" | "admin.themeSettings";
  }> = [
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

  // Only show theme settings in development mode
  // In production, themes are compiled at build time
  if (import.meta.env.DEV) {
    baseAdminNav.push({
      title: "Theme Settings",
      url: "/admin/theme",
      icon: Palette,
      translationKey: "admin.themeSettings" as const,
    });
  }

  return baseAdminNav;
};

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { t } = useTranslation();
  const { toggleSidebar, state } = useSidebar();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      // Ignore errors, logout should always redirect
    }
    // Clear auth cache and redirect
    queryClient.setQueryData(['/api/auth/user'], null);
    setLocation('/');
  };

  if (!user) return null;

  const userName =
    user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.firstName || user.email || "User";

  const initials =
    user.firstName && user.lastName
      ? `${user.firstName[0]}${user.lastName[0]}`
      : user.firstName
      ? user.firstName[0]
      : user.email
      ? user.email[0].toUpperCase()
      : "U";

  return (
    <Sidebar collapsible="icon" className="hidden md:flex">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              onClick={toggleSidebar}
              tooltip={state === "collapsed" ? "Expand Sidebar" : "Collapse Sidebar (⌘B)"}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shrink-0">
                <span className="text-lg font-bold">NC</span>
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">NoCodeReviews</span>
                <span className="truncate text-xs text-muted-foreground">SaaS Platform</span>
              </div>
              <ChevronLeft className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    tooltip={t(item.translationKey)}
                  >
                    <Link href={item.url} className="justify-start group-data-[collapsible=icon]:!justify-center">
                      <item.icon className="shrink-0" />
                      <span className="truncate transition-all duration-200 group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0">{t(item.translationKey)}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Admin Section - Only visible for admin users */}
        {user.role === 'admin' && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {getAdminNavigation().map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={location === item.url}
                        tooltip={t(item.translationKey)}
                      >
                        <Link href={item.url} className="justify-start group-data-[collapsible=icon]:!justify-center">
                          <item.icon className="shrink-0" />
                          <span className="truncate transition-all duration-200 group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0">{t(item.translationKey)}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={toggleSidebar}
              tooltip="Toggle Sidebar (⌘B)"
              className="group-data-[collapsible=icon]:justify-center"
            >
              <PanelLeft className="size-4" />
              <span className="group-data-[collapsible=icon]:hidden">Toggle Sidebar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <button data-tour="user-menu" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition-all duration-200 ease-in-out hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
                      <Avatar className="h-8 w-8 rounded-lg shrink-0">
                        <AvatarImage
                          src={user.profileImageUrl || undefined}
                          alt={userName}
                          onError={(e) => {
                            // Hide broken image, show fallback
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                        <AvatarFallback className="rounded-lg">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                        <span className="truncate font-semibold">{userName}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </span>
                      </div>
                      <MoreVertical className="ml-auto size-4 shrink-0 group-data-[collapsible=icon]:hidden" />
                    </button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  className="hidden group-data-[collapsible=icon]:block"
                >
                  <p className="font-semibold">{userName}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </TooltipContent>
              </Tooltip>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="top"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage
                        src={user.profileImageUrl || undefined}
                        alt={userName}
                        onError={(e) => {
                          // Hide broken image, show fallback
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <AvatarFallback className="rounded-lg">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">{userName}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {/* Theme & Language */}
                <div className="px-2 py-1.5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-sm">{t("userMenu.theme")}</span>
                    <ThemeToggle />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm">{t("userMenu.language")}</span>
                    <LanguageSwitcher />
                  </div>
                </div>

                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="flex items-center cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    {t("navigation.settings")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  {t("navigation.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>

          {/* Legal Info - Collapsed: Info button, Expanded: Links inline */}
          <SidebarMenuItem>
            {/* Collapsed version - Info button with popover */}
            <div className="group-data-[collapsible=icon]:block hidden">
              <Popover>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <PopoverTrigger asChild>
                      <button className="flex w-full items-center justify-center gap-2 rounded-lg px-2 py-2 text-left transition-all duration-200 ease-in-out hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                        <Info className="size-4 shrink-0" />
                      </button>
                    </PopoverTrigger>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    {t("legal.title", "Information")}
                  </TooltipContent>
                </Tooltip>
                <PopoverContent
                  side="top"
                  align="end"
                  className="w-56 p-3"
                >
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm mb-3">{t("legal.title", "Information")}</h4>
                    <Link
                      href="/impressum"
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {t("footer.impressum", "Legal Notice")}
                    </Link>
                    <Link
                      href="/privacy"
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {t("footer.privacy", "Privacy")}
                    </Link>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Expanded version - Copyright with links below */}
            <div className="group-data-[collapsible=icon]:hidden px-3 py-2">
              <p className="text-xs text-muted-foreground mb-2">
                © 2025 NoCodeReviews
              </p>
              <div className="flex items-center gap-3">
                <Link
                  href="/impressum"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t("footer.impressum", "Legal Notice")}
                </Link>
                <span className="text-xs text-muted-foreground">•</span>
                <Link
                  href="/privacy"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t("footer.privacy", "Privacy")}
                </Link>
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
