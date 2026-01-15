import { useLocation } from "wouter";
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
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faMagnifyingGlass, faPlus, faEllipsis, faTrash, faEye, faDollarSign, faCalendar, faCreditCard, faArrowLeft, faCircleCheck, faCircleExclamation, faClock, faArrowTrendUp, faDownload, faXmark
} from "@fortawesome/free-solid-svg-icons";
import { useState, useMemo, useEffect } from "react";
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
import type { Payment, Property, Unit, Tenant, Lease } from "@shared/schema";

type ViewMode = 'list' | 'detail' | 'create';

const STATUS_OPTIONS = ['Pending', 'Partial', 'Paid', 'Late', 'Overdue', 'Cancelled', 'Refunded'];
const TYPE_OPTIONS = ['Rent', 'Deposit', 'Fee', 'Utility', 'Other', 'Refund'];
const PAYMENT_METHODS = ['Cash', 'Check', 'ACH', 'Credit Card', 'Wire', 'Zelle', 'Other'];
const CATEGORY_OPTIONS = ['Rent', 'Security Deposit', 'Pet Deposit', 'Late Fee', 'Application Fee', 'Move-in Fee', 'Utility', 'Parking', 'Other'];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Paid': return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'Pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'Partial': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'Late': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    case 'Overdue': return 'bg-red-500/10 text-red-500 border-red-500/20';
    case 'Cancelled': return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    case 'Refunded': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

