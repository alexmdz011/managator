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
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, Car, Download, Upload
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
import type { ParkingSpace, Property } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit';

const PARKING_TYPES = ["covered", "uncovered", "garage"];
const PARKING_STATUSES = ["available", "assigned", "inactive"];

const initialFormData = {
  propertyId: 0,
  label: "",
  type: "",
  hasEvCharger: false,
  status: "available",
  assignedTenantId: null as number | null,
  notes: "",
};

export default function Parking() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingParkingId, setEditingParkingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [formData, setFormData] = useState(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [parkingToDelete, setParkingToDelete] = useState<number | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: parkingSpaces = [], isLoading: parkingLoading } = useQuery<ParkingSpace[]>({
    queryKey: ['/api/parking'],
    queryFn: async () => {
      const res = await fetch('/api/parking', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch parking spaces');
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
      const res = await fetch('/api/parking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create parking space');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/parking'] });
      toast({ title: "Parking space created successfully" });
      setViewMode('list');
      setFormData(initialFormData);
    },
    onError: () => {
      toast({ title: "Failed to create parking space", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/parking/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update parking space');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/parking'] });
      toast({ title: "Parking space updated successfully" });
      setViewMode('list');
      setFormData(initialFormData);
      setEditingParkingId(null);
    },
    onError: () => {
      toast({ title: "Failed to update parking space", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/parking/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete parking space');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/parking'] });
      toast({ title: "Parking space deleted successfully" });
      setDeleteDialogOpen(false);
      setParkingToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete parking space", variant: "destructive" });
    }
  });

  const filteredParkingSpaces = parkingSpaces.filter(p => {
    const matchesSearch = p.label.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    const matchesProperty = propertyFilter === "all" || p.propertyId.toString() === propertyFilter;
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

  const handleCreateNew = () => {
    setFormData(initialFormData);
    setEditingParkingId(null);
    setViewMode('create');
  };

  const handleEdit = (parking: ParkingSpace) => {
    setFormData({
      propertyId: parking.propertyId,
      label: parking.label,
      type: parking.type || "",
      hasEvCharger: parking.hasEvCharger || false,
      status: parking.status,
      assignedTenantId: parking.assignedTenantId,
      notes: parking.notes || "",
    });
    setEditingParkingId(parking.id);
    setViewMode('edit');
  };

  const handleSave = () => {
    if (!formData.label || !formData.propertyId) {
      toast({ title: "Label and Property are required", variant: "destructive" });
      return;
    }
    if (viewMode === 'edit' && editingParkingId) {
      updateMutation.mutate({ id: editingParkingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setFormData(initialFormData);
    setEditingParkingId(null);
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
                {viewMode === 'create' ? "Add New Parking Space" : "Edit Parking Space"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {viewMode === 'create' ? "Enter the details for the new parking space." : "Update parking space information."}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Parking Space Details</CardTitle>
              <CardDescription>Configure the parking space settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="label">Parking Label *</Label>
                  <Input 
                    id="label" 
                    data-testid="input-parking-label"
                    value={formData.label} 
                    onChange={(e) => setFormData({...formData, label: e.target.value})}
                    placeholder="e.g. P-101, G-A5" 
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
                  <Label htmlFor="type">Type</Label>
                  <Select 
                    value={formData.type} 
                    onValueChange={(value) => setFormData({...formData, type: value})}
                  >
                    <SelectTrigger data-testid="select-type">
                      <SelectValue placeholder="Select type (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="covered">Covered</SelectItem>
                      <SelectItem value="uncovered">Uncovered</SelectItem>
                      <SelectItem value="garage">Garage</SelectItem>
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
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="hasEvCharger">EV Charger</Label>
                  <p className="text-xs text-muted-foreground">This space has an EV charger</p>
                </div>
                <Switch 
                  id="hasEvCharger" 
                  data-testid="switch-ev-charger"
                  checked={formData.hasEvCharger}
                  onCheckedChange={(checked) => setFormData({...formData, hasEvCharger: checked})}
                />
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
              {viewMode === 'create' ? "Create Parking Space" : "Save Changes"}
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
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Parking</h1>
            <p className="text-muted-foreground">Manage property parking spaces</p>
          </div>
          <div className="flex items-center gap-2">
            <ImportExportButtons
              entityName="Parking"
              entityNamePlural="Parking Spaces"
              data={parkingSpaces}
              fields={[
                { name: 'label', required: true, type: 'string', description: 'Unique parking space label' },
                { name: 'propertyId', required: true, type: 'number', description: 'Property ID' },
                { name: 'type', required: true, type: 'string', description: 'Type: covered, uncovered, garage' },
                { name: 'hasEvCharger', required: false, type: 'boolean', description: 'Has EV charger' },
                { name: 'status', required: false, type: 'string', description: 'Status: available, assigned, inactive' },
                { name: 'notes', required: false, type: 'string', description: 'Additional notes' },
              ]}
              onImport={async (data) => {
                for (const item of data) {
                  await createMutation.mutateAsync({
                    ...item,
                    propertyId: item.propertyId || 0,
                    status: item.status || 'available',
                    hasEvCharger: item.hasEvCharger || false,
                    assignedTenantId: null,
                  });
                }
              }}
            />
            <Button onClick={handleCreateNew} data-testid="button-add-parking">
              <Plus className="mr-2 h-4 w-4" /> Add Parking Space
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Search parking spaces..." 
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
            {parkingLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading...</div>
            ) : filteredParkingSpaces.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                {parkingSpaces.length === 0 ? "No parking spaces yet. Add one to get started." : "No parking spaces match your filters."}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Label</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>EV Charger</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[70px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredParkingSpaces.map((parking) => (
                    <TableRow key={parking.id} data-testid={`row-parking-${parking.id}`}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Car className="h-4 w-4 text-muted-foreground" />
                          {parking.label}
                        </div>
                      </TableCell>
                      <TableCell>{getPropertyName(parking.propertyId)}</TableCell>
                      <TableCell className="capitalize">{parking.type || "-"}</TableCell>
                      <TableCell>
                        {parking.hasEvCharger ? (
                          <Badge variant="secondary">Yes</Badge>
                        ) : (
                          <span className="text-muted-foreground">No</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(parking.status)}>
                          {parking.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${parking.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(parking)}>
                              <Edit2 className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => {
                                setParkingToDelete(parking.id);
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
            <DialogTitle>Delete Parking Space</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this parking space? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => parkingToDelete && deleteMutation.mutate(parkingToDelete)}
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
