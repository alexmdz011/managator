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
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, MessageSquareWarning, X
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import type { Complaint, Property, Unit, Tenant } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit';

const COMPLAINT_CATEGORIES = ['Noise', 'Neighbor', 'Maintenance', 'Billing', 'Other'];
const COMPLAINT_PRIORITIES = ['Low', 'Normal', 'High'];
const COMPLAINT_STATUSES = ['New', 'In Progress', 'Resolved'];

const initialFormData = {
  tenantId: 0,
  propertyId: 0,
  unitId: null as number | null,
  category: "Other",
  description: "",
  priority: "Normal",
  status: "New",
  internalNotes: "",
  attachments: [] as string[],
};

export default function Complaints() {
  const [location, navigate] = useLocation();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingComplaintId, setEditingComplaintId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [tenantFilter, setTenantFilter] = useState<number | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [complaintToDelete, setComplaintToDelete] = useState<number | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleViewComplaint = useCallback((complaint: Complaint) => {
    setEditingComplaintId(complaint.id);
    setFormData({
      tenantId: complaint.tenantId || 0,
      propertyId: complaint.propertyId || 0,
      unitId: complaint.unitId || null,
      category: complaint.category || "Other",
      description: complaint.description || "",
      priority: complaint.priority || "Normal",
      status: complaint.status || "New",
      internalNotes: complaint.internalNotes || "",
      attachments: complaint.attachments || [],
    });
    setViewMode('edit');
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tenantId = params.get('tenantId');
    if (tenantId) {
      setTenantFilter(parseInt(tenantId));
    }
  }, [location]);

  const { data: complaints = [], isLoading } = useQuery<Complaint[]>({
    queryKey: ['/api/complaints'],
    queryFn: async () => {
      const res = await fetch('/api/complaints', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch complaints');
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

  const { data: tenants = [] } = useQuery<Tenant[]>({
    queryKey: ['/api/tenants'],
    queryFn: async () => {
      const res = await fetch('/api/tenants', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch tenants');
      return res.json();
    }
  });

  // Handle action=view&id=X URL parameters from dashboard
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const id = params.get('id');
    
    if (action === 'view' && id && complaints.length > 0) {
      const complaint = complaints.find(c => c.id === parseInt(id));
      if (complaint) {
        handleViewComplaint(complaint);
        // Clear the URL params after handling
        window.history.replaceState({}, '', '/manager/complaints');
      }
    }
  }, [location, complaints, handleViewComplaint]);

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create complaint');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/complaints'] });
      toast({ title: "Complaint created successfully" });
      resetForm();
      setViewMode('list');
    },
    onError: () => {
      toast({ title: "Failed to create complaint", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/complaints/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update complaint');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/complaints'] });
      toast({ title: "Complaint updated successfully" });
      resetForm();
      setViewMode('list');
    },
    onError: () => {
      toast({ title: "Failed to update complaint", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/complaints/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete complaint');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/complaints'] });
      toast({ title: "Complaint deleted successfully" });
      setDeleteDialogOpen(false);
      setComplaintToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete complaint", variant: "destructive" });
    }
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingComplaintId(null);
  };

  const handleEditComplaint = (complaint: Complaint) => {
    setFormData({
      tenantId: complaint.tenantId,
      propertyId: complaint.propertyId,
      unitId: complaint.unitId,
      category: complaint.category,
      description: complaint.description,
      priority: complaint.priority,
      status: complaint.status,
      internalNotes: complaint.internalNotes || "",
      attachments: complaint.attachments || [],
    });
    setEditingComplaintId(complaint.id);
    setViewMode('edit');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tenantId || !formData.propertyId || !formData.description) {
      toast({ title: "Please fill in required fields", variant: "destructive" });
      return;
    }

    if (editingComplaintId) {
      updateMutation.mutate({ id: editingComplaintId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const getPropertyName = (propertyId: number) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || 'Unknown';
  };

  const getUnitLabel = (unitId: number | null) => {
    if (!unitId) return '-';
    const unit = units.find(u => u.id === unitId);
    return unit?.number || 'Unknown';
  };

  const getTenantName = (tenantId: number) => {
    const tenant = tenants.find(t => t.id === tenantId);
    return tenant?.name || 'Unknown';
  };

  const filteredComplaints = complaints.filter(complaint => {
    const matchesSearch = complaint.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      complaint.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || complaint.status === statusFilter;
    const matchesProperty = propertyFilter === "all" || complaint.propertyId.toString() === propertyFilter;
    const matchesCategory = categoryFilter === "all" || complaint.category === categoryFilter;
    const matchesTenant = !tenantFilter || complaint.tenantId === tenantFilter;
    return matchesSearch && matchesStatus && matchesProperty && matchesCategory && matchesTenant;
  });

  const getTenantNameById = (id: number) => {
    const tenant = tenants.find(t => t.id === id);
    return tenant?.name || 'Unknown Tenant';
  };

  const clearTenantFilter = () => {
    setTenantFilter(null);
    navigate('/manager/complaints');
  };

  const filteredUnits = formData.propertyId 
    ? units.filter(u => u.propertyId === formData.propertyId)
    : [];

  const filteredTenants = formData.propertyId
    ? tenants.filter(t => t.property === properties.find(p => p.id === formData.propertyId)?.name)
    : [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'New':
        return <Badge variant="default" data-testid={`status-badge-${status}`}>{status}</Badge>;
      case 'In Progress':
        return <Badge variant="secondary" className="bg-yellow-500 text-white" data-testid={`status-badge-${status}`}>{status}</Badge>;
      case 'Resolved':
        return <Badge variant="default" className="bg-green-500" data-testid={`status-badge-${status}`}>{status}</Badge>;
      default:
        return <Badge variant="secondary" data-testid={`status-badge-${status}`}>{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High':
        return <Badge variant="destructive" data-testid={`priority-badge-${priority}`}>{priority}</Badge>;
      case 'Normal':
        return <Badge variant="secondary" data-testid={`priority-badge-${priority}`}>{priority}</Badge>;
      case 'Low':
        return <Badge variant="outline" data-testid={`priority-badge-${priority}`}>{priority}</Badge>;
      default:
        return <Badge variant="secondary" data-testid={`priority-badge-${priority}`}>{priority}</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      'Noise': 'bg-purple-500',
      'Neighbor': 'bg-blue-500',
      'Maintenance': 'bg-orange-500',
      'Billing': 'bg-green-500',
      'Other': 'bg-gray-500',
    };
    return <Badge className={`${colors[category] || 'bg-gray-500'} text-white`} data-testid={`category-badge-${category}`}>{category}</Badge>;
  };

  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                resetForm();
                setViewMode('list');
              }}
              data-testid="button-back"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold" data-testid="text-page-title">
                {viewMode === 'create' ? 'New Complaint' : 'Edit Complaint'}
              </h1>
              <p className="text-muted-foreground">
                {viewMode === 'create' ? 'Record a new tenant complaint' : 'Update complaint details'}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquareWarning className="h-5 w-5" />
                Complaint Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="property">Property *</Label>
                    <Select
                      value={formData.propertyId ? formData.propertyId.toString() : "none"}
                      onValueChange={(value) => setFormData({ 
                        ...formData, 
                        propertyId: value === "none" ? 0 : parseInt(value),
                        unitId: null,
                        tenantId: 0
                      })}
                    >
                      <SelectTrigger data-testid="select-property">
                        <SelectValue placeholder="Select property" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Select property</SelectItem>
                        {properties.map((property) => (
                          <SelectItem key={property.id} value={property.id.toString()}>
                            {property.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tenant">Tenant *</Label>
                    <Select
                      value={formData.tenantId ? formData.tenantId.toString() : "none"}
                      onValueChange={(value) => setFormData({ 
                        ...formData, 
                        tenantId: value === "none" ? 0 : parseInt(value)
                      })}
                      disabled={!formData.propertyId}
                    >
                      <SelectTrigger data-testid="select-tenant">
                        <SelectValue placeholder="Select tenant" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Select tenant</SelectItem>
                        {filteredTenants.map((tenant) => (
                          <SelectItem key={tenant.id} value={tenant.id.toString()}>
                            {tenant.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="unit">Unit</Label>
                    <Select
                      value={formData.unitId ? formData.unitId.toString() : "none"}
                      onValueChange={(value) => setFormData({ 
                        ...formData, 
                        unitId: value === "none" ? null : parseInt(value)
                      })}
                      disabled={!formData.propertyId}
                    >
                      <SelectTrigger data-testid="select-unit">
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {filteredUnits.map((unit) => (
                          <SelectItem key={unit.id} value={unit.id.toString()}>
                            {unit.number}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {COMPLAINT_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value) => setFormData({ ...formData, priority: value })}
                    >
                      <SelectTrigger data-testid="select-priority">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        {COMPLAINT_PRIORITIES.map((priority) => (
                          <SelectItem key={priority} value={priority}>
                            {priority}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger data-testid="select-status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {COMPLAINT_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed description of the complaint..."
                    rows={4}
                    data-testid="input-description"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="internalNotes">Internal Notes</Label>
                  <Textarea
                    id="internalNotes"
                    value={formData.internalNotes}
                    onChange={(e) => setFormData({ ...formData, internalNotes: e.target.value })}
                    placeholder="Notes for internal use only (not visible to tenant)..."
                    rows={3}
                    data-testid="input-internal-notes"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      resetForm();
                      setViewMode('list');
                    }}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid="button-save"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {viewMode === 'create' ? 'Create Complaint' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Complaints</h1>
            <p className="text-muted-foreground">Track and manage tenant complaints</p>
          </div>
          <Button onClick={() => setViewMode('create')} data-testid="button-new-complaint">
            <Plus className="h-4 w-4 mr-2" />
            New Complaint
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search complaints..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              <Select
                value={propertyFilter}
                onValueChange={setPropertyFilter}
              >
                <SelectTrigger className="w-[200px]" data-testid="select-filter-property">
                  <SelectValue placeholder="All Properties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Properties</SelectItem>
                  {properties.map((property) => (
                    <SelectItem key={property.id} value={property.id.toString()}>
                      {property.name}
                    </SelectItem>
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
              <Select
                value={categoryFilter}
                onValueChange={setCategoryFilter}
              >
                <SelectTrigger className="w-[150px]" data-testid="select-filter-category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {COMPLAINT_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Tabs value={statusFilter} onValueChange={setStatusFilter} className="mb-4">
              <TabsList>
                <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
                <TabsTrigger value="New" data-testid="tab-new">New</TabsTrigger>
                <TabsTrigger value="In Progress" data-testid="tab-in-progress">In Progress</TabsTrigger>
                <TabsTrigger value="Resolved" data-testid="tab-resolved">Resolved</TabsTrigger>
              </TabsList>
            </Tabs>

            {isLoading ? (
              <div className="text-center py-8">Loading complaints...</div>
            ) : filteredComplaints.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquareWarning className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No complaints found</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tenant</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Property</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[70px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredComplaints.map((complaint) => (
                      <TableRow key={complaint.id} data-testid={`row-complaint-${complaint.id}`}>
                        <TableCell className="font-medium" data-testid={`text-tenant-${complaint.id}`}>
                          {getTenantName(complaint.tenantId)}
                        </TableCell>
                        <TableCell data-testid={`text-category-${complaint.id}`}>
                          {getCategoryBadge(complaint.category)}
                        </TableCell>
                        <TableCell data-testid={`text-property-${complaint.id}`}>
                          {getPropertyName(complaint.propertyId)}
                        </TableCell>
                        <TableCell data-testid={`text-unit-${complaint.id}`}>
                          {getUnitLabel(complaint.unitId)}
                        </TableCell>
                        <TableCell>{getPriorityBadge(complaint.priority)}</TableCell>
                        <TableCell>{getStatusBadge(complaint.status)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-menu-${complaint.id}`}>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem 
                                onClick={() => handleEditComplaint(complaint)}
                                data-testid={`button-edit-${complaint.id}`}
                              >
                                <Edit2 className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => {
                                  setComplaintToDelete(complaint.id);
                                  setDeleteDialogOpen(true);
                                }}
                                data-testid={`button-delete-${complaint.id}`}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Complaint</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this complaint? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} data-testid="button-cancel-delete">
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => complaintToDelete && deleteMutation.mutate(complaintToDelete)}
                disabled={deleteMutation.isPending}
                data-testid="button-confirm-delete"
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
