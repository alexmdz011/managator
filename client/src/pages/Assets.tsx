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
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, History, Download, Upload
} from "lucide-react";
import { ImportExportButtons } from "@/components/ImportExportButtons";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Asset, Property, Unit, AssetMaintenanceHistory, Vendor } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit' | 'detail';

const conditionOptions = ["Excellent", "Good", "Fair", "Poor", "Needs Repair"];
const statusOptions = ["Active", "Inactive", "In Maintenance", "Retired"];
const categoryOptions = ["Appliance", "HVAC", "Plumbing", "Electrical", "Fixture", "Other"];

const initialFormData = {
  propertyId: 0,
  unitId: null as number | null,
  name: "",
  category: "",
  serialNumber: "",
  model: "",
  manufacturer: "",
  condition: "Good",
  status: "Active",
  purchaseDate: "",
  purchaseCost: null as number | null,
  warrantyExpiry: "",
  notes: "",
};

const initialHistoryFormData = {
  description: "",
  cost: null as number | null,
  date: new Date().toISOString().split('T')[0],
  performedByVendorId: null as number | null,
  notes: "",
};

export default function Assets() {
  const [location] = useLocation();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingAssetId, setEditingAssetId] = useState<number | null>(null);
  const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [formData, setFormData] = useState(initialFormData);
  const [historyFormData, setHistoryFormData] = useState(initialHistoryFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<number | null>(null);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Handle action=create with optional propertyId and unitId
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('action') === 'create') {
      const propertyIdFromUrl = params.get('propertyId');
      const unitIdFromUrl = params.get('unitId');
      setFormData({
        ...initialFormData,
        propertyId: propertyIdFromUrl ? parseInt(propertyIdFromUrl) : 0,
        unitId: unitIdFromUrl ? parseInt(unitIdFromUrl) : null,
      });
      setViewMode('create');
      window.history.replaceState({}, '', location.split('?')[0]);
    }
  }, [location]);

  const { data: assets = [], isLoading: assetsLoading } = useQuery<Asset[]>({
    queryKey: ['/api/assets'],
    queryFn: async () => {
      const res = await fetch('/api/assets', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch assets');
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

  const { data: assetHistory = [] } = useQuery<AssetMaintenanceHistory[]>({
    queryKey: ['/api/assets', selectedAssetId, 'history'],
    queryFn: async () => {
      if (!selectedAssetId) return [];
      const res = await fetch(`/api/assets/${selectedAssetId}/history`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch history');
      return res.json();
    },
    enabled: !!selectedAssetId
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...data,
          unitId: data.unitId || null,
          purchaseCost: data.purchaseCost || null,
        })
      });
      if (!res.ok) throw new Error('Failed to create asset');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets'] });
      toast({ title: "Asset created successfully" });
      setViewMode('list');
      setFormData(initialFormData);
    },
    onError: () => {
      toast({ title: "Failed to create asset", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/assets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update asset');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets'] });
      toast({ title: "Asset updated successfully" });
      setViewMode('list');
      setFormData(initialFormData);
      setEditingAssetId(null);
    },
    onError: () => {
      toast({ title: "Failed to update asset", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/assets/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete asset');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets'] });
      toast({ title: "Asset deleted successfully" });
      setDeleteDialogOpen(false);
      setAssetToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete asset", variant: "destructive" });
    }
  });

  const createHistoryMutation = useMutation({
    mutationFn: async (data: typeof historyFormData) => {
      const res = await fetch(`/api/assets/${selectedAssetId}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...data,
          cost: data.cost || null,
          performedByVendorId: data.performedByVendorId || null,
        })
      });
      if (!res.ok) throw new Error('Failed to add history');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets', selectedAssetId, 'history'] });
      toast({ title: "Maintenance record added" });
      setHistoryDialogOpen(false);
      setHistoryFormData(initialHistoryFormData);
    },
    onError: () => {
      toast({ title: "Failed to add maintenance record", variant: "destructive" });
    }
  });

  const filteredAssets = assets.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (a.serialNumber?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === "all" || a.status === statusFilter;
    const matchesProperty = propertyFilter === "all" || a.propertyId.toString() === propertyFilter;
    return matchesSearch && matchesStatus && matchesProperty;
  });

  const getPropertyName = (propertyId: number) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || "Unknown Property";
  };

  const getUnitNumber = (unitId: number | null) => {
    if (!unitId) return "-";
    const unit = units.find(u => u.id === unitId);
    return unit?.number || "-";
  };

  const getVendorName = (vendorId: number | null) => {
    if (!vendorId) return "-";
    const vendor = vendors.find(v => v.id === vendorId);
    return vendor?.companyName || "-";
  };

  const filteredUnits = formData.propertyId 
    ? units.filter(u => u.propertyId === formData.propertyId) 
    : [];

  const handleCreateNew = () => {
    setFormData(initialFormData);
    setEditingAssetId(null);
    setViewMode('create');
  };

  const handleEdit = (asset: Asset) => {
    setFormData({
      propertyId: asset.propertyId,
      unitId: asset.unitId,
      name: asset.name,
      category: asset.category || "",
      serialNumber: asset.serialNumber || "",
      model: asset.model || "",
      manufacturer: asset.manufacturer || "",
      condition: asset.condition || "Good",
      status: asset.status,
      purchaseDate: asset.purchaseDate || "",
      purchaseCost: asset.purchaseCost,
      warrantyExpiry: asset.warrantyExpiry || "",
      notes: asset.notes || "",
    });
    setEditingAssetId(asset.id);
    setViewMode('edit');
  };

  const handleViewDetail = (asset: Asset) => {
    setSelectedAssetId(asset.id);
    setViewMode('detail');
  };

  const handleSave = () => {
    if (!formData.name || !formData.propertyId) {
      toast({ title: "Name and Property are required", variant: "destructive" });
      return;
    }
    if (viewMode === 'edit' && editingAssetId) {
      updateMutation.mutate({ id: editingAssetId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setFormData(initialFormData);
    setEditingAssetId(null);
    setSelectedAssetId(null);
  };

  const selectedAsset = selectedAssetId ? assets.find(a => a.id === selectedAssetId) : null;

  if (viewMode === 'detail' && selectedAsset) {
    return (
      <Layout>
        <div className="space-y-6 pb-10">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleCancel} data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold tracking-tight">{selectedAsset.name}</h1>
              <p className="text-muted-foreground text-sm">{getPropertyName(selectedAsset.propertyId)}</p>
            </div>
            <Button variant="outline" onClick={() => handleEdit(selectedAsset)} data-testid="button-edit-asset">
              <Edit2 className="mr-2 h-4 w-4" /> Edit
            </Button>
          </div>

          <Tabs defaultValue="details">
            <TabsList>
              <TabsTrigger value="details" data-testid="tab-details">Details</TabsTrigger>
              <TabsTrigger value="history" data-testid="tab-history">Maintenance History</TabsTrigger>
            </TabsList>
            <TabsContent value="details" className="space-y-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Category</p>
                      <p className="font-medium">{selectedAsset.category || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Unit</p>
                      <p className="font-medium">{getUnitNumber(selectedAsset.unitId)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge variant={selectedAsset.status === "Active" ? "default" : "secondary"}>
                        {selectedAsset.status}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Serial Number</p>
                      <p className="font-medium">{selectedAsset.serialNumber || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Model</p>
                      <p className="font-medium">{selectedAsset.model || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Manufacturer</p>
                      <p className="font-medium">{selectedAsset.manufacturer || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Condition</p>
                      <p className="font-medium">{selectedAsset.condition || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Purchase Date</p>
                      <p className="font-medium">{selectedAsset.purchaseDate || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Purchase Cost</p>
                      <p className="font-medium">{selectedAsset.purchaseCost ? `$${selectedAsset.purchaseCost}` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Warranty Expiry</p>
                      <p className="font-medium">{selectedAsset.warrantyExpiry || "-"}</p>
                    </div>
                  </div>
                  {selectedAsset.notes && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-muted-foreground">Notes</p>
                      <p className="font-medium">{selectedAsset.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="history" className="space-y-4">
              <div className="flex justify-end">
                <Button onClick={() => setHistoryDialogOpen(true)} data-testid="button-add-history">
                  <Plus className="mr-2 h-4 w-4" /> Add Record
                </Button>
              </div>
              <Card>
                <CardContent className="p-0">
                  {assetHistory.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      No maintenance history yet.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Vendor</TableHead>
                          <TableHead>Cost</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {assetHistory.map((h) => (
                          <TableRow key={h.id} data-testid={`row-history-${h.id}`}>
                            <TableCell>{h.date}</TableCell>
                            <TableCell>{h.description}</TableCell>
                            <TableCell>{getVendorName(h.performedByVendorId)}</TableCell>
                            <TableCell>{h.cost ? `$${h.cost}` : "-"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Maintenance Record</DialogTitle>
              <DialogDescription>Log a maintenance event for this asset.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="historyDate">Date *</Label>
                <Input 
                  id="historyDate" 
                  type="date"
                  data-testid="input-history-date"
                  value={historyFormData.date} 
                  onChange={(e) => setHistoryFormData({...historyFormData, date: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="historyDescription">Description *</Label>
                <Textarea 
                  id="historyDescription"
                  data-testid="input-history-description"
                  value={historyFormData.description}
                  onChange={(e) => setHistoryFormData({...historyFormData, description: e.target.value})}
                  placeholder="Describe the maintenance performed..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="historyVendor">Performed By</Label>
                <Select 
                  value={historyFormData.performedByVendorId?.toString() || "none"} 
                  onValueChange={(value) => setHistoryFormData({...historyFormData, performedByVendorId: value === "none" ? null : parseInt(value)})}
                >
                  <SelectTrigger data-testid="select-history-vendor">
                    <SelectValue placeholder="Select vendor (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {vendors.map(v => (
                      <SelectItem key={v.id} value={v.id.toString()}>{v.companyName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="historyCost">Cost</Label>
                <Input 
                  id="historyCost" 
                  type="number"
                  data-testid="input-history-cost"
                  value={historyFormData.cost || ""} 
                  onChange={(e) => setHistoryFormData({...historyFormData, cost: e.target.value ? parseInt(e.target.value) : null})}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="historyNotes">Notes</Label>
                <Textarea 
                  id="historyNotes"
                  data-testid="input-history-notes"
                  value={historyFormData.notes || ""}
                  onChange={(e) => setHistoryFormData({...historyFormData, notes: e.target.value})}
                  placeholder="Additional notes..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setHistoryDialogOpen(false)}>Cancel</Button>
              <Button 
                onClick={() => createHistoryMutation.mutate(historyFormData)}
                disabled={!historyFormData.description || !historyFormData.date || createHistoryMutation.isPending}
                data-testid="button-save-history"
              >
                Save Record
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Layout>
    );
  }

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
                {viewMode === 'create' ? "Add New Asset" : "Edit Asset"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {viewMode === 'create' ? "Enter the details for the new asset." : "Update asset information."}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Asset Details</CardTitle>
              <CardDescription>Configure the asset settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Asset Name *</Label>
                  <Input 
                    id="name" 
                    data-testid="input-asset-name"
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Refrigerator Unit A" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => setFormData({...formData, category: value})}
                  >
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property">Property *</Label>
                  <Select 
                    value={formData.propertyId ? formData.propertyId.toString() : ""} 
                    onValueChange={(value) => setFormData({...formData, propertyId: parseInt(value), unitId: null})}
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
                  <Label htmlFor="unit">Unit (Optional)</Label>
                  <Select 
                    value={formData.unitId?.toString() || "property-level"} 
                    onValueChange={(value) => setFormData({...formData, unitId: value === "property-level" ? null : parseInt(value)})}
                    disabled={!formData.propertyId}
                  >
                    <SelectTrigger data-testid="select-unit">
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="property-level">Property-level asset</SelectItem>
                      {filteredUnits.map(u => (
                        <SelectItem key={u.id} value={u.id.toString()}>{u.number}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="serialNumber">Serial Number</Label>
                  <Input 
                    id="serialNumber" 
                    data-testid="input-serial-number"
                    value={formData.serialNumber} 
                    onChange={(e) => setFormData({...formData, serialNumber: e.target.value})}
                    placeholder="e.g. SN-12345" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Input 
                    id="model" 
                    data-testid="input-model"
                    value={formData.model} 
                    onChange={(e) => setFormData({...formData, model: e.target.value})}
                    placeholder="e.g. Model X" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="manufacturer">Manufacturer</Label>
                  <Input 
                    id="manufacturer" 
                    data-testid="input-manufacturer"
                    value={formData.manufacturer} 
                    onChange={(e) => setFormData({...formData, manufacturer: e.target.value})}
                    placeholder="e.g. Samsung" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="condition">Condition</Label>
                  <Select 
                    value={formData.condition} 
                    onValueChange={(value) => setFormData({...formData, condition: value})}
                  >
                    <SelectTrigger data-testid="select-condition">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {conditionOptions.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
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
                  <Label htmlFor="purchaseDate">Purchase Date</Label>
                  <Input 
                    id="purchaseDate" 
                    type="date"
                    data-testid="input-purchase-date"
                    value={formData.purchaseDate} 
                    onChange={(e) => setFormData({...formData, purchaseDate: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purchaseCost">Purchase Cost ($)</Label>
                  <Input 
                    id="purchaseCost" 
                    type="number"
                    data-testid="input-purchase-cost"
                    value={formData.purchaseCost || ""} 
                    onChange={(e) => setFormData({...formData, purchaseCost: e.target.value ? parseInt(e.target.value) : null})}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warrantyExpiry">Warranty Expiry</Label>
                  <Input 
                    id="warrantyExpiry" 
                    type="date"
                    data-testid="input-warranty-expiry"
                    value={formData.warrantyExpiry} 
                    onChange={(e) => setFormData({...formData, warrantyExpiry: e.target.value})}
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
              {viewMode === 'create' ? "Create Asset" : "Save Changes"}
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
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Assets</h1>
            <p className="text-muted-foreground">Manage property and unit assets</p>
          </div>
          <div className="flex items-center gap-2">
            <ImportExportButtons
              entityName="Asset"
              entityNamePlural="Assets"
              data={assets}
              fields={[
                { name: 'name', required: true, type: 'string', description: 'Asset name' },
                { name: 'propertyId', required: true, type: 'number', description: 'Property ID' },
                { name: 'unitId', required: false, type: 'number', description: 'Unit ID (optional)' },
                { name: 'category', required: true, type: 'string', description: 'Category: Appliance, HVAC, Plumbing, Electrical, Fixture, Other' },
                { name: 'serialNumber', required: false, type: 'string', description: 'Serial number' },
                { name: 'model', required: false, type: 'string', description: 'Model name' },
                { name: 'manufacturer', required: false, type: 'string', description: 'Manufacturer' },
                { name: 'condition', required: false, type: 'string', description: 'Condition: Excellent, Good, Fair, Poor, Needs Repair' },
                { name: 'status', required: false, type: 'string', description: 'Status: Active, Inactive, In Maintenance, Retired' },
                { name: 'purchaseDate', required: false, type: 'date', description: 'Purchase date' },
                { name: 'purchaseCost', required: false, type: 'number', description: 'Purchase cost in cents' },
                { name: 'warrantyExpiry', required: false, type: 'date', description: 'Warranty expiry date' },
                { name: 'notes', required: false, type: 'string', description: 'Internal notes' },
              ]}
              onImport={async (data) => {
                for (const item of data) {
                  await createMutation.mutateAsync({
                    ...item,
                    propertyId: item.propertyId || 0,
                    unitId: item.unitId || null,
                    category: item.category || 'Other',
                    condition: item.condition || 'Good',
                    status: item.status || 'Active',
                    purchaseCost: item.purchaseCost || null,
                  });
                }
              }}
            />
            <Button onClick={handleCreateNew} data-testid="button-add-asset">
              <Plus className="mr-2 h-4 w-4" /> Add Asset
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Search assets by name or serial..." 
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
              {statusOptions.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            {assetsLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading...</div>
            ) : filteredAssets.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                {assets.length === 0 ? "No assets yet. Add one to get started." : "No assets match your filters."}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[70px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssets.map((asset) => (
                    <TableRow 
                      key={asset.id} 
                      data-testid={`row-asset-${asset.id}`}
                      className="cursor-pointer"
                      onClick={() => handleViewDetail(asset)}
                    >
                      <TableCell className="font-medium">{asset.name}</TableCell>
                      <TableCell>{asset.category || "-"}</TableCell>
                      <TableCell>{getPropertyName(asset.propertyId)}</TableCell>
                      <TableCell>{getUnitNumber(asset.unitId)}</TableCell>
                      <TableCell>{asset.condition || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={asset.status === "Active" ? "default" : "secondary"}>
                          {asset.status}
                        </Badge>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${asset.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewDetail(asset)}>
                              <History className="mr-2 h-4 w-4" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(asset)}>
                              <Edit2 className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => {
                                setAssetToDelete(asset.id);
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
            <DialogTitle>Delete Asset</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this asset? This will also delete all maintenance history. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => assetToDelete && deleteMutation.mutate(assetToDelete)}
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
