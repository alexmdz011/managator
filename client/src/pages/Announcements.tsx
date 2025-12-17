import Layout from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import { 
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, Megaphone, Calendar, Users, Clock
} from "lucide-react";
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
import type { Announcement, Property, Unit } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit';

const DAYS_OF_WEEK = [
  { id: 'monday', label: 'Mon' },
  { id: 'tuesday', label: 'Tue' },
  { id: 'wednesday', label: 'Wed' },
  { id: 'thursday', label: 'Thu' },
  { id: 'friday', label: 'Fri' },
  { id: 'saturday', label: 'Sat' },
  { id: 'sunday', label: 'Sun' },
];

const initialFormData = {
  title: "",
  content: "",
  targetType: "all",
  propertyId: null as number | null,
  floor: "",
  startDate: new Date().toISOString().split('T')[0],
  startTime: "09:00",
  endDate: "",
  endTime: "",
  isRecurring: false,
  recurrenceDays: [] as string[],
  status: "draft",
};

export default function Announcements() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [formData, setFormData] = useState(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [announcementToDelete, setAnnouncementToDelete] = useState<number | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: announcements = [], isLoading } = useQuery<Announcement[]>({
    queryKey: ['/api/announcements'],
    queryFn: async () => {
      const res = await fetch('/api/announcements', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch announcements');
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

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create announcement');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/announcements'] });
      toast({ title: "Announcement created successfully" });
      setViewMode('list');
      setFormData(initialFormData);
    },
    onError: () => {
      toast({ title: "Failed to create announcement", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/announcements/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update announcement');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/announcements'] });
      toast({ title: "Announcement updated successfully" });
      setViewMode('list');
      setFormData(initialFormData);
      setEditingAnnouncementId(null);
    },
    onError: () => {
      toast({ title: "Failed to update announcement", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/announcements/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to delete announcement');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/announcements'] });
      toast({ title: "Announcement deleted successfully" });
      setDeleteDialogOpen(false);
      setAnnouncementToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete announcement", variant: "destructive" });
    }
  });

  const handleEdit = (announcement: Announcement) => {
    setFormData({
      title: announcement.title,
      content: announcement.content,
      targetType: announcement.targetType,
      propertyId: announcement.propertyId,
      floor: announcement.floor || "",
      startDate: announcement.startDate,
      startTime: announcement.startTime,
      endDate: announcement.endDate || "",
      endTime: announcement.endTime || "",
      isRecurring: announcement.isRecurring || false,
      recurrenceDays: announcement.recurrenceDays || [],
      status: announcement.status,
    });
    setEditingAnnouncementId(announcement.id);
    setViewMode('edit');
  };

  const handleSubmit = () => {
    if (viewMode === 'create') {
      createMutation.mutate(formData);
    } else if (viewMode === 'edit' && editingAnnouncementId) {
      updateMutation.mutate({ id: editingAnnouncementId, data: formData });
    }
  };

  const handleRecurrenceDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      recurrenceDays: prev.recurrenceDays.includes(day)
        ? prev.recurrenceDays.filter(d => d !== day)
        : [...prev.recurrenceDays, day]
    }));
  };

  const getPropertyName = (propertyId: number | null) => {
    if (!propertyId) return "All Properties";
    const property = properties.find(p => p.id === propertyId);
    return property?.name || "Unknown Property";
  };

  const getTargetDescription = (announcement: Announcement) => {
    if (announcement.targetType === "all") return "All Tenants";
    if (announcement.targetType === "property") return getPropertyName(announcement.propertyId);
    if (announcement.targetType === "floor") {
      return `${getPropertyName(announcement.propertyId)} - Floor ${announcement.floor}`;
    }
    return "Unknown";
  };

  const getFloorsForProperty = (propertyId: number | null) => {
    if (!propertyId) return [];
    const propertyUnits = units.filter(u => u.propertyId === propertyId);
    const floors = [...new Set(propertyUnits.map(u => u.floor).filter(Boolean))];
    return floors.sort();
  };

  const filteredAnnouncements = announcements.filter(a => {
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case "draft":
        return <Badge variant="secondary">Draft</Badge>;
      case "archived":
        return <Badge variant="outline">Archived</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => {
                setViewMode('list');
                setFormData(initialFormData);
                setEditingAnnouncementId(null);
              }}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold" data-testid="page-title">
                {viewMode === 'create' ? 'New Announcement' : 'Edit Announcement'}
              </h1>
              <p className="text-muted-foreground">
                {viewMode === 'create' ? 'Create a new announcement for your tenants' : 'Update announcement details'}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Megaphone className="h-5 w-5" />
                  Announcement Details
                </CardTitle>
                <CardDescription>Basic information about this announcement.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input 
                    id="title" 
                    data-testid="input-title"
                    value={formData.title} 
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Building Maintenance Notice" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content">Content *</Label>
                  <Textarea 
                    id="content"
                    data-testid="textarea-content"
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                    placeholder="Write your announcement message here..."
                    className="min-h-[150px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(value) => setFormData({...formData, status: value})}
                  >
                    <SelectTrigger data-testid="select-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Target Audience
                </CardTitle>
                <CardDescription>Choose who should see this announcement.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="targetType">Show To</Label>
                  <Select 
                    value={formData.targetType} 
                    onValueChange={(value) => setFormData({...formData, targetType: value, propertyId: null, floor: ""})}
                  >
                    <SelectTrigger data-testid="select-target-type">
                      <SelectValue placeholder="Select target" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tenants</SelectItem>
                      <SelectItem value="property">Specific Property</SelectItem>
                      <SelectItem value="floor">Specific Floor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(formData.targetType === "property" || formData.targetType === "floor") && (
                  <div className="space-y-2">
                    <Label htmlFor="property">Property</Label>
                    <Select 
                      value={formData.propertyId?.toString() || "select"} 
                      onValueChange={(value) => setFormData({...formData, propertyId: value === "select" ? null : parseInt(value), floor: ""})}
                    >
                      <SelectTrigger data-testid="select-property">
                        <SelectValue placeholder="Select property" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="select">Select property</SelectItem>
                        {properties.map(p => (
                          <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {formData.targetType === "floor" && formData.propertyId && (
                  <div className="space-y-2">
                    <Label htmlFor="floor">Floor</Label>
                    <Select 
                      value={formData.floor || "select"} 
                      onValueChange={(value) => setFormData({...formData, floor: value === "select" ? "" : value})}
                    >
                      <SelectTrigger data-testid="select-floor">
                        <SelectValue placeholder="Select floor" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="select">Select floor</SelectItem>
                        {getFloorsForProperty(formData.propertyId).map(floor => (
                          <SelectItem key={floor} value={floor as string}>{floor}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Schedule
                </CardTitle>
                <CardDescription>When should this announcement be visible?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start Date *</Label>
                    <Input 
                      id="startDate" 
                      type="date"
                      data-testid="input-start-date"
                      value={formData.startDate} 
                      onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Start Time *</Label>
                    <Input 
                      id="startTime" 
                      type="time"
                      data-testid="input-start-time"
                      value={formData.startTime} 
                      onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">End Date</Label>
                    <Input 
                      id="endDate" 
                      type="date"
                      data-testid="input-end-date"
                      value={formData.endDate} 
                      onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endTime">End Time</Label>
                    <Input 
                      id="endTime" 
                      type="time"
                      data-testid="input-end-time"
                      value={formData.endTime} 
                      onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recurrence
                </CardTitle>
                <CardDescription>Make this announcement repeat on specific days.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isRecurring"
                    data-testid="switch-recurring"
                    checked={formData.isRecurring}
                    onCheckedChange={(checked) => setFormData({...formData, isRecurring: checked})}
                  />
                  <Label htmlFor="isRecurring">Enable recurring schedule</Label>
                </div>

                {formData.isRecurring && (
                  <div className="space-y-2">
                    <Label>Repeat on</Label>
                    <div className="flex flex-wrap gap-2">
                      {DAYS_OF_WEEK.map(day => (
                        <Button
                          key={day.id}
                          type="button"
                          variant={formData.recurrenceDays.includes(day.id) ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleRecurrenceDayToggle(day.id)}
                          data-testid={`button-day-${day.id}`}
                        >
                          {day.label}
                        </Button>
                      ))}
                    </div>
                    {formData.recurrenceDays.length > 0 && (
                      <p className="text-sm text-muted-foreground mt-2">
                        This announcement will repeat every{' '}
                        {formData.recurrenceDays.map(d => DAYS_OF_WEEK.find(day => day.id === d)?.label).join(', ')}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                setViewMode('list');
                setFormData(initialFormData);
                setEditingAnnouncementId(null);
              }}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!formData.title || !formData.content || !formData.startDate || !formData.startTime || createMutation.isPending || updateMutation.isPending}
              data-testid="button-save"
            >
              <Save className="mr-2 h-4 w-4" />
              {viewMode === 'create' ? 'Create Announcement' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold" data-testid="page-title">Announcements</h1>
            <p className="text-muted-foreground">
              Manage and schedule announcements for your tenants.
            </p>
          </div>
          <Button onClick={() => setViewMode('create')} data-testid="button-add-announcement">
            <Plus className="mr-2 h-4 w-4" />
            New Announcement
          </Button>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search announcements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]" data-testid="select-filter-status">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Recurring</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Loading announcements...
                    </TableCell>
                  </TableRow>
                ) : filteredAnnouncements.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No announcements found. Create your first announcement to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAnnouncements.map((announcement) => (
                    <TableRow key={announcement.id} data-testid={`row-announcement-${announcement.id}`}>
                      <TableCell className="font-medium" data-testid={`text-title-${announcement.id}`}>
                        {announcement.title}
                      </TableCell>
                      <TableCell data-testid={`text-target-${announcement.id}`}>
                        {getTargetDescription(announcement)}
                      </TableCell>
                      <TableCell data-testid={`text-schedule-${announcement.id}`}>
                        <div className="text-sm">
                          <div>{announcement.startDate} at {announcement.startTime}</div>
                          {announcement.endDate && (
                            <div className="text-muted-foreground">
                              until {announcement.endDate} {announcement.endTime && `at ${announcement.endTime}`}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell data-testid={`text-recurring-${announcement.id}`}>
                        {announcement.isRecurring ? (
                          <Badge variant="outline" className="text-xs">
                            {announcement.recurrenceDays?.map(d => 
                              DAYS_OF_WEEK.find(day => day.id === d)?.label
                            ).join(', ')}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">One-time</span>
                        )}
                      </TableCell>
                      <TableCell data-testid={`status-${announcement.id}`}>
                        {getStatusBadge(announcement.status)}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${announcement.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem 
                              onClick={() => handleEdit(announcement)}
                              data-testid={`button-edit-${announcement.id}`}
                            >
                              <Edit2 className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => {
                                setAnnouncementToDelete(announcement.id);
                                setDeleteDialogOpen(true);
                              }}
                              data-testid={`button-delete-${announcement.id}`}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Announcement</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this announcement? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} data-testid="button-cancel-delete">
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => announcementToDelete && deleteMutation.mutate(announcementToDelete)}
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
