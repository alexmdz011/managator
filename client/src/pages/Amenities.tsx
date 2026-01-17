import Layout from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import { 
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, Download, Upload
} from "lucide-react";
import { ImportExportButtons } from "@/components/ImportExportButtons";
import { useState } from "react";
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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Amenity, Property } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit';

const initialFormData = {
  propertyId: 0,
  name: "",
  requiresBooking: false,
  isPaid: false,
  location: "",
  openHours: "",
  rules: "",
  notes: "",
  status: "active",
  showInTenantPortal: true,
};

export default function Amenities() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingAmenityId, setEditingAmenityId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [formData, setFormData] = useState(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [amenityToDelete, setAmenityToDelete] = useState<number | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: amenities = [], isLoading: amenitiesLoading } = useQuery<Amenity[]>({
    queryKey: ['/api/amenities'],
    queryFn: async () => {
      const res = await fetch('/api/amenities', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch amenities');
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

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/amenities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create amenity');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/amenities'] });
      toast({ title: "Amenity created successfully" });
      setViewMode('list');
      setFormData(initialFormData);
    },
    onError: () => {
      toast({ title: "Failed to create amenity", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/amenities/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update amenity');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/amenities'] });
      toast({ title: "Amenity updated successfully" });
      setViewMode('list');
      setFormData(initialFormData);
      setEditingAmenityId(null);
    },
    onError: () => {
      toast({ title: "Failed to update amenity", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/amenities/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete amenity');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/amenities'] });
      toast({ title: "Amenity deleted successfully" });
      setDeleteDialogOpen(false);
      setAmenityToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete amenity", variant: "destructive" });
    }
  });

  const filteredAmenities = amenities.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || a.status === statusFilter;
    const matchesProperty = propertyFilter === "all" || a.propertyId.toString() === propertyFilter;
    return matchesSearch && matchesStatus && matchesProperty;
  });

  const getPropertyName = (propertyId: number) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || "Unknown Property";
  };

  const handleCreateNew = () => {
    setFormData(initialFormData);
    setEditingAmenityId(null);
    setViewMode('create');
  };

  const handleEdit = (amenity: Amenity) => {
    setFormData({
      propertyId: amenity.propertyId,
      name: amenity.name,
      requiresBooking: amenity.requiresBooking || false,
      isPaid: amenity.isPaid || false,
      location: amenity.location || "",
      openHours: amenity.openHours || "",
      rules: amenity.rules || "",
      notes: amenity.notes || "",
      status: amenity.status,
      showInTenantPortal: amenity.showInTenantPortal ?? true,
    });
    setEditingAmenityId(amenity.id);
    setViewMode('edit');
  };

  const handleSave = () => {
    if (!formData.name || !formData.propertyId) {
      toast({ title: "Name and Property are required", variant: "destructive" });
      return;
    }
    if (viewMode === 'edit' && editingAmenityId) {
      updateMutation.mutate({ id: editingAmenityId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setFormData(initialFormData);
    setEditingAmenityId(null);
  };

  const handleToggleStatus = (amenity: Amenity) => {
    const newStatus = amenity.status === "active" ? "inactive" : "active";
    updateMutation.mutate({ id: amenity.id, data: { status: newStatus } });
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
                {viewMode === 'create' ? "Add New Amenity" : "Edit Amenity"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {viewMode === 'create' ? "Enter the details for the new amenity." : "Update amenity information."}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Amenity Details</CardTitle>
              <CardDescription>Configure the amenity settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Amenity Name *</Label>
                  <Input 
                    id="name" 
                    data-testid="input-amenity-name"
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Swimming Pool" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property">Property *</Label>
                  <Select 
                    value={formData.propertyId ? formData.propertyId.toString() : ""} 
                    onValueChange={(value) => setFormData({...formData, propertyId: parseInt(value)})}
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
                  {properties.length === 0 && (
                    <p className="text-xs text-muted-foreground">No properties available. Create a property first.</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input 
                    id="location" 
                    data-testid="input-location"
                    value={formData.location} 
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    placeholder="e.g. Building A, Ground Floor" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="openHours">Open Hours</Label>
                  <Input 
                    id="openHours" 
                    data-testid="input-open-hours"
                    value={formData.openHours} 
                    onChange={(e) => setFormData({...formData, openHours: e.target.value})}
                    placeholder="e.g. 6 AM - 10 PM" 
                  />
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
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="requiresBooking">Requires Booking</Label>
                    <p className="text-xs text-muted-foreground">Tenants must book in advance</p>
                  </div>
                  <Switch 
                    id="requiresBooking" 
                    data-testid="switch-requires-booking"
                    checked={formData.requiresBooking}
                    onCheckedChange={(checked) => setFormData({...formData, requiresBooking: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="isPaid">Paid Amenity</Label>
                    <p className="text-xs text-muted-foreground">Usage incurs additional charges</p>
                  </div>
                  <Switch 
                    id="isPaid" 
                    data-testid="switch-is-paid"
                    checked={formData.isPaid}
                    onCheckedChange={(checked) => setFormData({...formData, isPaid: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="showInTenantPortal">Show in Tenant Portal</Label>
                    <p className="text-xs text-muted-foreground">Visible to tenants in their portal</p>
                  </div>
                  <Switch 
                    id="showInTenantPortal" 
                    data-testid="switch-show-in-portal"
                    checked={formData.showInTenantPortal}
                    onCheckedChange={(checked) => setFormData({...formData, showInTenantPortal: checked})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rules">Rules</Label>
                <Textarea 
                  id="rules"
                  data-testid="textarea-rules"
                  value={formData.rules}
                  onChange={(e) => setFormData({...formData, rules: e.target.value})}
                  placeholder="Amenity usage rules..."
                  className="min-h-[80px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea 
                  id="notes"
                  data-testid="textarea-notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Internal notes..."
                  className="min-h-[80px]"
                />
              </div>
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
              {viewMode === 'create' ? "Create Amenity" : "Save Changes"}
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
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Amenities</h1>
            <p className="text-muted-foreground">Manage property amenities</p>
          </div>
          <div className="flex items-center gap-2">
            <ImportExportButtons
              entityName="Amenity"
              entityNamePlural="Amenities"
              data={amenities}
              fields={[
                { name: 'name', required: true, type: 'string', description: 'Amenity name' },
                { name: 'propertyId', required: true, type: 'number', description: 'Property ID' },
                { name: 'location', required: false, type: 'string', description: 'Location within property' },
                { name: 'openHours', required: false, type: 'string', description: 'Operating hours' },
                { name: 'requiresBooking', required: false, type: 'boolean', description: 'Requires booking' },
                { name: 'isPaid', required: false, type: 'boolean', description: 'Is a paid amenity' },
                { name: 'status', required: false, type: 'string', description: 'Status: active or inactive' },
                { name: 'showInTenantPortal', required: false, type: 'boolean', description: 'Show in tenant portal' },
                { name: 'rules', required: false, type: 'string', description: 'Usage rules' },
                { name: 'notes', required: false, type: 'string', description: 'Internal notes' },
              ]}
              onImport={async (data) => {
                for (const item of data) {
                  await createMutation.mutateAsync({
                    ...item,
                    propertyId: item.propertyId || 0,
                    status: item.status || 'active',
                    requiresBooking: item.requiresBooking || false,
                    isPaid: item.isPaid || false,
                    showInTenantPortal: item.showInTenantPortal !== false,
                  });
                }
              }}
            />
            <Button onClick={handleCreateNew} data-testid="button-add-amenity">
              <Plus className="mr-2 h-4 w-4" /> Add Amenity
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Search amenities..." 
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
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
            <SelectTrigger className="w-[150px]" data-testid="filter-status">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            {amenitiesLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading...</div>
            ) : filteredAmenities.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                {amenities.length === 0 ? "No amenities yet. Add one to get started." : "No amenities match your filters."}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Booking</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[70px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAmenities.map((amenity) => (
                    <TableRow key={amenity.id} data-testid={`row-amenity-${amenity.id}`}>
                      <TableCell className="font-medium">{amenity.name}</TableCell>
                      <TableCell>{getPropertyName(amenity.propertyId)}</TableCell>
                      <TableCell>{amenity.location || "-"}</TableCell>
                      <TableCell>
                        {amenity.requiresBooking ? (
                          <Badge variant="secondary">Yes</Badge>
                        ) : (
                          <span className="text-muted-foreground">No</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {amenity.isPaid ? (
                          <Badge variant="secondary">Yes</Badge>
                        ) : (
                          <span className="text-muted-foreground">No</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={amenity.status === "active" ? "default" : "secondary"}>
                          {amenity.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${amenity.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(amenity)}>
                              <Edit2 className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleToggleStatus(amenity)}>
                              {amenity.status === "active" ? "Deactivate" : "Activate"}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => {
                                setAmenityToDelete(amenity.id);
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
            <DialogTitle>Delete Amenity</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this amenity? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => amenityToDelete && deleteMutation.mutate(amenityToDelete)}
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