export default function Payments() {
  const [location, navigate] = useLocation();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [tenantFilter, setTenantFilter] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<number | null>(null);
  const [recordPaymentDialogOpen, setRecordPaymentDialogOpen] = useState(false);
  const [recordPaymentForm, setRecordPaymentForm] = useState({
    paidAmount: "",
    paymentMethod: "",
    referenceNumber: ""
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tenantId = params.get('tenantId');
    if (tenantId) {
      setTenantFilter(parseInt(tenantId));
    }
  }, [location]);

  const [createForm, setCreateForm] = useState({
    type: "Rent",
    propertyId: "",
    unitId: "",
    tenantId: "",
    leaseId: "",
    amount: "",
    dueDate: "",
    description: "",
    category: "Rent",
    notes: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: payments = [], isLoading } = useQuery<Payment[]>({
    queryKey: ['/api/payments'],
    queryFn: async () => {
      const res = await fetch('/api/payments', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch payments');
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

  const { data: tenants = [] } = useQuery<Tenant[]>({
    queryKey: ['/api/tenants'],
    queryFn: async () => {
      const res = await fetch('/api/tenants', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch tenants');
      return res.json();
    }
  });

  const { data: leases = [] } = useQuery<Lease[]>({
    queryKey: ['/api/leases'],
    queryFn: async () => {
      const res = await fetch('/api/leases', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch leases');
      return res.json();
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof createForm) => {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          type: data.type,
          propertyId: data.propertyId ? parseInt(data.propertyId) : null,
          unitId: data.unitId ? parseInt(data.unitId) : null,
          tenantId: data.tenantId ? parseInt(data.tenantId) : null,
          leaseId: data.leaseId ? parseInt(data.leaseId) : null,
          amount: parseInt(data.amount) || 0,
          dueDate: data.dueDate,
          description: data.description || null,
          category: data.category,
          notes: data.notes || null,
          status: 'Pending'
        }),
      });
      if (!res.ok) throw new Error('Failed to create payment');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/payments'] });
      toast({ title: "Payment created successfully" });
      setViewMode('list');
      resetCreateForm();
    },
    onError: () => {
      toast({ title: "Failed to create payment", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Payment> }) => {
      const res = await fetch(`/api/payments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update payment');
      return res.json();
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['/api/payments'] });
      toast({ title: "Payment updated" });
      setSelectedPayment(updated);
      setRecordPaymentDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to update payment", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/payments/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete payment');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/payments'] });
      toast({ title: "Payment deleted" });
      setDeleteDialogOpen(false);
      setPaymentToDelete(null);
      if (viewMode === 'detail') {
        setViewMode('list');
        setSelectedPayment(null);
      }
    },
    onError: () => {
      toast({ title: "Failed to delete payment", variant: "destructive" });
    }
  });

  const resetCreateForm = () => {
    setCreateForm({
      type: "Rent",
      propertyId: "",
      unitId: "",
      tenantId: "",
      leaseId: "",
      amount: "",
      dueDate: "",
      description: "",
      category: "Rent",
      notes: ""
    });
  };

  const getPropertyName = (propertyId: number | null) => {
    if (!propertyId) return '-';
    return properties.find(p => p.id === propertyId)?.name || 'Unknown';
  };

  const getTenantName = (tenantId: number | null) => {
    if (!tenantId) return '-';
    return tenants.find(t => t.id === tenantId)?.name || 'Unknown';
  };

  const filteredUnits = createForm.propertyId 
    ? units.filter(u => u.propertyId === parseInt(createForm.propertyId))
    : units;

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = (payment.description?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      (payment.referenceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) || false);
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter;
    const matchesType = typeFilter === "all" || payment.type === typeFilter;
    const matchesTenant = !tenantFilter || payment.tenantId === tenantFilter;
    return matchesSearch && matchesStatus && matchesType && matchesTenant;
  });

  const clearTenantFilter = () => {
    setTenantFilter(null);
    navigate('/manager/payments');
  };

  const getTenantNameById = (id: number) => {
    const tenant = tenants.find(t => t.id === id);
    return tenant?.name || 'Unknown Tenant';
  };

  const statistics = useMemo(() => {
    const totalDue = payments.filter(p => ['Pending', 'Partial', 'Late', 'Overdue'].includes(p.status))
      .reduce((sum, p) => sum + ((p.amount || 0) - (p.paidAmount || 0)), 0);
    const totalCollected = payments.filter(p => p.status === 'Paid' || p.status === 'Partial')
      .reduce((sum, p) => sum + (p.paidAmount || 0), 0);
    const overdueCount = payments.filter(p => p.status === 'Overdue' || p.status === 'Late').length;
    const collectionRate = payments.length > 0 
      ? (payments.filter(p => p.status === 'Paid').length / payments.length) * 100 
      : 0;
    
    return { totalDue, totalCollected, overdueCount, collectionRate };
  }, [payments]);

  const statusCounts = {
    all: payments.length,
    Pending: payments.filter(p => p.status === 'Pending').length,
    Paid: payments.filter(p => p.status === 'Paid').length,
    Partial: payments.filter(p => p.status === 'Partial').length,
    Late: payments.filter(p => p.status === 'Late').length,
    Overdue: payments.filter(p => p.status === 'Overdue').length,
  };

  const formatCurrency = (amount: number | null) => {
    if (amount === null || amount === undefined) return '$0';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString();
  };

  const handleRecordPayment = () => {
    if (selectedPayment) {
      const paidAmount = parseInt(recordPaymentForm.paidAmount) || 0;
      const totalPaid = (selectedPayment.paidAmount || 0) + paidAmount;
      const newStatus = totalPaid >= (selectedPayment.amount || 0) ? 'Paid' : 'Partial';
      
      updateMutation.mutate({
        id: selectedPayment.id,
        data: {
          paidAmount: totalPaid,
          status: newStatus,
          paymentMethod: recordPaymentForm.paymentMethod || null,
          referenceNumber: recordPaymentForm.referenceNumber || null
        }
      });
    }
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
              <h1 className="text-2xl font-semibold tracking-tight">Create Payment</h1>
              <p className="text-sm text-muted-foreground">Add a new payment record</p>
            </div>
          </div>

          <Card>
            <CardContent className="pt-6">
              <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(createForm); }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={createForm.type} onValueChange={(v) => setCreateForm(f => ({ ...f, type: v }))}>
                      <SelectTrigger data-testid="select-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TYPE_OPTIONS.map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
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
                    <Label>Amount *</Label>
                    <Input type="number" value={createForm.amount} onChange={(e) => setCreateForm(f => ({ ...f, amount: e.target.value }))} placeholder="0" data-testid="input-amount" />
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
                    <Label>Tenant</Label>
                    <Select value={createForm.tenantId || "none"} onValueChange={(v) => setCreateForm(f => ({ ...f, tenantId: v === "none" ? "" : v }))}>
                      <SelectTrigger data-testid="select-tenant">
                        <SelectValue placeholder="Select tenant" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {tenants.map(t => (
                          <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Due Date *</Label>
                    <DatePicker value={createForm.dueDate} onChange={(v) => setCreateForm(f => ({ ...f, dueDate: v }))} placeholder="Select due date" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Input value={createForm.description} onChange={(e) => setCreateForm(f => ({ ...f, description: e.target.value }))} placeholder="Payment description" data-testid="input-description" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea value={createForm.notes} onChange={(e) => setCreateForm(f => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Internal notes..." data-testid="textarea-notes" />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setViewMode('list')} data-testid="button-cancel">Cancel</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-create-payment">
                    {createMutation.isPending ? 'Creating...' : 'Create Payment'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (viewMode === 'detail' && selectedPayment) {
    const paymentProgress = (selectedPayment.amount || 0) > 0 
      ? ((selectedPayment.paidAmount || 0) / (selectedPayment.amount || 1)) * 100 
      : 0;

    return (
      <Layout>
        <div className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); setSelectedPayment(null); }} data-testid="button-back">
              <FontAwesomeIcon icon={faArrowLeft} className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold tracking-tight">Payment Details</h1>
              <p className="text-sm text-muted-foreground">
                {selectedPayment.type} • Due {formatDate(selectedPayment.dueDate)}
              </p>
            </div>
            <Badge className={getStatusColor(selectedPayment.status)}>{selectedPayment.status}</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Payment Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Amount Due</p>
                    <p className="text-2xl font-bold">{formatCurrency(selectedPayment.amount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Amount Paid</p>
                    <p className="text-2xl font-bold text-green-500">{formatCurrency(selectedPayment.paidAmount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Balance</p>
                    <p className="text-2xl font-bold text-orange-500">
                      {formatCurrency((selectedPayment.amount || 0) - (selectedPayment.paidAmount || 0))}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Late Fee</p>
                    <p className="text-xl font-medium">{formatCurrency(selectedPayment.lateFee)}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Payment Progress</p>
                  <Progress value={paymentProgress} className="h-3" />
                  <p className="text-sm text-muted-foreground mt-1">{paymentProgress.toFixed(0)}% paid</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t pt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Type</p>
                    <p className="font-medium">{selectedPayment.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Category</p>
                    <p className="font-medium">{selectedPayment.category || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Payment Method</p>
                    <p className="font-medium">{selectedPayment.paymentMethod || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Reference #</p>
                    <p className="font-medium">{selectedPayment.referenceNumber || '-'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t pt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Property</p>
                    <p className="font-medium">{getPropertyName(selectedPayment.propertyId)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tenant</p>
                    <p className="font-medium">{getTenantName(selectedPayment.tenantId)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Paid Date</p>
                    <p className="font-medium">{formatDate(selectedPayment.paidDate)}</p>
                  </div>
                </div>

                {selectedPayment.notes && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-2">Notes</h4>
                    <p className="text-sm text-muted-foreground">{selectedPayment.notes}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t">
                  {selectedPayment.status !== 'Paid' && selectedPayment.status !== 'Cancelled' && (
                    <Button onClick={() => {
                      setRecordPaymentForm({
                        paidAmount: String((selectedPayment.amount || 0) - (selectedPayment.paidAmount || 0)),
                        paymentMethod: "",
                        referenceNumber: ""
                      });
                      setRecordPaymentDialogOpen(true);
                    }} data-testid="button-record-payment">
                      <FontAwesomeIcon icon={faDollarSign} className="h-4 w-4 mr-2" /> Record Payment
                    </Button>
                  )}
                  <Button variant="destructive" size="sm" onClick={() => { setPaymentToDelete(selectedPayment.id); setDeleteDialogOpen(true); }} data-testid="button-delete-payment">
                    <FontAwesomeIcon icon={faTrash} className="h-4 w-4 mr-2" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {selectedPayment.status === 'Pending' && (
                  <Button variant="outline" className="w-full justify-start" onClick={() => updateMutation.mutate({ id: selectedPayment.id, data: { status: 'Late' } })}>
                    <FontAwesomeIcon icon={faClock} className="h-4 w-4 mr-2" /> Mark as Late
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start" onClick={() => updateMutation.mutate({ id: selectedPayment.id, data: { status: 'Cancelled' } })}>
                  <FontAwesomeIcon icon={faCircleExclamation} className="h-4 w-4 mr-2" /> Cancel Payment
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <Dialog open={recordPaymentDialogOpen} onOpenChange={setRecordPaymentDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Payment</DialogTitle>
              <DialogDescription>Enter the payment details below.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input type="number" value={recordPaymentForm.paidAmount} onChange={(e) => setRecordPaymentForm(f => ({ ...f, paidAmount: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select value={recordPaymentForm.paymentMethod} onValueChange={(v) => setRecordPaymentForm(f => ({ ...f, paymentMethod: v }))}>
                  <SelectTrigger>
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
                <Label>Reference Number</Label>
                <Input value={recordPaymentForm.referenceNumber} onChange={(e) => setRecordPaymentForm(f => ({ ...f, referenceNumber: e.target.value }))} placeholder="Check #, transaction ID, etc." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRecordPaymentDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleRecordPayment}>Record Payment</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
            <p className="text-sm text-muted-foreground">Track and manage payment records</p>
          </div>
          <Button onClick={() => setViewMode('create')} data-testid="button-new-payment">
            <FontAwesomeIcon icon={faPlus} className="h-4 w-4 mr-2" /> New Payment
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Collected</p>
                  <p className="text-2xl font-bold text-green-500">{formatCurrency(statistics.totalCollected)}</p>
                </div>
                <FontAwesomeIcon icon={faCircleCheck} className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Outstanding</p>
                  <p className="text-2xl font-bold text-orange-500">{formatCurrency(statistics.totalDue)}</p>
                </div>
                <FontAwesomeIcon icon={faClock} className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Overdue</p>
                  <p className="text-2xl font-bold text-red-500">{statistics.overdueCount}</p>
                </div>
                <FontAwesomeIcon icon={faCircleExclamation} className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Collection Rate</p>
                  <p className="text-2xl font-bold">{statistics.collectionRate.toFixed(1)}%</p>
                </div>
                <FontAwesomeIcon icon={faArrowTrendUp} className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {[
            { label: 'All', value: 'all', count: statusCounts.all },
            { label: 'Pending', value: 'Pending', count: statusCounts.Pending },
            { label: 'Paid', value: 'Paid', count: statusCounts.Paid },
            { label: 'Partial', value: 'Partial', count: statusCounts.Partial },
            { label: 'Late', value: 'Late', count: statusCounts.Late },
            { label: 'Overdue', value: 'Overdue', count: statusCounts.Overdue },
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
            <Input placeholder="Search payments..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} data-testid="input-search" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-36" data-testid="filter-type">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {TYPE_OPTIONS.map(t => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {tenantFilter && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Tenant: {getTenantNameById(tenantFilter)}
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-4 w-4 p-0 ml-1"
                onClick={clearTenantFilter}
              >
                <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
              </Button>
            </Badge>
          )}
        </div>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">Loading payments...</TableCell>
                </TableRow>
              ) : filteredPayments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No payments found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPayments.map(payment => (
                  <TableRow key={payment.id} className="cursor-pointer hover:bg-muted/50" onClick={() => { setSelectedPayment(payment); setViewMode('detail'); }} data-testid={`row-payment-${payment.id}`}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{payment.description || payment.category || payment.type}</p>
                        {payment.referenceNumber && (
                          <p className="text-sm text-muted-foreground">Ref: {payment.referenceNumber}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{payment.type}</TableCell>
                    <TableCell>{getPropertyName(payment.propertyId)}</TableCell>
                    <TableCell>{formatDate(payment.dueDate)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(payment.amount)}</TableCell>
                    <TableCell className="text-green-500">{formatCurrency(payment.paidAmount)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(payment.status)}>{payment.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" data-testid={`menu-payment-${payment.id}`}>
                            <FontAwesomeIcon icon={faEllipsis} className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedPayment(payment); setViewMode('detail'); }}>
                            <FontAwesomeIcon icon={faEye} className="h-4 w-4 mr-2" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); setPaymentToDelete(payment.id); setDeleteDialogOpen(true); }}>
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
              <DialogTitle>Delete Payment</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this payment? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={() => paymentToDelete && deleteMutation.mutate(paymentToDelete)}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
