import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Bot,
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
  Bell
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

import logo_website from "@assets/logo-website.png";

const navItems = [
  {
    title: "Home",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard },
      { title: "AI Assistant", href: "/ai", icon: Bot },
      { title: "Calendar", href: "/calendar", icon: Calendar },
    ],
  },
  {
    title: "Portfolio",
    items: [
      { title: "Properties", href: "/properties", icon: Building2 },
      { title: "Units", href: "/units", icon: DoorOpen },
      { title: "Amenities", href: "/amenities", icon: Waves },
      { title: "Parking", href: "/parking", icon: Car },
      { title: "Assets", href: "/assets", icon: Box },
      { title: "Inspections", href: "/inspections", icon: ClipboardCheck },
      { title: "Violations", href: "/violations", icon: AlertTriangle },
    ],
  },
  {
    title: "Leasing",
    items: [
      { title: "Applications", href: "/applications", icon: FileText },
      { title: "Showings", href: "/showings", icon: Users },
      { title: "Leases", href: "/leases", icon: Key },
      { title: "Terminations", href: "/terminations", icon: FileX },
      { title: "Rent Roll", href: "/rent-roll", icon: ScrollText },
    ],
  },
  {
    title: "Maintenance",
    items: [
      { title: "Requests", href: "/maintenance", icon: Wrench },
      { title: "Vendors", href: "/vendors", icon: HardHat },
    ],
  },
  {
    title: "Community",
    items: [
      { title: "Tenants", href: "/tenants", icon: Users },
      { title: "Tasks", href: "/tasks", icon: CheckSquare },
      { title: "Inbox", href: "/inbox", icon: Inbox },
      { title: "Announcements", href: "/announcements", icon: Megaphone },
    ],
  },
  {
    title: "Financials",
    items: [
      { title: "Payments", href: "/payments", icon: CreditCard },
      { title: "Expenses", href: "/expenses", icon: Receipt },
    ],
  },
  {
    title: "Data",
    items: [
      { title: "Files", href: "/files", icon: FolderOpen },
      { title: "Reports", href: "/reports", icon: PieChart },
    ],
  },
  {
    title: "System",
    items: [
      { title: "Settings", href: "/settings", icon: Settings },
    ],
  }
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex h-16 items-center px-6 border-b border-sidebar-border">
          <img src={logo_website} alt="Managator" className="h-8 w-auto mr-2 mt-[0px] mb-[0px] pt-[8px] pb-[8px] pl-[8px] pr-[8px]" />
        </div>
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-6 px-4">
            {navItems.map((group) => (
              <div key={group.title}>
                <h3 className="mb-2 px-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.title}
                </h3>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const isActive = location === item.href;
                    return (
                      <Link key={item.href} href={item.href}>
                        <a
                          className={cn(
                            "flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-colors",
                            isActive
                              ? "bg-primary/10 text-primary"
                              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          )}
                        >
                          <item.icon className="h-4 w-4" />
                          {item.title}
                        </a>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </ScrollArea>
        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 border border-sidebar-border">
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-sidebar-foreground">John Doe</span>
              <span className="text-xs text-muted-foreground">Manager</span>
            </div>
          </div>
        </div>
      </aside>
      {/* Main Content */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur px-6 shadow-sm">
          <div className="relative flex-1 md:max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search properties, tenants, etc..."
              className="w-full bg-secondary/50 pl-9 focus-visible:ring-1"
            />
          </div>
          <div className="ml-auto flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
            </Button>
          </div>
        </header>
        <div className="flex-1 p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
