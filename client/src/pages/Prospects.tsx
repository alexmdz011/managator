import { useState } from "react";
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
  Search,
  Plus,
  ArrowLeft,
  MoreHorizontal,
  Trash2,
  Edit2,
  Phone,
  Mail,
  Calendar,
  Eye,
  UserPlus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Prospect, Property, Unit } from "@shared/schema";

type ViewMode = "list" | "detail";

const STATUS_OPTIONS = [
  "New",
  "Contacted",
  "Showing Scheduled",
  "Application Submitted",
  "Approved",
  "Rejected",
];
const SOURCE_OPTIONS = ["Manual", "Website", "Referral", "Walk-in"];

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  propertyId: null as number | null,
  unitId: null as number | null,
  source: "Manual",
  status: "New",
  notes: "",
};

export default function Prospects() {
  const [, navigate] = useLocation();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [prospectToDelete, setProspectToDelete] = useState<number | null>(null);
  const [formData, setFormData] = useState(initialFormData);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: prospects = [], isLoading } = useQuery<Prospect[]>({
    queryKey: ["/api/prospects"],
    queryFn: async () => {
      const res = await fetch("/api/prospects", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch prospects");
      return res.json();
    },
  });

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
    queryFn: async () => {
      const res = await fetch("/api/properties", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch properties");
      return res.json();
    },
  });

  const { data: units = [] } = useQuery<Unit[]>({
    queryKey: ["/api/units"],
    queryFn: async () => {
      const res = await fetch("/api/units", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch units");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch("/api/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create prospect");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prospects"] });
      toast({ title: "Prospect created successfully" });
      setSheetOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to create prospect", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      const res = await fetch(`/api/prospects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update prospect");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prospects"] });
      toast({ title: "Prospect updated successfully" });
      setSheetOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to update prospect", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/prospects/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete prospect");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prospects"] });
      toast({ title: "Prospect deleted successfully" });
      setDeleteDialogOpen(false);
      setProspectToDelete(null);
      if (viewMode === "detail") {
        setViewMode("list");
        setSelectedProspect(null);
      }
    },
    onError: () => {
      toast({ title: "Failed to delete prospect", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setIsEditing(false);
  };

  const handleCreateNew = () => {
    resetForm();
    setSheetOpen(true);
  };

  const handleEdit = (prospect: Prospect) => {
    setFormData({
      name: prospect.name,
      email: prospect.email,
      phone: prospect.phone || "",
      propertyId: prospect.propertyId,
      unitId: prospect.unitId,
      source: prospect.source || "Manual",
      status: prospect.status,
      notes: prospect.notes || "",
    });
    setIsEditing(true);
    setSelectedProspect(prospect);
    setSheetOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && selectedProspect) {
      updateMutation.mutate({ id: selectedProspect.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleView = (prospect: Prospect) => {
    setSelectedProspect(prospect);
    setViewMode("detail");
  };

  const handleScheduleShowing = (prospect: Prospect) => {
    navigate(`/manager/showings?action=create&prospectId=${prospect.id}`);
  };

  const filteredProspects = prospects.filter((prospect) => {
    const matchesSearch =
      prospect.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prospect.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || prospect.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "New":
        return "border-blue-500/20 bg-blue-500/10 text-blue-500";
      case "Contacted":
        return "border-amber-500/20 bg-amber-500/10 text-amber-500";
      case "Showing Scheduled":
        return "border-purple-500/20 bg-purple-500/10 text-purple-500";
      case "Application Submitted":
        return "border-cyan-500/20 bg-cyan-500/10 text-cyan-500";
      case "Approved":
        return "border-emerald-500/20 bg-emerald-500/10 text-emerald-500";
      case "Rejected":
        return "border-rose-500/20 bg-rose-500/10 text-rose-500";
      default:
        return "border-muted bg-muted/50 text-muted-foreground";
    }
  };

  const getPropertyName = (propertyId: number | null) => {
    if (!propertyId) return "-";
    const property = properties.find((p) => p.id === propertyId);
    return property?.name || "-";
  };

  const getUnitNumber = (unitId: number | null) => {
    if (!unitId) return "";
    const unit = units.find((u) => u.id === unitId);
    return unit ? `Unit ${unit.number}` : "";
  };

  const filteredUnits = formData.propertyId
    ? units.filter((u) => u.propertyId === formData.propertyId)
    : [];

  if (viewMode === "detail" && selectedProspect) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setViewMode("list");
                setSelectedProspect(null);
              }}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {selectedProspect.name}
              </h1>
              <p className="text-muted-foreground">Prospect Details</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedProspect.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedProspect.phone || "Not provided"}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Interest Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Property Interest</p>
                  <p className="font-medium">
                    {getPropertyName(selectedProspect.propertyId)}
                    {selectedProspect.unitId && ` - ${getUnitNumber(selectedProspect.unitId)}`}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Source</p>
                  <p className="font-medium">{selectedProspect.source || "Manual"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge
                    variant="outline"
                    className={getStatusBadgeClass(selectedProspect.status)}
                  >
                    {selectedProspect.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {selectedProspect.notes && (
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap">{selectedProspect.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="flex gap-2">
            <Button onClick={() => handleEdit(selectedProspect)} data-testid="button-edit-prospect">
              <Edit2 className="mr-2 h-4 w-4" /> Edit
            </Button>
            <Button
              variant="outline"
              onClick={() => handleScheduleShowing(selectedProspect)}
              data-testid="button-schedule-showing"
            >
              <Calendar className="mr-2 h-4 w-4" /> Schedule Showing
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setProspectToDelete(selectedProspect.id);
                setDeleteDialogOpen(true);
              }}
              data-testid="button-delete-prospect"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-prospects">
            Prospects
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage potential tenants who have shown interest in your properties.
          </p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <CardTitle>All Prospects</CardTitle>
              <Button onClick={handleCreateNew} data-testid="button-add-prospect">
                <UserPlus className="mr-2 h-4 w-4" /> Add Prospect
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search prospects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-prospects"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {STATUS_OPTIONS.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="text-center py-10 text-muted-foreground">
                Loading prospects...
              </div>
            ) : filteredProspects.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                No prospects found
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Property Interest</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProspects.map((prospect) => (
                    <TableRow
                      key={prospect.id}
                      className="cursor-pointer"
                      onClick={() => handleView(prospect)}
                      data-testid={`row-prospect-${prospect.id}`}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              {prospect.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{prospect.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {prospect.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="text-sm">
                            {getPropertyName(prospect.propertyId)}
                          </div>
                          {prospect.unitId && (
                            <div className="text-xs text-muted-foreground">
                              {getUnitNumber(prospect.unitId)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{prospect.source || "Manual"}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={getStatusBadgeClass(prospect.status)}
                        >
                          {prospect.status}
                        </Badge>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleView(prospect)}>
                              <Eye className="mr-2 h-4 w-4" /> View
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(prospect)}>
                              <Edit2 className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleScheduleShowing(prospect)}
                            >
                              <Calendar className="mr-2 h-4 w-4" /> Schedule Showing
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setProspectToDelete(prospect.id);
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

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{isEditing ? "Edit Prospect" : "Add New Prospect"}</SheetTitle>
            <SheetDescription>
              {isEditing
                ? "Update prospect information"
                : "Enter details for the new prospect"}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                data-testid="input-prospect-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                data-testid="input-prospect-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                data-testid="input-prospect-phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property">Property Interest</Label>
              <Select
                value={formData.propertyId?.toString() || ""}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    propertyId: value ? parseInt(value) : null,
                    unitId: null,
                  })
                }
              >
                <SelectTrigger data-testid="select-prospect-property">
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

            {formData.propertyId && filteredUnits.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="unit">Unit Interest</Label>
                <Select
                  value={formData.unitId?.toString() || ""}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      unitId: value ? parseInt(value) : null,
                    })
                  }
                >
                  <SelectTrigger data-testid="select-prospect-unit">
                    <SelectValue placeholder="Select unit (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredUnits.map((unit) => (
                      <SelectItem key={unit.id} value={unit.id.toString()}>
                        Unit {unit.number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <Select
                value={formData.source}
                onValueChange={(value) => setFormData({ ...formData, source: value })}
              >
                <SelectTrigger data-testid="select-prospect-source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SOURCE_OPTIONS.map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger data-testid="select-prospect-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                data-testid="input-prospect-notes"
              />
            </div>

            <SheetFooter>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-prospect">
                {isEditing ? "Update Prospect" : "Add Prospect"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Prospect</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this prospect? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => prospectToDelete && deleteMutation.mutate(prospectToDelete)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
