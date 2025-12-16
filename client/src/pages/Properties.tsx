import Layout from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import { 
  Plus, Archive, Edit2, Search, Filter, FolderOpen, 
  Building2, Car, Box, ClipboardCheck, AlertTriangle, 
  FileText, ChevronRight, ArrowLeft, CheckCircle2, Save,
  MoreHorizontal, Upload, X
} from "lucide-react";
import { useState } from "react";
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

// --- Mock Data ---

const PROPERTY_TYPES = [
  "Apartment Building",
  "Multi-Family",
  "Single-Family Home",
  "Duplex / Triplex",
  "Townhouse",
  "Condominium",
  "Mixed-Use",
  "Student Housing",
  "Senior Housing",
  "Commercial"
];

const initialProperties = [
  {
    id: 1,
    name: "Sunset Apartments",
    address: "123 Sunset Blvd",
    city: "Los Angeles",
    state: "CA",
    zip: "90001",
    country: "USA",
    units: 24,
    occupancy: 96,
    status: "Active",
    type: "Apartment Building",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    yearBuilt: "2010",
    manager: "John Doe",
    internalCode: "SA-001",
    rentDueDay: "1st",
    allowOnlinePayments: true,
    allowMaintenanceRequests: true
  },
  {
    id: 2,
    name: "Highland Towers",
    address: "456 Highland Ave",
    city: "Seattle",
    state: "WA",
    zip: "98101",
    country: "USA",
    units: 48,
    occupancy: 92,
    status: "Active",
    type: "Commercial",
    image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    yearBuilt: "2015",
    manager: "Jane Smith",
    internalCode: "HT-002",
    rentDueDay: "5th",
    allowOnlinePayments: true,
    allowMaintenanceRequests: true
  },
  {
    id: 3,
    name: "Downtown Lofts",
    address: "789 Main St",
    city: "New York",
    state: "NY",
    zip: "10001",
    country: "USA",
    units: 12,
    occupancy: 100,
    status: "Active",
    type: "Multi-Family",
    image: "https://images.unsplash.com/photo-1460317442991-0ec209397118?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    yearBuilt: "1998",
    manager: "Mike Johnson",
    internalCode: "DL-003",
    rentDueDay: "1st",
    allowOnlinePayments: true,
    allowMaintenanceRequests: false
  },
  {
    id: 4,
    name: "The Garden Complex",
    address: "321 Garden Ln",
    city: "Austin",
    state: "TX",
    zip: "73301",
    country: "USA",
    units: 36,
    occupancy: 88,
    status: "Archived",
    type: "Townhouse",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    yearBuilt: "2005",
    manager: "Sarah Williams",
    internalCode: "GC-004",
    rentDueDay: "1st",
    allowOnlinePayments: false,
    allowMaintenanceRequests: true
  },
  {
    id: 5,
    name: "Riverside Condos",
    address: "555 River Rd",
    city: "Chicago",
    state: "IL",
    zip: "60601",
    country: "USA",
    units: 60,
    occupancy: 95,
    status: "Active",
    type: "Condominium",
    image: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    yearBuilt: "2018",
    manager: "David Brown",
    internalCode: "RC-005",
    rentDueDay: "1st",
    allowOnlinePayments: true,
    allowMaintenanceRequests: true
  }
];

const mockUnits = [
  { id: 101, propertyId: 1, number: "101", type: "1B/1B", sqft: 750, rent: 2200, status: "Occupied", tenant: "Alice Cooper" },
  { id: 102, propertyId: 1, number: "102", type: "2B/2B", sqft: 1100, rent: 3100, status: "Occupied", tenant: "Bob Smith" },
  { id: 103, propertyId: 1, number: "103", type: "1B/1B", sqft: 750, rent: 2250, status: "Vacant", tenant: "-" },
  { id: 201, propertyId: 2, number: "201", type: "Office", sqft: 2000, rent: 5000, status: "Occupied", tenant: "TechCorp Inc." },
];

const mockAmenities = [
  { id: 1, propertyId: 1, name: "Swimming Pool", type: "Recreation", status: "Open" },
  { id: 2, propertyId: 1, name: "Gym", type: "Fitness", status: "Open" },
  { id: 3, propertyId: 2, name: "Conference Room", type: "Business", status: "Booked" },
];

