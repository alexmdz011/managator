import { useLocation } from "wouter";
import Layout from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { 
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, Calendar, X
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { MaintenanceRequest, Property, Unit, Vendor } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit';

const statusOptions = ["New", "Assigned", "Scheduled", "Closed"];
const priorityOptions = ["Low", "Medium", "High", "Emergency"];

const initialFormData = {
  requestId: "",
  title: "",
  description: "",
  property: "",
  propertyId: null as number | null,
  unit: "",
  unitId: null as number | null,
  priority: "Medium",
  status: "New",
  requestedBy: "",
  requestedById: null as number | null,
  assignedVendorId: null as number | null,
  scheduledDate: "",
  assignmentNotes: "",
  date: new Date().toISOString().split('T')[0],
  completedDate: "",
  cost: null as number | null,
};

export default function Maintenance() {
  const [location, navigate] = useLocation();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingRequestId, setEditingRequestId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [tenantFilter, setTenantFilter] = useState<number | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [requestToDelete, setRequestToDelete] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>("all");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Parse URL parameters for filtering and creating
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tenantId = params.get('tenantId');
    if (tenantId) {
      setTenantFilter(parseInt(tenantId));
    }
    
    // Handle action=create with optional propertyId and unitId
    if (params.get('action') === 'create') {
      const propertyIdFromUrl = params.get('propertyId');
      const unitIdFromUrl = params.get('unitId');
      setFormData({
        ...initialFormData,
        propertyId: propertyIdFromUrl ? parseInt(propertyIdFromUrl) : null,
        unitId: unitIdFromUrl ? parseInt(unitIdFromUrl) : null,
      });
      setViewMode('create');
      window.history.replaceState({}, '', location.split('?')[0]);
    }
  }, [location]);

  const { data: maintenanceRequests = [], isLoading: requestsLoading } = useQuery<MaintenanceRequest[]>({
    queryKey: ['/api/maintenance'],
    queryFn: async () => {
      const res = await fetch('/api/maintenance', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch maintenance requests');
      return res.json();
    }
  });

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ['/api/properties'],
    queryFn: async () => {
      const res = await fetch('/api/properties', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch properties');
      return res.json();
    }
  });

  const { data: units = [] } = useQuery<Unit[]>({
    queryKey: ['/api/units'],
    queryFn: async () => {
      const res = await fetch('/api/units', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch units');
      return res.json();
    }
  });

  const { data: vendors = [] } = useQuery<Vendor[]>({
    queryKey: ['/api/vendors'],
    queryFn: async () => {
      const res = await fetch('/api/vendors', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch vendors');
      return res.json();
    }
  });

  // Handle action=view&id=X URL parameters from dashboard
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const id = params.get('id');
    
    if (action === 'view' && id && maintenanceRequests.length > 0) {
      const request = maintenanceRequests.find(m => m.id === parseInt(id));
      if (request) {
        setFormData({
          requestId: request.requestId,
          title: request.title,
          description: request.description || "",
          property: request.property,
          propertyId: request.propertyId,
          unit: request.unit,
          unitId: request.unitId,
          priority: request.priority,
          status: request.status,
          requestedBy: request.requestedBy || "",
          requestedById: request.requestedById || null,
          assignedVendorId: request.assignedVendorId || null,
          scheduledDate: request.scheduledDate || "",
          assignmentNotes: request.assignmentNotes || "",
          date: request.date,
          completedDate: request.completedDate || "",
          cost: request.cost || null,
        });
        setEditingRequestId(request.id);
        setViewMode('edit');
        // Clear the URL params after handling
        window.history.replaceState({}, '', '/manager/maintenance');
      }
    }
  }, [maintenanceRequests]);

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...data,
          propertyId: data.propertyId || null,
          unitId: data.unitId || null,
          assignedVendorId: data.assignedVendorId || null,
          cost: data.cost || null,
        })
      });
      if (!res.ok) throw new Error('Failed to create request');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/maintenance'] });
      toast({ title: "Maintenance request created successfully" });
      setViewMode('list');
      setFormData(initialFormData);
    },
    onError: () => {
      toast({ title: "Failed to create request", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/maintenance/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update request');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/maintenance'] });
      toast({ title: "Maintenance request updated" });
      setViewMode('list');
      setFormData(initialFormData);
      setEditingRequestId(null);
    },
    onError: () => {
      toast({ title: "Failed to update request", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/maintenance/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete request');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/maintenance'] });
      toast({ title: "Request deleted successfully" });
      setDeleteDialogOpen(false);
      setRequestToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete request", variant: "destructive" });
    }
  });

  const { data: tenants = [] } = useQuery<{id: number; userId: number | null; name: string}[]>({
    queryKey: ['/api/tenants'],
    queryFn: async () => {
      const res = await fetch('/api/tenants', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch tenants');
      return res.json();
    }
  });

  const filteredRequests = maintenanceRequests.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (r.requestId?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPriority = priorityFilter === "all" || r.priority === priorityFilter;
    const matchesProperty = propertyFilter === "all" || r.propertyId?.toString() === propertyFilter;
    const matchesTab = activeTab === "all" || r.status === activeTab;
    // Filter by tenant if set - match by requestedById (userId of tenant)
    const matchesTenant = !tenantFilter || (() => {
      const tenant = tenants.find(t => t.id === tenantFilter);
      return tenant?.userId === r.requestedById;
    })();
    return matchesSearch && matchesPriority && matchesProperty && matchesTab && matchesTenant;
  });

  const getTenantNameById = (tenantId: number) => {
    const tenant = tenants.find(t => t.id === tenantId);
    return tenant?.name || 'Unknown Tenant';
  };

  const clearTenantFilter = () => {
    setTenantFilter(null);
    navigate('/manager/maintenance');
  };

  const getPropertyName = (propertyId: number | null) => {
    if (!propertyId) return "-";
    const property = properties.find(p => p.id === propertyId);
    return property?.name || "-";
  };

  const getVendorName = (vendorId: number | null) => {
    if (!vendorId) return "-";
    const vendor = vendors.find(v => v.id === vendorId);
    return vendor?.companyName || "-";
  };

  const filteredUnits = formData.propertyId 
    ? units.filter(u => u.propertyId === formData.propertyId) 
    : [];

  const generateRequestId = () => {
    const prefix = "MR";
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${timestamp}${random}`;
  };

  const handleCreateNew = () => {
    setFormData({
      ...initialFormData,
      requestId: generateRequestId(),
      date: new Date().toISOString().split('T')[0],
    });
    setEditingRequestId(null);
    setViewMode('create');
  };

  const handleEdit = (request: MaintenanceRequest) => {
    setFormData({
      requestId: request.requestId,
      title: request.title,
      description: request.description || "",
      property: request.property,
      propertyId: request.propertyId,
      unit: request.unit,
      unitId: request.unitId,
      priority: request.priority,
      status: request.status,
      requestedBy: request.requestedBy,
      requestedById: request.requestedById,
      assignedVendorId: request.assignedVendorId,
      scheduledDate: request.scheduledDate || "",
      assignmentNotes: request.assignmentNotes || "",
      date: request.date,
      completedDate: request.completedDate || "",
      cost: request.cost,
    });
    setEditingRequestId(request.id);
    setViewMode('edit');
  };

  const handleSave = () => {
    if (!formData.title || !formData.property || !formData.unit) {
      toast({ title: "Title, property, and unit are required", variant: "destructive" });
      return;
    }
    if (viewMode === 'edit' && editingRequestId) {
      updateMutation.mutate({ id: editingRequestId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setFormData(initialFormData);
    setEditingRequestId(null);
  };

  const handleStatusChange = (request: MaintenanceRequest, newStatus: string) => {
    const updateData: any = { status: newStatus };
    if (newStatus === "Closed") {
      updateData.completedDate = new Date().toISOString().split('T')[0];
    }
    updateMutation.mutate({ id: request.id, data: updateData });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Emergency": return "destructive";
      case "High": return "destructive";
      case "Medium": return "default";
      case "Low": return "secondary";
      default: return "secondary";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "New": return "default";
      case "Assigned": return "secondary";
      case "Scheduled": return "outline";
      case "Closed": return "secondary";
      default: return "secondary";
    }
  };

  const countByStatus = (status: string) => {
    return maintenanceRequests.filter(r => r.status === status).length;
  };

  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto space-y-6 pb-10">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleCancel} data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {viewMode === 'create' ? "Create Maintenance Request" : "Edit Request"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {formData.requestId && `Request ID: ${formData.requestId}`}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Request Details</CardTitle>
              <CardDescription>Enter the maintenance request information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input 
                    id="title" 
                    data-testid="input-title"
                    value={formData.title} 
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Leaking faucet in bathroom" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property">Property *</Label>
                  <Select 
                    value={formData.propertyId?.toString() || ""} 
                    onValueChange={(value) => {
                      const prop = properties.find(p => p.id === parseInt(value));
                      setFormData({
                        ...formData, 
                        propertyId: parseInt(value), 
                        property: prop?.name || "",
                        unitId: null,
                        unit: ""
                      });
                    }}
                  >
                    <SelectTrigger data-testid="select-property">
                      <SelectValue placeholder="Select property" />
                    </SelectTrigger>
                    <SelectContent>
                      {properties.map(p => (
                        <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit *</Label>
                  <Select 
                    value={formData.unitId?.toString() || ""} 
                    onValueChange={(value) => {
                      const u = units.find(unit => unit.id === parseInt(value));
                      setFormData({
                        ...formData, 
                        unitId: parseInt(value),
                        unit: u?.number || ""
                      });
                    }}
                    disabled={!formData.propertyId}
                  >
                    <SelectTrigger data-testid="select-unit">
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredUnits.map(u => (
                        <SelectItem key={u.id} value={u.id.toString()}>{u.number}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select 
                    value={formData.priority} 
                    onValueChange={(value) => setFormData({...formData, priority: value})}
                  >
                    <SelectTrigger data-testid="select-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priorityOptions.map(p => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(value) => setFormData({...formData, status: value})}
                  >
                    <SelectTrigger data-testid="select-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="requestedBy">Requested By</Label>
                  <Input 
                    id="requestedBy" 
                    data-testid="input-requested-by"
                    value={formData.requestedBy} 
                    onChange={(e) => setFormData({...formData, requestedBy: e.target.value})}
                    placeholder="e.g. Tenant name or Manager" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Request Date</Label>
                  <Input 
                    id="date" 
                    type="date"
                    data-testid="input-date"
                    value={formData.date} 
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  id="description"
                  data-testid="textarea-description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe the issue in detail..."
                  className="min-h-[100px]"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Assignment</CardTitle>
              <CardDescription>Assign a vendor and schedule the work.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="assignedVendor">Assigned Vendor</Label>
                  <Select 
                    value={formData.assignedVendorId?.toString() || "unassigned"} 
                    onValueChange={(value) => setFormData({...formData, assignedVendorId: value === "unassigned" ? null : parseInt(value)})}
                  >
                    <SelectTrigger data-testid="select-vendor">
                      <SelectValue placeholder="Select vendor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {vendors.filter(v => v.status === "Active").map(v => (
                        <SelectItem key={v.id} value={v.id.toString()}>
                          {v.companyName} {v.isInternal && "(Internal)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scheduledDate">Scheduled Date</Label>
                  <Input 
                    id="scheduledDate" 
                    type="date"
                    data-testid="input-scheduled-date"
                    value={formData.scheduledDate} 
                    onChange={(e) => setFormData({...formData, scheduledDate: e.target.value})}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="assignmentNotes">Assignment Notes</Label>
                  <Textarea 
                    id="assignmentNotes"
                    data-testid="textarea-assignment-notes"
                    value={formData.assignmentNotes}
                    onChange={(e) => setFormData({...formData, assignmentNotes: e.target.value})}
                    placeholder="Notes for the vendor..."
                    className="min-h-[60px]"
                  />
                </div>
              </div>

              {formData.status === "Closed" && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="completedDate">Completed Date</Label>
                    <Input 
                      id="completedDate" 
                      type="date"
                      data-testid="input-completed-date"
                      value={formData.completedDate} 
                      onChange={(e) => setFormData({...formData, completedDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cost">Cost ($)</Label>
                    <Input 
                      id="cost" 
                      type="number"
                      data-testid="input-cost"
                      value={formData.cost || ""} 
                      onChange={(e) => setFormData({...formData, cost: e.target.value ? parseInt(e.target.value) : null})}
                      placeholder="0"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
            
          <div className="flex items-center justify-end gap-4 pt-4">
            <Button variant="outline" onClick={handleCancel} data-testid="button-cancel">Cancel</Button>
            <Button 
              onClick={handleSave} 
              className="min-w-[120px]"
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save"
            >
              <Save className="mr-2 h-4 w-4" /> 
              {viewMode === 'create' ? "Create Request" : "Save Changes"}
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Maintenance</h1>
            <p className="text-muted-foreground">Manage maintenance requests and work orders</p>
          </div>
          <Button onClick={handleCreateNew} data-testid="button-add-request">
            <Plus className="mr-2 h-4 w-4" /> New Request
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all" data-testid="tab-all">
              All ({maintenanceRequests.length})
            </TabsTrigger>
            <TabsTrigger value="New" data-testid="tab-new">
              New ({countByStatus("New")})
            </TabsTrigger>
            <TabsTrigger value="Assigned" data-testid="tab-assigned">
              Assigned ({countByStatus("Assigned")})
            </TabsTrigger>
            <TabsTrigger value="Scheduled" data-testid="tab-scheduled">
              Scheduled ({countByStatus("Scheduled")})
            </TabsTrigger>
            <TabsTrigger value="Closed" data-testid="tab-closed">
              Closed ({countByStatus("Closed")})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Search requests..." 
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>
          <Select value={propertyFilter} onValueChange={setPropertyFilter}>
            <SelectTrigger className="w-[200px]" data-testid="filter-property">
              <SelectValue placeholder="All Properties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Properties</SelectItem>
              {properties.map(p => (
                <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[150px]" data-testid="filter-priority">
              <SelectValue placeholder="All Priorities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              {priorityOptions.map(p => (
                <SelectItem key={p} value={p}>{p}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {tenantFilter && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Tenant: {getTenantNameById(tenantFilter)}
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-4 w-4 p-0 ml-1"
                onClick={clearTenantFilter}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
        </div>

        <Card>
          <CardContent className="p-0">
            {requestsLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading...</div>
            ) : filteredRequests.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                {maintenanceRequests.length === 0 ? "No maintenance requests yet." : "No requests match your filters."}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead className="w-[70px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id} data-testid={`row-request-${request.id}`}>
                      <TableCell className="font-mono text-xs">{request.requestId}</TableCell>
                      <TableCell className="font-medium">{request.title}</TableCell>
                      <TableCell>{getPropertyName(request.propertyId)}</TableCell>
                      <TableCell>
                        <Badge variant={getPriorityColor(request.priority) as any}>
                          {request.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(request.status) as any}>
                          {request.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{getVendorName(request.assignedVendorId)}</TableCell>
                      <TableCell>
                        {request.scheduledDate ? (
                          <span className="flex items-center gap-1 text-sm">
                            <Calendar className="h-3 w-3" />
                            {request.scheduledDate}
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${request.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(request)}>
                              <Edit2 className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            {request.status !== "Closed" && (
                              <>
                                {request.status === "New" && (
                                  <DropdownMenuItem onClick={() => handleStatusChange(request, "Assigned")}>
                                    Mark as Assigned
                                  </DropdownMenuItem>
                                )}
                                {request.status === "Assigned" && (
                                  <DropdownMenuItem onClick={() => handleStatusChange(request, "Scheduled")}>
                                    Mark as Scheduled
                                  </DropdownMenuItem>
                                )}
                                {request.status === "Scheduled" && (
                                  <DropdownMenuItem onClick={() => handleStatusChange(request, "Closed")}>
                                    Mark as Closed
                                  </DropdownMenuItem>
                                )}
                              </>
                            )}
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => {
                                setRequestToDelete(request.id);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this maintenance request? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => requestToDelete && deleteMutation.mutate(requestToDelete)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
