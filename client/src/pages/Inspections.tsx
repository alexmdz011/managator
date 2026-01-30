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
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, ClipboardCheck, Calendar, Camera, Upload, X, Play, CheckCircle2, AlertTriangle
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useUpload } from "@/hooks/use-upload";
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
import type { Inspection, InspectionItem, InspectionPhoto, Property, Unit, User } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit' | 'detail';

const INSPECTION_TYPES = ['Move-in', 'Routine', 'Move-out'];
const INSPECTION_STATUSES = ['Scheduled', 'In progress', 'Completed'];
const CHECKLIST_AREAS = ['Kitchen', 'Bath', 'Living', 'Bedroom', 'Entry', 'Balcony'];
const ITEM_STATUSES = ['Pending', 'OK', 'Needs Attention'];

const initialFormData = {
  propertyId: 0,
  unitId: null as number | null,
  type: "Routine",
  date: new Date().toISOString().split('T')[0],
  time: "09:00",
  status: "Scheduled",
  assignedToId: null as number | null,
  overallNotes: "",
};

interface ChecklistItem {
  id?: number;
  area: string;
  status: string;
  notes: string;
}

interface PhotoItem {
  id?: number;
  url: string;
  caption: string;
  itemId?: number | null;
  file?: File;
}

export default function Inspections() {
  const [location] = useLocation();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingInspectionId, setEditingInspectionId] = useState<number | null>(null);
  const { uploadFile, isUploading } = useUpload();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('action') === 'create') {
      setFormData(initialFormData);
      setChecklistItems(CHECKLIST_AREAS.map(area => ({
        area,
        status: 'Pending',
        notes: ''
      })));
      setPhotos([]);
      setActiveTab('basics');
      setViewMode('create');
      window.history.replaceState({}, '', location.split('?')[0]);
    }
  }, [location]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [dateFromFilter, setDateFromFilter] = useState("");
  const [dateToFilter, setDateToFilter] = useState("");
  const [formData, setFormData] = useState(initialFormData);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [inspectionToDelete, setInspectionToDelete] = useState<number | null>(null);
  const [createMaintenanceDialogOpen, setCreateMaintenanceDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ChecklistItem | null>(null);
  const [activeTab, setActiveTab] = useState("basics");
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: inspections = [], isLoading } = useQuery<Inspection[]>({
    queryKey: ['/api/inspections'],
    queryFn: async () => {
      const res = await fetch('/api/inspections', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch inspections');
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

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
    queryFn: async () => {
      const res = await fetch('/api/admin/users', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/inspections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create inspection');
      return res.json();
    },
    onSuccess: async (inspection) => {
      for (const item of checklistItems) {
        await fetch(`/api/inspections/${inspection.id}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            area: item.area,
            status: item.status,
            notes: item.notes
          })
        });
      }
      for (const photo of photos) {
        if (photo.url) {
          await fetch(`/api/inspections/${inspection.id}/photos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              url: photo.url,
              caption: photo.caption
            })
          });
        }
      }
      queryClient.invalidateQueries({ queryKey: ['/api/inspections'] });
      toast({ title: "Inspection created successfully" });
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to create inspection", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/inspections/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update inspection');
      return res.json();
    },
    onSuccess: async () => {
      if (editingInspectionId) {
        for (const item of checklistItems) {
          if (item.id) {
            await fetch(`/api/inspection-items/${item.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({
                status: item.status,
                notes: item.notes
              })
            });
          } else {
            await fetch(`/api/inspections/${editingInspectionId}/items`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({
                area: item.area,
                status: item.status,
                notes: item.notes
              })
            });
          }
        }
        for (const photo of photos) {
          if (!photo.id && photo.url) {
            await fetch(`/api/inspections/${editingInspectionId}/photos`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({
                url: photo.url,
                caption: photo.caption
              })
            });
          }
        }
      }
      queryClient.invalidateQueries({ queryKey: ['/api/inspections'] });
      toast({ title: "Inspection updated successfully" });
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to update inspection", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/inspections/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete inspection');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inspections'] });
      toast({ title: "Inspection deleted successfully" });
      setDeleteDialogOpen(false);
      setInspectionToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete inspection", variant: "destructive" });
    }
  });

  const createMaintenanceMutation = useMutation({
    mutationFn: async (data: { propertyId: number; unitId: number | null; description: string }) => {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          propertyId: data.propertyId,
          unitId: data.unitId,
          title: `Inspection: ${data.description}`,
          description: data.description,
          status: "New",
          priority: "Medium"
        })
      });
      if (!res.ok) throw new Error('Failed to create maintenance request');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/maintenance'] });
      toast({ title: "Maintenance request created successfully" });
      setCreateMaintenanceDialogOpen(false);
      setSelectedItem(null);
    },
    onError: () => {
      toast({ title: "Failed to create maintenance request", variant: "destructive" });
    }
  });

  const resetForm = () => {
    setViewMode('list');
    setFormData(initialFormData);
    setChecklistItems([]);
    setPhotos([]);
    setEditingInspectionId(null);
    setActiveTab("basics");
  };

  const handleEdit = async (inspection: Inspection) => {
    const itemsRes = await fetch(`/api/inspections/${inspection.id}/items`, { credentials: 'include' });
    const items = await itemsRes.json();
    const photosRes = await fetch(`/api/inspections/${inspection.id}/photos`, { credentials: 'include' });
    const photosList = await photosRes.json();

    setFormData({
      propertyId: inspection.propertyId,
      unitId: inspection.unitId,
      type: inspection.type,
      date: inspection.date,
      time: inspection.time || "09:00",
      status: inspection.status,
      assignedToId: inspection.assignedToId,
      overallNotes: inspection.overallNotes || "",
    });
    setChecklistItems(items.map((item: InspectionItem) => ({
      id: item.id,
      area: item.area,
      status: item.status,
      notes: item.notes || ""
    })));
    setPhotos(photosList.map((photo: InspectionPhoto) => ({
      id: photo.id,
      url: photo.url,
      caption: photo.caption || "",
      itemId: photo.itemId
    })));
    setEditingInspectionId(inspection.id);
    setViewMode('edit');
  };

  const handleStartInspection = async (inspection: Inspection) => {
    await fetch(`/api/inspections/${inspection.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status: "In progress" })
    });
    queryClient.invalidateQueries({ queryKey: ['/api/inspections'] });
    handleEdit(inspection);
  };

  const handleScheduleNew = () => {
    setFormData(initialFormData);
    setChecklistItems(CHECKLIST_AREAS.map(area => ({
      area,
      status: 'Pending',
      notes: ''
    })));
    setPhotos([]);
    setViewMode('create');
    setActiveTab("basics");
  };

  const handleSubmit = () => {
    if (!formData.propertyId) {
      toast({ title: "Please select a property", variant: "destructive" });
      return;
    }
    if (viewMode === 'create') {
      createMutation.mutate(formData);
    } else if (viewMode === 'edit' && editingInspectionId) {
      updateMutation.mutate({ id: editingInspectionId, data: formData });
    }
  };

  const handleItemStatusChange = (index: number, status: string) => {
    const newItems = [...checklistItems];
    newItems[index].status = status;
    setChecklistItems(newItems);
  };

  const handleItemNotesChange = (index: number, notes: string) => {
    const newItems = [...checklistItems];
    newItems[index].notes = notes;
    setChecklistItems(newItems);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setUploadingPhotos(true);
      let uploadedCount = 0;
      let failedCount = 0;
      try {
        for (const file of Array.from(files)) {
          const result = await uploadFile(file);
          if (result) {
            setPhotos(prev => [...prev, {
              url: result.objectPath,
              caption: '',
            }]);
            uploadedCount++;
          } else {
            failedCount++;
          }
        }
        if (uploadedCount > 0) {
          toast({ title: `${uploadedCount} photo(s) uploaded successfully` });
        }
        if (failedCount > 0) {
          toast({ title: `${failedCount} photo(s) failed to upload`, variant: "destructive" });
        }
      } catch (error) {
        toast({ title: "Failed to upload photos", variant: "destructive" });
      } finally {
        setUploadingPhotos(false);
        if (e.target) e.target.value = '';
      }
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreateMaintenanceFromItem = (item: ChecklistItem) => {
    setSelectedItem(item);
    setCreateMaintenanceDialogOpen(true);
  };

  const getPropertyName = (propertyId: number) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || "Unknown Property";
  };

  const getUnitNumber = (unitId: number | null) => {
    if (!unitId) return null;
    const unit = units.find(u => u.id === unitId);
    return unit?.number;
  };

  const getUserName = (userId: number | null) => {
    if (!userId) return "Unassigned";
    const user = users.find(u => u.id === userId);
    return user ? `${user.firstName} ${user.lastName}` : "Unknown";
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Scheduled': return 'secondary';
      case 'In progress': return 'default';
      case 'Completed': return 'outline';
      default: return 'secondary';
    }
  };

  const getItemStatusIcon = (status: string) => {
    switch (status) {
      case 'OK': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'Needs Attention': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default: return <div className="h-4 w-4 rounded-full border-2 border-muted-foreground" />;
    }
  };

  const filteredInspections = inspections.filter(inspection => {
    const matchesSearch = 
      getPropertyName(inspection.propertyId).toLowerCase().includes(searchQuery.toLowerCase()) ||
      inspection.type.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || inspection.status === statusFilter;
    const matchesProperty = propertyFilter === "all" || inspection.propertyId.toString() === propertyFilter;
    const matchesDateFrom = !dateFromFilter || inspection.date >= dateFromFilter;
    const matchesDateTo = !dateToFilter || inspection.date <= dateToFilter;
    return matchesSearch && matchesStatus && matchesProperty && matchesDateFrom && matchesDateTo;
  });

  const filteredUnits = units.filter(u => u.propertyId === formData.propertyId);

  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={resetForm}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold" data-testid="text-page-title">
                {viewMode === 'create' ? 'Schedule Inspection' : 'Edit Inspection'}
              </h1>
              <p className="text-muted-foreground">
                {viewMode === 'create' ? 'Create a new property inspection' : 'Update inspection details'}
              </p>
            </div>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="basics" data-testid="tab-basics">Basics</TabsTrigger>
                  <TabsTrigger value="checklist" data-testid="tab-checklist">Checklist</TabsTrigger>
                  <TabsTrigger value="photos" data-testid="tab-photos">Photos</TabsTrigger>
                  <TabsTrigger value="summary" data-testid="tab-summary">Summary</TabsTrigger>
                </TabsList>

                <TabsContent value="basics" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="property">Property *</Label>
                      <Select
                        value={formData.propertyId ? formData.propertyId.toString() : ""}
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          propertyId: parseInt(value),
                          unitId: null
                        }))}
                      >
                        <SelectTrigger id="property" data-testid="select-property">
                          <SelectValue placeholder="Select property" />
                        </SelectTrigger>
                        <SelectContent>
                          {properties.map((property) => (
                            <SelectItem key={property.id} value={property.id.toString()}>
                              {property.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="unit">Unit (optional)</Label>
                      <Select
                        value={formData.unitId ? formData.unitId.toString() : "none"}
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          unitId: value === "none" ? null : parseInt(value)
                        }))}
                      >
                        <SelectTrigger id="unit" data-testid="select-unit">
                          <SelectValue placeholder="Select unit" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No unit selected</SelectItem>
                          {filteredUnits.map((unit) => (
                            <SelectItem key={unit.id} value={unit.id.toString()}>
                              {unit.number}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="type">Inspection Type</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                      >
                        <SelectTrigger id="type" data-testid="select-type">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {INSPECTION_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                      >
                        <SelectTrigger id="status" data-testid="select-status">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          {INSPECTION_STATUSES.map((status) => (
                            <SelectItem key={status} value={status}>{status}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                        data-testid="input-date"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="time">Time</Label>
                      <Input
                        id="time"
                        type="time"
                        value={formData.time}
                        onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                        data-testid="input-time"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="assignedTo">Assigned To</Label>
                      <Select
                        value={formData.assignedToId ? formData.assignedToId.toString() : "none"}
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          assignedToId: value === "none" ? null : parseInt(value)
                        }))}
                      >
                        <SelectTrigger id="assignedTo" data-testid="select-assigned-to">
                          <SelectValue placeholder="Assign to user" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Unassigned</SelectItem>
                          {users.filter(u => u.role === 'manager' || u.role === 'superadmin').map((user) => (
                            <SelectItem key={user.id} value={user.id.toString()}>
                              {user.firstName} {user.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="checklist" className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-muted-foreground">
                      Mark each area as OK or Needs Attention. Add notes for any issues found.
                    </p>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        <span className="text-muted-foreground">{checklistItems.filter(i => i.status === 'OK').length}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <span className="text-muted-foreground">{checklistItems.filter(i => i.status === 'Needs Attention').length}</span>
                      </span>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {checklistItems.map((item, index) => (
                      <Card key={index} className={cn(
                        "p-4 transition-colors",
                        item.status === 'OK' && "border-green-500/30 bg-green-500/5",
                        item.status === 'Needs Attention' && "border-amber-500/30 bg-amber-500/5"
                      )}>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getItemStatusIcon(item.status)}
                              <span className="font-medium">{item.area}</span>
                            </div>
                            {item.status === 'Needs Attention' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => handleCreateMaintenanceFromItem(item)}
                                data-testid={`button-create-maintenance-${item.area.toLowerCase()}`}
                              >
                                + Maintenance
                              </Button>
                            )}
                          </div>
                          <div className="flex gap-1">
                            {ITEM_STATUSES.map((status) => (
                              <Button
                                key={status}
                                variant={item.status === status ? "default" : "ghost"}
                                size="sm"
                                className={cn(
                                  "flex-1 h-8",
                                  item.status !== status && "text-muted-foreground",
                                  status === 'OK' && item.status === status && "bg-green-600 hover:bg-green-700",
                                  status === 'Needs Attention' && item.status === status && "bg-amber-600 hover:bg-amber-700"
                                )}
                                onClick={() => handleItemStatusChange(index, status)}
                                data-testid={`button-status-${item.area.toLowerCase()}-${status.toLowerCase().replace(' ', '-')}`}
                              >
                                {status}
                              </Button>
                            ))}
                          </div>
                          <Input
                            placeholder="Add notes (optional)..."
                            value={item.notes}
                            onChange={(e) => handleItemNotesChange(index, e.target.value)}
                            className="text-sm h-8"
                            data-testid={`input-notes-${item.area.toLowerCase()}`}
                          />
                        </div>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="photos" className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Button
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      data-testid="button-upload-photos"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Photos
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (fileInputRef.current) {
                          fileInputRef.current.setAttribute('capture', 'environment');
                          fileInputRef.current.click();
                        }
                      }}
                      data-testid="button-take-photo"
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Take Photo
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handlePhotoUpload}
                    />
                  </div>
                  
                  {photos.length === 0 ? (
                    <div className="text-center py-12 border-2 border-dashed rounded-lg">
                      <Camera className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No photos added yet</p>
                      <p className="text-sm text-muted-foreground">Upload or take photos to document the inspection</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {photos.map((photo, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={photo.url}
                            alt={photo.caption || `Photo ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleRemovePhoto(index)}
                            data-testid={`button-remove-photo-${index}`}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                          <Input
                            placeholder="Add caption..."
                            value={photo.caption}
                            onChange={(e) => {
                              const newPhotos = [...photos];
                              newPhotos[index].caption = e.target.value;
                              setPhotos(newPhotos);
                            }}
                            className="mt-2 text-sm"
                            data-testid={`input-caption-${index}`}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="summary" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="overallNotes">Overall Notes</Label>
                    <Textarea
                      id="overallNotes"
                      placeholder="Add overall inspection notes..."
                      value={formData.overallNotes}
                      onChange={(e) => setFormData(prev => ({ ...prev, overallNotes: e.target.value }))}
                      rows={6}
                      data-testid="textarea-overall-notes"
                    />
                  </div>

                  <div className="mt-6">
                    <h3 className="font-medium mb-3">Checklist Summary</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <Card className="p-4 text-center">
                        <div className="text-2xl font-bold text-green-500">
                          {checklistItems.filter(i => i.status === 'OK').length}
                        </div>
                        <div className="text-sm text-muted-foreground">OK</div>
                      </Card>
                      <Card className="p-4 text-center">
                        <div className="text-2xl font-bold text-yellow-500">
                          {checklistItems.filter(i => i.status === 'Needs Attention').length}
                        </div>
                        <div className="text-sm text-muted-foreground">Needs Attention</div>
                      </Card>
                      <Card className="p-4 text-center">
                        <div className="text-2xl font-bold text-muted-foreground">
                          {checklistItems.filter(i => i.status === 'Pending').length}
                        </div>
                        <div className="text-sm text-muted-foreground">Pending</div>
                      </Card>
                    </div>
                  </div>

                  {checklistItems.filter(i => i.status === 'Needs Attention').length > 0 && (
                    <div className="mt-6">
                      <h3 className="font-medium mb-3">Items Needing Attention</h3>
                      <div className="space-y-2">
                        {checklistItems.filter(i => i.status === 'Needs Attention').map((item, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                            <div>
                              <span className="font-medium">{item.area}</span>
                              {item.notes && <p className="text-sm text-muted-foreground">{item.notes}</p>}
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCreateMaintenanceFromItem(item)}
                              data-testid={`button-summary-create-maintenance-${item.area.toLowerCase()}`}
                            >
                              Create Maintenance Request
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              <div className="flex justify-end gap-2 mt-6 pt-6 border-t">
                <Button variant="outline" onClick={resetForm} data-testid="button-cancel">
                  Cancel
                </Button>
                <Button 
                  onClick={handleSubmit}
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-save"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {viewMode === 'create' ? 'Schedule Inspection' : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Dialog open={createMaintenanceDialogOpen} onOpenChange={setCreateMaintenanceDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Maintenance Request</DialogTitle>
              <DialogDescription>
                Create a maintenance request from this inspection item.
              </DialogDescription>
            </DialogHeader>
            {selectedItem && (
              <div className="space-y-4">
                <div>
                  <Label>Area</Label>
                  <p className="text-sm font-medium">{selectedItem.area}</p>
                </div>
                <div>
                  <Label>Notes</Label>
                  <p className="text-sm">{selectedItem.notes || "No notes provided"}</p>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateMaintenanceDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedItem) {
                    createMaintenanceMutation.mutate({
                      propertyId: formData.propertyId,
                      unitId: formData.unitId,
                      description: `${selectedItem.area}: ${selectedItem.notes || 'Issue found during inspection'}`
                    });
                  }
                }}
                disabled={createMaintenanceMutation.isPending}
                data-testid="button-confirm-create-maintenance"
              >
                Create Request
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Inspections</h1>
            <p className="text-muted-foreground">Manage property and unit inspections</p>
          </div>
          <Button onClick={handleScheduleNew} data-testid="button-schedule-inspection">
            <Plus className="h-4 w-4 mr-2" />
            Schedule Inspection
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search inspections..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search"
                />
              </div>
              <Select value={propertyFilter} onValueChange={setPropertyFilter}>
                <SelectTrigger className="w-full sm:w-48" data-testid="filter-property">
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
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40" data-testid="filter-status">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {INSPECTION_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>{status}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-4 mt-4">
              <div className="flex items-center gap-2">
                <Label className="text-sm text-muted-foreground">From:</Label>
                <Input
                  type="date"
                  value={dateFromFilter}
                  onChange={(e) => setDateFromFilter(e.target.value)}
                  className="w-auto"
                  data-testid="filter-date-from"
                />
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-sm text-muted-foreground">To:</Label>
                <Input
                  type="date"
                  value={dateToFilter}
                  onChange={(e) => setDateToFilter(e.target.value)}
                  className="w-auto"
                  data-testid="filter-date-to"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading inspections...</p>
              </div>
            ) : filteredInspections.length === 0 ? (
              <div className="text-center py-12">
                <ClipboardCheck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No inspections found</p>
                <Button variant="outline" className="mt-4" onClick={handleScheduleNew}>
                  Schedule your first inspection
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Property / Unit</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInspections.map((inspection) => (
                    <TableRow key={inspection.id} data-testid={`row-inspection-${inspection.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {new Date(inspection.date).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{getPropertyName(inspection.propertyId)}</div>
                          {inspection.unitId && (
                            <div className="text-sm text-muted-foreground">
                              Unit {getUnitNumber(inspection.unitId)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{inspection.type}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(inspection.status)}>
                          {inspection.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{getUserName(inspection.assignedToId)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {inspection.status === 'Scheduled' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStartInspection(inspection)}
                              data-testid={`button-start-${inspection.id}`}
                            >
                              <Play className="h-4 w-4 mr-1" />
                              Start
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-menu-${inspection.id}`}>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(inspection)}>
                                <Edit2 className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setInspectionToDelete(inspection.id);
                                  setDeleteDialogOpen(true);
                                }}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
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
            <DialogTitle>Delete Inspection</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this inspection? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => inspectionToDelete && deleteMutation.mutate(inspectionToDelete)}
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
