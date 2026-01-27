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
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, Archive, Download, Upload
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
import type { StorageUnit, Property } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit';

const STORAGE_SIZES = ["small", "medium", "large"];
const STORAGE_STATUSES = ["available", "assigned", "inactive"];

const initialFormData = {
  propertyId: 0,
  label: "",
  size: "medium",
  monthlyRate: 0,
  status: "available",
  assignedTenantId: null as number | null,
  notes: "",
};

export default function Storage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingStorageId, setEditingStorageId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [formData, setFormData] = useState(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [storageToDelete, setStorageToDelete] = useState<number | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: storageUnits = [], isLoading: storageLoading } = useQuery<StorageUnit[]>({
    queryKey: ['/api/storage'],
    queryFn: async () => {
      const res = await fetch('/api/storage', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch storage units');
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
      const res = await fetch('/api/storage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create storage unit');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/storage'] });
      toast({ title: "Storage unit created successfully" });
      setViewMode('list');
      setFormData(initialFormData);
    },
    onError: () => {
      toast({ title: "Failed to create storage unit", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/storage/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update storage unit');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/storage'] });
      toast({ title: "Storage unit updated successfully" });
      setViewMode('list');
      setFormData(initialFormData);
      setEditingStorageId(null);
    },
    onError: () => {
      toast({ title: "Failed to update storage unit", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/storage/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete storage unit');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/storage'] });
      toast({ title: "Storage unit deleted successfully" });
      setDeleteDialogOpen(false);
      setStorageToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete storage unit", variant: "destructive" });
    }
  });

  const filteredStorageUnits = storageUnits.filter(s => {
    const matchesSearch = s.label.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    const matchesProperty = propertyFilter === "all" || s.propertyId.toString() === propertyFilter;
    return matchesSearch && matchesStatus && matchesProperty;
  });

  const getPropertyName = (propertyId: number) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || "Unknown Property";
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "available": return "default";
      case "assigned": return "secondary";
      case "inactive": return "outline";
      default: return "secondary";
    }
  };

  const getSizeBadgeVariant = (size: string) => {
    switch (size) {
      case "small": return "outline";
      case "medium": return "secondary";
      case "large": return "default";
      default: return "secondary";
    }
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
  };

  const handleCreateNew = () => {
    setFormData(initialFormData);
    setEditingStorageId(null);
    setViewMode('create');
  };

  const handleEdit = (storage: StorageUnit) => {
    setFormData({
      propertyId: storage.propertyId,
      label: storage.label,
      size: storage.size,
      monthlyRate: storage.monthlyRate || 0,
      status: storage.status,
      assignedTenantId: storage.assignedTenantId,
      notes: storage.notes || "",
    });
    setEditingStorageId(storage.id);
    setViewMode('edit');
  };

  const handleSave = () => {
    if (!formData.label || !formData.propertyId) {
      toast({ title: "Label and Property are required", variant: "destructive" });
      return;
    }
    if (viewMode === 'edit' && editingStorageId) {
      updateMutation.mutate({ id: editingStorageId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setFormData(initialFormData);
    setEditingStorageId(null);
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
                {viewMode === 'create' ? "Add New Storage Unit" : "Edit Storage Unit"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {viewMode === 'create' ? "Enter the details for the new storage unit." : "Update storage unit information."}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Storage Unit Details</CardTitle>
              <CardDescription>Configure the storage unit settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="label">Storage Label *</Label>
                  <Input 
                    id="label" 
                    data-testid="input-storage-label"
                    value={formData.label} 
                    onChange={(e) => setFormData({...formData, label: e.target.value})}
                    placeholder="e.g. S-101, Storage A5" 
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
                  <Label htmlFor="size">Size</Label>
                  <Select 
                    value={formData.size} 
                    onValueChange={(value) => setFormData({...formData, size: value})}
                  >
                    <SelectTrigger data-testid="select-size">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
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
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="assigned">Assigned</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthlyRate">Monthly Rate ($)</Label>
                  <Input 
                    id="monthlyRate" 
                    data-testid="input-monthly-rate"
                    type="text"
                    inputMode="decimal"
                    value={formData.monthlyRate ? (formData.monthlyRate / 100).toString() : ""} 
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9.]/g, '');
                      const num = parseFloat(val) || 0;
                      setFormData({...formData, monthlyRate: Math.round(num * 100)});
                    }}
                    placeholder="0.00" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea 
                  id="notes"
                  data-testid="textarea-notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Any additional notes..."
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
              {viewMode === 'create' ? "Create Storage Unit" : "Save Changes"}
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
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Storage</h1>
            <p className="text-muted-foreground">Manage property storage units</p>
          </div>
          <div className="flex items-center gap-2">
            <ImportExportButtons
              entityName="Storage"
              entityNamePlural="Storage Units"
              data={storageUnits}
              fields={[
                { name: 'label', required: true, type: 'string', description: 'Unique storage unit label' },
                { name: 'propertyId', required: true, type: 'number', description: 'Property ID' },
                { name: 'size', required: true, type: 'string', description: 'Size: small, medium, large' },
                { name: 'monthlyRate', required: false, type: 'number', description: 'Monthly rate in cents' },
                { name: 'status', required: false, type: 'string', description: 'Status: available, assigned, inactive' },
                { name: 'notes', required: false, type: 'string', description: 'Additional notes' },
              ]}
              onImport={async (data) => {
                for (const item of data) {
                  await createMutation.mutateAsync({
                    ...item,
                    propertyId: item.propertyId || 0,
                    status: item.status || 'available',
                    monthlyRate: item.monthlyRate || 0,
                    assignedTenantId: null,
                  });
                }
              }}
            />
            <Button onClick={handleCreateNew} data-testid="button-add-storage">
              <Plus className="mr-2 h-4 w-4" /> Add Storage Unit
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Search storage units..." 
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
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]" data-testid="filter-status">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            {storageLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading...</div>
            ) : filteredStorageUnits.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                {storageUnits.length === 0 ? "No storage units yet. Add one to get started." : "No storage units match your filters."}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Label</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Monthly Rate</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[70px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStorageUnits.map((storage) => (
                    <TableRow key={storage.id} data-testid={`row-storage-${storage.id}`}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Archive className="h-4 w-4 text-muted-foreground" />
                          {storage.label}
                        </div>
                      </TableCell>
                      <TableCell>{getPropertyName(storage.propertyId)}</TableCell>
                      <TableCell>
                        <Badge variant={getSizeBadgeVariant(storage.size)} className="capitalize">
                          {storage.size}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatCurrency(storage.monthlyRate || 0)}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(storage.status)}>
                          {storage.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${storage.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(storage)}>
                              <Edit2 className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => {
                                setStorageToDelete(storage.id);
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
            <DialogTitle>Delete Storage Unit</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this storage unit? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => storageToDelete && deleteMutation.mutate(storageToDelete)}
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
