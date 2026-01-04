import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Megaphone,
  Loader2,
  Plus,
  Clock,
  CheckCircle2,
  Moon,
  Sun,
  Menu,
  X
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/components/theme-provider";
import MessagesPage from "@/pages/MessagesPage";

import logoDark from "@/assets/logo-website.png";
import logoLight from "@/assets/logo-website-light.png";

type TenantInfo = {
  id: number;
  userId: number | null;
  name: string;
  email: string;
  property: string;
  unit: string;
  leaseStart: string;
  leaseEnd: string;
  status: string;
  balance: number | null;
};

type UnitInfo = {
  id: number;
  propertyId: number;
  number: string;
  status: string;
  type: string | null;
  sqft: number | null;
  floor: string | null;
  rent: number | null;
  rentDueDay: string | null;
};

type MaintenanceRequest = {
  id: number;
  requestId: string;
  title: string;
  description: string | null;
  property: string;
  unit: string;
  priority: string;
  status: string;
  date: string;
  createdAt: string | null;
};

type Payment = {
  id: number;
  amount: number;
  date: string;
  status: string;
  type: string;
  description: string | null;
};

type Announcement = {
  id: number;
  title: string;
  content: string;
  status: string;
  startDate: string;
  endDate: string | null;
  targetType: string;
};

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
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showNewRequestDialog, setShowNewRequestDialog] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newRequest, setNewRequest] = useState({ title: "", description: "", priority: "Medium" });

  const { data: tenantInfo, isLoading: loadingTenant } = useQuery<TenantInfo>({
    queryKey: ['/api/tenant-portal/my-info'],
    queryFn: async () => {
      const res = await fetch('/api/tenant-portal/my-info', { credentials: 'include' });
      if (!res.ok) return null;
      return res.json();
    }
  });

  const { data: unitInfo, isLoading: loadingUnit } = useQuery<UnitInfo | null>({
    queryKey: ['/api/tenant-portal/my-unit'],
    queryFn: async () => {
      const res = await fetch('/api/tenant-portal/my-unit', { credentials: 'include' });
      if (!res.ok) return null;
      return res.json();
    }
  });

  const { data: maintenanceRequests = [], isLoading: loadingMaintenance } = useQuery<MaintenanceRequest[]>({
    queryKey: ['/api/tenant-portal/my-maintenance'],
    queryFn: async () => {
      const res = await fetch('/api/tenant-portal/my-maintenance', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: payments = [], isLoading: loadingPayments } = useQuery<Payment[]>({
    queryKey: ['/api/tenant-portal/my-payments'],
    queryFn: async () => {
      const res = await fetch('/api/tenant-portal/my-payments', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: announcements = [], isLoading: loadingAnnouncements } = useQuery<Announcement[]>({
    queryKey: ['/api/tenant-portal/my-announcements'],
    queryFn: async () => {
      const res = await fetch('/api/tenant-portal/my-announcements', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data: typeof newRequest) => {
      const res = await fetch('/api/tenant-portal/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create request');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tenant-portal/my-maintenance'] });
      setShowNewRequestDialog(false);
      setNewRequest({ title: "", description: "", priority: "Medium" });
      toast({ title: "Maintenance request submitted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to submit request", variant: "destructive" });
    }
  });

  const handleLogout = async () => {
    await logout();
  };

  const isImpersonating = user?.impersonation?.isImpersonating;

  const openRequests = maintenanceRequests.filter(r => r.status !== 'Closed').length;
  const formatCurrency = (cents: number | null) => {
    if (cents === null) return '$0.00';
    return `$${(cents / 100).toFixed(2)}`;
  };

  const renderContent = () => {
    // Settings page
    if (location === "/tenant/settings") {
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
                <CardDescription>Update your personal details</CardDescription>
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
                  <Label>Phone</Label>
                  <Input defaultValue={user?.phone || ''} disabled />
                </div>
                <p className="text-sm text-muted-foreground">Contact your property manager to update your profile information.</p>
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
                      <RadioGroupItem value="light" id="theme-light" className="peer sr-only" />
                      <Label
                        htmlFor="theme-light"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                      >
                        <Sun className="mb-3 h-6 w-6" />
                        Light
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="dark" id="theme-dark" className="peer sr-only" />
                      <Label
                        htmlFor="theme-dark"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                      >
                        <Moon className="mb-3 h-6 w-6" />
                        Dark
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="system" id="theme-system" className="peer sr-only" />
                      <Label
                        htmlFor="theme-system"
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
    if (location === "/tenant/messages") {
      return <MessagesPage />;
    }

    // My Unit page
    if (location === "/tenant/unit") {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Unit</h1>
            <p className="text-muted-foreground mt-2">View details about your rental unit</p>
          </div>
          
          {loadingUnit ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : unitInfo ? (
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Home className="h-5 w-5 text-emerald-500" />
                    Unit {unitInfo.number}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Type</p>
                      <p className="font-medium">{unitInfo.type || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Floor</p>
                      <p className="font-medium">{unitInfo.floor || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Size</p>
                      <p className="font-medium">{unitInfo.sqft ? `${unitInfo.sqft} sqft` : 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500">
                        {unitInfo.status}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-blue-500" />
                    Rent Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Rent</p>
                    <p className="text-2xl font-bold">{formatCurrency(unitInfo.rent)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Due Date</p>
                    <p className="font-medium">{unitInfo.rentDueDay || '1st'} of each month</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No unit assigned to your account yet.
              </CardContent>
            </Card>
          )}
        </div>
      );
    }

    // Payments page
    if (location === "/tenant/payments") {
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
              <p className="text-muted-foreground mt-2">View your payment history and make payments</p>
            </div>
            <Button data-testid="button-make-payment">
              <CreditCard className="mr-2 h-4 w-4" />
              Make Payment
            </Button>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Account Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {formatCurrency(tenantInfo?.balance ?? 0)}
              </div>
              <Badge variant="outline" className={cn(
                "mt-2",
                (tenantInfo?.balance ?? 0) === 0 
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                  : "bg-red-500/10 text-red-500 border-red-500/20"
              )}>
                {(tenantInfo?.balance ?? 0) === 0 ? "Current" : "Balance Due"}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>Your recent transactions</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingPayments ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : payments.length > 0 ? (
                <div className="space-y-4">
                  {payments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-full",
                          payment.status === "Paid" ? "bg-emerald-500/10 text-emerald-500" : "bg-orange-500/10 text-orange-500"
                        )}>
                          <CreditCard className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{payment.type || 'Rent Payment'}</p>
                          <p className="text-sm text-muted-foreground">{payment.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(payment.amount)}</p>
                        <Badge variant="outline" className={
                          payment.status === "Paid" ? "bg-emerald-500/10 text-emerald-500" : "bg-orange-500/10 text-orange-500"
                        }>
                          {payment.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No payment history</p>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    // Maintenance page
    if (location === "/tenant/maintenance") {
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Maintenance Requests</h1>
              <p className="text-muted-foreground mt-2">Submit and track maintenance requests</p>
            </div>
            <Button onClick={() => setShowNewRequestDialog(true)} data-testid="button-new-request">
              <Plus className="mr-2 h-4 w-4" />
              New Request
            </Button>
          </div>
          
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Open Requests</CardTitle>
                <AlertCircle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{maintenanceRequests.filter(r => r.status === 'New').length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                <Clock className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{maintenanceRequests.filter(r => ['Assigned', 'Scheduled'].includes(r.status)).length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{maintenanceRequests.filter(r => r.status === 'Closed').length}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Your Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingMaintenance ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : maintenanceRequests.length > 0 ? (
                <div className="space-y-4">
                  {maintenanceRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-full",
                          request.priority === "Emergency" ? "bg-rose-500/10 text-rose-500" :
                          request.priority === "High" ? "bg-orange-500/10 text-orange-500" :
                          "bg-blue-500/10 text-blue-500"
                        )}>
                          <Wrench className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{request.title}</p>
                          <p className="text-sm text-muted-foreground">{request.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className={
                          request.status === "Closed" ? "bg-emerald-500/10 text-emerald-500" :
                          request.status === "Scheduled" ? "bg-blue-500/10 text-blue-500" :
                          request.status === "Assigned" ? "bg-yellow-500/10 text-yellow-500" :
                          "bg-orange-500/10 text-orange-500"
                        }>
                          {request.status}
                        </Badge>
                        <Badge variant="outline" className="ml-2">
                          {request.priority}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No maintenance requests submitted yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    // Documents page
    if (location === "/tenant/documents") {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
            <p className="text-muted-foreground mt-2">Access your lease and important documents</p>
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

    // Announcements page
    if (location === "/tenant/announcements") {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
            <p className="text-muted-foreground mt-2">Updates from property management</p>
          </div>
          
          {loadingAnnouncements ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : announcements.length > 0 ? (
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <Card key={announcement.id}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                        <Megaphone className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{announcement.title}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Posted {new Date(announcement.startDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{announcement.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Megaphone className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No announcements at this time</p>
              </CardContent>
            </Card>
          )}
        </div>
      );
    }

    // Default: Dashboard
    return (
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
          <Link href="/tenant/unit">
            <Card className="border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 cursor-pointer transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">My Unit</CardTitle>
                <Home className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                {loadingUnit ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : unitInfo ? (
                  <>
                    <div className="text-2xl font-bold text-emerald-600" data-testid="unit-number">Unit {unitInfo.number}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {unitInfo.type && <span>{unitInfo.type} · </span>}
                      {unitInfo.sqft && <span>{unitInfo.sqft} sqft</span>}
                      {!unitInfo.type && !unitInfo.sqft && <span>-</span>}
                    </p>
                  </>
                ) : (
                  <div className="text-muted-foreground">No unit assigned</div>
                )}
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/tenant/payments">
            <Card className="hover:bg-muted/50 cursor-pointer transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Account Balance</CardTitle>
                <DollarSign className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                {loadingTenant ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <div className="text-2xl font-bold" data-testid="account-balance">
                      {formatCurrency(tenantInfo?.balance ?? 0)}
                    </div>
                    <Badge variant="outline" className={cn(
                      "mt-2",
                      (tenantInfo?.balance ?? 0) === 0 
                        ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                        : "bg-red-500/10 text-red-500 border-red-500/20"
                    )}>
                      {(tenantInfo?.balance ?? 0) === 0 ? "Current" : "Balance Due"}
                    </Badge>
                  </>
                )}
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/tenant/maintenance">
            <Card className="hover:bg-muted/50 cursor-pointer transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Open Requests</CardTitle>
                <Wrench className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                {loadingMaintenance ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <div className="text-2xl font-bold" data-testid="open-requests">{openRequests}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {openRequests === 1 ? 'Pending request' : openRequests > 0 ? 'Pending requests' : 'No pending requests'}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and requests</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Link href="/tenant/payments">
                <Button className="w-full justify-start" variant="outline" data-testid="button-pay-rent">
                  <CreditCard className="mr-2 h-4 w-4" />
                  Pay Rent
                </Button>
              </Link>
              <Button className="justify-start" variant="outline" data-testid="button-maintenance" onClick={() => setShowNewRequestDialog(true)}>
                <Wrench className="mr-2 h-4 w-4" />
                Submit Maintenance Request
              </Button>
              <Link href="/tenant/messages">
                <Button className="w-full justify-start" variant="outline" data-testid="button-contact">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Contact Management
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Announcements</CardTitle>
                  <CardDescription>Updates from property management</CardDescription>
                </div>
                <Link href="/tenant/announcements">
                  <Button variant="ghost" size="sm">View All</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {loadingAnnouncements ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : announcements.length > 0 ? (
                <div className="space-y-4">
                  {announcements.slice(0, 2).map((announcement) => (
                    <div key={announcement.id} className="flex items-start gap-3 border-b pb-4 last:border-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                        <AlertCircle className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{announcement.title}</p>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {announcement.content}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Posted {new Date(announcement.startDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">No announcements at this time</p>
              )}
            </CardContent>
          </Card>
        </div>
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
                    Tenant Portal
                  </span>
                </div>
                {navItems.map((item) => {
                  const isActive = location === item.href || (item.href !== "/tenant" && location.startsWith(item.href));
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
                Tenant Portal
              </span>
            </div>
            {navItems.map((item) => {
              const isActive = location === item.href || (item.href !== "/tenant" && location.startsWith(item.href));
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
                    {user?.avatarUrl && <AvatarImage src={user.avatarUrl} />}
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
                <DropdownMenuItem asChild>
                  <Link href="/tenant/settings">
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

      {/* New Maintenance Request Dialog */}
      <Dialog open={showNewRequestDialog} onOpenChange={setShowNewRequestDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Maintenance Request</DialogTitle>
            <DialogDescription>
              Describe the issue and we'll get it resolved as soon as possible.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="request-title">Title</Label>
              <Input
                id="request-title"
                value={newRequest.title}
                onChange={(e) => setNewRequest({ ...newRequest, title: e.target.value })}
                placeholder="e.g., Leaking faucet in bathroom"
                data-testid="input-request-title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="request-description">Description</Label>
              <Textarea
                id="request-description"
                value={newRequest.description}
                onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                placeholder="Please provide details about the issue..."
                rows={4}
                data-testid="input-request-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="request-priority">Priority</Label>
              <Select
                value={newRequest.priority}
                onValueChange={(val) => setNewRequest({ ...newRequest, priority: val })}
              >
                <SelectTrigger id="request-priority" data-testid="select-request-priority">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Emergency">Emergency</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewRequestDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createRequestMutation.mutate(newRequest)}
              disabled={!newRequest.title || createRequestMutation.isPending}
              data-testid="button-submit-request"
            >
              {createRequestMutation.isPending ? "Submitting..." : "Submit Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
