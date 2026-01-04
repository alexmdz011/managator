import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
  Loader2,
  MapPin,
  Moon,
  Sun,
  Menu,
  X
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useTheme } from "@/components/theme-provider";
import MessagesPage from "@/pages/MessagesPage";

import logoDark from "@/assets/logo-website.png";
import logoLight from "@/assets/logo-website-light.png";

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
  date: string;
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
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const formatCurrency = (cents: number | null) => {
    if (cents === null) return '$0.00';
    return `$${(cents / 100).toFixed(2)}`;
  };

  const renderContent = () => {
    // Settings page
    if (location === "/vendor/settings") {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground mt-2">Manage your profile and preferences</p>
          </div>
          
          <div className="grid gap-6 max-w-2xl">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Your vendor profile details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input defaultValue={user?.firstName || ''} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input defaultValue={user?.lastName || ''} disabled />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input defaultValue={user?.email || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Company</Label>
                  <Input defaultValue={vendorInfo?.companyName || ''} disabled />
                </div>
                <p className="text-sm text-muted-foreground">Contact the property manager to update your profile information.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Customize how the portal looks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label>Theme</Label>
                  <RadioGroup
                    value={theme}
                    onValueChange={(value) => setTheme(value as "light" | "dark" | "system")}
                    className="grid grid-cols-3 gap-4"
                  >
                    <div>
                      <RadioGroupItem value="light" id="vendor-theme-light" className="peer sr-only" />
                      <Label
                        htmlFor="vendor-theme-light"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                      >
                        <Sun className="mb-3 h-6 w-6" />
                        Light
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="dark" id="vendor-theme-dark" className="peer sr-only" />
                      <Label
                        htmlFor="vendor-theme-dark"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                      >
                        <Moon className="mb-3 h-6 w-6" />
                        Dark
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="system" id="vendor-theme-system" className="peer sr-only" />
                      <Label
                        htmlFor="vendor-theme-system"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                      >
                        <Settings className="mb-3 h-6 w-6" />
                        System
                      </Label>
                    </div>
                  </RadioGroup>
                  <p className="text-sm text-muted-foreground">Your theme preference is saved automatically.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    // Messages page
    if (location === "/vendor/messages") {
      return <MessagesPage />;
    }

    // Work Orders page
    if (location === "/vendor/orders") {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Work Orders</h1>
            <p className="text-muted-foreground mt-2">View and manage your assigned work orders</p>
          </div>
          
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Assigned</CardTitle>
                <AlertCircle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.assignedCount}</div>
                <p className="text-xs text-muted-foreground">Awaiting scheduling</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
                <Clock className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.scheduledCount}</div>
                <p className="text-xs text-muted-foreground">Upcoming work</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.closedCount}</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
                <Wrench className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalOrders}</div>
                <p className="text-xs text-muted-foreground">All time</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Work Orders</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingOrders ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : workOrders.length > 0 ? (
                <div className="space-y-4">
                  {workOrders.map((order) => (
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
                          <p className="font-medium">{order.title}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            <span>{order.property} - Unit {order.unit}</span>
                          </div>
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
                            Scheduled: {new Date(order.scheduledDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No work orders assigned yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    // Schedule page
    if (location === "/vendor/schedule") {
      const scheduledOrders = workOrders.filter(o => o.status === "Scheduled" && o.scheduledDate);
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Schedule</h1>
            <p className="text-muted-foreground mt-2">Your upcoming scheduled work</p>
          </div>
          
          {loadingOrders ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : scheduledOrders.length > 0 ? (
            <div className="space-y-4">
              {scheduledOrders.map((order) => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                          <Calendar className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{order.title}</CardTitle>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <MapPin className="h-3 w-3" />
                            <span>{order.property} - Unit {order.unit}</span>
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className={
                        order.priority === "Emergency" ? "bg-rose-500/10 text-rose-500" :
                        order.priority === "High" ? "bg-orange-500/10 text-orange-500" :
                        "bg-blue-500/10 text-blue-500"
                      }>
                        {order.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {order.scheduledDate ? new Date(order.scheduledDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        }) : 'Date TBD'}
                      </span>
                    </div>
                    {order.description && (
                      <p className="mt-3 text-sm text-muted-foreground">{order.description}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No scheduled work at this time</p>
              </CardContent>
            </Card>
          )}
        </div>
      );
    }

    // Invoices page
    if (location === "/vendor/invoices") {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
            <p className="text-muted-foreground mt-2">Track your invoices and payments</p>
          </div>
          
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No invoices available</p>
              <p className="text-sm mt-2">Invoices will appear here after completing work orders</p>
            </CardContent>
          </Card>
        </div>
      );
    }

    // Documents page
    if (location === "/vendor/documents") {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
            <p className="text-muted-foreground mt-2">Access contracts and important documents</p>
          </div>
          
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No documents available</p>
              <p className="text-sm mt-2">Documents will appear here when uploaded by management</p>
            </CardContent>
          </Card>
        </div>
      );
    }

    // Default: Dashboard
    return (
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
          <Link href="/vendor/orders">
            <Card className="border-orange-500/20 bg-orange-500/5 hover:bg-orange-500/10 cursor-pointer transition-colors">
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
          </Link>
          
          <Link href="/vendor/schedule">
            <Card className="hover:bg-muted/50 cursor-pointer transition-colors">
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
          </Link>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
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
          
          <Link href="/vendor/orders">
            <Card className="hover:bg-muted/50 cursor-pointer transition-colors">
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
          </Link>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Work Orders</CardTitle>
                <CardDescription>Your latest assigned jobs</CardDescription>
              </div>
              <Link href="/vendor/orders">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </div>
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
    );
  };

  return (
    <div className={cn("flex min-h-screen w-full bg-background text-foreground", isImpersonating && "pt-10")}>
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="fixed inset-y-0 left-0 z-50 w-[200px] flex-col border-r border-sidebar-border glass-sidebar flex text-sidebar-foreground">
            <div className="flex h-16 items-center px-4 border-b border-sidebar-border">
              <img src={theme === 'dark' ? logoDark : logoLight} alt="Managator" className="h-7 w-auto mr-2" />
            </div>
            <ScrollArea className="flex-1 py-4">
              <nav className="space-y-1 px-3">
                <div className="mb-4 px-2">
                  <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Vendor Portal
                  </span>
                </div>
                {navItems.map((item) => {
                  const isActive = location === item.href || (item.href !== "/vendor" && location.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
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
              </nav>
            </ScrollArea>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className={cn("fixed left-0 z-30 hidden w-[200px] flex-col border-r border-sidebar-border glass-sidebar md:flex text-sidebar-foreground", isImpersonating ? "top-10 bottom-0" : "inset-y-0")}>
        <div className="flex h-16 items-center px-4 border-b border-sidebar-border">
          <img src={theme === 'dark' ? logoDark : logoLight} alt="Managator" className="h-7 w-auto mr-2" />
        </div>
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-3">
            <div className="mb-4 px-2">
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Vendor Portal
              </span>
            </div>
            {navItems.map((item) => {
              const isActive = location === item.href || (item.href !== "/vendor" && location.startsWith(item.href));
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
          </nav>
        </ScrollArea>
      </aside>

      <main className="flex-1 md:ml-[200px] flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur px-4 md:px-6 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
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
                    {user?.avatarUrl && <AvatarImage src={user.avatarUrl} />}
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
                <DropdownMenuItem asChild>
                  <Link href="/vendor/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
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
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
