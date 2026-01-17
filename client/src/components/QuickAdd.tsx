import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Plus,
  Wrench,
  Key,
  CheckSquare,
  DoorOpen,
  Receipt,
  ClipboardCheck,
  Megaphone,
  Users,
  Building2,
  Loader2,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Property, Unit, Tenant } from "@shared/schema";

type QuickAddType = 'maintenance' | 'task' | 'expense' | 'announcement' | null;

export default function QuickAdd() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dialogType, setDialogType] = useState<QuickAddType>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ['properties'],
    queryFn: async () => {
      const res = await fetch('/api/properties', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: units = [] } = useQuery<Unit[]>({
    queryKey: ['units'],
    queryFn: async () => {
      const res = await fetch('/api/units', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: tenants = [] } = useQuery<Tenant[]>({
    queryKey: ['tenants'],
    queryFn: async () => {
      const res = await fetch('/api/tenants', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const [maintenanceForm, setMaintenanceForm] = useState({
    propertyId: '',
    unitId: '',
    title: '',
    description: '',
    priority: 'Medium'
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: ''
  });

  const [expenseForm, setExpenseForm] = useState({
    propertyId: '',
    category: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    content: '',
    targetType: 'all',
    propertyId: ''
  });

  const resetForms = () => {
    setMaintenanceForm({ propertyId: '', unitId: '', title: '', description: '', priority: 'Medium' });
    setTaskForm({ title: '', description: '', priority: 'Medium', dueDate: '' });
    setExpenseForm({ propertyId: '', category: '', amount: '', description: '', date: new Date().toISOString().split('T')[0] });
    setAnnouncementForm({ title: '', content: '', targetType: 'all', propertyId: '' });
  };

  const handleClose = () => {
    setDialogType(null);
    resetForms();
  };

  const handleSubmitMaintenance = async () => {
    if (!maintenanceForm.propertyId || !maintenanceForm.title) {
      toast({ title: "Error", description: "Please fill in required fields", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          propertyId: parseInt(maintenanceForm.propertyId),
          unitId: maintenanceForm.unitId && maintenanceForm.unitId !== 'none' ? parseInt(maintenanceForm.unitId) : null,
          title: maintenanceForm.title,
          description: maintenanceForm.description,
          priority: maintenanceForm.priority,
          status: 'New'
        })
      });
      if (!res.ok) throw new Error('Failed to create');
      queryClient.invalidateQueries({ queryKey: ['maintenance'] });
      toast({ title: "Success", description: "Maintenance request created" });
      handleClose();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create maintenance request", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitTask = async () => {
    if (!taskForm.title) {
      toast({ title: "Error", description: "Please enter a task title", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: taskForm.title,
          description: taskForm.description,
          priority: taskForm.priority,
          dueDate: taskForm.dueDate || null,
          status: 'Pending'
        })
      });
      if (!res.ok) throw new Error('Failed to create');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({ title: "Success", description: "Task created" });
      handleClose();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create task", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitExpense = async () => {
    if (!expenseForm.propertyId || !expenseForm.amount || !expenseForm.category) {
      toast({ title: "Error", description: "Please fill in required fields", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          propertyId: parseInt(expenseForm.propertyId),
          category: expenseForm.category,
          amount: Math.round(parseFloat(expenseForm.amount) * 100),
          description: expenseForm.description,
          date: expenseForm.date,
          status: 'Pending'
        })
      });
      if (!res.ok) throw new Error('Failed to create');
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast({ title: "Success", description: "Expense created" });
      handleClose();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create expense", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitAnnouncement = async () => {
    if (!announcementForm.title || !announcementForm.content) {
      toast({ title: "Error", description: "Please fill in required fields", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: announcementForm.title,
          content: announcementForm.content,
          targetType: announcementForm.targetType,
          propertyId: announcementForm.propertyId ? parseInt(announcementForm.propertyId) : null,
          status: 'Active',
          startDate: new Date().toISOString()
        })
      });
      if (!res.ok) throw new Error('Failed to create');
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast({ title: "Success", description: "Announcement created" });
      handleClose();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create announcement", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUnits = maintenanceForm.propertyId 
    ? units.filter(u => u.propertyId === parseInt(maintenanceForm.propertyId))
    : units;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="default" 
            size="icon" 
            className="h-9 w-9 shrink-0"
            data-testid="button-quick-add"
          >
            <Plus className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel>Quick Add</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setDialogType('maintenance')} data-testid="quick-add-maintenance">
            <Wrench className="mr-2 h-4 w-4" />
            Maintenance Request
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setDialogType('task')} data-testid="quick-add-task">
            <CheckSquare className="mr-2 h-4 w-4" />
            Task
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setDialogType('expense')} data-testid="quick-add-expense">
            <Receipt className="mr-2 h-4 w-4" />
            Expense
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setDialogType('announcement')} data-testid="quick-add-announcement">
            <Megaphone className="mr-2 h-4 w-4" />
            Announcement
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate('/manager/units?action=create')} data-testid="quick-add-unit">
            <DoorOpen className="mr-2 h-4 w-4" />
            Unit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate('/manager/leases?action=create')} data-testid="quick-add-lease">
            <Key className="mr-2 h-4 w-4" />
            Lease
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate('/manager/inspections?action=create')} data-testid="quick-add-inspection">
            <ClipboardCheck className="mr-2 h-4 w-4" />
            Inspection
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate('/manager/tenants?action=create')} data-testid="quick-add-tenant">
            <Users className="mr-2 h-4 w-4" />
            Tenant
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate('/manager/properties?action=create')} data-testid="quick-add-property">
            <Building2 className="mr-2 h-4 w-4" />
            Property
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={dialogType === 'maintenance'} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              New Maintenance Request
            </DialogTitle>
            <DialogDescription>
              Create a new maintenance request quickly.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="m-property">Property *</Label>
              <Select value={maintenanceForm.propertyId} onValueChange={(v) => setMaintenanceForm(prev => ({ ...prev, propertyId: v, unitId: '' }))}>
                <SelectTrigger id="m-property" data-testid="select-maintenance-property">
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="m-unit">Unit (optional)</Label>
              <Select value={maintenanceForm.unitId} onValueChange={(v) => setMaintenanceForm(prev => ({ ...prev, unitId: v }))}>
                <SelectTrigger id="m-unit" data-testid="select-maintenance-unit">
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No specific unit</SelectItem>
                  {filteredUnits.map(u => (
                    <SelectItem key={u.id} value={u.id.toString()}>{u.number}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="m-title">Title *</Label>
              <Input 
                id="m-title" 
                value={maintenanceForm.title}
                onChange={(e) => setMaintenanceForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Brief description of the issue"
                data-testid="input-maintenance-title"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="m-description">Description</Label>
              <Textarea 
                id="m-description" 
                value={maintenanceForm.description}
                onChange={(e) => setMaintenanceForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Detailed description..."
                rows={3}
                data-testid="input-maintenance-description"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="m-priority">Priority</Label>
              <Select value={maintenanceForm.priority} onValueChange={(v) => setMaintenanceForm(prev => ({ ...prev, priority: v }))}>
                <SelectTrigger id="m-priority" data-testid="select-maintenance-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Emergency">Emergency</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSubmitMaintenance} disabled={isSubmitting} data-testid="button-submit-maintenance">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialogType === 'task'} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5" />
              New Task
            </DialogTitle>
            <DialogDescription>
              Create a new task for yourself or your team.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="t-title">Title *</Label>
              <Input 
                id="t-title" 
                value={taskForm.title}
                onChange={(e) => setTaskForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="What needs to be done?"
                data-testid="input-task-title"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="t-description">Description</Label>
              <Textarea 
                id="t-description" 
                value={taskForm.description}
                onChange={(e) => setTaskForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Additional details..."
                rows={3}
                data-testid="input-task-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="t-priority">Priority</Label>
                <Select value={taskForm.priority} onValueChange={(v) => setTaskForm(prev => ({ ...prev, priority: v }))}>
                  <SelectTrigger id="t-priority" data-testid="select-task-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="t-due">Due Date</Label>
                <Input 
                  id="t-due" 
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm(prev => ({ ...prev, dueDate: e.target.value }))}
                  data-testid="input-task-due-date"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSubmitTask} disabled={isSubmitting} data-testid="button-submit-task">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialogType === 'expense'} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              New Expense
            </DialogTitle>
            <DialogDescription>
              Record a new property expense.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="e-property">Property *</Label>
              <Select value={expenseForm.propertyId} onValueChange={(v) => setExpenseForm(prev => ({ ...prev, propertyId: v }))}>
                <SelectTrigger id="e-property" data-testid="select-expense-property">
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="e-category">Category *</Label>
                <Select value={expenseForm.category} onValueChange={(v) => setExpenseForm(prev => ({ ...prev, category: v }))}>
                  <SelectTrigger id="e-category" data-testid="select-expense-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Maintenance">Maintenance</SelectItem>
                    <SelectItem value="Utilities">Utilities</SelectItem>
                    <SelectItem value="Insurance">Insurance</SelectItem>
                    <SelectItem value="Taxes">Taxes</SelectItem>
                    <SelectItem value="Supplies">Supplies</SelectItem>
                    <SelectItem value="Professional Services">Professional Services</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="e-amount">Amount *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input 
                    id="e-amount" 
                    type="number"
                    step="0.01"
                    min="0"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="0.00"
                    className="pl-7"
                    data-testid="input-expense-amount"
                  />
                </div>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="e-date">Date</Label>
              <Input 
                id="e-date" 
                type="date"
                value={expenseForm.date}
                onChange={(e) => setExpenseForm(prev => ({ ...prev, date: e.target.value }))}
                data-testid="input-expense-date"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="e-description">Description</Label>
              <Textarea 
                id="e-description" 
                value={expenseForm.description}
                onChange={(e) => setExpenseForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="What was this expense for?"
                rows={2}
                data-testid="input-expense-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSubmitExpense} disabled={isSubmitting} data-testid="button-submit-expense">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Expense
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialogType === 'announcement'} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              New Announcement
            </DialogTitle>
            <DialogDescription>
              Send an announcement to your tenants.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="a-title">Title *</Label>
              <Input 
                id="a-title" 
                value={announcementForm.title}
                onChange={(e) => setAnnouncementForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Announcement title"
                data-testid="input-announcement-title"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="a-content">Content *</Label>
              <Textarea 
                id="a-content" 
                value={announcementForm.content}
                onChange={(e) => setAnnouncementForm(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Write your announcement..."
                rows={4}
                data-testid="input-announcement-content"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="a-target">Target Audience</Label>
              <Select value={announcementForm.targetType} onValueChange={(v) => setAnnouncementForm(prev => ({ ...prev, targetType: v }))}>
                <SelectTrigger id="a-target" data-testid="select-announcement-target">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tenants</SelectItem>
                  <SelectItem value="property">Specific Property</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {announcementForm.targetType === 'property' && (
              <div className="grid gap-2">
                <Label htmlFor="a-property">Property</Label>
                <Select value={announcementForm.propertyId} onValueChange={(v) => setAnnouncementForm(prev => ({ ...prev, propertyId: v }))}>
                  <SelectTrigger id="a-property" data-testid="select-announcement-property">
                    <SelectValue placeholder="Select property" />
                  </SelectTrigger>
                  <SelectContent>
                    {properties.map(p => (
                      <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSubmitAnnouncement} disabled={isSubmitting} data-testid="button-submit-announcement">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Post Announcement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
