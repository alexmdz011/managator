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
  Search, ArrowLeft, MoreHorizontal, Trash2, Eye, Calendar, Clock, User, Phone, Mail, Video, MapPin, Edit2, Copy, Link, Plus, Save, Settings
} from "lucide-react";
import { useState, useEffect } from "react";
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
import type { Showing, Property, Unit, User as UserType, ManagerAvailability, ManagerBlackoutDate, Prospect } from "@shared/schema";
import { useLocation } from "wouter";

type ViewMode = 'list' | 'detail';

const STATUS_OPTIONS = ['New', 'Scheduled', 'Completed', 'No-Show', 'Cancelled'];
const SHOWING_TYPES = ['in-person', 'virtual'];

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

interface ScheduleItem {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export default function Showings() {
  const [mainTab, setMainTab] = useState<'showings' | 'availability'>('showings');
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

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [prospectMode, setProspectMode] = useState<'existing' | 'new'>('existing');
  const [createForm, setCreateForm] = useState({
    propertyId: 0,
    unitId: null as number | null,
    showingType: 'in-person',
    scheduledDate: '',
    scheduledTime: '',
    prospectId: null as number | null,
    prospectName: '',
    prospectEmail: '',
    prospectPhone: '',
    prospectNotes: '',
    internalNotes: ''
  });

  const [schedules, setSchedules] = useState<ScheduleItem[]>(() => 
    DAYS_OF_WEEK.map(day => ({
      dayOfWeek: day.value,
      startTime: '09:00',
      endTime: '17:00',
      isActive: day.value >= 1 && day.value <= 5
    }))
  );
  const [hasAvailabilityChanges, setHasAvailabilityChanges] = useState(false);
  const [blackoutDialogOpen, setBlackoutDialogOpen] = useState(false);
  const [newBlackoutDate, setNewBlackoutDate] = useState("");
  const [newBlackoutReason, setNewBlackoutReason] = useState("");
  const [availabilityInitialized, setAvailabilityInitialized] = useState(false);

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

