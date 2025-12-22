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
  Search,
  Bell,
  User,
  LogOut,
  HelpCircle,
  Video,
  Moon,
  Sun
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/lib/auth";

import logoDark from "@/assets/logo-website.png";
import logoLight from "@/assets/logo-website-light.png";

const navItems = [
  {
    title: "Home",
    items: [
      { title: "Dashboard", href: "/manager", icon: LayoutDashboard },
      { title: "AI Assistant", href: "/manager/ai", icon: Sparkles },
    ],
  },
  {
    title: "Portfolio",
    items: [
      { title: "Properties", href: "/manager/properties", icon: Building2 },
      { title: "Units", href: "/manager/units", icon: DoorOpen },
      { title: "Amenities", href: "/manager/amenities", icon: Waves },
      { title: "Parking", href: "/manager/parking", icon: Car },
      { title: "Assets", href: "/manager/assets", icon: Box },
      { title: "Inspections", href: "/manager/inspections", icon: ClipboardCheck },
      { title: "Violations", href: "/manager/violations", icon: AlertTriangle },
    ],
  },
  {
    title: "Leasing",
    items: [
      { title: "Applications", href: "/manager/applications", icon: FileText },
      { title: "Showings", href: "/manager/showings", icon: Calendar },
      { title: "Availability", href: "/manager/availability", icon: Settings },
      { title: "Leases", href: "/manager/leases", icon: Key },
      { title: "Terminations", href: "/manager/terminations", icon: FileX },
      { title: "Rent Roll", href: "/manager/rent-roll", icon: ScrollText },
    ],
  },
  {
    title: "Maintenance",
    items: [
      { title: "Requests", href: "/manager/maintenance", icon: Wrench },
      { title: "Vendors", href: "/manager/vendors", icon: HardHat },
    ],
  },
  {
    title: "Community",
    items: [
      { title: "Tenants", href: "/manager/tenants", icon: Users },
      { title: "Complaints", href: "/manager/complaints", icon: FileText },
      { title: "Tasks", href: "/manager/tasks", icon: CheckSquare },
      { title: "Inbox", href: "/manager/inbox", icon: Inbox },
      { title: "Announcements", href: "/manager/announcements", icon: Megaphone },
    ],
  },
  {
    title: "Financials",
    items: [
      { title: "Payments", href: "/manager/payments", icon: CreditCard },
      { title: "Expenses", href: "/manager/expenses", icon: Receipt },
    ],
  },
  {
    title: "Data",
    items: [
      { title: "Files", href: "/manager/files", icon: FolderOpen },
      { title: "Reports", href: "/manager/reports", icon: PieChart },
    ],
  }
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Sidebar - Reduced width by ~20% (w-64 is 16rem/256px -> w-[200px]) */}
      {/* Sidebar - Dark Gradient Background */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[200px] flex-col glass-sidebar md:flex text-sidebar-foreground">
        <div className="flex h-16 items-center px-4 border-b border-sidebar-border">
          <img 
            src={theme === 'dark' ? logoDark : logoLight} 
            alt="Managator" 
            className="h-7 w-auto mr-2 pt-[6px] pb-[6px] pl-[6px] pr-[6px]" 
          />
        </div>
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-6 px-3">
            {navItems.map((group) => (
              <div key={group.title}>
                <h3 className="mb-2 px-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.title}
                </h3>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const isActive = location === item.href;
                    return (
                      <Link 
                        key={item.href} 
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-colors",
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
              </div>
            ))}
          </nav>
        </ScrollArea>
        {/* Removed user profile from bottom */}
      </aside>

      {/* Main Content - Adjusted margin left to match new sidebar width */}
      <main className="flex-1 md:ml-[200px] flex flex-col min-h-screen overflow-auto">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 glass-header px-6">
          <div className="relative flex-1 md:max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search..."
              className="w-full bg-secondary/50 pl-9 focus-visible:ring-1"
            />
          </div>
          <div className="ml-auto flex items-center gap-4">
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
            
            {/* User Dropdown moved to Header */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 border border-sidebar-border hover:border-primary/50 transition-colors">
                    <AvatarImage src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`} />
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
        <div className="flex-1 p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