const mockParking = [
  { id: 1, propertyId: 1, spot: "P-101", type: "Covered", assignedTo: "Unit 101" },
  { id: 2, propertyId: 1, spot: "P-102", type: "Uncovered", assignedTo: "Unit 102" },
  { id: 3, propertyId: 2, spot: "G-01", type: "Garage", assignedTo: "TechCorp Inc." },
];

const mockAssets = [
  { id: 1, propertyId: 1, name: "HVAC Unit A", serial: "SN-998877", type: "Mechanical", condition: "Good" },
  { id: 2, propertyId: 1, name: "Pool Pump", serial: "SN-112233", type: "Mechanical", condition: "Needs Service" },
];

const mockInspections = [
  { id: 1, propertyId: 1, type: "Annual Safety", date: "2023-11-15", inspector: "SafeCheck LLC", status: "Passed" },
  { id: 2, propertyId: 1, type: "Fire Alarm", date: "2023-10-01", inspector: "City Fire Dept", status: "Passed" },
];

const mockViolations = [
  { id: 1, propertyId: 1, type: "Noise Complaint", date: "2023-12-05", unit: "102", status: "Resolved" },
];

const mockDocuments = [
  { id: 1, propertyId: 1, name: "Property Deed.pdf", type: "Legal", date: "2020-01-15", size: "2.4 MB" },
  { id: 2, propertyId: 1, name: "Insurance Policy 2024.pdf", type: "Insurance", date: "2024-01-01", size: "1.1 MB" },
];

type ViewMode = 'list' | 'details' | 'create' | 'edit';

