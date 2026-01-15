import Layout from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { DatePicker } from "@/components/ui/date-picker";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faMagnifyingGlass, faPlus, faEllipsis, faTrash, faEye, faReceipt, faCalendar, faBuilding, faArrowLeft, faDownload, faArrowTrendDown, faDollarSign, faFileLines, faCircleCheck
} from "@fortawesome/free-solid-svg-icons";
import { useState, useMemo } from "react";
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
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Expense, Property, Unit, Vendor } from "@shared/schema";

type ViewMode = 'list' | 'detail' | 'create';

const STATUS_OPTIONS = ['Pending', 'Paid', 'Scheduled', 'Cancelled'];
const CATEGORY_OPTIONS = ['Maintenance', 'Repair', 'Utility', 'Insurance', 'Tax', 'Management', 'Marketing', 'Legal', 'Supplies', 'Other'];
const PAYMENT_METHODS = ['Cash', 'Check', 'ACH', 'Credit Card', 'Wire', 'Other'];
const TAX_CATEGORIES = ['Repairs', 'Maintenance', 'Professional Services', 'Utilities', 'Insurance', 'Property Tax', 'Management Fees', 'Advertising', 'Office Supplies', 'Other'];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Paid': return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'Pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'Scheduled': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'Cancelled': return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

