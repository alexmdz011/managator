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
  Building2,
  Users,
  CreditCard,
  Settings,
  ShieldCheck,
  Bell,
  LogOut,
  User,
  BarChart3,
  HardHat,
  TrendingUp,
  ArrowUpRight
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useProperties, useUnits, useTenants, useMaintenanceRequests } from "@/lib/api";
import { useMemo } from "react";

import logo_website from "@/assets/logo-website.png";

const navItems = [
  { title: "Dashboard", href: "/superadmin", icon: LayoutDashboard },
  { title: "Properties", href: "/superadmin/properties", icon: Building2 },
  { title: "Users", href: "/superadmin/users", icon: Users },
  { title: "Vendors", href: "/superadmin/vendors", icon: HardHat },
  { title: "Billing", href: "/superadmin/billing", icon: CreditCard },
  { title: "Reports", href: "/superadmin/reports", icon: BarChart3 },
  { title: "Settings", href: "/superadmin/settings", icon: Settings },
];

export default function SuperAdminDashboard() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { data: properties = [] } = useProperties();
  const { data: units = [] } = useUnits();
  const { data: tenants = [] } = useTenants();
  const { data: requests = [] } = useMaintenanceRequests();

  const stats = useMemo(() => {
    const activeProperties = properties.filter(p => p.status === "Active");
    const occupiedUnits = units.filter(u => u.status === "Occupied");
    const activeTenants = tenants.filter(t => t.status === "Active");
    const activeRequests = requests.filter(r => r.status !== "Completed");
    
    const totalRent = occupiedUnits.reduce((sum, u) => sum + (u.rent || 0), 0);

    return {
      propertyCount: activeProperties.length,
      unitCount: units.length,
      tenantCount: activeTenants.length,
      activeRequests: activeRequests.length,
      totalMonthlyRevenue: totalRent
    };
  }, [properties, units, tenants, requests]);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[200px] flex-col border-r border-sidebar-border bg-sidebar-gradient md:flex text-sidebar-foreground">
        <div className="flex h-16 items-center px-4 border-b border-sidebar-border">
          <img src={logo_website} alt="Managator" className="h-7 w-auto mr-2" />
        </div>
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-3">
            <div className="mb-4 px-2 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                SuperAdmin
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
          <div className="flex-1 flex items-center gap-2">
            <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
              <ShieldCheck className="h-3 w-3 mr-1" />
              SuperAdmin
            </Badge>
            <h1 className="text-lg font-semibold">Platform Management</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 border border-primary/50">
                    <AvatarImage src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`} />
                    <AvatarFallback>{user?.firstName?.charAt(0) || "S"}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                    <Badge className="w-fit mt-1" variant="secondary">SuperAdmin</Badge>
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
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-superadmin-dashboard">
                Platform Overview
              </h1>
              <p className="text-muted-foreground mt-2">
                Monitor and manage the entire Managator platform.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Properties</CardTitle>
                  <Building2 className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-properties">{stats.propertyCount}</div>
                  <p className="text-xs text-muted-foreground">Active listings</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Units</CardTitle>
                  <Building2 className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-units">{stats.unitCount}</div>
                  <p className="text-xs text-muted-foreground">Total units</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Tenants</CardTitle>
                  <Users className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-tenants">{stats.tenantCount}</div>
                  <p className="text-xs text-muted-foreground">Active leases</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Platform Revenue</CardTitle>
                  <TrendingUp className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-revenue">${stats.totalMonthlyRevenue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground flex items-center mt-1">
                    <span className="text-emerald-500 flex items-center mr-1">
                      <ArrowUpRight className="h-3 w-3 mr-1" /> +15.3%
                    </span>
                    growth
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Open Requests</CardTitle>
                  <HardHat className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-requests">{stats.activeRequests}</div>
                  <p className="text-xs text-muted-foreground">Maintenance tickets</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Platform management tasks</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3">
                  <Button className="justify-start" variant="outline" data-testid="button-manage-users">
                    <Users className="mr-2 h-4 w-4" />
                    Manage Users
                  </Button>
                  <Button className="justify-start" variant="outline" data-testid="button-view-reports">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Reports
                  </Button>
                  <Button className="justify-start" variant="outline" data-testid="button-billing">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Billing & Subscriptions
                  </Button>
                  <Button className="justify-start" variant="outline" data-testid="button-settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Platform Settings
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>System Status</CardTitle>
                  <CardDescription>Platform health and metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-sm">API Services</span>
                      </div>
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        Operational
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-sm">Database</span>
                      </div>
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        Operational
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-sm">Payment Processing</span>
                      </div>
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        Operational
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-sm">Email Notifications</span>
                      </div>
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        Operational
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