  const { data: prospects = [] } = useQuery<Prospect[]>({
    queryKey: ['/api/prospects'],
    queryFn: async () => {
      const res = await fetch('/api/prospects', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: availability = [], isLoading: availabilityLoading } = useQuery<ManagerAvailability[]>({
    queryKey: ['/api/availability'],
    queryFn: async () => {
      const res = await fetch('/api/availability', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch availability');
      return res.json();
    }
  });

  const { data: blackoutDates = [], isLoading: blackoutLoading } = useQuery<ManagerBlackoutDate[]>({
    queryKey: ['/api/blackout-dates'],
    queryFn: async () => {
      const res = await fetch('/api/blackout-dates', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch blackout dates');
      return res.json();
    }
  });

  useEffect(() => {
    if (!availabilityLoading && !availabilityInitialized) {
      if (availability.length > 0) {
        setSchedules(availability.map(a => ({
          dayOfWeek: a.dayOfWeek,
          startTime: a.startTime,
          endTime: a.endTime,
          isActive: a.isActive
        })));
      }
      setAvailabilityInitialized(true);
    }
  }, [availability, availabilityLoading, availabilityInitialized]);

  const saveAvailabilityMutation = useMutation({
    mutationFn: async (scheduleData: ScheduleItem[]) => {
      const res = await fetch('/api/availability', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ schedules: scheduleData }),
      });
      if (!res.ok) throw new Error('Failed to save availability');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/availability'] });
      toast({ title: "Availability saved" });
      setHasAvailabilityChanges(false);
    },
    onError: () => toast({ title: "Failed to save availability", variant: "destructive" })
  });

  const addBlackoutMutation = useMutation({
    mutationFn: async (data: { date: string; reason: string }) => {
      const res = await fetch('/api/blackout-dates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to add blackout date');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blackout-dates'] });
      toast({ title: "Blackout date added" });
      setBlackoutDialogOpen(false);
      setNewBlackoutDate("");
      setNewBlackoutReason("");
    },
    onError: () => toast({ title: "Failed to add blackout date", variant: "destructive" })
  });

  const deleteBlackoutMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/blackout-dates/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete blackout date');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blackout-dates'] });
      toast({ title: "Blackout date removed" });
    },
    onError: () => toast({ title: "Failed to remove blackout date", variant: "destructive" })
  });

  const updateSchedule = (index: number, updates: Partial<ScheduleItem>) => {
    setSchedules(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], ...updates };
      return updated;
    });
    setHasAvailabilityChanges(true);
  };

  const handleSaveAvailability = () => {
    saveAvailabilityMutation.mutate(schedules);
  };

  const handleAddBlackout = () => {
    if (!newBlackoutDate) {
      toast({ title: "Please select a date", variant: "destructive" });
      return;
    }
    addBlackoutMutation.mutate({ date: newBlackoutDate, reason: newBlackoutReason });
  };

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

  const createMutation = useMutation({
    mutationFn: async (data: {
      propertyId: number;
      unitId: number | null;
      prospectId: number | null;
      showingType: string;
      scheduledDate: string;
      scheduledTime: string;
      prospectName: string;
      prospectEmail: string;
      prospectPhone: string;
      prospectNotes: string;
      internalNotes: string;
    }) => {
      const res = await fetch('/api/showings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create showing');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/showings'] });
      toast({ title: "Showing created successfully" });
      setCreateDialogOpen(false);
      resetCreateForm();
    },
    onError: () => toast({ title: "Failed to create showing", variant: "destructive" })
  });

  const [location] = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prospectIdParam = params.get('prospectId');
    const action = params.get('action');
    
    if (action === 'create' && prospectIdParam) {
      const prospect = prospects.find(p => p.id === parseInt(prospectIdParam));
      if (prospect) {
        setCreateForm(prev => ({
          ...prev,
          prospectId: prospect.id,
          prospectName: prospect.name,
          prospectEmail: prospect.email,
          prospectPhone: prospect.phone || '',
          propertyId: prospect.propertyId || prev.propertyId,
          unitId: prospect.unitId || prev.unitId,
        }));
        setProspectMode('existing');
        setCreateDialogOpen(true);
        window.history.replaceState({}, '', location.split('?')[0]);
      }
    } else if (action === 'create') {
      resetCreateForm();
      setCreateDialogOpen(true);
      window.history.replaceState({}, '', location.split('?')[0]);
    }
  }, [location, prospects]);

  const resetCreateForm = () => {
    setCreateForm({
      propertyId: 0,
      unitId: null,
      showingType: 'in-person',
      scheduledDate: '',
      scheduledTime: '',
      prospectId: null,
      prospectName: '',
      prospectEmail: '',
      prospectPhone: '',
      prospectNotes: '',
      internalNotes: ''
    });
    setProspectMode('existing');
  };

  const handleCreateShowing = () => {
    const prospect = prospectMode === 'existing' && createForm.prospectId 
      ? prospects.find(p => p.id === createForm.prospectId)
      : null;
    
    createMutation.mutate({
      propertyId: createForm.propertyId,
      unitId: createForm.unitId,
      prospectId: prospect?.id || null,
      showingType: createForm.showingType,
      scheduledDate: createForm.scheduledDate,
      scheduledTime: createForm.scheduledTime,
      prospectName: prospect?.name || createForm.prospectName,
      prospectEmail: prospect?.email || createForm.prospectEmail,
      prospectPhone: prospect?.phone || createForm.prospectPhone,
      prospectNotes: createForm.prospectNotes,
      internalNotes: createForm.internalNotes
    });
  };

  const filteredUnitsForCreate = createForm.propertyId
    ? units.filter(u => u.propertyId === createForm.propertyId)
    : [];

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
            <p className="text-sm text-muted-foreground">Manage property showings, tours, and availability</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => { resetCreateForm(); setCreateDialogOpen(true); }} data-testid="button-create-showing">
              <Plus className="h-4 w-4 mr-2" />
              Create Showing
            </Button>
            <Button onClick={copyBookingLink} variant="outline" data-testid="button-copy-link">
              <Link className="h-4 w-4 mr-2" />
              Copy Booking Link
            </Button>
            {mainTab === 'availability' && hasAvailabilityChanges && (
              <Button onClick={handleSaveAvailability} data-testid="button-save-availability">
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            )}
          </div>
        </div>

        <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as 'showings' | 'availability')}>
          <TabsList>
            <TabsTrigger value="showings" data-testid="main-tab-showings">
              <Calendar className="h-4 w-4 mr-2" />
              Showings
            </TabsTrigger>
            <TabsTrigger value="availability" data-testid="main-tab-availability">
              <Settings className="h-4 w-4 mr-2" />
              Availability
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="showings" className="mt-6 space-y-6">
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
          </TabsContent>

          <TabsContent value="availability" className="mt-6">
            {availabilityLoading || blackoutLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[1fr,400px]">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Weekly Schedule
                    </CardTitle>
                    <CardDescription>Set your available hours for each day of the week</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {schedules.map((schedule, index) => (
                      <div 
                        key={schedule.dayOfWeek} 
                        className={`flex items-center gap-4 p-4 rounded-lg border ${schedule.isActive ? 'bg-card' : 'bg-muted/30'}`}
                        data-testid={`schedule-${schedule.dayOfWeek}`}
                      >
                        <div className="w-28">
                          <p className="font-medium">{DAYS_OF_WEEK[schedule.dayOfWeek].label}</p>
                        </div>
                        <Switch
                          checked={schedule.isActive}
                          onCheckedChange={(checked) => updateSchedule(index, { isActive: checked })}
                          data-testid={`switch-${schedule.dayOfWeek}`}
                        />
                        {schedule.isActive && (
                          <div className="flex items-center gap-2 flex-1">
                            <Input
                              type="time"
                              value={schedule.startTime}
                              onChange={(e) => updateSchedule(index, { startTime: e.target.value })}
                              className="w-32"
                              data-testid={`start-${schedule.dayOfWeek}`}
                            />
                            <span className="text-muted-foreground">to</span>
                            <Input
                              type="time"
                              value={schedule.endTime}
                              onChange={(e) => updateSchedule(index, { endTime: e.target.value })}
                              className="w-32"
                              data-testid={`end-${schedule.dayOfWeek}`}
                            />
                          </div>
                        )}
                        {!schedule.isActive && (
                          <p className="text-muted-foreground text-sm">Unavailable</p>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="glass-card">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          Blackout Dates
                        </CardTitle>
                        <CardDescription>Dates you're unavailable for showings</CardDescription>
                      </div>
                      <Button size="sm" onClick={() => setBlackoutDialogOpen(true)} data-testid="button-add-blackout">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {blackoutDates.length === 0 ? (
                      <div className="text-center py-8">
                        <Calendar className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">No blackout dates set</p>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="mt-2"
                          onClick={() => setBlackoutDialogOpen(true)}
                        >
                          Add Blackout Date
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {blackoutDates
                          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                          .map((blackout) => (
                            <div 
                              key={blackout.id} 
                              className="flex items-center justify-between p-3 rounded-lg border"
                              data-testid={`blackout-${blackout.id}`}
                            >
                              <div>
                                <p className="font-medium">
                                  {new Date(blackout.date + 'T12:00:00').toLocaleDateString('en-US', { 
                                    weekday: 'short', 
                                    month: 'short', 
                                    day: 'numeric',
                                    year: 'numeric'
                                  })}
                                </p>
                                {blackout.reason && (
                                  <p className="text-sm text-muted-foreground">{blackout.reason}</p>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => deleteBlackoutMutation.mutate(blackout.id)}
                                data-testid={`button-delete-${blackout.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={blackoutDialogOpen} onOpenChange={setBlackoutDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Blackout Date</DialogTitle>
            <DialogDescription>
              Add a date when you're unavailable for showings.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={newBlackoutDate}
                onChange={(e) => setNewBlackoutDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                data-testid="input-blackout-date"
              />
            </div>
            <div className="space-y-2">
              <Label>Reason (optional)</Label>
              <Input
                value={newBlackoutReason}
                onChange={(e) => setNewBlackoutReason(e.target.value)}
                placeholder="e.g. Vacation, Personal day"
                data-testid="input-blackout-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBlackoutDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddBlackout} data-testid="button-confirm-blackout">Add Date</Button>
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
              data-testid="button-confirm-delete"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createDialogOpen} onOpenChange={(open) => { setCreateDialogOpen(open); if (!open) resetCreateForm(); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Showing</DialogTitle>
            <DialogDescription>
              Schedule a new property showing for a prospect.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Prospect *</Label>
              <Tabs value={prospectMode} onValueChange={(v) => setProspectMode(v as 'existing' | 'new')}>
                <TabsList className="w-full">
                  <TabsTrigger value="existing" className="flex-1" data-testid="tab-existing-prospect">Select Existing</TabsTrigger>
                  <TabsTrigger value="new" className="flex-1" data-testid="tab-new-prospect">Create New</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {prospectMode === 'existing' ? (
              <div className="space-y-2">
                <Label>Select Prospect</Label>
                <Select 
                  value={createForm.prospectId?.toString() || ''} 
                  onValueChange={(v) => {
                    const prospect = prospects.find(p => p.id === parseInt(v));
                    if (prospect) {
                      setCreateForm({
                        ...createForm,
                        prospectId: prospect.id,
                        prospectName: prospect.name,
                        prospectEmail: prospect.email,
                        prospectPhone: prospect.phone || '',
                        propertyId: prospect.propertyId || createForm.propertyId,
                        unitId: prospect.unitId || createForm.unitId,
                      });
                    }
                  }}
                >
                  <SelectTrigger data-testid="select-prospect">
                    <SelectValue placeholder="Select a prospect" />
                  </SelectTrigger>
                  <SelectContent>
                    {prospects.map(prospect => (
                      <SelectItem key={prospect.id} value={prospect.id.toString()}>
                        {prospect.name} ({prospect.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input
                    value={createForm.prospectName}
                    onChange={(e) => setCreateForm({ ...createForm, prospectName: e.target.value })}
                    placeholder="Prospect name"
                    data-testid="input-prospect-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={createForm.prospectEmail}
                    onChange={(e) => setCreateForm({ ...createForm, prospectEmail: e.target.value })}
                    placeholder="Prospect email"
                    data-testid="input-prospect-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    value={createForm.prospectPhone}
                    onChange={(e) => setCreateForm({ ...createForm, prospectPhone: e.target.value })}
                    placeholder="Phone number"
                    data-testid="input-prospect-phone"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Property *</Label>
              <Select 
                value={createForm.propertyId?.toString() || ''} 
                onValueChange={(v) => setCreateForm({ ...createForm, propertyId: parseInt(v), unitId: null })}
              >
                <SelectTrigger data-testid="select-property">
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map(property => (
                    <SelectItem key={property.id} value={property.id.toString()}>
                      {property.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {filteredUnitsForCreate.length > 0 && (
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select 
                  value={createForm.unitId?.toString() || ''} 
                  onValueChange={(v) => setCreateForm({ ...createForm, unitId: v ? parseInt(v) : null })}
                >
                  <SelectTrigger data-testid="select-unit">
                    <SelectValue placeholder="Select unit (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredUnitsForCreate.map(unit => (
                      <SelectItem key={unit.id} value={unit.id.toString()}>
                        Unit {unit.number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Showing Type *</Label>
              <Select 
                value={createForm.showingType} 
                onValueChange={(v) => setCreateForm({ ...createForm, showingType: v })}
              >
                <SelectTrigger data-testid="select-showing-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in-person">In-Person</SelectItem>
                  <SelectItem value="virtual">Virtual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={createForm.scheduledDate}
                  onChange={(e) => setCreateForm({ ...createForm, scheduledDate: e.target.value })}
                  data-testid="input-scheduled-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={createForm.scheduledTime}
                  onChange={(e) => setCreateForm({ ...createForm, scheduledTime: e.target.value })}
                  data-testid="input-scheduled-time"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Prospect Notes</Label>
              <Textarea
                value={createForm.prospectNotes}
                onChange={(e) => setCreateForm({ ...createForm, prospectNotes: e.target.value })}
                placeholder="Notes from the prospect..."
                data-testid="input-prospect-notes"
              />
            </div>

            <div className="space-y-2">
              <Label>Internal Notes</Label>
              <Textarea
                value={createForm.internalNotes}
                onChange={(e) => setCreateForm({ ...createForm, internalNotes: e.target.value })}
                placeholder="Internal notes (not visible to prospect)..."
                data-testid="input-internal-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setCreateDialogOpen(false); resetCreateForm(); }}>Cancel</Button>
            <Button 
              onClick={handleCreateShowing}
              disabled={
                createMutation.isPending || 
                !createForm.propertyId || 
                (prospectMode === 'existing' ? !createForm.prospectId : (!createForm.prospectName || !createForm.prospectEmail))
              }
              data-testid="button-create-showing-submit"
            >
              Create Showing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
