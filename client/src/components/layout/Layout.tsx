import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Sparkles,
  Calendar,
  Building2,
  DoorOpen,
  Waves,
  Car,
  Box,
  Archive,
  ClipboardCheck,
  AlertTriangle,
  FileText,
  Users,
  Key,
  FileX,
  ScrollText,
  Wrench,
  HardHat,
  CheckSquare,
  Inbox,
  Megaphone,
  CreditCard,
  Receipt,
  FolderOpen,
  PieChart,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Bell,
  User,
  LogOut,
  HelpCircle,
  Video,
  Moon,
  Sun
} from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import GlobalSearch from "@/components/GlobalSearch";
import QuickAdd from "@/components/QuickAdd";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/lib/auth";

import logoDark from "@/assets/logo-website.png";
import logoLight from "@/assets/logo-website-light.png";
import logoIcon from "@assets/icon-logo_1768130288251.png";
import TrialBanner from "@/components/TrialBanner";

const SIDEBAR_SCROLL_KEY = "sidebar-scroll-position";
const SIDEBAR_COLLAPSED_KEY = "sidebar-collapsed-groups";
const SIDEBAR_MINIMIZED_KEY = "sidebar-minimized";

const standaloneItems = [
  { title: "Dashboard", href: "/manager", icon: LayoutDashboard, module: null },
  { title: "AI Agent", href: "/manager/ai", icon: Sparkles, module: null },
];

const navItems = [
  {
    title: "Portfolio",
    items: [
      { title: "Properties", href: "/manager/properties", icon: Building2, module: "properties" },
      { title: "Units", href: "/manager/units", icon: DoorOpen, module: "units" },
      { title: "Amenities", href: "/manager/amenities", icon: Waves, module: "amenities" },
      { title: "Parking", href: "/manager/parking", icon: Car, module: "parking" },
      { title: "Storage", href: "/manager/storage", icon: Archive, module: "parking" },
      { title: "Assets", href: "/manager/assets", icon: Box, module: "assets" },
      { title: "Inspections", href: "/manager/inspections", icon: ClipboardCheck, module: "inspections" },
      { title: "Violations", href: "/manager/violations", icon: AlertTriangle, module: "violations" },
    ],
  },
  {
    title: "Leasing",
    items: [
      { title: "Applications", href: "/manager/applications", icon: FileText, module: "applications" },
      { title: "Showings", href: "/manager/showings", icon: Calendar, module: "showings" },
      { title: "Leases", href: "/manager/leases", icon: Key, module: "leases" },
      { title: "Terminations", href: "/manager/terminations", icon: FileX, module: "terminations" },
      { title: "Rent Roll", href: "/manager/rent-roll", icon: ScrollText, module: "leases" },
    ],
  },
  {
    title: "Maintenance",
    items: [
      { title: "Requests", href: "/manager/maintenance", icon: Wrench, module: "maintenance" },
      { title: "Vendors", href: "/manager/vendors", icon: HardHat, module: "vendors" },
    ],
  },
  {
    title: "Community",
    items: [
      { title: "Tenants", href: "/manager/tenants", icon: Users, module: "tenants" },
      { title: "Prospects", href: "/manager/prospects", icon: Users, module: "prospects" },
      { title: "Complaints", href: "/manager/complaints", icon: FileText, module: "complaints" },
      { title: "Tasks", href: "/manager/tasks", icon: CheckSquare, module: "tasks" },
      { title: "Inbox", href: "/manager/inbox", icon: Inbox, module: null },
      { title: "Announcements", href: "/manager/announcements", icon: Megaphone, module: "announcements" },
    ],
  },
  {
    title: "Financials",
    items: [
      { title: "Payments", href: "/manager/payments", icon: CreditCard, module: "payments" },
      { title: "Expenses", href: "/manager/expenses", icon: Receipt, module: "expenses" },
    ],
  },
];

const bottomStandaloneItems = [
  { title: "Documents", href: "/manager/documents", icon: FolderOpen, module: null },
  { title: "Reports", href: "/manager/reports", icon: PieChart, module: null },
];

