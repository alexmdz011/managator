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
  Home,
  CreditCard,
  Wrench,
  FileText,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  User,
  Calendar,
  DollarSign,
  AlertCircle,
  Megaphone
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import MessagesPage from "@/pages/MessagesPage";

import logo_website from "@/assets/logo-website.png";

const navItems = [
  { title: "Dashboard", href: "/tenant", icon: LayoutDashboard },
  { title: "My Unit", href: "/tenant/unit", icon: Home },
  { title: "Payments", href: "/tenant/payments", icon: CreditCard },
  { title: "Maintenance", href: "/tenant/maintenance", icon: Wrench },
  { title: "Documents", href: "/tenant/documents", icon: FileText },
  { title: "Messages", href: "/tenant/messages", icon: MessageSquare },
  { title: "Announcements", href: "/tenant/announcements", icon: Megaphone },
];

export default function TenantDashboard() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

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
                Tenant Portal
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
            <h1 className="text-lg font-semibold">Tenant Portal</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 border border-sidebar-border">
                    <AvatarImage src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`} />
                    <AvatarFallback>{user?.firstName?.charAt(0) || "T"}</AvatarFallback>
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
          {location === "/tenant/messages" ? (
            <MessagesPage />
          ) : (
            <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-tenant-dashboard">
                Welcome, {user?.firstName}
              </h1>
              <p className="text-muted-foreground mt-2">
                Manage your rental, payments, and maintenance requests.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border-emerald-500/20 bg-emerald-500/5">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Next Payment Due</CardTitle>
                  <Calendar className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-emerald-600" data-testid="payment-due-date">Dec 1, 2024</div>
                  <p className="text-xs text-muted-foreground mt-1">Rent: $2,200.00</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Account Balance</CardTitle>
                  <DollarSign className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="account-balance">$0.00</div>
                  <Badge variant="outline" className="mt-2 bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                    Current
                  </Badge>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Open Requests</CardTitle>
                  <Wrench className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="open-requests">1</div>
                  <p className="text-xs text-muted-foreground mt-1">Pending maintenance</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common tasks and requests</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3">
                  <Button className="justify-start" variant="outline" data-testid="button-pay-rent">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Pay Rent
                  </Button>
                  <Button className="justify-start" variant="outline" data-testid="button-maintenance">
                    <Wrench className="mr-2 h-4 w-4" />
                    Submit Maintenance Request
                  </Button>
                  <Button className="justify-start" variant="outline" data-testid="button-contact">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Contact Management
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Announcements</CardTitle>
                  <CardDescription>Updates from property management</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 border-b pb-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                        <AlertCircle className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Holiday Office Hours</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Our office will be closed Dec 25-26. Emergency maintenance available 24/7.
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">Posted 2 days ago</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                        <Home className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Pool Maintenance Schedule</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Pool will be closed for cleaning every Monday 8-10 AM.
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">Posted 1 week ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          )}
        </div>
      </main>
    </div>
  );
}
