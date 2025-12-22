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
  Search, ArrowLeft, MoreHorizontal, Trash2, Eye, Calendar, Clock, User, Phone, Mail, Video, MapPin, Edit2, Copy, Link
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import type { Showing, Property, Unit, User as UserType } from "@shared/schema";

type ViewMode = 'list' | 'detail';

const STATUS_OPTIONS = ['New', 'Scheduled', 'Completed', 'No-Show', 'Cancelled'];
const SHOWING_TYPES = ['in-person', 'virtual'];

export default function Showings() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedShowing, setSelectedShowing] = useState<Showing | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [showingToDelete, setShowingToDelete] = useState<number | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    status: "",
    scheduledDate: "",
    scheduledTime: "",
    internalNotes: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: showings = [], isLoading } = useQuery<Showing[]>({
    queryKey: ['/api/showings'],
    queryFn: async () => {
      const res = await fetch('/api/showings', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch showings');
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

  const { data: managers = [] } = useQuery<UserType[]>({
    queryKey: ['/api/users/managers'],
    queryFn: async () => {
      const res = await fetch('/api/admin/users', { credentials: 'include' });
      if (!res.ok) return [];
      const users = await res.json();
      return users.filter((u: UserType) => u.role === 'manager' || u.role === 'superadmin');
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Showing> }) => {
      const res = await fetch(`/api/showings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update showing');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/showings'] });
      toast({ title: "Showing updated" });
      setEditDialogOpen(false);
      if (selectedShowing) {
        fetchShowingDetail(selectedShowing.id);
      }
    },
    onError: () => toast({ title: "Failed to update showing", variant: "destructive" })
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/showings/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete showing');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/showings'] });
      toast({ title: "Showing deleted" });
      setDeleteDialogOpen(false);
      if (viewMode === 'detail') {
        setViewMode('list');
        setSelectedShowing(null);
      }
    },
    onError: () => toast({ title: "Failed to delete showing", variant: "destructive" })
  });

  const fetchShowingDetail = async (id: number) => {
    const res = await fetch(`/api/showings/${id}`, { credentials: 'include' });
    if (res.ok) {
      const showing = await res.json();
      setSelectedShowing(showing);
    }
  };

  const handleViewDetail = async (id: number) => {
    await fetchShowingDetail(id);
    setViewMode('detail');
  };

  const handleEdit = (showing: Showing) => {
    setEditForm({
      status: showing.status,
      scheduledDate: showing.scheduledDate || "",
      scheduledTime: showing.scheduledTime || "",
      internalNotes: showing.internalNotes || ""
    });
    setEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (selectedShowing) {
      updateMutation.mutate({
        id: selectedShowing.id,
        data: editForm
      });
    }
  };

  const getPropertyName = (propertyId: number) => {
    return properties.find(p => p.id === propertyId)?.name || "Unknown";
  };

  const getUnitName = (unitId: number | null) => {
    if (!unitId) return "-";
    return units.find(u => u.id === unitId)?.number || "Unknown";
  };

  const getManagerName = (managerId: number | null) => {
    if (!managerId) return "Unassigned";
    const manager = managers.find(m => m.id === managerId);
    return manager ? `${manager.firstName} ${manager.lastName}` : "Unknown";
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'New': return 'default';
      case 'Scheduled': return 'default';
      case 'Completed': return 'secondary';
      case 'No-Show': return 'destructive';
      case 'Cancelled': return 'secondary';
      default: return 'default';
    }
  };

  const copyBookingLink = () => {
    const url = `${window.location.origin}/book`;
    navigator.clipboard.writeText(url);
    toast({ title: "Booking link copied to clipboard" });
  };

  const filteredShowings = showings.filter(showing => {
    const matchesSearch = 
      showing.prospectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      showing.prospectEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || showing.status === statusFilter;
    const matchesProperty = propertyFilter === 'all' || showing.propertyId.toString() === propertyFilter;
    const matchesType = typeFilter === 'all' || showing.showingType === typeFilter;
    return matchesSearch && matchesStatus && matchesProperty && matchesType;
  });

  const statusCounts = {
    all: showings.length,
    New: showings.filter(s => s.status === 'New').length,
    Scheduled: showings.filter(s => s.status === 'Scheduled').length,
    Completed: showings.filter(s => s.status === 'Completed').length,
    'No-Show': showings.filter(s => s.status === 'No-Show').length,
    Cancelled: showings.filter(s => s.status === 'Cancelled').length,
  };

  if (viewMode === 'detail' && selectedShowing) {
    return (
      <Layout>
        <div className="space-y-6" data-testid="showing-detail">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); setSelectedShowing(null); }} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold">{selectedShowing.prospectName}</h1>
              <p className="text-sm text-muted-foreground">{selectedShowing.prospectEmail}</p>
            </div>
            <Badge variant={getStatusBadgeVariant(selectedShowing.status)}>
              {selectedShowing.status}
            </Badge>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr,300px]">
            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Showing Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <Label className="text-muted-foreground text-xs">Property</Label>
                        <p className="font-medium">{getPropertyName(selectedShowing.propertyId)}</p>
                      </div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Unit</Label>
                      <p className="font-medium">{getUnitName(selectedShowing.unitId)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedShowing.showingType === 'virtual' ? (
                        <Video className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <User className="h-4 w-4 text-muted-foreground" />
                      )}
                      <div>
                        <Label className="text-muted-foreground text-xs">Type</Label>
                        <p className="font-medium capitalize">{selectedShowing.showingType}</p>
                      </div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Assigned Manager</Label>
                      <p className="font-medium">{getManagerName(selectedShowing.managerId)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <Label className="text-muted-foreground text-xs">Date</Label>
                        <p className="font-medium">{selectedShowing.scheduledDate || '-'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <Label className="text-muted-foreground text-xs">Time</Label>
                        <p className="font-medium">{selectedShowing.scheduledTime || '-'}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Prospect Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <Label className="text-muted-foreground text-xs">Name</Label>
                        <p className="font-medium">{selectedShowing.prospectName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <Label className="text-muted-foreground text-xs">Email</Label>
                        <p className="font-medium">{selectedShowing.prospectEmail}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <Label className="text-muted-foreground text-xs">Phone</Label>
                        <p className="font-medium">{selectedShowing.prospectPhone || '-'}</p>
                      </div>
                    </div>
                  </div>
                  {selectedShowing.prospectNotes && (
                    <div>
                      <Label className="text-muted-foreground text-xs">Notes from Prospect</Label>
                      <p className="font-medium mt-1">{selectedShowing.prospectNotes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {selectedShowing.internalNotes && (
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle>Internal Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>{selectedShowing.internalNotes}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => handleEdit(selectedShowing)}
                    data-testid="button-edit"
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit / Reschedule
                  </Button>
                  {selectedShowing.status === 'Scheduled' && (
                    <>
                      <Button 
                        className="w-full justify-start" 
                        onClick={() => updateMutation.mutate({ id: selectedShowing.id, data: { status: 'Completed' } })}
                      >
                        Mark Completed
                      </Button>
                      <Button 
                        className="w-full justify-start" 
                        variant="destructive"
                        onClick={() => updateMutation.mutate({ id: selectedShowing.id, data: { status: 'No-Show' } })}
                      >
                        Mark No-Show
                      </Button>
                    </>
                  )}
                  {selectedShowing.status !== 'Cancelled' && selectedShowing.status !== 'Completed' && (
                    <Button 
                      className="w-full justify-start" 
                      variant="outline"
                      onClick={() => updateMutation.mutate({ id: selectedShowing.id, data: { status: 'Cancelled' } })}
                    >
                      Cancel Showing
                    </Button>
                  )}
                  <Button 
                    className="w-full justify-start" 
                    variant="ghost"
                    onClick={() => {
                      setShowingToDelete(selectedShowing.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-2 text-destructive" />
                    <span className="text-destructive">Delete</span>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Showing</DialogTitle>
              <DialogDescription>
                Update the showing details and schedule.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={editForm.scheduledDate}
                    onChange={(e) => setEditForm({ ...editForm, scheduledDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input
                    type="time"
                    value={editForm.scheduledTime}
                    onChange={(e) => setEditForm({ ...editForm, scheduledTime: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Internal Notes</Label>
                <Textarea
                  value={editForm.internalNotes}
                  onChange={(e) => setEditForm({ ...editForm, internalNotes: e.target.value })}
                  placeholder="Add internal notes..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveEdit}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Showing</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this showing? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
              <Button
                variant="destructive"
                onClick={() => showingToDelete && deleteMutation.mutate(showingToDelete)}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6" data-testid="showings-list">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Showings</h1>
            <p className="text-sm text-muted-foreground">Manage property showings and tours</p>
          </div>
          <Button onClick={copyBookingLink} variant="outline" data-testid="button-copy-link">
            <Link className="h-4 w-4 mr-2" />
            Copy Booking Link
          </Button>
        </div>

        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList>
            <TabsTrigger value="all" data-testid="tab-all">
              All ({statusCounts.all})
            </TabsTrigger>
            <TabsTrigger value="New" data-testid="tab-new">
              New ({statusCounts.New})
            </TabsTrigger>
            <TabsTrigger value="Scheduled" data-testid="tab-scheduled">
              Scheduled ({statusCounts.Scheduled})
            </TabsTrigger>
            <TabsTrigger value="Completed" data-testid="tab-completed">
              Completed ({statusCounts.Completed})
            </TabsTrigger>
            <TabsTrigger value="No-Show" data-testid="tab-noshow">
              No-Show ({statusCounts['No-Show']})
            </TabsTrigger>
            <TabsTrigger value="Cancelled" data-testid="tab-cancelled">
              Cancelled ({statusCounts.Cancelled})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <Card className="glass-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search"
                />
              </div>
              <Select value={propertyFilter} onValueChange={setPropertyFilter}>
                <SelectTrigger className="w-[180px]" data-testid="filter-property">
                  <SelectValue placeholder="All Properties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Properties</SelectItem>
                  {properties.map(property => (
                    <SelectItem key={property.id} value={property.id.toString()}>
                      {property.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[140px]" data-testid="filter-type">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="in-person">In-Person</SelectItem>
                  <SelectItem value="virtual">Virtual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : filteredShowings.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No showings found</p>
                <Button onClick={copyBookingLink} variant="outline" className="mt-4">
                  Share Booking Link
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Prospect</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredShowings.map((showing) => (
                    <TableRow key={showing.id} data-testid={`showing-row-${showing.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{showing.prospectName}</p>
                          <p className="text-sm text-muted-foreground">{showing.prospectEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell>{getPropertyName(showing.propertyId)}</TableCell>
                      <TableCell>{getUnitName(showing.unitId)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {showing.showingType === 'virtual' ? (
                            <Video className="h-4 w-4" />
                          ) : (
                            <User className="h-4 w-4" />
                          )}
                          <span className="capitalize">{showing.showingType}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {showing.scheduledDate ? (
                          <div>
                            <p>{showing.scheduledDate}</p>
                            <p className="text-sm text-muted-foreground">{showing.scheduledTime}</p>
                          </div>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(showing.status)}>
                          {showing.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${showing.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewDetail(showing.id)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setShowingToDelete(showing.id);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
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

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Showing</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this showing? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => showingToDelete && deleteMutation.mutate(showingToDelete)}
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