const isModuleEnabled = (moduleName: string | null, enabledModules?: string[]): boolean => {
  if (moduleName === null) return true;
  if (!enabledModules || enabledModules.length === 0) return true;
  return enabledModules.includes(moduleName);
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);
  const isImpersonating = user?.impersonation?.isImpersonating;
  
  const [sidebarMinimized, setSidebarMinimized] = useState(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_MINIMIZED_KEY);
      return saved === "true";
    } catch {
      return false;
    }
  });
  
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  
  const [userCollapsed, setUserCollapsed] = useState<Record<string, boolean>>({});

  const toggleSidebar = useCallback(() => {
    setSidebarMinimized(prev => {
      const newValue = !prev;
      localStorage.setItem(SIDEBAR_MINIMIZED_KEY, String(newValue));
      return newValue;
    });
  }, []);

  const handleGroupClick = useCallback((title: string) => {
    const isCurrentlyOpen = !(collapsedGroups[title] ?? false);
    
    setUserCollapsed({});
    
    if (isCurrentlyOpen) {
      setCollapsedGroups(prev => {
        const updated = { ...prev, [title]: true };
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, JSON.stringify(updated));
        return updated;
      });
    } else {
      const newState: Record<string, boolean> = {};
      navItems.forEach(group => {
        newState[group.title] = group.title !== title;
      });
      setCollapsedGroups(newState);
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, JSON.stringify(newState));
    }
  }, [collapsedGroups]);

  const isGroupOpen = useCallback((title: string) => {
    if (userCollapsed[title]) return false;
    return !(collapsedGroups[title] ?? false);
  }, [userCollapsed, collapsedGroups]);

  useEffect(() => {
    const viewport = scrollRef.current?.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null;
    if (viewport) {
      const savedScroll = sessionStorage.getItem(SIDEBAR_SCROLL_KEY);
      if (savedScroll) {
        viewport.scrollTop = parseInt(savedScroll, 10);
      }
    }
  }, []);

  useEffect(() => {
    if (sidebarMinimized) return;
    
    const isStandaloneActive = standaloneItems.some(item => location === item.href);
    
    if (isStandaloneActive) {
      const newCollapsedState: Record<string, boolean> = {};
      navItems.forEach(group => {
        newCollapsedState[group.title] = true;
      });
      setCollapsedGroups(newCollapsedState);
      setUserCollapsed({});
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, JSON.stringify(newCollapsedState));
      return;
    }
    
    const activeGroup = navItems.find(group => 
      group.items.some(item => location === item.href)
    );
    
    if (activeGroup) {
      const newCollapsedState: Record<string, boolean> = {};
      navItems.forEach(group => {
        newCollapsedState[group.title] = group.title !== activeGroup.title;
      });
      setCollapsedGroups(newCollapsedState);
      setUserCollapsed({});
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, JSON.stringify(newCollapsedState));
    }
  }, [location, sidebarMinimized]);

  useEffect(() => {
    const viewport = scrollRef.current?.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null;
    if (!viewport) return;

    const handleScroll = () => {
      sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(viewport.scrollTop));
    };

    viewport.addEventListener('scroll', handleScroll);
    return () => viewport.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const allNavItemsFlat = navItems.flatMap(group => 
    group.items.filter(item => isModuleEnabled(item.module, user?.enabledModules))
  );

  return (
    <TooltipProvider delayDuration={0}>
      <div className={cn("flex min-h-screen w-full bg-background text-foreground", isImpersonating && "pt-10")}>
        <aside className={cn(
          "fixed left-0 z-30 hidden flex-col glass-sidebar md:flex text-sidebar-foreground transition-all duration-300",
          sidebarMinimized ? "w-[60px]" : "w-[160px]",
          isImpersonating ? "top-10 bottom-0" : "inset-y-0"
        )}>
          <div className="flex h-16 items-center justify-center border-b border-sidebar-border">
            <Link href="/manager" className="flex items-center justify-center">
              {sidebarMinimized ? (
                <img 
                  src={logoIcon} 
                  alt="Managator" 
                  className="h-[27px] w-[27px] hover:opacity-80 transition-opacity" 
                />
              ) : (
                <img 
                  src={theme === 'dark' ? logoDark : logoLight} 
                  alt="Managator" 
                  className="h-7 w-auto pt-[6px] pb-[6px] pl-[6px] pr-[6px] hover:opacity-80 transition-opacity" 
                />
              )}
            </Link>
          </div>
          <ScrollArea className="flex-1 py-4" ref={scrollRef}>
            <nav className={cn("space-y-1", sidebarMinimized ? "px-2" : "px-3")}>
              {sidebarMinimized ? (
                <>
                  {standaloneItems.map((item) => {
                    const isActive = location === item.href;
                    return (
                      <Tooltip key={item.href}>
                        <TooltipTrigger asChild>
                          <Link 
                            href={item.href}
                            className={cn(
                              "flex items-center justify-center rounded-md p-2 transition-colors",
                              isActive
                                ? "bg-primary/10 text-primary"
                                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                            )}
                          >
                            <item.icon className="h-5 w-5" />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right" sideOffset={10}>
                          {item.title}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                  <div className="my-2 border-t border-sidebar-border" />
                  {allNavItemsFlat.map((item) => {
                    const isActive = location === item.href;
                    return (
                      <Tooltip key={item.href}>
                        <TooltipTrigger asChild>
                          <Link 
                            href={item.href}
                            className={cn(
                              "flex items-center justify-center rounded-md p-2 transition-colors",
                              isActive
                                ? "bg-primary/10 text-primary"
                                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                            )}
                          >
                            <item.icon className="h-5 w-5" />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right" sideOffset={10}>
                          {item.title}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    {standaloneItems.map((item) => {
                      const isActive = location === item.href;
                      return (
                        <Link 
                          key={item.href} 
                          href={item.href}
                          className={cn(
                            "flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-all duration-200 ease-out",
                            isActive
                              ? "bg-primary/10 text-primary"
                              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          )}
                        >
                          <item.icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{item.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="my-3 mx-2 h-px bg-sidebar-border/50" />
                  {navItems.map((group, groupIndex) => {
                    const filteredItems = group.items.filter(item => 
                      isModuleEnabled(item.module, user?.enabledModules)
                    );
                    if (filteredItems.length === 0) return null;
                    
                    const groupOpen = isGroupOpen(group.title);
                    const hasActiveItem = filteredItems.some(item => location === item.href);
                    
                    return (
                      <div key={group.title}>
                        {groupIndex > 0 && (
                          <div className="my-2 mx-2 h-px bg-sidebar-border/40 transition-opacity duration-300" />
                        )}
                        <div>
                          <Collapsible 
                            open={groupOpen}
                          >
                            <CollapsibleTrigger 
                              className="flex w-full items-center justify-between px-2 py-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase hover:text-foreground transition-all duration-200 ease-out group cursor-pointer"
                              onClick={(e) => {
                                e.preventDefault();
                                handleGroupClick(group.title);
                              }}
                            >
                              <span className={cn(hasActiveItem && !groupOpen && "text-primary")}>{group.title}</span>
                              <ChevronDown className={cn(
                                "h-3 w-3 transition-transform duration-300 ease-out",
                                !groupOpen && "-rotate-90"
                              )} />
                            </CollapsibleTrigger>
                            <CollapsibleContent className="space-y-0.5 mt-1 overflow-hidden">
                              {filteredItems.map((item) => {
                                const isActive = location === item.href;
                                return (
                                  <Link 
                                    key={item.href} 
                                    href={item.href}
                                    className={cn(
                                      "flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-all duration-200 ease-out",
                                      isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:translate-x-0.5"
                                    )}
                                  >
                                    <item.icon className="h-4 w-4 shrink-0 transition-transform duration-200" />
                                    <span className="truncate">{item.title}</span>
                                  </Link>
                                );
                              })}
                            </CollapsibleContent>
                          </Collapsible>
                        </div>
                      </div>
                    );
                  })}
                  
                  <div className="my-2 mx-2 h-px bg-sidebar-border/40 transition-opacity duration-300" />
                  
                  {bottomStandaloneItems.map((item) => {
                    const isActive = location === item.href;
                    return (
                      <Link 
                        key={item.href} 
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-all duration-200 ease-out",
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:translate-x-0.5"
                        )}
                      >
                        <item.icon className="h-4 w-4 shrink-0 transition-transform duration-200" />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    );
                  })}
                </>
              )}
            </nav>
          </ScrollArea>
          <div className="border-t border-sidebar-border p-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-full h-8 text-muted-foreground hover:text-foreground"
              onClick={toggleSidebar}
              data-testid="button-toggle-sidebar"
              title={sidebarMinimized ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarMinimized ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>
          </div>
        </aside>

        <main className={cn(
          "flex-1 flex flex-col min-h-screen overflow-auto transition-all duration-300",
          sidebarMinimized ? "md:ml-[60px]" : "md:ml-[160px]"
        )}>
          <header className="sticky top-0 z-20 flex h-16 items-center gap-4 glass-header px-6">
            <GlobalSearch />
            <QuickAdd />
            <div className="ml-auto flex items-center gap-4">
              {user?.organizationName && (
                <>
                  <span className="text-sm font-medium text-foreground">{user.organizationName}</span>
                  <div className="h-6 w-px bg-border" />
                </>
              )}
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground" asChild>
                <Link href="/manager/inbox">
                  <Inbox className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground" asChild>
                <Link href="/manager/notifications">
                  <Bell className="h-5 w-5" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground" asChild>
                <Link href="/manager/settings">
                  <Settings className="h-5 w-5" />
                </Link>
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                    <Avatar className="h-9 w-9 border border-sidebar-border hover:border-primary/50 transition-colors">
                      {user?.avatarUrl && <AvatarImage src={user.avatarUrl} />}
                      <AvatarFallback>{user?.firstName?.charAt(0) || "U"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.firstName} {user?.lastName}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Video className="mr-2 h-4 w-4" />
                    <span>Book Online Tour</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <HelpCircle className="mr-2 h-4 w-4" />
                    <span>Support Central</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
                    {theme === "light" ? <Moon className="mr-2 h-4 w-4" /> : <Sun className="mr-2 h-4 w-4" />}
                    <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-500 focus:text-red-500">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <div className="flex-1 p-6 md:p-8 pb-20">
            {children}
          </div>
          <TrialBanner />
        </main>
      </div>
    </TooltipProvider>
  );
}
