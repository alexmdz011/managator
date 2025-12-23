import Layout from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import { 
  Search, Plus, MoreHorizontal, Trash2, Eye, CheckCircle, Clock, AlertCircle, ListTodo, ArrowLeft, User, Building2, Flag, Calendar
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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Task, Property, Unit, User as UserType, Vendor } from "@shared/schema";

type ViewMode = 'list' | 'detail' | 'create';

const STATUS_OPTIONS = ['Open', 'In Progress', 'Completed', 'Cancelled', 'On Hold'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Urgent'];
const CATEGORY_OPTIONS = ['General', 'Maintenance', 'Leasing', 'Accounting', 'Compliance', 'Other'];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Open': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'In Progress': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'Completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'Cancelled': return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    case 'On Hold': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'Low': return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    case 'Medium': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'High': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    case 'Urgent': return 'bg-red-500/10 text-red-500 border-red-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

export default function Tasks() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);

  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    propertyId: "",
    unitId: "",
    category: "General",
    priority: "Medium",
    status: "Open",
    dueDate: "",
    assignedToId: "",
    vendorId: "",
    estimatedHours: "",
    notes: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['/api/tasks'],
    queryFn: async () => {
      const res = await fetch('/api/tasks', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch tasks');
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

  const createMutation = useMutation({
    mutationFn: async (data: typeof createForm) => {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: data.title,
          description: data.description || null,
          propertyId: data.propertyId ? parseInt(data.propertyId) : null,
          unitId: data.unitId ? parseInt(data.unitId) : null,
          category: data.category,
          priority: data.priority,
          status: data.status,
          dueDate: data.dueDate || null,
          assignedToId: data.assignedToId ? parseInt(data.assignedToId) : null,
          vendorId: data.vendorId ? parseInt(data.vendorId) : null,
          estimatedHours: data.estimatedHours ? parseInt(data.estimatedHours) : null,
          notes: data.notes || null
        }),
      });
      if (!res.ok) throw new Error('Failed to create task');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({ title: "Task created successfully" });
      setViewMode('list');
      resetCreateForm();
    },
    onError: () => {
      toast({ title: "Failed to create task", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Task> }) => {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update task');
      return res.json();
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({ title: "Task updated" });
      setSelectedTask(updated);
    },
    onError: () => {
      toast({ title: "Failed to update task", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete task');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({ title: "Task deleted" });
      setDeleteDialogOpen(false);
      setTaskToDelete(null);
      if (viewMode === 'detail') {
        setViewMode('list');
        setSelectedTask(null);
      }
    },
    onError: () => {
      toast({ title: "Failed to delete task", variant: "destructive" });
    }
  });

  const resetCreateForm = () => {
    setCreateForm({
      title: "",
      description: "",
      propertyId: "",
      unitId: "",
      category: "General",
      priority: "Medium",
      status: "Open",
      dueDate: "",
      assignedToId: "",
      vendorId: "",
      estimatedHours: "",
      notes: ""
    });
  };

  const getPropertyName = (propertyId: number | null) => {
    if (!propertyId) return '-';
    return properties.find(p => p.id === propertyId)?.name || 'Unknown';
  };

  const getVendorName = (vendorId: number | null) => {
    if (!vendorId) return '-';
    return vendors.find(v => v.id === vendorId)?.companyName || 'Unknown';
  };

  const filteredUnits = createForm.propertyId 
    ? units.filter(u => u.propertyId === parseInt(createForm.propertyId))
    : units;

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description?.toLowerCase().includes(searchQuery.toLowerCase()) || false);
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const statusCounts = {
    all: tasks.length,
    Open: tasks.filter(t => t.status === 'Open').length,
    'In Progress': tasks.filter(t => t.status === 'In Progress').length,
    Completed: tasks.filter(t => t.status === 'Completed').length,
    'On Hold': tasks.filter(t => t.status === 'On Hold').length,
    Cancelled: tasks.filter(t => t.status === 'Cancelled').length,
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString();
  };

  const isOverdue = (dueDate: string | null, status: string) => {
    if (!dueDate || status === 'Completed' || status === 'Cancelled') return false;
    return new Date(dueDate) < new Date();
  };

  if (viewMode === 'create') {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setViewMode('list')} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Create New Task</h1>
              <p className="text-sm text-muted-foreground">Add a new task to track</p>
            </div>
          </div>

          <Card>
            <CardContent className="pt-6">
              <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(createForm); }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <Label>Title *</Label>
                    <Input value={createForm.title} onChange={(e) => setCreateForm(f => ({ ...f, title: e.target.value }))} placeholder="Enter task title" data-testid="input-title" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Description</Label>
                    <Textarea value={createForm.description} onChange={(e) => setCreateForm(f => ({ ...f, description: e.target.value }))} rows={3} placeholder="Describe the task..." data-testid="textarea-description" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={createForm.category} onValueChange={(v) => setCreateForm(f => ({ ...f, category: v }))}>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map(c => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select value={createForm.priority} onValueChange={(v) => setCreateForm(f => ({ ...f, priority: v }))}>
                      <SelectTrigger data-testid="select-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRIORITY_OPTIONS.map(p => (
                          <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={createForm.status} onValueChange={(v) => setCreateForm(f => ({ ...f, status: v }))}>
                      <SelectTrigger data-testid="select-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map(s => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Due Date</Label>
                    <DatePicker value={createForm.dueDate} onChange={(v) => setCreateForm(f => ({ ...f, dueDate: v }))} placeholder="Select due date" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Property</Label>
                    <Select value={createForm.propertyId || "none"} onValueChange={(v) => setCreateForm(f => ({ ...f, propertyId: v === "none" ? "" : v, unitId: "" }))}>
                      <SelectTrigger data-testid="select-property">
                        <SelectValue placeholder="Select property" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {properties.map(p => (
                          <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Unit</Label>
                    <Select value={createForm.unitId || "none"} onValueChange={(v) => setCreateForm(f => ({ ...f, unitId: v === "none" ? "" : v }))} disabled={!createForm.propertyId}>
                      <SelectTrigger data-testid="select-unit">
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {filteredUnits.map(u => (
                          <SelectItem key={u.id} value={String(u.id)}>Unit {u.number}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Assign to Vendor</Label>
                    <Select value={createForm.vendorId || "none"} onValueChange={(v) => setCreateForm(f => ({ ...f, vendorId: v === "none" ? "" : v }))}>
                      <SelectTrigger data-testid="select-vendor">
                        <SelectValue placeholder="Select vendor" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {vendors.map(v => (
                          <SelectItem key={v.id} value={String(v.id)}>{v.companyName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Estimated Hours</Label>
                    <Input type="number" value={createForm.estimatedHours} onChange={(e) => setCreateForm(f => ({ ...f, estimatedHours: e.target.value }))} placeholder="e.g., 4" data-testid="input-estimated-hours" />
                  </div>
                  <div className="space-y-2">
                    <Label>Notes</Label>
                    <Textarea value={createForm.notes} onChange={(e) => setCreateForm(f => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Internal notes..." data-testid="textarea-notes" />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setViewMode('list')} data-testid="button-cancel">Cancel</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-create-task">
                    {createMutation.isPending ? 'Creating...' : 'Create Task'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (viewMode === 'detail' && selectedTask) {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); setSelectedTask(null); }} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold tracking-tight">{selectedTask.title}</h1>
              <p className="text-sm text-muted-foreground">
                {selectedTask.category} • Created {formatDate(selectedTask.createdAt?.toString() || null)}
              </p>
            </div>
            <Badge className={getPriorityColor(selectedTask.priority)}>{selectedTask.priority}</Badge>
            <Badge className={getStatusColor(selectedTask.status)}>{selectedTask.status}</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Task Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {selectedTask.description && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Description</h4>
                    <p className="text-sm text-muted-foreground">{selectedTask.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Property</p>
                    <p className="font-medium">{getPropertyName(selectedTask.propertyId)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Due Date</p>
                    <p className={`font-medium ${isOverdue(selectedTask.dueDate, selectedTask.status) ? 'text-red-500' : ''}`}>
                      {formatDate(selectedTask.dueDate)}
                      {isOverdue(selectedTask.dueDate, selectedTask.status) && ' (Overdue)'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Estimated Hours</p>
                    <p className="font-medium">{selectedTask.estimatedHours || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Actual Hours</p>
                    <p className="font-medium">{selectedTask.actualHours || '-'}</p>
                  </div>
                </div>

                {selectedTask.vendorId && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-2">Assigned Vendor</h4>
                    <p className="text-sm">{getVendorName(selectedTask.vendorId)}</p>
                  </div>
                )}

                {selectedTask.notes && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-2">Notes</h4>
                    <p className="text-sm text-muted-foreground">{selectedTask.notes}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t">
                  <Select value={selectedTask.status} onValueChange={(v) => updateMutation.mutate({ id: selectedTask.id, data: { status: v } })}>
                    <SelectTrigger className="w-40" data-testid="select-update-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedTask.status !== 'Completed' && (
                    <Button onClick={() => updateMutation.mutate({ id: selectedTask.id, data: { status: 'Completed' } })} data-testid="button-complete">
                      <CheckCircle className="h-4 w-4 mr-2" /> Mark Complete
                    </Button>
                  )}
                  <Button variant="destructive" size="sm" onClick={() => { setTaskToDelete(selectedTask.id); setDeleteDialogOpen(true); }} data-testid="button-delete-task">
                    <Trash2 className="h-4 w-4 mr-2" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" onClick={() => updateMutation.mutate({ id: selectedTask.id, data: { priority: 'Urgent' } })}>
                  <Flag className="h-4 w-4 mr-2" /> Mark as Urgent
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => updateMutation.mutate({ id: selectedTask.id, data: { status: 'On Hold' } })}>
                  <Clock className="h-4 w-4 mr-2" /> Put on Hold
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
            <p className="text-sm text-muted-foreground">Manage and track property tasks</p>
          </div>
          <Button onClick={() => setViewMode('create')} data-testid="button-new-task">
            <Plus className="h-4 w-4 mr-2" /> New Task
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {[
            { label: 'All', value: 'all', count: statusCounts.all, icon: ListTodo },
            { label: 'Open', value: 'Open', count: statusCounts.Open, icon: AlertCircle },
            { label: 'In Progress', value: 'In Progress', count: statusCounts['In Progress'], icon: Clock },
            { label: 'Completed', value: 'Completed', count: statusCounts.Completed, icon: CheckCircle },
            { label: 'On Hold', value: 'On Hold', count: statusCounts['On Hold'], icon: Clock },
            { label: 'Cancelled', value: 'Cancelled', count: statusCounts.Cancelled, icon: Trash2 },
          ].map(tab => (
            <Card 
              key={tab.value} 
              className={`cursor-pointer transition-colors ${statusFilter === tab.value ? 'ring-2 ring-primary' : 'hover:bg-muted/50'}`}
              onClick={() => setStatusFilter(tab.value)}
              data-testid={`filter-${tab.value}`}
            >
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold">{tab.count}</p>
                <p className="text-sm text-muted-foreground">{tab.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search tasks..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} data-testid="input-search" />
          </div>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-full sm:w-36" data-testid="filter-priority">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              {PRIORITY_OPTIONS.map(p => (
                <SelectItem key={p} value={p}>{p}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">Loading tasks...</TableCell>
                </TableRow>
              ) : filteredTasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No tasks found. Create your first task to get started.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTasks.map(task => (
                  <TableRow key={task.id} className="cursor-pointer hover:bg-muted/50" onClick={() => { setSelectedTask(task); setViewMode('detail'); }} data-testid={`row-task-${task.id}`}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{task.title}</p>
                        {task.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">{task.description}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{task.category}</TableCell>
                    <TableCell>{getPropertyName(task.propertyId)}</TableCell>
                    <TableCell>
                      <span className={isOverdue(task.dueDate, task.status) ? 'text-red-500 font-medium' : ''}>
                        {formatDate(task.dueDate)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" data-testid={`menu-task-${task.id}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedTask(task); setViewMode('detail'); }}>
                            <Eye className="h-4 w-4 mr-2" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); updateMutation.mutate({ id: task.id, data: { status: 'Completed' } }); }}>
                            <CheckCircle className="h-4 w-4 mr-2" /> Mark Complete
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); setTaskToDelete(task.id); setDeleteDialogOpen(true); }}>
                            <Trash2 className="h-4 w-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Task</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this task? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={() => taskToDelete && deleteMutation.mutate(taskToDelete)}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
