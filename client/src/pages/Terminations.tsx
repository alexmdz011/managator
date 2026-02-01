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
  Search, Plus, MoreHorizontal, Trash2, Eye, Calendar, Check, X, Clock, ArrowLeft, FileX, DollarSign, Home
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Termination, Lease, Property, Unit } from "@shared/schema";

type ViewMode = 'list' | 'detail' | 'create';

const STATUS_OPTIONS = ['Pending', 'Approved', 'Denied', 'Completed', 'Cancelled'];
const REQUEST_TYPES = ['Tenant', 'Landlord', 'Mutual'];
const REASONS = ['End of Lease', 'Job Relocation', 'Purchase Home', 'Non-Payment', 'Lease Violation', 'Other'];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'Approved': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'Denied': return 'bg-red-500/10 text-red-500 border-red-500/20';
    case 'Completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'Cancelled': return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

const getRequestTypeColor = (type: string) => {
  switch (type) {
    case 'Tenant': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
    case 'Landlord': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    case 'Mutual': return 'bg-teal-500/10 text-teal-500 border-teal-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

export default function Terminations() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedTermination, setSelectedTermination] = useState<Termination | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [terminationToDelete, setTerminationToDelete] = useState<number | null>(null);
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [settlementDialogOpen, setSettlementDialogOpen] = useState(false);

  const [createForm, setCreateForm] = useState({
    leaseId: "",
    requestType: "Tenant",
    requestDate: new Date().toISOString().split('T')[0],
    effectiveDate: "",
    reason: "",
    reasonDetails: "",
    forwardingAddress: "",
    notes: ""
  });

  const [settlementForm, setSettlementForm] = useState({
    securityDepositRefund: "",
    deductions: "",
    finalSettlementAmount: "",
    moveOutInspectionDate: "",
    moveOutInspectionNotes: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: terminations = [], isLoading } = useQuery<Termination[]>({
    queryKey: ['/api/terminations'],
    queryFn: async () => {
      const res = await fetch('/api/terminations', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch terminations');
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

  // Handle action=view&id=X URL parameters from dashboard
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const id = params.get('id');
    
    if (action === 'view' && id && terminations.length > 0) {
      const termination = terminations.find(t => t.id === parseInt(id));
      if (termination) {
        setSelectedTermination(termination);
        setViewMode('detail');
        // Clear the URL params after handling
        window.history.replaceState({}, '', '/manager/terminations');
      }
    }
  }, [terminations]);

  const activeLeases = leases.filter(l => l.status === 'Active');

  const createMutation = useMutation({
    mutationFn: async (data: typeof createForm) => {
      const lease = leases.find(l => l.id === parseInt(data.leaseId));
      if (!lease) throw new Error('Lease not found');
      
      const res = await fetch('/api/terminations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          leaseId: parseInt(data.leaseId),
          propertyId: lease.propertyId,
          unitId: lease.unitId,
          tenantName: lease.tenantName,
          requestType: data.requestType,
          requestDate: data.requestDate,
          effectiveDate: data.effectiveDate,
          reason: data.reason,
          reasonDetails: data.reasonDetails || null,
          forwardingAddress: data.forwardingAddress || null,
          notes: data.notes || null,
          status: 'Pending'
        }),
      });
      if (!res.ok) throw new Error('Failed to create termination');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/terminations'] });
      toast({ title: "Termination request created" });
      setViewMode('list');
      resetCreateForm();
    },
    onError: () => {
      toast({ title: "Failed to create termination", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Termination> }) => {
      const res = await fetch(`/api/terminations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update termination');
      return res.json();
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['/api/terminations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/leases'] });
      toast({ title: "Termination updated" });
      setSelectedTermination(updated);
      setApprovalDialogOpen(false);
      setSettlementDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to update termination", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/terminations/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete termination');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/terminations'] });
      toast({ title: "Termination deleted" });
      setDeleteDialogOpen(false);
      setTerminationToDelete(null);
      if (viewMode === 'detail') {
        setViewMode('list');
        setSelectedTermination(null);
      }
    },
    onError: () => {
      toast({ title: "Failed to delete termination", variant: "destructive" });
    }
  });

  const resetCreateForm = () => {
    setCreateForm({
      leaseId: "",
      requestType: "Tenant",
      requestDate: new Date().toISOString().split('T')[0],
      effectiveDate: "",
      reason: "",
      reasonDetails: "",
      forwardingAddress: "",
      notes: ""
    });
  };

  const getPropertyName = (propertyId: number) => {
    return properties.find(p => p.id === propertyId)?.name || 'Unknown';
  };

  const getUnitNumber = (unitId: number) => {
    return units.find(u => u.id === unitId)?.number || 'Unknown';
  };

  const getLease = (leaseId: number) => {
    return leases.find(l => l.id === leaseId);
  };

  const filteredTerminations = terminations.filter(t => {
    const matchesSearch = t.tenantName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: terminations.length,
    Pending: terminations.filter(t => t.status === 'Pending').length,
    Approved: terminations.filter(t => t.status === 'Approved').length,
    Completed: terminations.filter(t => t.status === 'Completed').length,
    Denied: terminations.filter(t => t.status === 'Denied').length,
    Cancelled: terminations.filter(t => t.status === 'Cancelled').length,
  };

  const formatCurrency = (amount: number | null) => {
    if (amount === null || amount === undefined) return '-';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString();
  };

  const handleApprove = () => {
    if (selectedTermination) {
      updateMutation.mutate({ id: selectedTermination.id, data: { status: 'Approved' } });
    }
  };

  const handleDeny = () => {
    if (selectedTermination) {
      updateMutation.mutate({ id: selectedTermination.id, data: { status: 'Denied' } });
    }
  };

  const handleComplete = () => {
    if (selectedTermination) {
      updateMutation.mutate({
        id: selectedTermination.id,
        data: {
          status: 'Completed',
          securityDepositRefund: parseInt(settlementForm.securityDepositRefund) || 0,
          deductions: settlementForm.deductions || null,
          finalSettlementAmount: parseInt(settlementForm.finalSettlementAmount) || 0,
          moveOutInspectionDate: settlementForm.moveOutInspectionDate || null,
          moveOutInspectionNotes: settlementForm.moveOutInspectionNotes || null,
          settlementDate: new Date().toISOString().split('T')[0]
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
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Create Termination Request</h1>
              <p className="text-sm text-muted-foreground">Start the lease termination process</p>
            </div>
          </div>

          <Card>
            <CardContent className="pt-6">
              <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(createForm); }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Select Lease *</Label>
                    <Select value={createForm.leaseId} onValueChange={(v) => setCreateForm(f => ({ ...f, leaseId: v }))}>
                      <SelectTrigger data-testid="select-lease">
                        <SelectValue placeholder="Select active lease" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeLeases.map(l => (
                          <SelectItem key={l.id} value={String(l.id)}>
                            {l.tenantName} - {getPropertyName(l.propertyId)} Unit {getUnitNumber(l.unitId)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Request Type</Label>
                    <Select value={createForm.requestType} onValueChange={(v) => setCreateForm(f => ({ ...f, requestType: v }))}>
                      <SelectTrigger data-testid="select-request-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {REQUEST_TYPES.map(t => (
                          <SelectItem key={t} value={t}>{t} Initiated</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Request Date</Label>
                    <Input type="date" value={createForm.requestDate} onChange={(e) => setCreateForm(f => ({ ...f, requestDate: e.target.value }))} data-testid="input-request-date" />
                  </div>
                  <div className="space-y-2">
                    <Label>Move-out Date *</Label>
                    <Input type="date" value={createForm.effectiveDate} onChange={(e) => setCreateForm(f => ({ ...f, effectiveDate: e.target.value }))} data-testid="input-effective-date" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Reason *</Label>
                    <Select value={createForm.reason} onValueChange={(v) => setCreateForm(f => ({ ...f, reason: v }))}>
                      <SelectTrigger data-testid="select-reason">
                        <SelectValue placeholder="Select reason" />
                      </SelectTrigger>
                      <SelectContent>
                        {REASONS.map(r => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Forwarding Address</Label>
                    <Input value={createForm.forwardingAddress} onChange={(e) => setCreateForm(f => ({ ...f, forwardingAddress: e.target.value }))} placeholder="New address for deposit return" data-testid="input-forwarding-address" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Additional Details</Label>
                  <Textarea value={createForm.reasonDetails} onChange={(e) => setCreateForm(f => ({ ...f, reasonDetails: e.target.value }))} rows={3} placeholder="Provide more context..." data-testid="textarea-reason-details" />
                </div>

                <div className="space-y-2">
                  <Label>Internal Notes</Label>
                  <Textarea value={createForm.notes} onChange={(e) => setCreateForm(f => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Notes for internal use only" data-testid="textarea-notes" />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setViewMode('list')} data-testid="button-cancel">Cancel</Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-create-termination">
                    {createMutation.isPending ? 'Creating...' : 'Submit Request'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (viewMode === 'detail' && selectedTermination) {
    const lease = getLease(selectedTermination.leaseId);
    
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); setSelectedTermination(null); }} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold tracking-tight">Termination Request</h1>
              <p className="text-sm text-muted-foreground">
                {selectedTermination.tenantName} - {getPropertyName(selectedTermination.propertyId)}
              </p>
            </div>
            <Badge className={getRequestTypeColor(selectedTermination.requestType)}>{selectedTermination.requestType} Initiated</Badge>
            <Badge className={getStatusColor(selectedTermination.status)}>{selectedTermination.status}</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Request Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Request Date</p>
                    <p className="font-medium">{formatDate(selectedTermination.requestDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Move-out Date</p>
                    <p className="font-medium">{formatDate(selectedTermination.effectiveDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Reason</p>
                    <p className="font-medium">{selectedTermination.reason}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Approved Date</p>
                    <p className="font-medium">{formatDate(selectedTermination.approvedDate)}</p>
                  </div>
                </div>

                {selectedTermination.reasonDetails && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-2">Additional Details</h4>
                    <p className="text-sm text-muted-foreground">{selectedTermination.reasonDetails}</p>
                  </div>
                )}

                {selectedTermination.forwardingAddress && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-2">Forwarding Address</h4>
                    <p className="text-sm text-muted-foreground">{selectedTermination.forwardingAddress}</p>
                  </div>
                )}

                {(selectedTermination.status === 'Approved' || selectedTermination.status === 'Completed') && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-3">Settlement Details</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Security Deposit</p>
                        <p className="font-medium">{formatCurrency(lease?.securityDeposit || 0)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Refund Amount</p>
                        <p className="font-medium">{formatCurrency(selectedTermination.securityDepositRefund)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Deductions</p>
                        <p className="font-medium">{selectedTermination.deductions || '-'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Final Settlement</p>
                        <p className="font-medium text-lg">{formatCurrency(selectedTermination.finalSettlementAmount)}</p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedTermination.moveOutInspectionDate && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-2">Move-out Inspection</h4>
                    <p className="text-sm text-muted-foreground">
                      Completed on {formatDate(selectedTermination.moveOutInspectionDate)}
                    </p>
                    {selectedTermination.moveOutInspectionNotes && (
                      <p className="text-sm text-muted-foreground mt-2">{selectedTermination.moveOutInspectionNotes}</p>
                    )}
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t">
                  {selectedTermination.status === 'Pending' && (
                    <>
                      <Button onClick={handleApprove} data-testid="button-approve">
                        <Check className="h-4 w-4 mr-2" /> Approve
                      </Button>
                      <Button variant="destructive" onClick={handleDeny} data-testid="button-deny">
                        <X className="h-4 w-4 mr-2" /> Deny
                      </Button>
                    </>
                  )}
                  {selectedTermination.status === 'Approved' && (
                    <Button onClick={() => {
                      setSettlementForm({
                        securityDepositRefund: String(lease?.securityDeposit || 0),
                        deductions: "",
                        finalSettlementAmount: String(lease?.securityDeposit || 0),
                        moveOutInspectionDate: "",
                        moveOutInspectionNotes: ""
                      });
                      setSettlementDialogOpen(true);
                    }} data-testid="button-complete">
                      <DollarSign className="h-4 w-4 mr-2" /> Complete & Settle
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => { setTerminationToDelete(selectedTermination.id); setDeleteDialogOpen(true); }} data-testid="button-delete">
                    <Trash2 className="h-4 w-4 mr-2" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Lease Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {lease ? (
                  <>
                    <div>
                      <p className="text-sm text-muted-foreground">Tenant</p>
                      <p className="font-medium">{lease.tenantName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Property</p>
                      <p className="font-medium">{getPropertyName(lease.propertyId)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Unit</p>
                      <p className="font-medium">Unit {getUnitNumber(lease.unitId)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Monthly Rent</p>
                      <p className="font-medium">{formatCurrency(lease.monthlyRent)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Lease Period</p>
                      <p className="font-medium">{formatDate(lease.startDate)} - {formatDate(lease.endDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Security Deposit</p>
                      <p className="font-medium">{formatCurrency(lease.securityDeposit)}</p>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">Lease information unavailable</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <Dialog open={settlementDialogOpen} onOpenChange={setSettlementDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Complete Termination & Settle</DialogTitle>
              <DialogDescription>Enter the final settlement details for this termination.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Move-out Inspection Date</Label>
                <Input type="date" value={settlementForm.moveOutInspectionDate} onChange={(e) => setSettlementForm(f => ({ ...f, moveOutInspectionDate: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Inspection Notes</Label>
                <Textarea value={settlementForm.moveOutInspectionNotes} onChange={(e) => setSettlementForm(f => ({ ...f, moveOutInspectionNotes: e.target.value }))} rows={2} />
              </div>
              <div className="space-y-2">
                <Label>Security Deposit Refund</Label>
                <Input type="number" value={settlementForm.securityDepositRefund} onChange={(e) => setSettlementForm(f => ({ ...f, securityDepositRefund: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Deductions (describe)</Label>
                <Textarea value={settlementForm.deductions} onChange={(e) => setSettlementForm(f => ({ ...f, deductions: e.target.value }))} rows={2} placeholder="e.g., Cleaning $100, Repairs $50" />
              </div>
              <div className="space-y-2">
                <Label>Final Settlement Amount</Label>
                <Input type="number" value={settlementForm.finalSettlementAmount} onChange={(e) => setSettlementForm(f => ({ ...f, finalSettlementAmount: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSettlementDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleComplete}>Complete Termination</Button>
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
            <h1 className="text-2xl font-semibold tracking-tight">Terminations</h1>
            <p className="text-sm text-muted-foreground">Manage lease termination requests and move-outs</p>
          </div>
          <Button onClick={() => setViewMode('create')} data-testid="button-new-termination">
            <Plus className="h-4 w-4 mr-2" /> New Request
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {[
            { label: 'All', value: 'all', count: statusCounts.all, icon: FileX },
            { label: 'Pending', value: 'Pending', count: statusCounts.Pending, icon: Clock },
            { label: 'Approved', value: 'Approved', count: statusCounts.Approved, icon: Check },
            { label: 'Completed', value: 'Completed', count: statusCounts.Completed, icon: Home },
            { label: 'Denied', value: 'Denied', count: statusCounts.Denied, icon: X },
            { label: 'Cancelled', value: 'Cancelled', count: statusCounts.Cancelled, icon: X },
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
            <Input placeholder="Search by tenant name..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} data-testid="input-search" />
          </div>
        </div>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tenant</TableHead>
                <TableHead>Property / Unit</TableHead>
                <TableHead>Request Type</TableHead>
                <TableHead>Move-out Date</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">Loading terminations...</TableCell>
                </TableRow>
              ) : filteredTerminations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No termination requests found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTerminations.map(termination => (
                  <TableRow key={termination.id} className="cursor-pointer hover:bg-muted/50" onClick={() => { setSelectedTermination(termination); setViewMode('detail'); }} data-testid={`row-termination-${termination.id}`}>
                    <TableCell className="font-medium">{termination.tenantName}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{getPropertyName(termination.propertyId)}</p>
                        <p className="text-sm text-muted-foreground">Unit {getUnitNumber(termination.unitId)}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getRequestTypeColor(termination.requestType)}>{termination.requestType}</Badge>
                    </TableCell>
                    <TableCell>{formatDate(termination.effectiveDate)}</TableCell>
                    <TableCell>{termination.reason}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(termination.status)}>{termination.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" data-testid={`menu-termination-${termination.id}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedTermination(termination); setViewMode('detail'); }}>
                            <Eye className="h-4 w-4 mr-2" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); setTerminationToDelete(termination.id); setDeleteDialogOpen(true); }}>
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
              <DialogTitle>Delete Termination Request</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this termination request? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={() => terminationToDelete && deleteMutation.mutate(terminationToDelete)}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