export default function Expenses() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<number | null>(null);

  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    propertyId: "",
    unitId: "",
    category: "Maintenance",
    subcategory: "",
    vendorId: "",
    amount: "",
    date: "",
    paymentMethod: "",
    paymentStatus: "Pending",
    referenceNumber: "",
    invoiceNumber: "",
    isTaxDeductible: true,
    taxCategory: "",
    isRecurring: false,
    recurringFrequency: "",
    notes: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: expenses = [], isLoading } = useQuery<Expense[]>({
    queryKey: ['/api/expenses'],
    queryFn: async () => {
      const res = await fetch('/api/expenses', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch expenses');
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
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: data.title,
          description: data.description || null,
          propertyId: data.propertyId ? parseInt(data.propertyId) : null,
          unitId: data.unitId ? parseInt(data.unitId) : null,
          category: data.category,
          subcategory: data.subcategory || null,
          vendorId: data.vendorId ? parseInt(data.vendorId) : null,
          amount: parseInt(data.amount) || 0,
          date: data.date,
          paymentMethod: data.paymentMethod || null,
          paymentStatus: data.paymentStatus,
          referenceNumber: data.referenceNumber || null,
          invoiceNumber: data.invoiceNumber || null,
          isTaxDeductible: data.isTaxDeductible,
          taxCategory: data.taxCategory || null,
          isRecurring: data.isRecurring,
          recurringFrequency: data.isRecurring ? data.recurringFrequency : null,
          notes: data.notes || null
        }),
      });
      if (!res.ok) throw new Error('Failed to create expense');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/expenses'] });
      toast({ title: "Expense created successfully" });
      setViewMode('list');
      resetCreateForm();
    },
    onError: () => {
      toast({ title: "Failed to create expense", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Expense> }) => {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update expense');
      return res.json();
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['/api/expenses'] });
      toast({ title: "Expense updated" });
      setSelectedExpense(updated);
    },
    onError: () => {
      toast({ title: "Failed to update expense", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete expense');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/expenses'] });
      toast({ title: "Expense deleted" });
      setDeleteDialogOpen(false);
      setExpenseToDelete(null);
      if (viewMode === 'detail') {
        setViewMode('list');
        setSelectedExpense(null);
      }
    },
    onError: () => {
      toast({ title: "Failed to delete expense", variant: "destructive" });
    }
  });

  const resetCreateForm = () => {
    setCreateForm({
      title: "",
      description: "",
      propertyId: "",
      unitId: "",
      category: "Maintenance",
      subcategory: "",
      vendorId: "",
      amount: "",
      date: "",
      paymentMethod: "",
      paymentStatus: "Pending",
      referenceNumber: "",
      invoiceNumber: "",
      isTaxDeductible: true,
      taxCategory: "",
      isRecurring: false,
      recurringFrequency: "",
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

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (expense.description?.toLowerCase().includes(searchQuery.toLowerCase()) || false);
    const matchesStatus = statusFilter === "all" || expense.paymentStatus === statusFilter;
    const matchesCategory = categoryFilter === "all" || expense.category === categoryFilter;
    const matchesProperty = propertyFilter === "all" || expense.propertyId === parseInt(propertyFilter);
    return matchesSearch && matchesStatus && matchesCategory && matchesProperty;
  });

  const statistics = useMemo(() => {
    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const paidExpenses = expenses.filter(e => e.paymentStatus === 'Paid').reduce((sum, e) => sum + (e.amount || 0), 0);
    const pendingExpenses = expenses.filter(e => e.paymentStatus === 'Pending').reduce((sum, e) => sum + (e.amount || 0), 0);
    const taxDeductible = expenses.filter(e => e.isTaxDeductible).reduce((sum, e) => sum + (e.amount || 0), 0);
    
    const byCategory: Record<string, number> = {};
    expenses.forEach(e => {
      byCategory[e.category] = (byCategory[e.category] || 0) + (e.amount || 0);
    });

    return { totalExpenses, paidExpenses, pendingExpenses, taxDeductible, byCategory };
  }, [expenses]);

  const statusCounts = {
    all: expenses.length,
    Pending: expenses.filter(e => e.paymentStatus === 'Pending').length,
    Paid: expenses.filter(e => e.paymentStatus === 'Paid').length,
    Scheduled: expenses.filter(e => e.paymentStatus === 'Scheduled').length,
  };

  const formatCurrency = (amount: number | null) => {
    if (amount === null || amount === undefined) return '$0';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString();
  };

  const exportToCSV = () => {
    const headers = ['Title', 'Category', 'Property', 'Vendor', 'Amount', 'Date', 'Status', 'Tax Deductible'];
    const rows = filteredExpenses.map(e => [
      e.title,
      e.category,
      getPropertyName(e.propertyId),
      getVendorName(e.vendorId),
      e.amount,
      e.date,
      e.paymentStatus,
      e.isTaxDeductible ? 'Yes' : 'No'
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (viewMode === 'create') {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setViewMode('list')} data-testid="button-back">
              <FontAwesomeIcon icon={faArrowLeft} className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Add Expense</h1>
              <p className="text-sm text-muted-foreground">Record a new expense</p>
            </div>
          </div>

          <Card>
            <CardContent className="pt-6">
              <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(createForm); }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label>Title *</Label>
                    <Input value={createForm.title} onChange={(e) => setCreateForm(f => ({ ...f, title: e.target.value }))} placeholder="Expense title" data-testid="input-title" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Category *</Label>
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
                    <Label>Amount *</Label>
                    <Input type="number" value={createForm.amount} onChange={(e) => setCreateForm(f => ({ ...f, amount: e.target.value }))} placeholder="0" data-testid="input-amount" />
                  </div>
                  <div className="space-y-2">
                    <Label>Date *</Label>
                    <DatePicker value={createForm.date} onChange={(v) => setCreateForm(f => ({ ...f, date: v }))} placeholder="Select date" />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={createForm.paymentStatus} onValueChange={(v) => setCreateForm(f => ({ ...f, paymentStatus: v }))}>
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
                    <Label>Vendor</Label>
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Payment Method</Label>
                    <Select value={createForm.paymentMethod} onValueChange={(v) => setCreateForm(f => ({ ...f, paymentMethod: v }))}>
                      <SelectTrigger data-testid="select-payment-method">
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_METHODS.map(m => (
                          <SelectItem key={m} value={m}>{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Reference #</Label>
                    <Input value={createForm.referenceNumber} onChange={(e) => setCreateForm(f => ({ ...f, referenceNumber: e.target.value }))} placeholder="Check #, etc." data-testid="input-reference" />
                  </div>
                  <div className="space-y-2">
                    <Label>Invoice #</Label>
                    <Input value={createForm.invoiceNumber} onChange={(e) => setCreateForm(f => ({ ...f, invoiceNumber: e.target.value }))} placeholder="Invoice number" data-testid="input-invoice" />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-sm font-medium mb-4">Tax Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3">
                      <Switch checked={createForm.isTaxDeductible} onCheckedChange={(v) => setCreateForm(f => ({ ...f, isTaxDeductible: v }))} data-testid="switch-tax-deductible" />
                      <Label>Tax Deductible</Label>
                    </div>
                    {createForm.isTaxDeductible && (
                      <div className="space-y-2 md:col-span-2">
                        <Label>Tax Category</Label>
                        <Select value={createForm.taxCategory} onValueChange={(v) => setCreateForm(f => ({ ...f, taxCategory: v }))}>
                          <SelectTrigger data-testid="select-tax-category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {TAX_CATEGORIES.map(c => (
                              <SelectItem key={c} value={c}>{c}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center gap-3 mb-4">
                    <Switch checked={createForm.isRecurring} onCheckedChange={(v) => setCreateForm(f => ({ ...f, isRecurring: v }))} data-testid="switch-recurring" />
                    <Label>Recurring Expense</Label>
                  </div>
                  {createForm.isRecurring && (
                    <div className="space-y-2">
                      <Label>Frequency</Label>
                      <Select value={createForm.recurringFrequency} onValueChange={(v) => setCreateForm(f => ({ ...f, recurringFrequency: v }))}>
                        <SelectTrigger className="w-48" data-testid="select-frequency">
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Monthly">Monthly</SelectItem>
                          <SelectItem value="Quarterly">Quarterly</SelectItem>
                          <SelectItem value="Annually">Annually</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea value={createForm.description} onChange={(e) => setCreateForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="Expense details..." data-testid="textarea-description" />
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea value={createForm.notes} onChange={(e) => setCreateForm(f => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Internal notes..." data-testid="textarea-notes" />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setViewMode('list')} data-testid="button-cancel">Cancel</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-create-expense">
                    {createMutation.isPending ? 'Creating...' : 'Create Expense'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (viewMode === 'detail' && selectedExpense) {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); setSelectedExpense(null); }} data-testid="button-back">
              <FontAwesomeIcon icon={faArrowLeft} className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold tracking-tight">{selectedExpense.title}</h1>
              <p className="text-sm text-muted-foreground">
                {selectedExpense.category} • {formatDate(selectedExpense.date)}
              </p>
            </div>
            <Badge className={getStatusColor(selectedExpense.paymentStatus)}>{selectedExpense.paymentStatus}</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Expense Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Amount</p>
                    <p className="text-2xl font-bold">{formatCurrency(selectedExpense.amount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Category</p>
                    <p className="font-medium">{selectedExpense.category}</p>
                    {selectedExpense.subcategory && (
                      <p className="text-sm text-muted-foreground">{selectedExpense.subcategory}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Payment Method</p>
                    <p className="font-medium">{selectedExpense.paymentMethod || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Reference #</p>
                    <p className="font-medium">{selectedExpense.referenceNumber || '-'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t pt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Property</p>
                    <p className="font-medium">{getPropertyName(selectedExpense.propertyId)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Vendor</p>
                    <p className="font-medium">{getVendorName(selectedExpense.vendorId)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Invoice #</p>
                    <p className="font-medium">{selectedExpense.invoiceNumber || '-'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t pt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Tax Deductible</p>
                    <p className="font-medium">{selectedExpense.isTaxDeductible ? 'Yes' : 'No'}</p>
                  </div>
                  {selectedExpense.taxCategory && (
                    <div>
                      <p className="text-sm text-muted-foreground">Tax Category</p>
                      <p className="font-medium">{selectedExpense.taxCategory}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground">Recurring</p>
                    <p className="font-medium">
                      {selectedExpense.isRecurring ? selectedExpense.recurringFrequency : 'No'}
                    </p>
                  </div>
                </div>

                {selectedExpense.description && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-2">Description</h4>
                    <p className="text-sm text-muted-foreground">{selectedExpense.description}</p>
                  </div>
                )}

                {selectedExpense.notes && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-2">Notes</h4>
                    <p className="text-sm text-muted-foreground">{selectedExpense.notes}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t">
                  <Select value={selectedExpense.paymentStatus} onValueChange={(v) => updateMutation.mutate({ id: selectedExpense.id, data: { paymentStatus: v } })}>
                    <SelectTrigger className="w-40" data-testid="select-update-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedExpense.paymentStatus !== 'Paid' && (
                    <Button onClick={() => updateMutation.mutate({ id: selectedExpense.id, data: { paymentStatus: 'Paid' } })} data-testid="button-mark-paid">
                      <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4 mr-2" /> Mark as Paid
                    </Button>
                  )}
                  <Button variant="destructive" size="sm" onClick={() => { setExpenseToDelete(selectedExpense.id); setDeleteDialogOpen(true); }} data-testid="button-delete-expense">
                    <FontAwesomeIcon icon={faTrash} className="h-4 w-4 mr-2" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <FontAwesomeIcon icon={faReceipt} className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Created</p>
                    <p className="font-medium">{formatDate(selectedExpense.createdAt?.toString() || null)}</p>
                  </div>
                </div>
                {selectedExpense.approvedDate && (
                  <div className="flex items-center gap-3">
                    <FontAwesomeIcon icon={faCircleCheck} className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Approved</p>
                      <p className="font-medium">{formatDate(selectedExpense.approvedDate)}</p>
                    </div>
                  </div>
                )}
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
            <h1 className="text-2xl font-semibold tracking-tight">Expenses</h1>
            <p className="text-sm text-muted-foreground">Track and manage property expenses</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={exportToCSV} data-testid="button-export">
              <FontAwesomeIcon icon={faDownload} className="h-4 w-4 mr-2" /> Export
            </Button>
            <Button onClick={() => setViewMode('create')} data-testid="button-new-expense">
              <FontAwesomeIcon icon={faPlus} className="h-4 w-4 mr-2" /> New Expense
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Expenses</p>
                  <p className="text-2xl font-bold">{formatCurrency(statistics.totalExpenses)}</p>
                </div>
                <FontAwesomeIcon icon={faArrowTrendDown} className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Paid</p>
                  <p className="text-2xl font-bold text-green-500">{formatCurrency(statistics.paidExpenses)}</p>
                </div>
                <FontAwesomeIcon icon={faCircleCheck} className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-yellow-500">{formatCurrency(statistics.pendingExpenses)}</p>
                </div>
                <FontAwesomeIcon icon={faDollarSign} className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Tax Deductible</p>
                  <p className="text-2xl font-bold text-blue-500">{formatCurrency(statistics.taxDeductible)}</p>
                </div>
                <FontAwesomeIcon icon={faFileLines} className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'All', value: 'all', count: statusCounts.all },
            { label: 'Pending', value: 'Pending', count: statusCounts.Pending },
            { label: 'Paid', value: 'Paid', count: statusCounts.Paid },
            { label: 'Scheduled', value: 'Scheduled', count: statusCounts.Scheduled },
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
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search expenses..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} data-testid="input-search" />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-40" data-testid="filter-category">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORY_OPTIONS.map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={propertyFilter} onValueChange={setPropertyFilter}>
            <SelectTrigger className="w-full sm:w-40" data-testid="filter-property">
              <SelectValue placeholder="Property" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Properties</SelectItem>
              {properties.map(p => (
                <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Expense</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">Loading expenses...</TableCell>
                </TableRow>
              ) : filteredExpenses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No expenses found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredExpenses.map(expense => (
                  <TableRow key={expense.id} className="cursor-pointer hover:bg-muted/50" onClick={() => { setSelectedExpense(expense); setViewMode('detail'); }} data-testid={`row-expense-${expense.id}`}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{expense.title}</p>
                        {expense.invoiceNumber && (
                          <p className="text-sm text-muted-foreground">Invoice: {expense.invoiceNumber}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{expense.category}</TableCell>
                    <TableCell>{getPropertyName(expense.propertyId)}</TableCell>
                    <TableCell>{getVendorName(expense.vendorId)}</TableCell>
                    <TableCell>{formatDate(expense.date)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(expense.amount)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(expense.paymentStatus)}>{expense.paymentStatus}</Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" data-testid={`menu-expense-${expense.id}`}>
                            <FontAwesomeIcon icon={faEllipsis} className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedExpense(expense); setViewMode('detail'); }}>
                            <Eye className="h-4 w-4 mr-2" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); updateMutation.mutate({ id: expense.id, data: { paymentStatus: 'Paid' } }); }}>
                            <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4 mr-2" /> Mark as Paid
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); setExpenseToDelete(expense.id); setDeleteDialogOpen(true); }}>
                            <FontAwesomeIcon icon={faTrash} className="h-4 w-4 mr-2" /> Delete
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
              <DialogTitle>Delete Expense</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this expense? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={() => expenseToDelete && deleteMutation.mutate(expenseToDelete)}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
