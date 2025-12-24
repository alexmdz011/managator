import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  Wrench,
  Calendar,
  DollarSign,
  FileText,
  Bell,
  Settings,
  LogOut,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Loader2
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import MessagesPage from "@/pages/MessagesPage";

import logo_website from "@/assets/logo-website.png";

type VendorInfo = {
  id: number;
  userId: number | null;
  companyName: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  serviceTypes: string[] | null;
  hourlyRate: number | null;
  isInternal: boolean | null;
  status: string;
};

type WorkOrder = {
  id: number;
  requestId: string;
  title: string;
  description: string | null;
  property: string;
  unit: string;
  priority: string;
  status: string;
  scheduledDate: string | null;
  createdAt: string | null;
};

const navItems = [
  { title: "Dashboard", href: "/vendor", icon: LayoutDashboard },
  { title: "Work Orders", href: "/vendor/orders", icon: Wrench },
  { title: "Schedule", href: "/vendor/schedule", icon: Calendar },
  { title: "Invoices", href: "/vendor/invoices", icon: DollarSign },
  { title: "Documents", href: "/vendor/documents", icon: FileText },
  { title: "Messages", href: "/vendor/messages", icon: MessageSquare },
];

export default function VendorDashboard() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const { data: vendorInfo, isLoading: loadingVendor } = useQuery<VendorInfo>({
    queryKey: ['/api/vendor-portal/my-info'],
    queryFn: async () => {
      const res = await fetch('/api/vendor-portal/my-info', { credentials: 'include' });
      if (!res.ok) return null;
      return res.json();
    }
  });

  const { data: workOrders = [], isLoading: loadingOrders } = useQuery<WorkOrder[]>({
    queryKey: ['/api/vendor-portal/my-work-orders'],
    queryFn: async () => {
      const res = await fetch('/api/vendor-portal/my-work-orders', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const stats = useMemo(() => {
    const assignedOrders = workOrders.filter(r => r.status === "Assigned");
    const scheduledOrders = workOrders.filter(r => r.status === "Scheduled");
    const closedOrders = workOrders.filter(r => r.status === "Closed");
    
    return {
      assignedCount: assignedOrders.length,
      scheduledCount: scheduledOrders.length,
      closedCount: closedOrders.length,
      totalOrders: workOrders.length
    };
  }, [workOrders]);

  const handleLogout = async () => {
    await logout();
  };

  const isImpersonating = user?.impersonation?.isImpersonating;

  return (
    <div className={cn("flex min-h-screen w-full bg-background text-foreground", isImpersonating && "pt-10")}>
      <aside className={cn("fixed left-0 z-30 hidden w-[200px] flex-col border-r border-sidebar-border bg-sidebar-gradient md:flex text-sidebar-foreground", isImpersonating ? "top-10 bottom-0" : "inset-y-0")}>
        <div className="flex h-16 items-center px-4 border-b border-sidebar-border">
          <img src={logo_website} alt="Managator" className="h-7 w-auto mr-2" />
        </div>
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-3">
            <div className="mb-4 px-2">
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Vendor Portal
              </span>
            </div>
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-sidebar-foreground hover:bg-white/10 hover:text-white"
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </ScrollArea>
      </aside>

      <main className="flex-1 md:ml-[200px] flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur px-6 shadow-sm">
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Vendor Portal</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 border border-sidebar-border">
                    <AvatarImage src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`} />
                    <AvatarFallback>{user?.firstName?.charAt(0) || "V"}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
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
          {location === "/vendor/messages" ? (
            <MessagesPage />
          ) : (
            <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-vendor-dashboard">
                Welcome, {user?.firstName}
              </h1>
              <p className="text-muted-foreground mt-2">
                Manage your work orders, schedule, and invoices.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="border-orange-500/20 bg-orange-500/5">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Assigned Orders</CardTitle>
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  {loadingOrders ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold" data-testid="stat-assigned">{stats.assignedCount}</div>
                      <p className="text-xs text-muted-foreground">Awaiting scheduling</p>
                    </>
                  )}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
                  <Clock className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  {loadingOrders ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold" data-testid="stat-scheduled">{stats.scheduledCount}</div>
                      <p className="text-xs text-muted-foreground">Work scheduled</p>
                    </>
                  )}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Closed</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                  {loadingOrders ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold" data-testid="stat-closed">{stats.closedCount}</div>
                      <p className="text-xs text-muted-foreground">Completed work</p>
                    </>
                  )}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                  <Wrench className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {loadingOrders ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold" data-testid="stat-total">{stats.totalOrders}</div>
                      <p className="text-xs text-muted-foreground">All time</p>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Work Orders</CardTitle>
                <CardDescription>Your latest assigned jobs</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingOrders ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {workOrders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-full",
                            order.priority === "Emergency" ? "bg-rose-500/10 text-rose-500" :
                            order.priority === "High" ? "bg-orange-500/10 text-orange-500" :
                            order.priority === "Medium" ? "bg-yellow-500/10 text-yellow-500" :
                            "bg-blue-500/10 text-blue-500"
                          )}>
                            <Wrench className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{order.title}</p>
                            <p className="text-xs text-muted-foreground">{order.property} - Unit {order.unit}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className={
                            order.status === "Scheduled" ? "bg-blue-500/10 text-blue-500 border-blue-500/20" :
                            order.status === "Assigned" ? "bg-orange-500/10 text-orange-500 border-orange-500/20" :
                            order.status === "Closed" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                            "bg-gray-500/10 text-gray-500 border-gray-500/20"
                          }>
                            {order.status}
                          </Badge>
                          {order.scheduledDate && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(order.scheduledDate).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                    {workOrders.length === 0 && (
                      <p className="text-center text-muted-foreground py-4">No work orders assigned yet</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          )}
        </div>
      </main>
    </div>
  );
}
