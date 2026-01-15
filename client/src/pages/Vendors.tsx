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
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faPlus, faMagnifyingGlass, faArrowLeft, faFloppyDisk, faEllipsis, faTrash, faPen, faBuilding, faUser
} from "@fortawesome/free-solid-svg-icons";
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
import type { Vendor } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit';

const serviceTypeOptions = [
  "Plumbing",
  "Electrical",
  "HVAC",
  "Appliance Repair",
  "General Maintenance",
  "Landscaping",
  "Cleaning",
  "Painting",
  "Roofing",
  "Flooring",
  "Other"
];

const initialFormData = {
  companyName: "",
  contactName: "",
  email: "",
  phone: "",
  address: "",
  serviceTypes: [] as string[],
  hourlyRate: null as number | null,
  isInternal: false,
  status: "Active",
  notes: "",
};

export default function Vendors() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingVendorId, setEditingVendorId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [formData, setFormData] = useState(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [vendorToDelete, setVendorToDelete] = useState<number | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: vendors = [], isLoading: vendorsLoading } = useQuery<Vendor[]>({
    queryKey: ['/api/vendors'],
    queryFn: async () => {
      const res = await fetch('/api/vendors', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch vendors');
      return res.json();
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...data,
          hourlyRate: data.hourlyRate || null,
        })
      });
      if (!res.ok) throw new Error('Failed to create vendor');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vendors'] });
      toast({ title: "Vendor created successfully" });
      setViewMode('list');
      setFormData(initialFormData);
    },
    onError: () => {
      toast({ title: "Failed to create vendor", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/vendors/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update vendor');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vendors'] });
      toast({ title: "Vendor updated successfully" });
      setViewMode('list');
      setFormData(initialFormData);
      setEditingVendorId(null);
    },
    onError: () => {
      toast({ title: "Failed to update vendor", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/vendors/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete vendor');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vendors'] });
      toast({ title: "Vendor deleted successfully" });
      setDeleteDialogOpen(false);
      setVendorToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete vendor", variant: "destructive" });
    }
  });

  const filteredVendors = vendors.filter(v => {
    const matchesSearch = v.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (v.contactName?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === "all" || v.status === statusFilter;
    const matchesType = typeFilter === "all" || 
      (typeFilter === "internal" && v.isInternal) || 
      (typeFilter === "external" && !v.isInternal);
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleCreateNew = () => {
    setFormData(initialFormData);
    setEditingVendorId(null);
    setViewMode('create');
  };

  const handleEdit = (vendor: Vendor) => {
    setFormData({
      companyName: vendor.companyName,
      contactName: vendor.contactName || "",
      email: vendor.email || "",
      phone: vendor.phone || "",
      address: vendor.address || "",
      serviceTypes: vendor.serviceTypes || [],
      hourlyRate: vendor.hourlyRate,
      isInternal: vendor.isInternal || false,
      status: vendor.status,
      notes: vendor.notes || "",
    });
    setEditingVendorId(vendor.id);
    setViewMode('edit');
  };

  const handleSave = () => {
    if (!formData.companyName) {
      toast({ title: "Company name is required", variant: "destructive" });
      return;
    }
    if (viewMode === 'edit' && editingVendorId) {
      updateMutation.mutate({ id: editingVendorId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setFormData(initialFormData);
    setEditingVendorId(null);
  };

  const toggleServiceType = (service: string) => {
    if (formData.serviceTypes.includes(service)) {
      setFormData({
        ...formData,
        serviceTypes: formData.serviceTypes.filter(s => s !== service)
      });
    } else {
      setFormData({
        ...formData,
        serviceTypes: [...formData.serviceTypes, service]
      });
    }
  };

  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto space-y-6 pb-10">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleCancel} data-testid="button-back">
              <FontAwesomeIcon icon={faArrowLeft} className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {viewMode === 'create' ? "Add New Vendor" : "Edit Vendor"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {viewMode === 'create' ? "Enter the details for the new vendor." : "Update vendor information."}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Vendor Details</CardTitle>
              <CardDescription>Configure the vendor settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name *</Label>
                  <Input 
                    id="companyName" 
                    data-testid="input-company-name"
                    value={formData.companyName} 
                    onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                    placeholder="e.g. ABC Plumbing" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactName">Contact Name</Label>
                  <Input 
                    id="contactName" 
                    data-testid="input-contact-name"
                    value={formData.contactName} 
                    onChange={(e) => setFormData({...formData, contactName: e.target.value})}
                    placeholder="e.g. John Smith" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email"
                    data-testid="input-email"
                    value={formData.email} 
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="e.g. contact@abcplumbing.com" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input 
                    id="phone" 
                    data-testid="input-phone"
                    value={formData.phone} 
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="e.g. (555) 123-4567" 
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input 
                    id="address" 
                    data-testid="input-address"
                    value={formData.address} 
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    placeholder="e.g. 123 Main St, City, State" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                  <Input 
                    id="hourlyRate" 
                    type="number"
                    data-testid="input-hourly-rate"
                    value={formData.hourlyRate || ""} 
                    onChange={(e) => setFormData({...formData, hourlyRate: e.target.value ? parseInt(e.target.value) : null})}
                    placeholder="0"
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
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-0.5">
                  <Label htmlFor="isInternal">Internal Vendor</Label>
                  <p className="text-xs text-muted-foreground">Mark if this is an in-house maintenance team</p>
                </div>
                <Switch 
                  id="isInternal" 
                  data-testid="switch-is-internal"
                  checked={formData.isInternal}
                  onCheckedChange={(checked) => setFormData({...formData, isInternal: checked})}
                />
              </div>

              <div className="space-y-2">
                <Label>Service Types</Label>
                <div className="flex flex-wrap gap-2">
                  {serviceTypeOptions.map(service => (
                    <Badge
                      key={service}
                      variant={formData.serviceTypes.includes(service) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleServiceType(service)}
                      data-testid={`badge-service-${service.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {service}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea 
                  id="notes"
                  data-testid="textarea-notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Internal notes about this vendor..."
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
              <FontAwesomeIcon icon={faFloppyDisk} className="mr-2 h-4 w-4" /> 
              {viewMode === 'create' ? "Create Vendor" : "Save Changes"}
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
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Vendors</h1>
            <p className="text-muted-foreground">Manage maintenance vendors and contractors</p>
          </div>
          <Button onClick={handleCreateNew} data-testid="button-add-vendor">
            <FontAwesomeIcon icon={faPlus} className="mr-2 h-4 w-4" /> Add Vendor
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Search vendors..." 
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[150px]" data-testid="filter-type">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="internal">Internal</SelectItem>
              <SelectItem value="external">External</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]" data-testid="filter-status">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            {vendorsLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading...</div>
            ) : filteredVendors.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                {vendors.length === 0 ? "No vendors yet. Add one to get started." : "No vendors match your filters."}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Services</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[70px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVendors.map((vendor) => (
                    <TableRow key={vendor.id} data-testid={`row-vendor-${vendor.id}`}>
                      <TableCell className="font-medium">{vendor.companyName}</TableCell>
                      <TableCell>{vendor.contactName || "-"}</TableCell>
                      <TableCell>{vendor.phone || "-"}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {vendor.serviceTypes?.slice(0, 2).map(s => (
                            <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                          ))}
                          {(vendor.serviceTypes?.length || 0) > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{(vendor.serviceTypes?.length || 0) - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={vendor.isInternal ? "default" : "outline"}>
                          {vendor.isInternal ? (
                            <><FontAwesomeIcon icon={faUser} className="mr-1 h-3 w-3" /> Internal</>
                          ) : (
                            <><FontAwesomeIcon icon={faBuilding} className="mr-1 h-3 w-3" /> External</>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={vendor.status === "Active" ? "default" : "secondary"}>
                          {vendor.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${vendor.id}`}>
                              <FontAwesomeIcon icon={faEllipsis} className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(vendor)}>
                              <FontAwesomeIcon icon={faPen} className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => {
                                setVendorToDelete(vendor.id);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <FontAwesomeIcon icon={faTrash} className="mr-2 h-4 w-4" /> Delete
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
            <DialogTitle>Delete Vendor</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this vendor? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => vendorToDelete && deleteMutation.mutate(vendorToDelete)}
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
