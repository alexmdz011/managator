import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useRef } from "react";
import { FolderOpen, Upload, File, FileText, Image, FileSpreadsheet, FileArchive, MoreHorizontal, Download, Trash2, Search, Filter, Plus } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface Document {
  id: number;
  name: string;
  type: string;
  category: string;
  size: number;
  propertyId: number | null;
  propertyName: string | null;
  uploadedById: number;
  uploadedByName: string;
  url: string;
  createdAt: string;
}

const categories = [
  "Lease Agreements",
  "Insurance",
  "Tax Documents",
  "Invoices",
  "Receipts",
  "Maintenance Records",
  "Inspection Reports",
  "Legal Documents",
  "Correspondence",
  "Other"
];

function getFileIcon(type: string) {
  if (type.startsWith("image/")) return <Image className="h-4 w-4 text-blue-500" />;
  if (type.includes("pdf")) return <FileText className="h-4 w-4 text-red-500" />;
  if (type.includes("spreadsheet") || type.includes("excel") || type.includes("csv")) return <FileSpreadsheet className="h-4 w-4 text-green-500" />;
  if (type.includes("zip") || type.includes("rar") || type.includes("archive")) return <FileArchive className="h-4 w-4 text-yellow-500" />;
  return <File className="h-4 w-4 text-muted-foreground" />;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export default function Documents() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState("Other");
  const [uploadPropertyId, setUploadPropertyId] = useState<string>("");
  const [uploadTenantId, setUploadTenantId] = useState<string>("");
  const [uploadUnitId, setUploadUnitId] = useState<string>("");
  const [uploadAssetId, setUploadAssetId] = useState<string>("");
  const [uploadParkingId, setUploadParkingId] = useState<string>("");
  const [uploadAmenityId, setUploadAmenityId] = useState<string>("");
  const [uploadVendorId, setUploadVendorId] = useState<string>("");
  const [uploadLeaseId, setUploadLeaseId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ["documents"],
    queryFn: async () => {
      const response = await fetch("/api/documents");
      if (!response.ok) throw new Error("Failed to fetch documents");
      return response.json();
    },
  });

  const { data: properties = [] } = useQuery<any[]>({
    queryKey: ["properties"],
    queryFn: async () => {
      const response = await fetch("/api/properties");
      if (!response.ok) throw new Error("Failed to fetch properties");
      return response.json();
    },
  });

  const { data: tenants = [] } = useQuery<any[]>({
    queryKey: ["tenants"],
    queryFn: async () => {
      const response = await fetch("/api/tenants");
      if (!response.ok) return [];
      return response.json();
    },
  });

  const { data: units = [] } = useQuery<any[]>({
    queryKey: ["units"],
    queryFn: async () => {
      const response = await fetch("/api/units");
      if (!response.ok) return [];
      return response.json();
    },
  });

  const { data: assets = [] } = useQuery<any[]>({
    queryKey: ["assets"],
    queryFn: async () => {
      const response = await fetch("/api/assets");
      if (!response.ok) return [];
      return response.json();
    },
  });

  const { data: parkingSpaces = [] } = useQuery<any[]>({
    queryKey: ["parking"],
    queryFn: async () => {
      const response = await fetch("/api/parking");
      if (!response.ok) return [];
      return response.json();
    },
  });

  const { data: amenities = [] } = useQuery<any[]>({
    queryKey: ["amenities"],
    queryFn: async () => {
      const response = await fetch("/api/amenities");
      if (!response.ok) return [];
      return response.json();
    },
  });

  const { data: vendors = [] } = useQuery<any[]>({
    queryKey: ["vendors"],
    queryFn: async () => {
      const response = await fetch("/api/vendors");
      if (!response.ok) return [];
      return response.json();
    },
  });

  const { data: leases = [] } = useQuery<any[]>({
    queryKey: ["leases"],
    queryFn: async () => {
      const response = await fetch("/api/leases");
      if (!response.ok) return [];
      return response.json();
    },
  });

  const saveDocumentMutation = useMutation({
    mutationFn: async (data: { 
      name: string; 
      type: string; 
      category: string; 
      size: number; 
      propertyId?: string; 
      tenantId?: string;
      unitId?: string;
      assetId?: string;
      parkingId?: string;
      amenityId?: string;
      vendorId?: string;
      leaseId?: string;
      url: string 
    }) => {
      const response = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to save document");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast({ title: "Document uploaded successfully" });
      setUploadDialogOpen(false);
      setSelectedFile(null);
      setUploadCategory("Other");
      setUploadPropertyId("");
      setUploadTenantId("");
      setUploadUnitId("");
      setUploadAssetId("");
      setUploadParkingId("");
      setUploadAmenityId("");
      setUploadVendorId("");
      setUploadLeaseId("");
    },
    onError: (error: Error) => {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete document");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast({ title: "Document deleted" });
    },
    onError: () => {
      toast({ title: "Delete failed", variant: "destructive" });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setIsUploading(true);
    
    try {
      // Step 1: Request presigned URL from backend
      const urlResponse = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: selectedFile.name,
          size: selectedFile.size,
          contentType: selectedFile.type || "application/octet-stream",
        }),
      });
      
      if (!urlResponse.ok) {
        throw new Error("Failed to get upload URL");
      }
      
      const { uploadURL, objectPath } = await urlResponse.json();
      
      // Step 2: Upload file directly to presigned URL
      const uploadResponse = await fetch(uploadURL, {
        method: "PUT",
        body: selectedFile,
        headers: { "Content-Type": selectedFile.type || "application/octet-stream" },
      });
      
      if (!uploadResponse.ok) {
        throw new Error("Failed to upload file to storage");
      }
      
      // Step 3: Save document metadata to database
      await saveDocumentMutation.mutateAsync({
        name: selectedFile.name,
        type: selectedFile.type || "application/octet-stream",
        category: uploadCategory,
        size: selectedFile.size,
        propertyId: uploadPropertyId && uploadPropertyId !== "none" ? uploadPropertyId : undefined,
        tenantId: uploadTenantId && uploadTenantId !== "none" ? uploadTenantId : undefined,
        unitId: uploadUnitId && uploadUnitId !== "none" ? uploadUnitId : undefined,
        assetId: uploadAssetId && uploadAssetId !== "none" ? uploadAssetId : undefined,
        parkingId: uploadParkingId && uploadParkingId !== "none" ? uploadParkingId : undefined,
        amenityId: uploadAmenityId && uploadAmenityId !== "none" ? uploadAmenityId : undefined,
        vendorId: uploadVendorId && uploadVendorId !== "none" ? uploadVendorId : undefined,
        leaseId: uploadLeaseId && uploadLeaseId !== "none" ? uploadLeaseId : undefined,
        url: objectPath,
      });
    } catch (error: any) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "all" || doc.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
            <p className="text-muted-foreground text-sm">Manage and organize your property documents</p>
          </div>
          <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-upload-document">
                <Upload className="mr-2 h-4 w-4" />
                Upload Document
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Upload Document</DialogTitle>
                <DialogDescription>
                  Upload a document to your library. Supported formats: PDF, images, spreadsheets, and more.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>File</Label>
                  <div 
                    className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {selectedFile ? (
                      <div className="flex items-center justify-center gap-2">
                        {getFileIcon(selectedFile.type)}
                        <span className="font-medium">{selectedFile.name}</span>
                        <span className="text-muted-foreground text-sm">({formatFileSize(selectedFile.size)})</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Click to select a file</p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={handleFileSelect}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png,.gif,.zip,.rar"
                    data-testid="input-file"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={uploadCategory} onValueChange={setUploadCategory}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wide">Link to (Optional)</Label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Property</Label>
                    <Select value={uploadPropertyId} onValueChange={setUploadPropertyId}>
                      <SelectTrigger data-testid="select-property">
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {properties.map((prop: any) => (
                          <SelectItem key={prop.id} value={String(prop.id)}>{prop.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tenant</Label>
                    <Select value={uploadTenantId} onValueChange={setUploadTenantId}>
                      <SelectTrigger data-testid="select-tenant">
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {tenants.map((tenant: any) => (
                          <SelectItem key={tenant.id} value={String(tenant.id)}>{tenant.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Unit</Label>
                    <Select value={uploadUnitId} onValueChange={setUploadUnitId}>
                      <SelectTrigger data-testid="select-unit">
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {units.map((unit: any) => (
                          <SelectItem key={unit.id} value={String(unit.id)}>{unit.number} - {unit.propertyName || 'Unknown'}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Asset</Label>
                    <Select value={uploadAssetId} onValueChange={setUploadAssetId}>
                      <SelectTrigger data-testid="select-asset">
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {assets.map((asset: any) => (
                          <SelectItem key={asset.id} value={String(asset.id)}>{asset.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Parking</Label>
                    <Select value={uploadParkingId} onValueChange={setUploadParkingId}>
                      <SelectTrigger data-testid="select-parking">
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {parkingSpaces.map((space: any) => (
                          <SelectItem key={space.id} value={String(space.id)}>{space.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Amenity</Label>
                    <Select value={uploadAmenityId} onValueChange={setUploadAmenityId}>
                      <SelectTrigger data-testid="select-amenity">
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {amenities.map((amenity: any) => (
                          <SelectItem key={amenity.id} value={String(amenity.id)}>{amenity.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Vendor</Label>
                    <Select value={uploadVendorId} onValueChange={setUploadVendorId}>
                      <SelectTrigger data-testid="select-vendor">
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {vendors.map((vendor: any) => (
                          <SelectItem key={vendor.id} value={String(vendor.id)}>{vendor.companyName || vendor.contactName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Lease</Label>
                    <Select value={uploadLeaseId} onValueChange={setUploadLeaseId}>
                      <SelectTrigger data-testid="select-lease">
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {leases.map((lease: any) => (
                          <SelectItem key={lease.id} value={String(lease.id)}>{lease.tenantName || `Lease #${lease.id}`}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleUpload} disabled={!selectedFile || isUploading} data-testid="button-confirm-upload">
                  {isUploading ? "Uploading..." : "Upload"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-full sm:w-[200px]" data-testid="select-filter-category">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading documents...</div>
            ) : filteredDocuments.length === 0 ? (
              <div className="text-center py-12">
                <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium">No documents yet</h3>
                <p className="text-sm text-muted-foreground mt-1">Upload your first document to get started</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Uploaded</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocuments.map((doc) => (
                    <TableRow key={doc.id} data-testid={`row-document-${doc.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getFileIcon(doc.type)}
                          <span className="font-medium">{doc.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{doc.category}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {doc.propertyName || "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatFileSize(doc.size)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(doc.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <a href={doc.url} target="_blank" rel="noopener noreferrer">
                                <Download className="mr-2 h-4 w-4" />
                                Download
                              </a>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => deleteMutation.mutate(doc.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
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
    </Layout>
  );
}
