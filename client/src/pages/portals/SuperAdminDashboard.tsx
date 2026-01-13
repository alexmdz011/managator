import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LayoutDashboard,
  Building2,
  Users,
  Settings,
  ShieldCheck,
  Bell,
  LogOut,
  User,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Power,
  UserCog,
  Package,
  AlertTriangle,
  Copy,
  Mail,
  CheckCircle,
  Link as LinkIcon,
  Clock,
  Phone,
  Loader2
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { System, SystemModule, SubscriptionPackage, Waitlist } from "@shared/schema";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

import logo_website from "@/assets/logo-website.png";

type UserOrganization = {
  id: number;
  name: string;
  organizationName: string | null;
};

type UserWithoutPassword = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  phone: string | null;
  status: string;
  avatarUrl: string | null;
  createdAt: Date | null;
  organizations?: UserOrganization[];
};

export default function SuperAdminDashboard() {
  const [location] = useLocation();
  const { user, logout, refetch } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState("systems");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateSystemDialog, setShowCreateSystemDialog] = useState(false);
  const [showImpersonateDialog, setShowImpersonateDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithoutPassword | null>(null);
  const [impersonationReason, setImpersonationReason] = useState("");
  const [selectedSystem, setSelectedSystem] = useState<System | null>(null);
  const [showModulesDialog, setShowModulesDialog] = useState(false);
  const [showCreateUserDialog, setShowCreateUserDialog] = useState(false);
  const [showInviteUserDialog, setShowInviteUserDialog] = useState(false);
  const [showSystemSettings, setShowSystemSettings] = useState(false);
  const [showCreatePackageDialog, setShowCreatePackageDialog] = useState(false);
  const [editingSystem, setEditingSystem] = useState<Partial<System>>({});

  const [newPackage, setNewPackage] = useState({
    name: "",
    description: "",
    maxUnits: 10,
    enabledModules: [] as string[],
    monthlyPrice: 0,
    yearlyPrice: 0,
    isActive: true
  });
  
  const [newSystem, setNewSystem] = useState({
    name: "",
    slug: "",
    planType: "trial",
    status: "active",
    maxProperties: 5,
    maxUnits: 50,
    maxUsers: 10,
    includeSampleData: false
  });

  const [newUser, setNewUser] = useState({
    systemId: 0,
    email: "",
    firstName: "",
    lastName: "",
    role: "tenant",
    password: ""
  });

  const [inviteData, setInviteData] = useState({
    systemId: 0,
    email: "",
    role: "tenant"
  });

  const [inviteResult, setInviteResult] = useState<{
    fullInviteUrl: string;
    emailSent: boolean;
  } | null>(null);
  const [copiedInviteLink, setCopiedInviteLink] = useState(false);

  // Fetch systems
  const { data: systems = [], isLoading: loadingSystems } = useQuery<System[]>({
    queryKey: ['/api/superadmin/systems'],
    queryFn: async () => {
      const res = await fetch('/api/superadmin/systems', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch systems');
      return res.json();
    }
  });

  // Fetch users
  const { data: allUsers = [], isLoading: loadingUsers } = useQuery<UserWithoutPassword[]>({
    queryKey: ['/api/superadmin/users', searchQuery],
    queryFn: async () => {
      const url = searchQuery 
        ? `/api/superadmin/users?search=${encodeURIComponent(searchQuery)}`
        : '/api/superadmin/users';
      const res = await fetch(url, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch users');
      return res.json();
    }
  });

  // Fetch available modules
  const { data: availableModules = [] } = useQuery<readonly string[]>({
    queryKey: ['/api/superadmin/available-modules'],
    queryFn: async () => {
      const res = await fetch('/api/superadmin/available-modules', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch modules');
      return res.json();
    }
  });

  // Fetch system modules for selected system
  const { data: systemModules = [] } = useQuery<SystemModule[]>({
    queryKey: ['/api/superadmin/systems', selectedSystem?.id, 'modules'],
    queryFn: async () => {
      if (!selectedSystem) return [];
      const res = await fetch(`/api/superadmin/systems/${selectedSystem.id}/modules`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch system modules');
      return res.json();
    },
    enabled: !!selectedSystem
  });

  // Check impersonation status
  const { data: impersonationStatus } = useQuery({
    queryKey: ['/api/superadmin/impersonation-status'],
    queryFn: async () => {
      const res = await fetch('/api/superadmin/impersonation-status', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch impersonation status');
      return res.json();
    }
  });

  // Fetch subscription packages
  const { data: packages = [], isLoading: loadingPackages } = useQuery<SubscriptionPackage[]>({
    queryKey: ['/api/superadmin/packages'],
    queryFn: async () => {
      const res = await fetch('/api/superadmin/packages', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch packages');
      return res.json();
    }
  });

  // Fetch waitlist entries
  const { data: waitlistEntries = [], isLoading: loadingWaitlist } = useQuery<Waitlist[]>({
    queryKey: ['/api/superadmin/waitlist'],
    queryFn: async () => {
      const res = await fetch('/api/superadmin/waitlist', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch waitlist');
      return res.json();
    }
  });

  // Create system mutation
  const createSystemMutation = useMutation({
    mutationFn: async (data: typeof newSystem) => {
      const res = await fetch('/api/superadmin/systems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create system');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/systems'] });
      setShowCreateSystemDialog(false);
      setNewSystem({ name: "", slug: "", planType: "trial", status: "active", maxProperties: 5, maxUnits: 50, maxUsers: 10, includeSampleData: false });
      toast({ title: "System created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create system", variant: "destructive" });
    }
  });

  // Update system mutation
  const updateSystemMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<System> }) => {
      const res = await fetch(`/api/superadmin/systems/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update system');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/systems'] });
      toast({ title: "System updated successfully" });
    }
  });

  // Delete system mutation
  const deleteSystemMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/superadmin/systems/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete system');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/systems'] });
      toast({ title: "System deleted successfully" });
    }
  });

  // Create package mutation
  const createPackageMutation = useMutation({
    mutationFn: async (data: typeof newPackage) => {
      const res = await fetch('/api/superadmin/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create package');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/packages'] });
      setShowCreatePackageDialog(false);
      setNewPackage({ name: "", description: "", maxUnits: 10, enabledModules: [], monthlyPrice: 0, yearlyPrice: 0, isActive: true });
      toast({ title: "Package created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create package", variant: "destructive" });
    }
  });

  // Delete package mutation
  const deletePackageMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/superadmin/packages/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete package');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/packages'] });
      toast({ title: "Package deleted successfully" });
    }
  });

  // Create system from waitlist mutation
  const createSystemFromWaitlistMutation = useMutation({
    mutationFn: async ({ waitlistId, planType }: { waitlistId: number; planType: string }) => {
      const res = await fetch(`/api/superadmin/waitlist/${waitlistId}/create-system`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ planType })
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to create system');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/waitlist'] });
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/systems'] });
      toast({ title: "System created successfully from waitlist entry" });
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    }
  });

  // Update waitlist entry mutation
  const updateWaitlistMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Waitlist> }) => {
      const res = await fetch(`/api/superadmin/waitlist/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update waitlist entry');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/waitlist'] });
      toast({ title: "Waitlist entry updated" });
    }
  });

  // Delete waitlist entry mutation
  const deleteWaitlistMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/superadmin/waitlist/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete waitlist entry');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/waitlist'] });
      toast({ title: "Waitlist entry deleted" });
    }
  });

  // Toggle module mutation
  const toggleModuleMutation = useMutation({
    mutationFn: async ({ systemId, moduleName, enabled }: { systemId: number; moduleName: string; enabled: boolean }) => {
      const res = await fetch(`/api/superadmin/systems/${systemId}/modules/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ moduleName, enabled })
      });
      if (!res.ok) throw new Error('Failed to toggle module');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/systems', selectedSystem?.id, 'modules'] });
    }
  });

  // Impersonate user mutation
  const impersonateMutation = useMutation({
    mutationFn: async ({ targetUserId, reason }: { targetUserId: number; reason: string }) => {
      const res = await fetch('/api/superadmin/impersonate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ targetUserId, reason })
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to impersonate user');
      }
      return res.json();
    },
    onSuccess: async (data) => {
      setShowImpersonateDialog(false);
      setSelectedUser(null);
      setImpersonationReason("");
      await refetch();
      toast({ 
        title: "Impersonation started", 
        description: `Now viewing as ${data.targetUser.firstName} ${data.targetUser.lastName}` 
      });
      // Redirect to the appropriate portal based on the target user's role
      const role = data.targetUser.role;
      if (role === 'manager') {
        window.location.href = '/manager';
      } else if (role === 'owner') {
        window.location.href = '/owner';
      } else if (role === 'vendor') {
        window.location.href = '/vendor';
      } else if (role === 'tenant') {
        window.location.href = '/tenant';
      }
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    }
  });

  // Stop impersonation mutation
  const stopImpersonationMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/superadmin/stop-impersonation', {
        method: 'POST',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to stop impersonation');
      return res.json();
    },
    onSuccess: async () => {
      await refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/impersonation-status'] });
      toast({ title: "Impersonation ended" });
      window.location.href = '/superadmin';
    }
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (data: typeof newUser) => {
      const res = await fetch('/api/superadmin/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create user');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/superadmin/users'] });
      setShowCreateUserDialog(false);
      setNewUser({ systemId: 0, email: "", firstName: "", lastName: "", role: "tenant", password: "" });
      toast({ title: "User created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    }
  });

  // Invite user mutation
  const inviteUserMutation = useMutation({
    mutationFn: async (data: typeof inviteData & { sendEmail?: boolean }) => {
      const res = await fetch('/api/superadmin/invite-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to send invite');
      }
      return res.json();
    },
    onSuccess: (data, variables) => {
      setInviteResult({
        fullInviteUrl: data.fullInviteUrl,
        emailSent: data.emailSent
      });
      if (variables.sendEmail) {
        if (data.emailSent) {
          toast({ 
            title: "Invitation email sent!",
            description: `An invitation has been sent to ${inviteData.email}`
          });
        } else {
          toast({ 
            title: "Email could not be sent",
            description: "The invite link was created but the email failed to send. You can copy the link instead.",
            variant: "destructive"
          });
        }
      } else {
        toast({ 
          title: "Invite link created",
          description: "You can now copy the link to share with the user."
        });
      }
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    }
  });

  const handleCopyInviteLink = async () => {
    if (inviteResult?.fullInviteUrl) {
      await navigator.clipboard.writeText(inviteResult.fullInviteUrl);
      setCopiedInviteLink(true);
      toast({ title: "Link copied to clipboard!" });
      setTimeout(() => setCopiedInviteLink(false), 2000);
    }
  };

  const resetInviteDialog = () => {
    setShowInviteUserDialog(false);
    setInviteData({ systemId: 0, email: "", role: "tenant" });
    setInviteResult(null);
    setCopiedInviteLink(false);
  };

  const handleLogout = async () => {
    await logout();
  };

  const isModuleEnabled = (moduleName: string) => {
    const module = systemModules.find(m => m.moduleName === moduleName);
    return module ? module.enabled : true;
  };

  const formatModuleName = (name: string) => {
    return name.charAt(0).toUpperCase() + name.slice(1).replace(/([A-Z])/g, ' $1');
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Impersonation Banner */}
      {impersonationStatus?.isImpersonating && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-yellow-950 px-4 py-2 flex items-center justify-center gap-4">
          <AlertTriangle className="h-4 w-4" />
          <span className="font-medium">You are currently impersonating a user</span>
          <Button 
            size="sm" 
            variant="outline" 
            className="bg-white hover:bg-yellow-100"
            onClick={() => stopImpersonationMutation.mutate()}
          >
            Stop Impersonation
          </Button>
        </div>
      )}

      <main className={cn(
        "flex-1 flex flex-col min-h-screen",
        impersonationStatus?.isImpersonating && "mt-10"
      )}>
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
                    {user?.avatarUrl && <AvatarImage src={user.avatarUrl} />}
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
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-superadmin-dashboard">
                SuperAdmin Dashboard
              </h1>
              <p className="text-muted-foreground mt-2">
                Manage systems, modules, and users across the platform.
              </p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full max-w-2xl grid-cols-5">
                <TabsTrigger value="systems" data-testid="tab-systems">
                  <Building2 className="h-4 w-4 mr-2" />
                  Systems
                </TabsTrigger>
                <TabsTrigger value="waitlist" data-testid="tab-waitlist">
                  <Clock className="h-4 w-4 mr-2" />
                  Waitlist
                </TabsTrigger>
                <TabsTrigger value="packages" data-testid="tab-packages">
                  <Package className="h-4 w-4 mr-2" />
                  Packages
                </TabsTrigger>
                <TabsTrigger value="modules" data-testid="tab-modules">
                  <Settings className="h-4 w-4 mr-2" />
                  Modules
                </TabsTrigger>
                <TabsTrigger value="users" data-testid="tab-users">
                  <UserCog className="h-4 w-4 mr-2" />
                  Users
                </TabsTrigger>
              </TabsList>

              {/* Systems Tab */}
              <TabsContent value="systems" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">Systems</h2>
                  <Dialog open={showCreateSystemDialog} onOpenChange={setShowCreateSystemDialog}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-create-system">
                        <Plus className="h-4 w-4 mr-2" />
                        Create System
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create New System</DialogTitle>
                        <DialogDescription>
                          Create a new tenant system with configurable modules.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="system-name">System Name</Label>
                          <Input
                            id="system-name"
                            value={newSystem.name}
                            onChange={(e) => setNewSystem({ ...newSystem, name: e.target.value })}
                            placeholder="Acme Properties"
                            data-testid="input-system-name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="system-slug">Slug (URL-friendly)</Label>
                          <Input
                            id="system-slug"
                            value={newSystem.slug}
                            onChange={(e) => setNewSystem({ ...newSystem, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                            placeholder="acme-properties"
                            data-testid="input-system-slug"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="plan-type">Plan Type</Label>
                          <Select
                            value={newSystem.planType}
                            onValueChange={(value) => setNewSystem({ ...newSystem, planType: value, includeSampleData: false })}
                          >
                            <SelectTrigger data-testid="select-plan-type">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="trial">Trial</SelectItem>
                              <SelectItem value="standard">Standard</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        {newSystem.planType === "trial" && (
                          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                            <Switch
                              id="include-sample-data"
                              checked={newSystem.includeSampleData}
                              onCheckedChange={(checked) => setNewSystem({ ...newSystem, includeSampleData: checked })}
                              data-testid="switch-include-sample-data"
                            />
                            <div className="flex-1">
                              <Label htmlFor="include-sample-data" className="cursor-pointer">
                                Include sample data
                              </Label>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Pre-populate with example properties, units, and tenants for testing
                              </p>
                            </div>
                          </div>
                        )}
                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="max-properties">Max Properties</Label>
                            <Input
                              id="max-properties"
                              type="number"
                              value={newSystem.maxProperties}
                              onChange={(e) => setNewSystem({ ...newSystem, maxProperties: parseInt(e.target.value) || 5 })}
                              data-testid="input-max-properties"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="max-units">Max Units</Label>
                            <Input
                              id="max-units"
                              type="number"
                              value={newSystem.maxUnits}
                              onChange={(e) => setNewSystem({ ...newSystem, maxUnits: parseInt(e.target.value) || 50 })}
                              data-testid="input-max-units"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="max-users">Max Users</Label>
                            <Input
                              id="max-users"
                              type="number"
                              value={newSystem.maxUsers}
                              onChange={(e) => setNewSystem({ ...newSystem, maxUsers: parseInt(e.target.value) || 10 })}
                              data-testid="input-max-users"
                            />
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowCreateSystemDialog(false)}>
                          Cancel
                        </Button>
                        <Button 
                          onClick={() => createSystemMutation.mutate(newSystem)}
                          disabled={!newSystem.name || !newSystem.slug || createSystemMutation.isPending}
                          data-testid="button-submit-system"
                        >
                          {createSystemMutation.isPending ? "Creating..." : "Create System"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Slug</TableHead>
                          <TableHead>Plan</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Limits</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loadingSystems ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8">
                              Loading systems...
                            </TableCell>
                          </TableRow>
                        ) : systems.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                              No systems created yet. Click "Create System" to get started.
                            </TableCell>
                          </TableRow>
                        ) : (
                          systems.map((system) => (
                            <TableRow key={system.id} data-testid={`row-system-${system.id}`}>
                              <TableCell className="font-medium">{system.name}</TableCell>
                              <TableCell className="text-muted-foreground">{system.slug}</TableCell>
                              <TableCell>
                                <Badge variant={system.planType === 'trial' ? 'secondary' : 'default'}>
                                  {system.planType}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant={system.status === 'active' ? 'default' : 'destructive'}>
                                  {system.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {system.maxProperties} props, {system.maxUnits || 50} units, {system.maxUsers} users
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      setSelectedSystem(system);
                                      setEditingSystem({
                                        ...system,
                                        organizationName: system.organizationName || '',
                                        organizationAddress: system.organizationAddress || '',
                                        organizationPhone: system.organizationPhone || '',
                                        organizationEmail: system.organizationEmail || '',
                                        defaultTheme: system.defaultTheme || 'system',
                                        packageId: system.packageId || undefined
                                      });
                                      setShowSystemSettings(true);
                                    }}
                                    data-testid={`button-settings-${system.id}`}
                                  >
                                    <Settings className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      const newStatus = system.status === 'active' ? 'suspended' : 'active';
                                      updateSystemMutation.mutate({ id: system.id, data: { status: newStatus } });
                                    }}
                                    data-testid={`button-toggle-${system.id}`}
                                  >
                                    <Power className={cn("h-4 w-4", system.status === 'active' ? 'text-green-500' : 'text-red-500')} />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => deleteSystemMutation.mutate(system.id)}
                                    data-testid={`button-delete-${system.id}`}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Waitlist Tab */}
              <TabsContent value="waitlist" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Waitlist</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Manage early access waitlist entries and convert them to systems.
                    </p>
                  </div>
                </div>

                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Company</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Units</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loadingWaitlist ? (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center py-8">
                              <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                            </TableCell>
                          </TableRow>
                        ) : waitlistEntries.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                              No waitlist entries yet
                            </TableCell>
                          </TableRow>
                        ) : (
                          waitlistEntries.map((entry) => (
                            <TableRow key={entry.id}>
                              <TableCell className="font-medium">{entry.fullName}</TableCell>
                              <TableCell>{entry.companyOrWebsite}</TableCell>
                              <TableCell>
                                <a href={`mailto:${entry.email}`} className="text-primary hover:underline">
                                  {entry.email}
                                </a>
                              </TableCell>
                              <TableCell>
                                <a href={`tel:${entry.phone}`} className="flex items-center gap-1 text-muted-foreground hover:text-foreground">
                                  <Phone className="h-3 w-3" />
                                  {entry.phone}
                                </a>
                              </TableCell>
                              <TableCell>{entry.numberOfUnits}</TableCell>
                              <TableCell>
                                <Badge variant={
                                  entry.status === "converted" ? "default" :
                                  entry.status === "contacted" ? "secondary" :
                                  entry.status === "rejected" ? "destructive" : "outline"
                                }>
                                  {entry.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-muted-foreground text-sm">
                                {entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : '-'}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-1">
                                  {entry.status !== "converted" && (
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="default" size="sm" className="gap-1">
                                          <Plus className="h-3 w-3" />
                                          Create System
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Select Plan Type</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                          onClick={() => createSystemFromWaitlistMutation.mutate({ waitlistId: entry.id, planType: "trial" })}
                                        >
                                          <Badge variant="outline" className="mr-2">Trial</Badge>
                                          Create Trial System
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => createSystemFromWaitlistMutation.mutate({ waitlistId: entry.id, planType: "standard" })}
                                        >
                                          <Badge variant="default" className="mr-2">Standard</Badge>
                                          Create Standard System
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  )}
                                  <Select
                                    value={entry.status}
                                    onValueChange={(value) => updateWaitlistMutation.mutate({ id: entry.id, data: { status: value } })}
                                  >
                                    <SelectTrigger className="w-28 h-8">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending">Pending</SelectItem>
                                      <SelectItem value="contacted">Contacted</SelectItem>
                                      <SelectItem value="converted">Converted</SelectItem>
                                      <SelectItem value="rejected">Rejected</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => deleteWaitlistMutation.mutate(entry.id)}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Packages Tab */}
              <TabsContent value="packages" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Subscription Packages</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Configure subscription packages with module limits and pricing.
                    </p>
                  </div>
                  <Dialog open={showCreatePackageDialog} onOpenChange={setShowCreatePackageDialog}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-create-package">
                        <Plus className="h-4 w-4 mr-2" />
                        Create Package
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Create Subscription Package</DialogTitle>
                        <DialogDescription>
                          Define package limits, enabled modules, and pricing.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="package-name">Package Name</Label>
                            <Input
                              id="package-name"
                              value={newPackage.name}
                              onChange={(e) => setNewPackage({ ...newPackage, name: e.target.value })}
                              placeholder="Starter Plan"
                              data-testid="input-package-name"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="max-units">Max Units</Label>
                            <Input
                              id="max-units"
                              type="number"
                              value={newPackage.maxUnits}
                              onChange={(e) => setNewPackage({ ...newPackage, maxUnits: parseInt(e.target.value) || 10 })}
                              data-testid="input-max-units"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="package-description">Description</Label>
                          <Textarea
                            id="package-description"
                            value={newPackage.description}
                            onChange={(e) => setNewPackage({ ...newPackage, description: e.target.value })}
                            placeholder="Package description..."
                            data-testid="input-package-description"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="monthly-price">Monthly Price (cents)</Label>
                            <Input
                              id="monthly-price"
                              type="number"
                              value={newPackage.monthlyPrice}
                              onChange={(e) => setNewPackage({ ...newPackage, monthlyPrice: parseInt(e.target.value) || 0 })}
                              data-testid="input-monthly-price"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="yearly-price">Yearly Price (cents)</Label>
                            <Input
                              id="yearly-price"
                              type="number"
                              value={newPackage.yearlyPrice}
                              onChange={(e) => setNewPackage({ ...newPackage, yearlyPrice: parseInt(e.target.value) || 0 })}
                              data-testid="input-yearly-price"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Enabled Modules</Label>
                          <div className="grid grid-cols-3 gap-2">
                            {availableModules.map((mod) => (
                              <div key={mod} className="flex items-center space-x-2">
                                <Switch
                                  checked={newPackage.enabledModules.includes(mod)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setNewPackage({ ...newPackage, enabledModules: [...newPackage.enabledModules, mod] });
                                    } else {
                                      setNewPackage({ ...newPackage, enabledModules: newPackage.enabledModules.filter(m => m !== mod) });
                                    }
                                  }}
                                  data-testid={`switch-module-${mod}`}
                                />
                                <Label className="text-sm capitalize">{formatModuleName(mod)}</Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowCreatePackageDialog(false)}>
                          Cancel
                        </Button>
                        <Button
                          onClick={() => createPackageMutation.mutate(newPackage)}
                          disabled={!newPackage.name || createPackageMutation.isPending}
                          data-testid="button-submit-package"
                        >
                          {createPackageMutation.isPending ? "Creating..." : "Create Package"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Max Units</TableHead>
                          <TableHead>Modules</TableHead>
                          <TableHead>Pricing</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loadingPackages ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8">
                              Loading packages...
                            </TableCell>
                          </TableRow>
                        ) : packages.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                              No packages created yet. Click "Create Package" to get started.
                            </TableCell>
                          </TableRow>
                        ) : (
                          packages.map((pkg) => (
                            <TableRow key={pkg.id} data-testid={`row-package-${pkg.id}`}>
                              <TableCell className="font-medium">{pkg.name}</TableCell>
                              <TableCell>{pkg.maxUnits} units</TableCell>
                              <TableCell>
                                <span className="text-sm text-muted-foreground">
                                  {pkg.enabledModules?.length || 0} modules
                                </span>
                              </TableCell>
                              <TableCell className="text-sm">
                                ${(pkg.monthlyPrice / 100).toFixed(2)}/mo
                              </TableCell>
                              <TableCell>
                                <Badge variant={pkg.isActive ? "default" : "secondary"}>
                                  {pkg.isActive ? "Active" : "Inactive"}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => deletePackageMutation.mutate(pkg.id)}
                                  data-testid={`button-delete-package-${pkg.id}`}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Modules Tab */}
              <TabsContent value="modules" className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold">Module Configuration</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Select a system to configure its available modules.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <Card className="md:col-span-1">
                    <CardHeader>
                      <CardTitle className="text-base">Select System</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {systems.map((system) => (
                        <Button
                          key={system.id}
                          variant={selectedSystem?.id === system.id ? "default" : "outline"}
                          className="w-full justify-start"
                          onClick={() => setSelectedSystem(system)}
                          data-testid={`button-select-system-${system.id}`}
                        >
                          <Building2 className="h-4 w-4 mr-2" />
                          {system.name}
                        </Button>
                      ))}
                      {systems.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          No systems available
                        </p>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="md:col-span-2">
                    <CardHeader>
                      <CardTitle className="text-base">
                        {selectedSystem ? `Modules for ${selectedSystem.name}` : 'Modules'}
                      </CardTitle>
                      <CardDescription>
                        Enable or disable modules for this system
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {!selectedSystem ? (
                        <p className="text-sm text-muted-foreground text-center py-8">
                          Select a system to configure modules
                        </p>
                      ) : (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {availableModules.map((moduleName) => (
                            <div 
                              key={moduleName}
                              className="flex items-center justify-between p-3 rounded-lg border"
                            >
                              <Label htmlFor={`module-${moduleName}`} className="capitalize cursor-pointer">
                                {formatModuleName(moduleName)}
                              </Label>
                              <Switch
                                id={`module-${moduleName}`}
                                checked={isModuleEnabled(moduleName)}
                                onCheckedChange={(enabled) => {
                                  toggleModuleMutation.mutate({
                                    systemId: selectedSystem.id,
                                    moduleName,
                                    enabled
                                  });
                                }}
                                data-testid={`switch-module-${moduleName}`}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Users Tab */}
              <TabsContent value="users" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">User Management & Impersonation</h2>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setShowInviteUserDialog(true)} data-testid="button-invite-user">
                      <Plus className="h-4 w-4 mr-2" />
                      Invite User
                    </Button>
                    <Button onClick={() => setShowCreateUserDialog(true)} data-testid="button-create-user">
                      <Plus className="h-4 w-4 mr-2" />
                      Create User
                    </Button>
                  </div>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Search Users</CardTitle>
                    <CardDescription>
                      Search for users by name or email to impersonate them for support purposes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by name or email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                        data-testid="input-search-users"
                      />
                    </div>

                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Organization</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loadingUsers ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8">
                              Loading users...
                            </TableCell>
                          </TableRow>
                        ) : allUsers.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                              No users found
                            </TableCell>
                          </TableRow>
                        ) : (
                          allUsers.map((u) => (
                            <TableRow key={u.id} data-testid={`row-user-${u.id}`}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    {u.avatarUrl && <AvatarImage src={u.avatarUrl} />}
                                    <AvatarFallback>{u.firstName?.charAt(0)}</AvatarFallback>
                                  </Avatar>
                                  <span className="font-medium">{u.firstName} {u.lastName}</span>
                                </div>
                              </TableCell>
                              <TableCell className="text-muted-foreground">{u.email}</TableCell>
                              <TableCell>
                                {u.organizations && u.organizations.length > 0 ? (
                                  <div className="flex flex-col gap-1">
                                    {u.organizations.map((org) => (
                                      <Badge key={org.id} variant="outline" className="w-fit">
                                        {org.organizationName || org.name}
                                      </Badge>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-muted-foreground text-sm">—</span>
                                )}
                              </TableCell>
                              <TableCell>
                                <Badge variant={u.role === 'superadmin' ? 'default' : 'secondary'}>
                                  {u.role}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant={u.status === 'active' ? 'outline' : 'destructive'}>
                                  {u.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                {u.role !== 'superadmin' && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedUser(u);
                                      setShowImpersonateDialog(true);
                                    }}
                                    data-testid={`button-impersonate-${u.id}`}
                                  >
                                    <Eye className="h-4 w-4 mr-2" />
                                    Impersonate
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      {/* Impersonate Dialog */}
      <Dialog open={showImpersonateDialog} onOpenChange={setShowImpersonateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Impersonate User</DialogTitle>
            <DialogDescription>
              You are about to impersonate {selectedUser?.firstName} {selectedUser?.lastName}. 
              This action will be logged for audit purposes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 rounded-lg border bg-muted/50">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  {selectedUser?.avatarUrl && <AvatarImage src={selectedUser.avatarUrl} />}
                  <AvatarFallback>{selectedUser?.firstName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedUser?.firstName} {selectedUser?.lastName}</p>
                  <p className="text-sm text-muted-foreground">{selectedUser?.email}</p>
                  <Badge className="mt-1">{selectedUser?.role}</Badge>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Impersonation *</Label>
              <Textarea
                id="reason"
                value={impersonationReason}
                onChange={(e) => setImpersonationReason(e.target.value)}
                placeholder="Enter the reason for impersonating this user (e.g., Support ticket #12345)"
                rows={3}
                data-testid="input-impersonation-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowImpersonateDialog(false);
              setSelectedUser(null);
              setImpersonationReason("");
            }}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedUser && impersonationReason) {
                  impersonateMutation.mutate({
                    targetUserId: selectedUser.id,
                    reason: impersonationReason
                  });
                }
              }}
              disabled={!impersonationReason || impersonateMutation.isPending}
              data-testid="button-confirm-impersonate"
            >
              {impersonateMutation.isPending ? "Starting..." : "Start Impersonation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modules Dialog */}
      <Dialog open={showModulesDialog} onOpenChange={setShowModulesDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Configure Modules - {selectedSystem?.name}</DialogTitle>
            <DialogDescription>
              Enable or disable modules for this system
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="grid gap-3 sm:grid-cols-2 max-h-[400px] overflow-y-auto">
              {availableModules.map((moduleName) => (
                <div 
                  key={moduleName}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <Label htmlFor={`dialog-module-${moduleName}`} className="capitalize cursor-pointer">
                    {formatModuleName(moduleName)}
                  </Label>
                  <Switch
                    id={`dialog-module-${moduleName}`}
                    checked={isModuleEnabled(moduleName)}
                    onCheckedChange={(enabled) => {
                      if (selectedSystem) {
                        toggleModuleMutation.mutate({
                          systemId: selectedSystem.id,
                          moduleName,
                          enabled
                        });
                      }
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowModulesDialog(false)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create User Dialog */}
      <Dialog open={showCreateUserDialog} onOpenChange={setShowCreateUserDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>
              Create a new user and link them to a system.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="user-system">System</Label>
              <Select
                value={newUser.systemId.toString()}
                onValueChange={(val) => setNewUser({ ...newUser, systemId: parseInt(val) })}
              >
                <SelectTrigger id="user-system" data-testid="select-user-system">
                  <SelectValue placeholder="Select a system" />
                </SelectTrigger>
                <SelectContent>
                  {systems.map((system) => (
                    <SelectItem key={system.id} value={system.id.toString()}>
                      {system.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="user-firstName">First Name</Label>
                <Input
                  id="user-firstName"
                  value={newUser.firstName}
                  onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                  placeholder="John"
                  data-testid="input-user-firstName"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-lastName">Last Name</Label>
                <Input
                  id="user-lastName"
                  value={newUser.lastName}
                  onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                  placeholder="Doe"
                  data-testid="input-user-lastName"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-email">Email</Label>
              <Input
                id="user-email"
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                placeholder="john@example.com"
                data-testid="input-user-email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-password">Password</Label>
              <Input
                id="user-password"
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                placeholder="Enter password"
                data-testid="input-user-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-role">Role</Label>
              <Select
                value={newUser.role}
                onValueChange={(val) => setNewUser({ ...newUser, role: val })}
              >
                <SelectTrigger id="user-role" data-testid="select-user-role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="tenant">Tenant</SelectItem>
                  <SelectItem value="vendor">Vendor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateUserDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createUserMutation.mutate(newUser)}
              disabled={!newUser.systemId || !newUser.email || !newUser.firstName || !newUser.lastName || !newUser.password || createUserMutation.isPending}
              data-testid="button-confirm-create-user"
            >
              {createUserMutation.isPending ? "Creating..." : "Create User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invite User Dialog */}
      <Dialog open={showInviteUserDialog} onOpenChange={(open) => {
        if (!open) resetInviteDialog();
        else setShowInviteUserDialog(true);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Invite User</DialogTitle>
            <DialogDescription>
              {inviteResult 
                ? "Share the invitation link or send it via email."
                : "Create an invitation for a new user."
              }
            </DialogDescription>
          </DialogHeader>
          
          {!inviteResult ? (
            <>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="invite-system">System</Label>
                  <Select
                    value={inviteData.systemId.toString()}
                    onValueChange={(val) => setInviteData({ ...inviteData, systemId: parseInt(val) })}
                  >
                    <SelectTrigger id="invite-system" data-testid="select-invite-system">
                      <SelectValue placeholder="Select a system" />
                    </SelectTrigger>
                    <SelectContent>
                      {systems.map((system) => (
                        <SelectItem key={system.id} value={system.id.toString()}>
                          {system.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invite-email">Email</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    value={inviteData.email}
                    onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                    placeholder="user@example.com"
                    data-testid="input-invite-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invite-role">Role</Label>
                  <Select
                    value={inviteData.role}
                    onValueChange={(val) => setInviteData({ ...inviteData, role: val })}
                  >
                    <SelectTrigger id="invite-role" data-testid="select-invite-role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="owner">Owner</SelectItem>
                      <SelectItem value="tenant">Tenant</SelectItem>
                      <SelectItem value="vendor">Vendor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter className="flex-col sm:flex-row gap-2">
                <Button variant="outline" onClick={resetInviteDialog}>
                  Cancel
                </Button>
                <Button
                  variant="outline"
                  onClick={() => inviteUserMutation.mutate({ ...inviteData, sendEmail: false })}
                  disabled={!inviteData.systemId || !inviteData.email || inviteUserMutation.isPending}
                  data-testid="button-get-invite-link"
                >
                  <LinkIcon className="mr-2 h-4 w-4" />
                  {inviteUserMutation.isPending ? "Creating..." : "Get Link"}
                </Button>
                <Button
                  onClick={() => inviteUserMutation.mutate({ ...inviteData, sendEmail: true })}
                  disabled={!inviteData.systemId || !inviteData.email || inviteUserMutation.isPending}
                  data-testid="button-send-invite-email"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  {inviteUserMutation.isPending ? "Sending..." : "Send Email"}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                <span className="text-sm text-green-700 dark:text-green-300">
                  {inviteResult.emailSent 
                    ? `Invitation email sent to ${inviteData.email}`
                    : "Invite link created successfully"
                  }
                </span>
              </div>
              
              <div className="space-y-2">
                <Label>Invite Link</Label>
                <div className="flex gap-2">
                  <Input
                    value={inviteResult.fullInviteUrl}
                    readOnly
                    className="font-mono text-xs bg-muted"
                    data-testid="input-invite-url"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopyInviteLink}
                    data-testid="button-copy-invite-link"
                  >
                    {copiedInviteLink ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  This link expires in 7 days
                </p>
              </div>

              {!inviteResult.emailSent && (
                <Button
                  className="w-full"
                  onClick={() => {
                    const newInviteData = { ...inviteData, sendEmail: true };
                    setInviteResult(null);
                    inviteUserMutation.mutate(newInviteData);
                  }}
                  disabled={inviteUserMutation.isPending}
                  data-testid="button-send-email-now"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Send Email Now
                </Button>
              )}

              <DialogFooter>
                <Button onClick={resetInviteDialog}>
                  Done
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* System Settings Sheet */}
      <Sheet open={showSystemSettings} onOpenChange={setShowSystemSettings}>
        <SheetContent className="sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>System Settings - {selectedSystem?.name}</SheetTitle>
            <SheetDescription>
              Configure modules, theme, organization details, and billing.
            </SheetDescription>
          </SheetHeader>

          <Tabs defaultValue="general" className="mt-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="modules">Modules</TabsTrigger>
              <TabsTrigger value="organization">Organization</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-system-name">System Name</Label>
                  <Input
                    id="edit-system-name"
                    value={editingSystem.name || ''}
                    onChange={(e) => setEditingSystem({ ...editingSystem, name: e.target.value })}
                    data-testid="input-edit-system-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-default-theme">Default Theme</Label>
                  <Select
                    value={editingSystem.defaultTheme || 'system'}
                    onValueChange={(value) => setEditingSystem({ ...editingSystem, defaultTheme: value })}
                  >
                    <SelectTrigger data-testid="select-default-theme">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="system">System</SelectItem>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-plan-type">Plan Type</Label>
                  <Select
                    value={editingSystem.planType || 'trial'}
                    onValueChange={(value) => setEditingSystem({ ...editingSystem, planType: value })}
                  >
                    <SelectTrigger data-testid="select-edit-plan-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="trial">Trial</SelectItem>
                      <SelectItem value="standard">Standard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-max-properties">Max Properties</Label>
                    <Input
                      id="edit-max-properties"
                      type="number"
                      value={editingSystem.maxProperties || 5}
                      onChange={(e) => setEditingSystem({ ...editingSystem, maxProperties: parseInt(e.target.value) || 5 })}
                      data-testid="input-edit-max-properties"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-max-units">Max Units</Label>
                    <Input
                      id="edit-max-units"
                      type="number"
                      value={editingSystem.maxUnits || 50}
                      onChange={(e) => setEditingSystem({ ...editingSystem, maxUnits: parseInt(e.target.value) || 50 })}
                      data-testid="input-edit-max-units"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-max-users">Max Users</Label>
                    <Input
                      id="edit-max-users"
                      type="number"
                      value={editingSystem.maxUsers || 10}
                      onChange={(e) => setEditingSystem({ ...editingSystem, maxUsers: parseInt(e.target.value) || 10 })}
                      data-testid="input-edit-max-users"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="modules" className="space-y-4 mt-4">
              <div className="grid gap-3 sm:grid-cols-2 max-h-[400px] overflow-y-auto">
                {availableModules.map((moduleName) => (
                  <div 
                    key={moduleName}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <Label htmlFor={`sheet-module-${moduleName}`} className="capitalize cursor-pointer">
                      {formatModuleName(moduleName)}
                    </Label>
                    <Switch
                      id={`sheet-module-${moduleName}`}
                      checked={isModuleEnabled(moduleName)}
                      onCheckedChange={(enabled) => {
                        if (selectedSystem) {
                          toggleModuleMutation.mutate({
                            systemId: selectedSystem.id,
                            moduleName,
                            enabled
                          });
                        }
                      }}
                    />
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="organization" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="org-name">Organization Name</Label>
                  <Input
                    id="org-name"
                    value={editingSystem.organizationName || ''}
                    onChange={(e) => setEditingSystem({ ...editingSystem, organizationName: e.target.value })}
                    placeholder="Acme Properties Inc."
                    data-testid="input-org-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org-address">Address</Label>
                  <Textarea
                    id="org-address"
                    value={editingSystem.organizationAddress || ''}
                    onChange={(e) => setEditingSystem({ ...editingSystem, organizationAddress: e.target.value })}
                    placeholder="123 Main Street, City, State, ZIP"
                    data-testid="input-org-address"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="org-phone">Phone</Label>
                    <Input
                      id="org-phone"
                      value={editingSystem.organizationPhone || ''}
                      onChange={(e) => setEditingSystem({ ...editingSystem, organizationPhone: e.target.value })}
                      placeholder="(555) 123-4567"
                      data-testid="input-org-phone"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="org-email">Email</Label>
                    <Input
                      id="org-email"
                      type="email"
                      value={editingSystem.organizationEmail || ''}
                      onChange={(e) => setEditingSystem({ ...editingSystem, organizationEmail: e.target.value })}
                      placeholder="contact@acme.com"
                      data-testid="input-org-email"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="billing" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="system-package">Subscription Package</Label>
                  <Select
                    value={editingSystem.packageId?.toString() || 'none'}
                    onValueChange={(value) => setEditingSystem({ ...editingSystem, packageId: value === 'none' ? undefined : parseInt(value) })}
                  >
                    <SelectTrigger data-testid="select-system-package">
                      <SelectValue placeholder="Select a package" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No package</SelectItem>
                      {packages.map((pkg) => (
                        <SelectItem key={pkg.id} value={pkg.id.toString()}>
                          {pkg.name} - ${(pkg.monthlyPrice / 100).toFixed(2)}/mo ({pkg.maxUnits} units)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="system-status">Status</Label>
                  <Select
                    value={editingSystem.status || 'active'}
                    onValueChange={(value) => setEditingSystem({ ...editingSystem, status: value })}
                  >
                    <SelectTrigger data-testid="select-system-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {selectedSystem?.createdAt && (
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Created: {new Date(selectedSystem.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setShowSystemSettings(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedSystem) {
                  updateSystemMutation.mutate({
                    id: selectedSystem.id,
                    data: {
                      name: editingSystem.name,
                      planType: editingSystem.planType,
                      status: editingSystem.status,
                      maxProperties: editingSystem.maxProperties,
                      maxUnits: editingSystem.maxUnits,
                      maxUsers: editingSystem.maxUsers,
                      defaultTheme: editingSystem.defaultTheme,
                      organizationName: editingSystem.organizationName,
                      organizationAddress: editingSystem.organizationAddress,
                      organizationPhone: editingSystem.organizationPhone,
                      organizationEmail: editingSystem.organizationEmail,
                      packageId: editingSystem.packageId
                    }
                  });
                  setShowSystemSettings(false);
                }
              }}
              data-testid="button-save-system-settings"
            >
              Save Changes
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