export default function Properties() {
  const [properties, setProperties] = useState(initialProperties);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);
  const [editingPropertyId, setEditingPropertyId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Archived">("All");

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "",
    status: "Active",
    // Optional
    internalCode: "",
    manager: "",
    yearBuilt: "",
    units: "",
    notes: "",
    rentDueDay: "1st",
    lateFeeRule: "",
    allowOnlinePayments: false,
    allowMaintenanceRequests: false
  });

  const filteredProperties = properties.filter(p => {
    const fullAddress = `${p.address} ${p.city} ${p.state}`.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          fullAddress.includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const selectedProperty = properties.find(p => p.id === selectedPropertyId);

  const toggleArchive = (id: number) => {
    setProperties(properties.map(p => {
      if (p.id === id) {
        return { ...p, status: p.status === "Active" ? "Archived" : "Active" };
      }
      return p;
    }));
  };

  const handleCreateNew = () => {
    setFormData({
      name: "",
      type: "",
      address: "",
      city: "",
      state: "",
      zip: "",
      country: "",
      status: "Active",
      internalCode: "",
      manager: "",
      yearBuilt: "",
      units: "",
      notes: "",
      rentDueDay: "1st",
      lateFeeRule: "",
      allowOnlinePayments: false,
      allowMaintenanceRequests: false
    });
    setEditingPropertyId(null);
    setViewMode('create');
  };

  const handleEdit = (property: any) => {
    setFormData({
      name: property.name,
      type: property.type,
      address: property.address,
      city: property.city,
      state: property.state,
      zip: property.zip,
      country: property.country,
      status: property.status,
      internalCode: property.internalCode || "",
      manager: property.manager || "",
      yearBuilt: property.yearBuilt || "",
      units: property.units.toString() || "",
      notes: property.notes || "",
      rentDueDay: property.rentDueDay || "1st",
      lateFeeRule: property.lateFeeRule || "",
      allowOnlinePayments: property.allowOnlinePayments || false,
      allowMaintenanceRequests: property.allowMaintenanceRequests || false
    });
    setEditingPropertyId(property.id);
    setViewMode('edit');
  };

  const handleSave = () => {
    if (viewMode === 'edit' && editingPropertyId) {
      setProperties(properties.map(p => 
        p.id === editingPropertyId 
          ? { 
              ...p, 
              ...formData,
              units: parseInt(formData.units) || 0 // Ensure units is a number
            } 
          : p
      ));
      if (selectedPropertyId === editingPropertyId) {
        setViewMode('details');
      } else {
        setViewMode('list');
      }
    } else {
      const newId = Math.max(...properties.map(p => p.id)) + 1;
      setProperties([...properties, {
        id: newId,
        ...formData,
        units: parseInt(formData.units) || 0,
        occupancy: 0,
        image: "https://images.unsplash.com/photo-1460317442991-0ec209397118?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3" // Placeholder
      }]);
      setViewMode('list');
    }
  };

  const handleCancel = () => {
    if (viewMode === 'edit' && selectedPropertyId) {
      setViewMode('details');
    } else {
      setViewMode('list');
    }
  };

  // Render Content based on View Mode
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
                {viewMode === 'create' ? "Add New Property" : "Edit Property"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {viewMode === 'create' ? "Enter the details for your new property." : "Update property information."}
              </p>
            </div>
          </div>

          <div className="space-y-8">
            {/* Required Details */}
            <Card>
              <CardHeader>
                <CardTitle>Core Details</CardTitle>
                <CardDescription>These fields are required to save the property.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Property Name *</Label>
                    <Input 
                      id="name" 
                      value={formData.name} 
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="e.g. Sunset Apartments" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Property Type *</Label>
                    <Select 
                      value={formData.type} 
                      onValueChange={(value) => setFormData({...formData, type: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {PROPERTY_TYPES.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">Street Address *</Label>
                    <Input 
                      id="address" 
                      value={formData.address} 
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      placeholder="123 Main St" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input 
                      id="city" 
                      value={formData.city} 
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State / Province *</Label>
                    <Input 
                      id="state" 
                      value={formData.state} 
                      onChange={(e) => setFormData({...formData, state: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zip">Postal / ZIP Code *</Label>
                    <Input 
                      id="zip" 
                      value={formData.zip} 
                      onChange={(e) => setFormData({...formData, zip: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country *</Label>
                    <Input 
                      id="country" 
                      value={formData.country} 
                      onChange={(e) => setFormData({...formData, country: e.target.value})}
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
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Archived">Archived</SelectItem>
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
                 {/* Ownership & Management */}
                 <Card>
                   <CardHeader>
                     <CardTitle className="text-base">Ownership & Management</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="internalCode">Internal Code / Ref ID</Label>
                        <Input 
                          id="internalCode" 
                          value={formData.internalCode} 
                          onChange={(e) => setFormData({...formData, internalCode: e.target.value})}
                          placeholder="e.g. PROP-001" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="manager">Assigned Manager</Label>
                        <Input 
                          id="manager" 
                          value={formData.manager} 
                          onChange={(e) => setFormData({...formData, manager: e.target.value})}
                          placeholder="Manager Name" 
                        />
                      </div>
                   </CardContent>
                 </Card>

                 {/* Property Info */}
                 <Card>
                   <CardHeader>
                     <CardTitle className="text-base">Property Info</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="yearBuilt">Year Built</Label>
                        <Input 
                          id="yearBuilt" 
                          type="number"
                          value={formData.yearBuilt} 
                          onChange={(e) => setFormData({...formData, yearBuilt: e.target.value})}
                          placeholder="YYYY" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="units">Number of Units</Label>
                        <div className="flex gap-2">
                          <Input 
                            id="units" 
                            type="number"
                            value={formData.units} 
                            onChange={(e) => setFormData({...formData, units: e.target.value})}
                            placeholder="0" 
                          />
                          <Button variant="outline" size="icon" title="Import Units from CSV">
                            <Upload className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="text-[10px] text-muted-foreground">You can auto-calculate this later.</p>
                      </div>
                   </CardContent>
                 </Card>

                 {/* Financial Defaults */}
                 <Card>
                   <CardHeader>
                     <CardTitle className="text-base">Financial Defaults</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="rentDueDay">Default Rent Due Day</Label>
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
                      <div className="space-y-2">
                        <Label htmlFor="lateFeeRule">Default Late Fee Rule</Label>
                        <Input 
                          id="lateFeeRule" 
                          value={formData.lateFeeRule} 
                          onChange={(e) => setFormData({...formData, lateFeeRule: e.target.value})}
                          placeholder="e.g. 5% after 5 days" 
                        />
                      </div>
                   </CardContent>
                 </Card>

                 {/* Operational Settings */}
                 <Card>
                   <CardHeader>
                     <CardTitle className="text-base">Operational Settings</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="onlinePayments">Allow Online Payments</Label>
                          <p className="text-xs text-muted-foreground">Tenants can pay rent via portal</p>
                        </div>
                        <Switch 
                          id="onlinePayments" 
                          checked={formData.allowOnlinePayments}
                          onCheckedChange={(checked) => setFormData({...formData, allowOnlinePayments: checked})}
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="maintenanceRequests">Allow Maintenance Requests</Label>
                          <p className="text-xs text-muted-foreground">Tenants can submit issues</p>
                        </div>
                        <Switch 
                          id="maintenanceRequests" 
                          checked={formData.allowMaintenanceRequests}
                          onCheckedChange={(checked) => setFormData({...formData, allowMaintenanceRequests: checked})}
                        />
                      </div>
                   </CardContent>
                 </Card>
               </div>

               <Card>
                 <CardHeader>
                   <CardTitle className="text-base">Notes</CardTitle>
                 </CardHeader>
                 <CardContent>
                   <Textarea 
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      placeholder="Add any internal notes about this property..."
                      className="min-h-[100px]"
                   />
                 </CardContent>
               </Card>
            </div>
            
            <div className="flex items-center justify-end gap-4 pt-4">
              <Button variant="outline" onClick={handleCancel}>Cancel</Button>
              <Button onClick={handleSave} className="min-w-[120px]">
                <Save className="mr-2 h-4 w-4" /> 
                {viewMode === 'create' ? "Create Property" : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Filter linked data
  const propertyUnits = mockUnits.filter(u => u.propertyId === selectedPropertyId);
  const propertyAmenities = mockAmenities.filter(a => a.propertyId === selectedPropertyId);
  const propertyParking = mockParking.filter(p => p.propertyId === selectedPropertyId);
  const propertyAssets = mockAssets.filter(a => a.propertyId === selectedPropertyId);
  const propertyInspections = mockInspections.filter(i => i.propertyId === selectedPropertyId);
  const propertyViolations = mockViolations.filter(v => v.propertyId === selectedPropertyId);
  const propertyDocuments = mockDocuments.filter(d => d.propertyId === selectedPropertyId);

  if (viewMode === 'details' && selectedProperty) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => {
              setSelectedPropertyId(null);
              setViewMode('list');
            }}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{selectedProperty.name}</h1>
              <p className="text-muted-foreground text-sm">{selectedProperty.address}, {selectedProperty.city}</p>
            </div>
            <div className="ml-auto flex gap-2">
               <Button variant="outline" onClick={() => toggleArchive(selectedProperty.id)}>
                 <Archive className="mr-2 h-4 w-4" />
                 {selectedProperty.status === "Active" ? "Archive" : "Unarchive"}
               </Button>
               <Button onClick={() => handleEdit(selectedProperty)}>
                 <Edit2 className="mr-2 h-4 w-4" />
                 Edit Property
               </Button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-12">
            {/* Property Info Sidebar */}
            <Card className="md:col-span-4 lg:col-span-3 h-fit border-sidebar-border/50">
               <div className="aspect-video w-full overflow-hidden rounded-t-lg bg-muted">
                 <img src={selectedProperty.image} alt={selectedProperty.name} className="h-full w-full object-cover" />
               </div>
               <CardContent className="p-6 space-y-4">
                 <div>
                   <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Status</span>
                   <div className="mt-1">
                     <Badge variant={selectedProperty.status === "Active" ? "default" : "secondary"} className={
                        selectedProperty.status === "Active" 
                          ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20" 
                          : ""
                      }>
                       {selectedProperty.status}
                     </Badge>
                   </div>
                 </div>
                 <div>
                   <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Type</span>
                   <p className="font-medium mt-1">{selectedProperty.type}</p>
                 </div>
                 <div>
                   <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Location</span>
                   <p className="font-medium mt-1 text-sm">{selectedProperty.city}, {selectedProperty.state}</p>
                 </div>
                 <div>
                   <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Stats</span>
                   <div className="grid grid-cols-2 gap-2 mt-2">
                     <div className="p-3 bg-muted/50 rounded-lg border border-sidebar-border">
                       <p className="text-xs text-muted-foreground">Units</p>
                       <p className="text-xl font-bold">{selectedProperty.units}</p>
                     </div>
                     <div className="p-3 bg-muted/50 rounded-lg border border-sidebar-border">
                       <p className="text-xs text-muted-foreground">Occupancy</p>
                       <p className="text-xl font-bold">{selectedProperty.occupancy}%</p>
                     </div>
                   </div>
                 </div>
               </CardContent>
            </Card>

            {/* Main Tabs Content */}
            <div className="md:col-span-8 lg:col-span-9">
              <Tabs defaultValue="units" className="w-full">
                <TabsList className="bg-muted/50 border border-sidebar-border w-full justify-start h-auto p-1 overflow-x-auto">
                  <TabsTrigger value="units">Units</TabsTrigger>
                  <TabsTrigger value="amenities">Amenities</TabsTrigger>
                  <TabsTrigger value="parking">Parking</TabsTrigger>
                  <TabsTrigger value="assets">Assets</TabsTrigger>
                  <TabsTrigger value="inspections">Inspections</TabsTrigger>
                  <TabsTrigger value="violations">Violations</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                </TabsList>
                
                <div className="mt-4">
                  <TabsContent value="units">
                    <Card className="border-sidebar-border/50">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                          <CardTitle>Units</CardTitle>
                          <CardDescription>Manage units linked to {selectedProperty.name}</CardDescription>
                        </div>
                        <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Add Unit</Button>
                      </CardHeader>
                      <CardContent>
                        {propertyUnits.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Unit #</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Tenant</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Rent</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {propertyUnits.map((u) => (
                                <TableRow key={u.id}>
                                  <TableCell className="font-medium">{u.number}</TableCell>
                                  <TableCell>{u.type}</TableCell>
                                  <TableCell>{u.tenant}</TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className={u.status === "Occupied" ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/10" : "text-orange-500 border-orange-500/20 bg-orange-500/10"}>
                                      {u.status}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-right">${u.rent.toLocaleString()}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                            <Building2 className="h-10 w-10 mb-3 opacity-20" />
                            <p>No units found for this property.</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="amenities">
                    <Card className="border-sidebar-border/50">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Amenities</CardTitle>
                        <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Add Amenity</Button>
                      </CardHeader>
                      <CardContent>
                        {propertyAmenities.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {propertyAmenities.map((a) => (
                                <TableRow key={a.id}>
                                  <TableCell className="font-medium">{a.name}</TableCell>
                                  <TableCell>{a.type}</TableCell>
                                  <TableCell>
                                    <Badge variant="outline">{a.status}</Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                            <FolderOpen className="h-10 w-10 mb-3 opacity-20" />
                            <p>No amenities listed.</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="parking">
                    <Card className="border-sidebar-border/50">
                       <CardHeader className="flex flex-row items-center justify-between">
                         <CardTitle>Parking</CardTitle>
                         <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Add Spot</Button>
                       </CardHeader>
                       <CardContent>
                        {propertyParking.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Spot #</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Assigned To</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {propertyParking.map((p) => (
                                <TableRow key={p.id}>
                                  <TableCell className="font-medium">{p.spot}</TableCell>
                                  <TableCell>{p.type}</TableCell>
                                  <TableCell>{p.assignedTo}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                            <Car className="h-10 w-10 mb-3 opacity-20" />
                            <p>No parking spaces configured.</p>
                          </div>
                        )}
                       </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="assets">
                    <Card className="border-sidebar-border/50">
                       <CardHeader className="flex flex-row items-center justify-between">
                         <CardTitle>Assets</CardTitle>
                         <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Add Asset</Button>
                       </CardHeader>
                       <CardContent>
                        {propertyAssets.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Serial #</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Condition</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {propertyAssets.map((a) => (
                                <TableRow key={a.id}>
                                  <TableCell className="font-medium">{a.name}</TableCell>
                                  <TableCell className="font-mono text-xs">{a.serial}</TableCell>
                                  <TableCell>{a.type}</TableCell>
                                  <TableCell>
                                    <Badge variant={a.condition === "Good" ? "outline" : "destructive"}>
                                      {a.condition}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                            <Box className="h-10 w-10 mb-3 opacity-20" />
                            <p>No assets tracked.</p>
                          </div>
                        )}
                       </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="inspections">
                    <Card className="border-sidebar-border/50">
                       <CardHeader className="flex flex-row items-center justify-between">
                         <CardTitle>Inspections</CardTitle>
                         <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Log Inspection</Button>
                       </CardHeader>
                       <CardContent>
                        {propertyInspections.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Type</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Inspector</TableHead>
                                <TableHead>Result</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {propertyInspections.map((i) => (
                                <TableRow key={i.id}>
                                  <TableCell className="font-medium">{i.type}</TableCell>
                                  <TableCell>{i.date}</TableCell>
                                  <TableCell>{i.inspector}</TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2 text-emerald-500">
                                      <CheckCircle2 className="h-4 w-4" />
                                      {i.status}
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                            <ClipboardCheck className="h-10 w-10 mb-3 opacity-20" />
                            <p>No inspection records.</p>
                          </div>
                        )}
                       </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="violations">
                    <Card className="border-sidebar-border/50">
                       <CardHeader className="flex flex-row items-center justify-between">
                         <CardTitle>Violations</CardTitle>
                         <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Record Violation</Button>
                       </CardHeader>
                       <CardContent>
                        {propertyViolations.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Type</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Unit</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {propertyViolations.map((v) => (
                                <TableRow key={v.id}>
                                  <TableCell className="font-medium">{v.type}</TableCell>
                                  <TableCell>{v.date}</TableCell>
                                  <TableCell>Unit {v.unit}</TableCell>
                                  <TableCell>
                                    <Badge variant="secondary">{v.status}</Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                            <AlertTriangle className="h-10 w-10 mb-3 opacity-20" />
                            <p>No violations reported.</p>
                          </div>
                        )}
                       </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="documents">
                    <Card className="border-sidebar-border/50">
                       <CardHeader className="flex flex-row items-center justify-between">
                         <CardTitle>Documents</CardTitle>
                         <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Upload</Button>
                       </CardHeader>
                       <CardContent>
                        {propertyDocuments.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Size</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {propertyDocuments.map((d) => (
                                <TableRow key={d.id}>
                                  <TableCell className="font-medium flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                    {d.name}
                                  </TableCell>
                                  <TableCell>{d.type}</TableCell>
                                  <TableCell>{d.date}</TableCell>
                                  <TableCell className="text-right text-muted-foreground font-mono text-xs">{d.size}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
                            <FileText className="h-10 w-10 mb-3 opacity-20" />
                            <p>No documents uploaded.</p>
                          </div>
                        )}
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

  // Default List View
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Properties</h1>
          <p className="text-muted-foreground mt-2">
            Manage your real estate portfolio, units, and occupancy.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2 flex-1 w-full md:max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search properties..."
                className="pl-9 bg-card border-sidebar-border"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-sidebar-border">
                  <Filter className="mr-2 h-4 w-4" />
                  Status: {statusFilter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setStatusFilter("All")}>All</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter("Active")}>Active</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter("Archived")}>Archived</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <Button onClick={handleCreateNew} className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="mr-2 h-4 w-4" /> Add Property
          </Button>
        </div>

        <div className="rounded-md border border-sidebar-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="border-sidebar-border hover:bg-transparent">
                <TableHead>Property</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Units</TableHead>
                <TableHead className="text-right">Occupancy</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProperties.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No properties found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProperties.map((property) => (
                  <TableRow 
                    key={property.id} 
                    className="border-sidebar-border hover:bg-accent/50 cursor-pointer group"
                    onClick={() => {
                      setSelectedPropertyId(property.id);
                      setViewMode('details');
                    }}
                  >
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-16 overflow-hidden rounded-md bg-muted">
                          <img 
                            src={property.image} 
                            alt={property.name} 
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-medium text-foreground">{property.name}</div>
                          <div className="text-xs text-muted-foreground">{property.address}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{property.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{property.city}, {property.state}</div>
                    </TableCell>
                    <TableCell className="text-right">{property.units}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className={property.occupancy >= 95 ? "text-emerald-500" : property.occupancy >= 90 ? "text-blue-500" : "text-yellow-500"}>
                          {property.occupancy}%
                        </span>
                        <div className="h-2 w-16 rounded-full bg-secondary overflow-hidden">
                          <div 
                            className={property.occupancy >= 95 ? "bg-emerald-500 h-full" : property.occupancy >= 90 ? "bg-blue-500 h-full" : "bg-yellow-500 h-full"} 
                            style={{ width: `${property.occupancy}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        property.status === "Active" 
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" 
                          : "border-muted bg-muted/50 text-muted-foreground"
                      }>
                        {property.status}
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
