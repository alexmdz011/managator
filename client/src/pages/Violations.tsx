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
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, AlertTriangle, Calendar, X
} from "lucide-react";
import { useState, useEffect } from "react";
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
import type { Violation, Property, Unit, Tenant } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit';

const VIOLATION_STATUSES = ['Open', 'Resolved'];

const initialFormData = {
  propertyId: 0,
  unitId: null as number | null,
  tenantId: null as number | null,
  title: "",
  description: "",
  dateIssued: new Date().toISOString().split('T')[0],
  status: "Open",
  attachments: [] as string[],
};

export default function Violations() {
  const [location, navigate] = useLocation();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingViolationId, setEditingViolationId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [tenantFilter, setTenantFilter] = useState<number | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [violationToDelete, setViolationToDelete] = useState<number | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: violations = [], isLoading } = useQuery<Violation[]>({
    queryKey: ['/api/violations'],
    queryFn: async () => {
      const res = await fetch('/api/violations', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch violations');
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

  // Handle URL parameters for creating violation with pre-selected tenant
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tenantId = params.get('tenantId');
    const action = params.get('action');
    
    if (action === 'create' && tenantId) {
      const tenant = tenants.find(t => t.id === parseInt(tenantId));
      const property = tenant ? properties.find(p => p.name === tenant.property) : null;
      
      setFormData({
        ...initialFormData,
        tenantId: parseInt(tenantId),
        propertyId: property?.id ?? 0,
      });
      setViewMode('create');
      window.history.replaceState({}, '', location.split('?')[0]);
    } else if (tenantId && !action) {
      setTenantFilter(parseInt(tenantId));
    }
  }, [location, tenants, properties]);

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/violations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create violation');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/violations'] });
      toast({ title: "Violation created successfully" });
      resetForm();
      setViewMode('list');
    },
    onError: () => {
      toast({ title: "Failed to create violation", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/violations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update violation');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/violations'] });
      toast({ title: "Violation updated successfully" });
      resetForm();
      setViewMode('list');
    },
    onError: () => {
      toast({ title: "Failed to update violation", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/violations/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete violation');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/violations'] });
      toast({ title: "Violation deleted successfully" });
      setDeleteDialogOpen(false);
      setViolationToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete violation", variant: "destructive" });
    }
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingViolationId(null);
  };

  const handleEditViolation = (violation: Violation) => {
    setFormData({
      propertyId: violation.propertyId,
      unitId: violation.unitId,
      tenantId: violation.tenantId,
      title: violation.title,
      description: violation.description || "",
      dateIssued: violation.dateIssued,
      status: violation.status,
      attachments: violation.attachments || [],
    });
    setEditingViolationId(violation.id);
    setViewMode('edit');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.propertyId || !formData.title || !formData.dateIssued) {
      toast({ title: "Please fill in required fields", variant: "destructive" });
      return;
    }

    if (editingViolationId) {
      updateMutation.mutate({ id: editingViolationId, data: formData });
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

  const getTenantName = (tenantId: number | null) => {
    if (!tenantId) return '-';
    const tenant = tenants.find(t => t.id === tenantId);
    return tenant?.name || 'Unknown';
  };

  const filteredViolations = violations.filter(violation => {
    const matchesSearch = violation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (violation.description?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === "all" || violation.status === statusFilter;
    const matchesProperty = propertyFilter === "all" || violation.propertyId.toString() === propertyFilter;
    const matchesTenant = !tenantFilter || violation.tenantId === tenantFilter;
    return matchesSearch && matchesStatus && matchesProperty && matchesTenant;
  });

  const getTenantNameById = (id: number) => {
    const tenant = tenants.find(t => t.id === id);
    return tenant?.name || 'Unknown Tenant';
  };

  const clearTenantFilter = () => {
    setTenantFilter(null);
    navigate('/manager/violations');
  };

  const filteredUnits = formData.propertyId 
    ? units.filter(u => u.propertyId === formData.propertyId)
    : [];

  const filteredTenants = formData.propertyId
    ? tenants.filter(t => {
        const property = properties.find(p => p.id === formData.propertyId);
        return property && t.property === property.name;
      })
    : tenants;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Open':
        return <Badge variant="destructive" data-testid={`status-badge-${status}`}>{status}</Badge>;
      case 'Resolved':
        return <Badge variant="default" className="bg-green-500" data-testid={`status-badge-${status}`}>{status}</Badge>;
      default:
        return <Badge variant="secondary" data-testid={`status-badge-${status}`}>{status}</Badge>;
    }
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
                {viewMode === 'create' ? 'New Violation' : 'Edit Violation'}
              </h1>
              <p className="text-muted-foreground">
                {viewMode === 'create' ? 'Record a new property violation' : 'Update violation details'}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Violation Details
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
                        tenantId: null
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
                    <Label htmlFor="tenant">Tenant</Label>
                    <Select
                      value={formData.tenantId ? formData.tenantId.toString() : "none"}
                      onValueChange={(value) => setFormData({ 
                        ...formData, 
                        tenantId: value === "none" ? null : parseInt(value)
                      })}
                      disabled={!formData.propertyId}
                    >
                      <SelectTrigger data-testid="select-tenant">
                        <SelectValue placeholder="Select tenant" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {filteredTenants.map((tenant) => (
                          <SelectItem key={tenant.id} value={tenant.id.toString()}>
                            {tenant.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dateIssued">Date Issued *</Label>
                    <Input
                      id="dateIssued"
                      type="date"
                      value={formData.dateIssued}
                      onChange={(e) => setFormData({ ...formData, dateIssued: e.target.value })}
                      data-testid="input-date-issued"
                    />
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
                        {VIOLATION_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Noise complaint, Lease violation"
                    data-testid="input-title"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed description of the violation..."
                    rows={4}
                    data-testid="input-description"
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
                    {viewMode === 'create' ? 'Create Violation' : 'Save Changes'}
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
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Violations</h1>
            <p className="text-muted-foreground">Track and manage property violations</p>
          </div>
          <Button onClick={() => setViewMode('create')} data-testid="button-new-violation">
            <Plus className="h-4 w-4 mr-2" />
            New Violation
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search violations..."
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
            </div>

            <Tabs value={statusFilter} onValueChange={setStatusFilter} className="mb-4">
              <TabsList>
                <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
                <TabsTrigger value="Open" data-testid="tab-open">Open</TabsTrigger>
                <TabsTrigger value="Resolved" data-testid="tab-resolved">Resolved</TabsTrigger>
              </TabsList>
            </Tabs>

            {isLoading ? (
              <div className="text-center py-8">Loading violations...</div>
            ) : filteredViolations.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No violations found</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Property</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Tenant</TableHead>
                      <TableHead>Date Issued</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[70px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredViolations.map((violation) => (
                      <TableRow key={violation.id} data-testid={`row-violation-${violation.id}`}>
                        <TableCell className="font-medium" data-testid={`text-title-${violation.id}`}>
                          {violation.title}
                        </TableCell>
                        <TableCell data-testid={`text-property-${violation.id}`}>
                          {getPropertyName(violation.propertyId)}
                        </TableCell>
                        <TableCell data-testid={`text-unit-${violation.id}`}>
                          {getUnitLabel(violation.unitId)}
                        </TableCell>
                        <TableCell data-testid={`text-tenant-${violation.id}`}>
                          {getTenantName(violation.tenantId)}
                        </TableCell>
                        <TableCell data-testid={`text-date-${violation.id}`}>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {violation.dateIssued}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(violation.status)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-menu-${violation.id}`}>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem 
                                onClick={() => handleEditViolation(violation)}
                                data-testid={`button-edit-${violation.id}`}
                              >
                                <Edit2 className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => {
                                  setViolationToDelete(violation.id);
                                  setDeleteDialogOpen(true);
                                }}
                                data-testid={`button-delete-${violation.id}`}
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
              <DialogTitle>Delete Violation</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this violation? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} data-testid="button-cancel-delete">
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => violationToDelete && deleteMutation.mutate(violationToDelete)}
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
