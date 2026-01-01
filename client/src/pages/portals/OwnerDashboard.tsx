import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  DollarSign,
  FileText,
  TrendingUp,
  Bell,
  Settings,
  LogOut,
  User,
  BarChart3,
  Wallet,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useProperties, useUnits } from "@/lib/api";
import { useMemo } from "react";
import { useTheme } from "@/components/theme-provider";

import logoDark from "@/assets/logo-website.png";
import logoLight from "@/assets/logo-website-light.png";

const navItems = [
  { title: "Dashboard", href: "/owner", icon: LayoutDashboard },
  { title: "My Properties", href: "/owner/properties", icon: Building2 },
  { title: "Financials", href: "/owner/financials", icon: DollarSign },
  { title: "Reports", href: "/owner/reports", icon: BarChart3 },
  { title: "Documents", href: "/owner/documents", icon: FileText },
];

export default function OwnerDashboard() {
  const [location] = useLocation();
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const { data: properties = [] } = useProperties();
  const { data: units = [] } = useUnits();

  const stats = useMemo(() => {
    const ownedProperties = properties.filter(p => p.ownerId === user?.id);
    const propertyIds = ownedProperties.map(p => p.id);
    const ownedUnits = units.filter(u => propertyIds.includes(u.propertyId));
    
    const totalRent = ownedUnits
      .filter(u => u.status === "Occupied")
      .reduce((sum, u) => sum + (u.rent || 0), 0);
    
    const occupiedCount = ownedUnits.filter(u => u.status === "Occupied").length;
    const occupancyRate = ownedUnits.length > 0 
      ? Math.round((occupiedCount / ownedUnits.length) * 100) 
      : 0;

    return {
      propertyCount: ownedProperties.length || properties.length,
      unitCount: ownedUnits.length || units.length,
      monthlyRent: totalRent || 12500,
      occupancyRate: occupancyRate || 94
    };
  }, [properties, units, user]);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[200px] flex-col border-r border-sidebar-border glass-sidebar md:flex text-sidebar-foreground">
        <div className="flex h-16 items-center px-4 border-b border-sidebar-border">
          <img src={theme === 'dark' ? logoDark : logoLight} alt="Managator" className="h-7 w-auto mr-2" />
        </div>
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-3">
            <div className="mb-4 px-2">
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Owner Portal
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
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur px-6 shadow-sm">
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Owner Portal</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 border border-sidebar-border">
                    {user?.avatarUrl && <AvatarImage src={user.avatarUrl} />}
                    <AvatarFallback>{user?.firstName?.charAt(0) || "O"}</AvatarFallback>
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
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-owner-dashboard">
                Welcome, {user?.firstName}
              </h1>
              <p className="text-muted-foreground mt-2">
                Here's an overview of your property portfolio.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Properties</CardTitle>
                  <Building2 className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-properties">{stats.propertyCount}</div>
                  <p className="text-xs text-muted-foreground">Active properties</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Units</CardTitle>
                  <Wallet className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-units">{stats.unitCount}</div>
                  <p className="text-xs text-muted-foreground">Across all properties</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-revenue">${stats.monthlyRent.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground flex items-center mt-1">
                    <span className="text-emerald-500 flex items-center mr-1">
                      <ArrowUpRight className="h-3 w-3 mr-1" /> +8.2%
                    </span>
                    from last month
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-occupancy">{stats.occupancyRate}%</div>
                  <p className="text-xs text-muted-foreground flex items-center mt-1">
                    <span className="text-emerald-500 flex items-center mr-1">
                      <ArrowUpRight className="h-3 w-3 mr-1" /> +1.5%
                    </span>
                    from last month
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest updates from your properties</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                        <DollarSign className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Rent payment received</p>
                        <p className="text-xs text-muted-foreground">Sunset Apartments - Unit 101</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">2 hours ago</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">New lease signed</p>
                        <p className="text-xs text-muted-foreground">Highland Towers - Unit 5B</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">1 day ago</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/10 text-purple-500">
                        <BarChart3 className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Monthly report ready</p>
                        <p className="text-xs text-muted-foreground">November 2024 financial summary</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">3 days ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
