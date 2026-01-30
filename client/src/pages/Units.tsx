import Layout from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import { 
  Plus, Archive, Edit2, Search, Filter, FolderOpen, 
  DoorOpen, Key, Users, ClipboardCheck, AlertTriangle, 
  FileText, ChevronRight, ArrowLeft, CheckCircle2, Save,
  Box, Wrench, Upload, Image as ImageIcon, Star, X, Loader2, Package, Download
} from "lucide-react";
import { ImportExportButtons } from "@/components/ImportExportButtons";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useUnits, useProperties, useCreateUnit, useUpdateUnit, useTenants } from "@/lib/api";
import { useUpload } from "@/hooks/use-upload";
import type { Unit, Property, Tenant } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

const UNIT_TYPES = [
  "Studio",
  "1 Bedroom",
  "2 Bedroom",
  "3 Bedroom",
  "4+ Bedroom",
  "Other"
];

type ViewMode = 'list' | 'details' | 'create' | 'edit';

export default function Units() {
  const [location, navigate] = useLocation();
  const { data: units = [], isLoading: unitsLoading } = useUnits();
  const { data: propertiesList = [], isLoading: propertiesLoading } = useProperties();
  const { data: tenants = [] } = useTenants();
  const createUnit = useCreateUnit();
  const updateUnit = useUpdateUnit();
  
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('action') === 'create') {
      const propertyIdFromUrl = params.get('propertyId') || "";
      setFormData({
        propertyId: propertyIdFromUrl,
        number: "",
        status: "Vacant",
        type: "",
        sqft: "",
        floor: "",
        notes: "",
        rent: "",
        rentDueDay: "1st",
        tenant: "",
        images: [],
        featuredImage: null
      });
      setViewMode('create');
      window.history.replaceState({}, '', location.split('?')[0]);
    }
  }, [location]);
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [editingUnitId, setEditingUnitId] = useState<number | null>(null);
  
  const [propertyFilter, setPropertyFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [formData, setFormData] = useState({
    propertyId: "",
    number: "",
    status: "Vacant",
    type: "",
    sqft: "",
    floor: "",
    notes: "",
    rent: "",
    rentDueDay: "1st",
    tenant: "",
    images: [] as string[],
    featuredImage: null as string | null
  });

  const isLoading = unitsLoading || propertiesLoading;

  const getPropertyName = (propertyId: number) => {
    const property = propertiesList.find(p => p.id === propertyId);
    return property?.name || "Unknown";
  };

  const filteredUnits = units.filter((u: Unit) => {
    const propertyName = getPropertyName(u.propertyId);
    const matchesProperty = propertyFilter === "All" || propertyName === propertyFilter;
    const matchesStatus = statusFilter === "All" || u.status === statusFilter;
    return matchesProperty && matchesStatus;
  });

  const selectedUnit = units.find((u: Unit) => u.id === selectedUnitId);

  // Filter tenants by selected property
  const filteredTenants = formData.propertyId
    ? tenants.filter((t: Tenant) => {
        const property = propertiesList.find((p: Property) => p.id === parseInt(formData.propertyId));
        return property && t.property === property.name;
      })
    : tenants;

  const handleCreateNew = () => {
    setFormData({
      propertyId: "",
      number: "",
      status: "Vacant",
      type: "",
      sqft: "",
      floor: "",
      notes: "",
      rent: "",
      rentDueDay: "1st",
      tenant: "",
      images: [],
      featuredImage: null
    });
    setEditingUnitId(null);
    setViewMode('create');
  };

  const handleEdit = (unit: any) => {
    setFormData({
      propertyId: unit.propertyId.toString(),
      number: unit.number,
      status: unit.status,
      type: unit.type || "",
      sqft: unit.sqft?.toString() || "",
      floor: unit.floor || "",
      notes: unit.notes || "",
      rent: unit.rent?.toString() || "",
      rentDueDay: unit.rentDueDay || "1st",
      tenant: unit.tenant === "-" ? "" : unit.tenant,
      images: unit.images || [],
      featuredImage: unit.featuredImage || null
    });
    setEditingUnitId(unit.id);
    setViewMode('edit');
  };

  const handleSave = async () => {
    const unitData = {
      propertyId: parseInt(formData.propertyId),
      number: formData.number,
      status: formData.status,
      type: formData.type || null,
      sqft: parseInt(formData.sqft) || null,
      rent: parseInt(formData.rent) || null,
      floor: formData.floor || null,
      notes: formData.notes || null,
      images: formData.images,
      featuredImage: formData.featuredImage,
    };

    if (viewMode === 'edit' && editingUnitId) {
      await updateUnit.mutateAsync({ id: editingUnitId, ...unitData });
      if (selectedUnitId === editingUnitId) {
        setViewMode('details');
      } else {
        setViewMode('list');
      }
    } else {
      await createUnit.mutateAsync(unitData);
      setViewMode('list');
    }
  };

  const handleCancel = () => {
    if (viewMode === 'edit' && selectedUnitId) {
      setViewMode('details');
    } else {
      setViewMode('list');
    }
  };

  const { uploadFile, isUploading } = useUpload({
    onSuccess: (response) => {
      const imageUrl = response.objectPath;
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, imageUrl],
        featuredImage: prev.featuredImage || imageUrl
      }));
    }
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
    e.target.value = '';
  };

  const handleSetFeatured = (img: string) => {
    setFormData(prev => ({
      ...prev,
      featuredImage: img
    }));
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setFormData(prev => {
      const newImages = prev.images.filter((_, idx) => idx !== indexToRemove);
      const wasFeatured = prev.images[indexToRemove] === prev.featuredImage;
      return {
        ...prev,
        images: newImages,
        featuredImage: wasFeatured ? (newImages[0] || null) : prev.featuredImage
      };
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto space-y-6 pb-10">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleCancel}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {viewMode === 'create' ? "Add New Unit" : "Edit Unit"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {viewMode === 'create' ? "Add a new unit to a property." : "Update unit details."}
              </p>
            </div>
          </div>

          <div className="space-y-8">
            {/* Required Details */}
            <Card>
              <CardHeader>
                <CardTitle>Core Details</CardTitle>
                <CardDescription>These fields are required to create a unit.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="property">Property *</Label>
                    <Select 
                      value={formData.propertyId} 
                      onValueChange={(value) => setFormData({...formData, propertyId: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select property" />
                      </SelectTrigger>
                      <SelectContent>
                        {propertiesList.map((p: Property) => (
                          <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="number">Unit Label / Number *</Label>
                    <Input 
                      id="number" 
                      value={formData.number} 
                      onChange={(e) => setFormData({...formData, number: e.target.value})}
                      placeholder="e.g. 101, 3B, Penthouse" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status *</Label>
                    <Select 
                      value={formData.status} 
                      onValueChange={(value) => setFormData({...formData, status: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Vacant">Vacant</SelectItem>
                        <SelectItem value="Occupied">Occupied</SelectItem>
                        <SelectItem value="Maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Optional Details */}
            <div className="space-y-4">
               <h3 className="text-lg font-medium">Optional Details</h3>
               <Separator />
               
               <div className="grid gap-6 md:grid-cols-2">
                 {/* Basic Info */}
                 <Card>
                   <CardHeader>
                     <CardTitle className="text-base">Basic Info</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="type">Unit Type</Label>
                        <Select 
                          value={formData.type} 
                          onValueChange={(value) => setFormData({...formData, type: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            {UNIT_TYPES.map(type => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="sqft">Square Footage</Label>
                          <Input 
                            id="sqft" 
                            type="number"
                            value={formData.sqft} 
                            onChange={(e) => setFormData({...formData, sqft: e.target.value})}
                            placeholder="0" 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="floor">Floor</Label>
                          <Input 
                            id="floor" 
                            value={formData.floor} 
                            onChange={(e) => setFormData({...formData, floor: e.target.value})}
                            placeholder="e.g. 1, 2, G" 
                          />
                        </div>
                      </div>
                   </CardContent>
                 </Card>

                 {/* Leasing Defaults */}
                 <Card>
                   <CardHeader>
                     <CardTitle className="text-base">Leasing Defaults</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="rent">Default Rent Amount</Label>
                        <Input 
                          id="rent" 
                          type="number"
                          value={formData.rent} 
                          onChange={(e) => setFormData({...formData, rent: e.target.value})}
                          placeholder="0.00" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="rentDueDay">Rent Due Day</Label>
                        <Select 
                          value={formData.rentDueDay} 
                          onValueChange={(value) => setFormData({...formData, rentDueDay: value})}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1st">1st of the month</SelectItem>
                            <SelectItem value="5th">5th of the month</SelectItem>
                            <SelectItem value="10th">10th of the month</SelectItem>
                            <SelectItem value="Custom">Custom day</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                   </CardContent>
                 </Card>

                 {/* Associations */}
                 <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Associations</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                       <div className="space-y-2">
                         <Label htmlFor="tenant">Assigned Tenant</Label>
                         <Select
                           value={formData.tenant || "none"}
                           onValueChange={(value) => setFormData({...formData, tenant: value === "none" ? "" : value})}
                           disabled={formData.status === "Vacant"}
                         >
                           <SelectTrigger id="tenant">
                             <SelectValue placeholder="Select tenant..." />
                           </SelectTrigger>
                           <SelectContent>
                             <SelectItem value="none">No tenant assigned</SelectItem>
                             {filteredTenants.map((tenant) => (
                               <SelectItem key={tenant.id} value={tenant.name}>
                                 {tenant.name}
                               </SelectItem>
                             ))}
                           </SelectContent>
                         </Select>
                         {formData.status === "Vacant" && (
                           <p className="text-[10px] text-muted-foreground">Only available if unit is Occupied.</p>
                         )}
                       </div>
                    </CardContent>
                 </Card>
               </div>

               {/* Photos */}
               <Card>
                 <CardHeader className="flex flex-row items-center justify-between">
                   <CardTitle className="text-base">Photos</CardTitle>
                   <label className="cursor-pointer">
                     <input
                       type="file"
                       accept="image/*"
                       onChange={handleImageUpload}
                       className="hidden"
                       disabled={isUploading}
                     />
                     <Button size="sm" variant="outline" asChild disabled={isUploading}>
                       <span>
                         {isUploading ? (
                           <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                         ) : (
                           <Upload className="mr-2 h-4 w-4" />
                         )}
                         {isUploading ? "Uploading..." : "Upload Photo"}
                       </span>
                     </Button>
                   </label>
                 </CardHeader>
                 <CardContent>
                    {formData.images.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {formData.images.map((img, idx) => (
                          <div key={idx} className="relative aspect-square group rounded-lg overflow-hidden border border-border">
                            <img src={img} alt={`Unit photo ${idx + 1}`} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                              {formData.featuredImage !== img && (
                                <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => handleSetFeatured(img)}>
                                  Set Featured
                                </Button>
                              )}
                              <Button size="sm" variant="destructive" className="h-7 w-7 p-0" onClick={() => handleRemoveImage(idx)}>
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                            {formData.featuredImage === img && (
                              <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Star className="h-3 w-3 fill-current" /> Featured
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                        <ImageIcon className="h-8 w-8 mb-2 opacity-20" />
                        <p className="text-sm">No photos added yet.</p>
                      </div>
                    )}
                 </CardContent>
               </Card>

               <Card>
                 <CardHeader>
                   <CardTitle className="text-base">Notes</CardTitle>
                 </CardHeader>
                 <CardContent>
                   <Textarea 
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      placeholder="Add any notes about this unit..."
                      className="min-h-[100px]"
                   />
                 </CardContent>
               </Card>
            </div>
            
            <div className="flex items-center justify-end gap-4 pt-4">
              <Button variant="outline" onClick={handleCancel}>Cancel</Button>
              <Button onClick={handleSave} disabled={!formData.propertyId || !formData.number} className="min-w-[120px]">
                <Save className="mr-2 h-4 w-4" /> 
                {viewMode === 'create' ? "Create Unit" : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (viewMode === 'details' && selectedUnit) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => {
              setSelectedUnitId(null);
              setViewMode('list');
            }}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Unit {selectedUnit.number}</h1>
              <p className="text-muted-foreground text-sm">{getPropertyName(selectedUnit.propertyId)}</p>
            </div>
            <div className="ml-auto flex gap-2">
               <Button onClick={() => handleEdit(selectedUnit)}>
                 <Edit2 className="mr-2 h-4 w-4" />
                 Edit Unit
               </Button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-12">
            {/* Unit Info Sidebar */}
            <Card className="md:col-span-4 lg:col-span-3 h-fit border-sidebar-border/50">
               {selectedUnit.featuredImage && (
                 <div className="aspect-video w-full overflow-hidden rounded-t-lg bg-muted">
                   <img src={selectedUnit.featuredImage} alt="Unit" className="h-full w-full object-cover" />
                 </div>
               )}
               <CardHeader className={`bg-muted/50 pb-4 ${selectedUnit.featuredImage ? 'border-t' : ''}`}>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Unit Summary</CardTitle>
                    <Badge variant={selectedUnit.status === "Occupied" ? "default" : selectedUnit.status === "Vacant" ? "outline" : "secondary"} 
                      className={
                        selectedUnit.status === "Occupied" 
                          ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20" 
                          : selectedUnit.status === "Vacant"
                            ? "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 border-orange-500/20"
                            : ""
                      }
                    >
                      {selectedUnit.status}
                    </Badge>
                  </div>
               </CardHeader>
               <CardContent className="p-6 space-y-4">
                 <div>
                   <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Tenant</span>
                   <p className="font-medium mt-1">-</p>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Type</span>
                      <p className="font-medium mt-1">{selectedUnit.type || "-"}</p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Floor</span>
                      <p className="font-medium mt-1">{selectedUnit.floor || "-"}</p>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Sqft</span>
                      <p className="font-medium mt-1">{selectedUnit.sqft || "-"}</p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Rent</span>
                      <p className="font-medium mt-1 text-emerald-600">{selectedUnit.rent ? `$${selectedUnit.rent.toLocaleString()}` : "-"}</p>
                    </div>
                 </div>
               </CardContent>
            </Card>

            {/* Linked Records Tabs */}
            <div className="md:col-span-8 lg:col-span-9">
              <Tabs defaultValue="lease" className="w-full">
                <TabsList className="bg-muted/50 border border-sidebar-border w-full justify-start h-auto p-1 overflow-x-auto">
                  <TabsTrigger value="lease">Lease</TabsTrigger>
                  <TabsTrigger value="assets">Assets</TabsTrigger>
                  <TabsTrigger value="inspections">Inspections</TabsTrigger>
                  <TabsTrigger value="violations">Violations</TabsTrigger>
                  <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                </TabsList>
                
                <div className="mt-4">
                  <TabsContent value="lease">
                    <Card className="border-sidebar-border/50">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Active Lease</CardTitle>
                        <Button size="sm" variant="outline"><FileText className="mr-2 h-4 w-4" /> View Details</Button>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                          <Key className="h-10 w-10 mb-3 opacity-20" />
                          <p>No active lease for this unit.</p>
                          <Button variant="link" className="mt-2" onClick={() => navigate(`/manager/leases?action=create&propertyId=${selectedUnit.propertyId}&unitId=${selectedUnit.id}`)}>Create New Lease</Button>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="assets">
                    <Card className="border-sidebar-border/50">
                       <CardHeader className="flex flex-row items-center justify-between">
                         <CardTitle>Assets</CardTitle>
                         <Button size="sm" onClick={() => navigate(`/manager/assets?action=create&propertyId=${selectedUnit.propertyId}&unitId=${selectedUnit.id}`)}><Plus className="mr-2 h-4 w-4" /> Add Asset</Button>
                       </CardHeader>
                       <CardContent className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                          <Package className="h-10 w-10 mb-3 opacity-20" />
                          <p>No assets recorded.</p>
                       </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="maintenance">
                    <Card className="border-sidebar-border/50">
                       <CardHeader className="flex flex-row items-center justify-between">
                         <CardTitle>Maintenance Requests</CardTitle>
                         <Button size="sm" onClick={() => navigate(`/manager/maintenance?action=create&propertyId=${selectedUnit.propertyId}&unitId=${selectedUnit.id}`)}><Plus className="mr-2 h-4 w-4" /> New Request</Button>
                       </CardHeader>
                       <CardContent className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                          <Wrench className="h-10 w-10 mb-3 opacity-20" />
                          <p>No maintenance requests.</p>
                       </CardContent>
                    </Card>
                  </TabsContent>
                  
                  {/* Reuse empty states for other tabs for brevity in this iteration */}
                  <TabsContent value="inspections">
                     <Card className="border-sidebar-border/50">
                       <CardHeader><CardTitle>Inspections</CardTitle></CardHeader>
                       <CardContent className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                          <ClipboardCheck className="h-10 w-10 mb-3 opacity-20" />
                          <p>No inspections recorded.</p>
                       </CardContent>
                     </Card>
                  </TabsContent>
                  <TabsContent value="violations">
                     <Card className="border-sidebar-border/50">
                       <CardHeader><CardTitle>Violations</CardTitle></CardHeader>
                       <CardContent className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                          <AlertTriangle className="h-10 w-10 mb-3 opacity-20" />
                          <p>No violations recorded.</p>
                       </CardContent>
                     </Card>
                  </TabsContent>
                  <TabsContent value="documents">
                     <Card className="border-sidebar-border/50">
                       <CardHeader><CardTitle>Documents</CardTitle></CardHeader>
                       <CardContent className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                          <FileText className="h-10 w-10 mb-3 opacity-20" />
                          <p>No documents uploaded.</p>
                       </CardContent>
                     </Card>
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Units</h1>
          <p className="text-muted-foreground mt-2">
            Manage all rentable spaces across your portfolio.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2 flex-1 w-full md:max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by unit number or tenant..."
                className="pl-9 bg-card border-sidebar-border"
              />
            </div>
            
            <Select value={propertyFilter} onValueChange={setPropertyFilter}>
              <SelectTrigger className="w-[180px] border-sidebar-border bg-card">
                <SelectValue placeholder="Property" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Properties</SelectItem>
                {propertiesList.map((p: Property) => (
                  <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px] border-sidebar-border bg-card">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Vacant">Vacant</SelectItem>
                <SelectItem value="Occupied">Occupied</SelectItem>
                <SelectItem value="Maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <ImportExportButtons
              entityName="Unit"
              entityNamePlural="Units"
              data={units}
              fields={[
                { name: 'number', required: true, type: 'string', description: 'Unit number' },
                { name: 'propertyId', required: true, type: 'number', description: 'Property ID' },
                { name: 'type', required: false, type: 'string', description: 'Unit type: Studio, 1 Bedroom, etc.' },
                { name: 'status', required: false, type: 'string', description: 'Status: Vacant, Occupied, Maintenance' },
                { name: 'sqft', required: false, type: 'number', description: 'Square footage' },
                { name: 'floor', required: false, type: 'string', description: 'Floor number' },
                { name: 'rent', required: false, type: 'number', description: 'Monthly rent amount' },
                { name: 'notes', required: false, type: 'string', description: 'Additional notes' },
              ]}
              onImport={async (data) => {
                for (const item of data) {
                  await createUnit.mutateAsync({
                    ...item,
                    propertyId: item.propertyId || 0,
                    status: item.status || 'Vacant',
                    sqft: item.sqft || null,
                    rent: item.rent || null,
                  });
                }
              }}
            />
            <Button onClick={handleCreateNew} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="mr-2 h-4 w-4" /> Add Unit
            </Button>
          </div>
        </div>

        <div className="rounded-md border border-sidebar-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="border-sidebar-border hover:bg-transparent">
                <TableHead>Unit</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Tenant</TableHead>
                <TableHead className="text-right">Rent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUnits.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No units found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUnits.map((unit) => (
                  <TableRow 
                    key={unit.id} 
                    className="border-sidebar-border hover:bg-accent/50 cursor-pointer group"
                    onClick={() => {
                      setSelectedUnitId(unit.id);
                      setViewMode('details');
                    }}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        {unit.featuredImage ? (
                          <div className="h-8 w-8 rounded overflow-hidden flex-shrink-0">
                             <img src={unit.featuredImage} alt="" className="h-full w-full object-cover" />
                          </div>
                        ) : (
                          <div className="h-8 w-8 rounded bg-muted flex items-center justify-center flex-shrink-0">
                             <Box className="h-4 w-4 text-muted-foreground opacity-50" />
                          </div>
                        )}
                        {unit.number}
                      </div>
                    </TableCell>
                    <TableCell>{getPropertyName(unit.propertyId)}</TableCell>
                    <TableCell>{unit.type || "-"}</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell className="text-right">{unit.rent ? `$${unit.rent.toLocaleString()}` : "-"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        unit.status === "Occupied" 
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                          : unit.status === "Vacant"
                            ? "bg-orange-500/10 text-orange-500 border-orange-500/20"
                            : "bg-secondary text-muted-foreground border-border"
                      }>
                        {unit.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}
