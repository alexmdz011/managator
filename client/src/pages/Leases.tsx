import Layout from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { DatePicker, startDateQuickSelects, endDateQuickSelects } from "@/components/ui/date-picker";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faMagnifyingGlass, faPlus, faEllipsis, faTrash, faEye, faCalendar, faKey, faUser, faDollarSign, faBuilding, faFileLines, faPen, faArrowLeft, faCheck, faSort, faUserPlus, faEnvelope, faPhone, faPaperPlane, faFloppyDisk, faUpload, faDownload, faPrint, faSpinner, faWandMagicSparkles, faBold, faItalic, faUnderline, faList, faListOl, faXmark, faCircleCheck, faClock
} from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
import type { Lease, Property, Unit, Tenant } from "@shared/schema";

type ViewMode = 'list' | 'detail' | 'create';

const STATUS_OPTIONS = ['Draft', 'Pending', 'Active', 'Expired', 'Terminated'];
const LEASE_TYPES = ['Fixed', 'Month-to-Month'];
const PAYMENT_METHODS = ['ACH', 'Credit Card', 'Check', 'Cash', 'Money Order'];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Active': return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'Draft': return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    case 'Pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'Expired': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    case 'Terminated': return 'bg-red-500/10 text-red-500 border-red-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

interface LeaseAgreement {
  id: number;
  status: string;
  signedAt: string | null;
  signedByName: string | null;
  signatureData: string | null;
  createdAt: string;
}

function LeaseAgreementCard({ leaseId }: { leaseId: number }) {
  const { data: agreements = [] } = useQuery<LeaseAgreement[]>({
    queryKey: ['lease-agreements', leaseId],
    queryFn: async () => {
      const res = await fetch(`/api/leases/${leaseId}/agreements`, { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const latestAgreement = agreements[0];

  if (!latestAgreement) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FontAwesomeIcon icon={faFileLines} className="h-5 w-5" />
            Lease Agreement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No agreement generated yet</p>
        </CardContent>
      </Card>
    );
  }

  const getAgreementStatusBadge = (status: string) => {
    switch (status) {
      case 'Signed':
        return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Signed</Badge>;
      case 'Sent':
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Awaiting Signature</Badge>;
      case 'Viewed':
        return <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20">Viewed by Tenant</Badge>;
      case 'Draft':
        return <Badge className="bg-gray-500/10 text-gray-500 border-gray-500/20">Draft</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FontAwesomeIcon icon={faFileLines} className="h-5 w-5" />
            Lease Agreement
          </CardTitle>
          {getAgreementStatusBadge(latestAgreement.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {latestAgreement.status === 'Signed' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
              <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4" />
              <span className="text-sm font-medium">Agreement Signed</span>
            </div>
            
            <div className="p-4 bg-muted/50 rounded-lg space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <FontAwesomeIcon icon={faPen} className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Signed by:</span>
                <span className="font-medium">{latestAgreement.signedByName}</span>
              </div>
              
              {latestAgreement.signedAt && (
                <div className="flex items-center gap-2 text-sm">
                  <FontAwesomeIcon icon={faClock} className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Signed on:</span>
                  <span className="font-medium">
                    {new Date(latestAgreement.signedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              )}

              {latestAgreement.signedByName && (
                <div className="pt-2">
                  <p className="text-xs text-muted-foreground mb-2">Digital Signature:</p>
                  <div className="bg-white dark:bg-zinc-900 border rounded-lg p-3">
                    <p className="text-xl italic font-serif text-center">{latestAgreement.signedByName}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {latestAgreement.status === 'Sent' && (
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
            <span className="text-sm">Agreement sent to tenant for signature</span>
          </div>
        )}

        {latestAgreement.status === 'Viewed' && (
          <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
            <FontAwesomeIcon icon={faEye} className="h-4 w-4" />
            <span className="text-sm">Tenant has viewed the agreement</span>
          </div>
        )}

        {latestAgreement.status === 'Draft' && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <FontAwesomeIcon icon={faFileLines} className="h-4 w-4" />
            <span className="text-sm">Agreement is in draft status</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Leases() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedLease, setSelectedLease] = useState<Lease | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [leaseToDelete, setLeaseToDelete] = useState<number | null>(null);

  const [createForm, setCreateForm] = useState({
    propertyId: "",
    unitId: "",
    tenantId: "",
    tenantName: "",
    tenantEmail: "",
    tenantPhone: "",
    leaseType: "Fixed",
    startDate: "",
    endDate: "",
    monthlyRent: "",
    recommendedRent: "",
    securityDeposit: "",
    rentDueDay: "1",
    lateFee: "",
    lateFeeGracePeriod: "5",
    preferredPaymentMethod: "",
    enforcePaymentMethod: false,
    autoRenew: false,
    renewalTermValue: "1",
    renewalTermUnit: "years" as "months" | "years",
    notes: "",
    status: "Draft",
    parkingIds: [] as number[],
    storageIds: [] as number[]
  });

  const [propertyOpen, setPropertyOpen] = useState(false);
  const [unitOpen, setUnitOpen] = useState(false);
  const [tenantOpen, setTenantOpen] = useState(false);
  const [tenantMode, setTenantMode] = useState<'select' | 'new'>('select');
  const [propertySearch, setPropertySearch] = useState("");
  const [unitSearch, setUnitSearch] = useState("");
  const [tenantSearch, setTenantSearch] = useState("");
  const [agreementHtml, setAgreementHtml] = useState("");
  const [currentLeaseId, setCurrentLeaseId] = useState<number | null>(null);
  const [currentAgreementId, setCurrentAgreementId] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(true);
  const [pdfVersion, setPdfVersion] = useState(0);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [agreementWorkspaceMode, setAgreementWorkspaceMode] = useState<'hidden' | 'generating' | 'preview' | 'edit'>('hidden');
  const editorRef = useRef<HTMLDivElement>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: leases = [], isLoading } = useQuery<Lease[]>({
    queryKey: ['/api/leases'],
    queryFn: async () => {
      const res = await fetch('/api/leases', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch leases');
      return res.json();
    }
  });

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ['properties'],
    queryFn: async () => {
      const res = await fetch('/api/properties', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch properties');
      return res.json();
    }
  });

  const { data: units = [] } = useQuery<Unit[]>({
    queryKey: ['units'],
    queryFn: async () => {
      const res = await fetch('/api/units', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch units');
      return res.json();
    }
  });

  const { data: tenants = [] } = useQuery<Tenant[]>({
    queryKey: ['tenants'],
    queryFn: async () => {
      const res = await fetch('/api/tenants', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch tenants');
      return res.json();
    }
  });

  interface ParkingSpace {
    id: number;
    propertyId: number;
    label: string;
    type: string;
    hasEvCharger: boolean;
    status: string;
    assignedTenantId: number | null;
    notes: string | null;
  }

  interface StorageUnit {
    id: number;
    propertyId: number;
    label: string;
    size: string;
    monthlyRate: number | null;
    status: string;
    assignedTenantId: number | null;
    notes: string | null;
  }

  const { data: parkingSpaces = [] } = useQuery<ParkingSpace[]>({
    queryKey: ['parking', createForm.propertyId],
    queryFn: async () => {
      if (!createForm.propertyId) return [];
      const res = await fetch(`/api/parking?propertyId=${createForm.propertyId}`, { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!createForm.propertyId
  });

  const { data: storageUnits = [] } = useQuery<StorageUnit[]>({
    queryKey: ['storage', createForm.propertyId],
    queryFn: async () => {
      if (!createForm.propertyId) return [];
      const res = await fetch(`/api/storage?propertyId=${createForm.propertyId}`, { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!createForm.propertyId
  });

  const availableParkingSpaces = useMemo(() => {
    return parkingSpaces.filter(p => p.status === 'available');
  }, [parkingSpaces]);

  const availableStorageUnits = useMemo(() => {
    return storageUnits.filter(s => s.status === 'available');
  }, [storageUnits]);

  const filteredUnitsForProperty = useMemo(() => {
    if (!createForm.propertyId) return [];
    return units.filter(u => u.propertyId === parseInt(createForm.propertyId));
  }, [units, createForm.propertyId]);

  const selectedUnit = useMemo(() => {
    if (!createForm.unitId) return null;
    return units.find(u => u.id === parseInt(createForm.unitId));
  }, [units, createForm.unitId]);

  useEffect(() => {
    if (selectedUnit?.rent) {
      setCreateForm(f => {
        const shouldAutoUpdate = !f.monthlyRent || f.monthlyRent === f.recommendedRent;
        return {
          ...f,
          recommendedRent: String(selectedUnit.rent),
          monthlyRent: shouldAutoUpdate ? String(selectedUnit.rent) : f.monthlyRent
        };
      });
    } else {
      setCreateForm(f => ({
        ...f,
        recommendedRent: "",
        monthlyRent: f.monthlyRent === f.recommendedRent ? "" : f.monthlyRent
      }));
    }
  }, [selectedUnit]);

  const filteredProperties = useMemo(() => {
    if (!propertySearch) return properties;
    return properties.filter(p => 
      p.name.toLowerCase().includes(propertySearch.toLowerCase()) ||
      p.address.toLowerCase().includes(propertySearch.toLowerCase())
    );
  }, [properties, propertySearch]);

  const filteredTenants = useMemo(() => {
    if (!tenantSearch) return tenants;
    return tenants.filter(t => 
      t.name.toLowerCase().includes(tenantSearch.toLowerCase()) ||
      t.email.toLowerCase().includes(tenantSearch.toLowerCase())
    );
  }, [tenants, tenantSearch]);

  const createMutation = useMutation({
    mutationFn: async (data: typeof createForm & { generateAgreement?: boolean }) => {
      const res = await fetch('/api/leases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          propertyId: parseInt(data.propertyId),
          unitId: parseInt(data.unitId),
          tenantId: data.tenantId ? parseInt(data.tenantId) : null,
          tenantName: data.tenantName,
          tenantEmail: data.tenantEmail,
          tenantPhone: data.tenantPhone || null,
          leaseType: data.leaseType,
          startDate: data.startDate,
          endDate: data.endDate,
          monthlyRent: parseInt(data.monthlyRent) || 0,
          recommendedRent: data.recommendedRent ? parseInt(data.recommendedRent) : null,
          securityDeposit: parseInt(data.securityDeposit) || 0,
          rentDueDay: parseInt(data.rentDueDay) || 1,
          lateFee: parseInt(data.lateFee) || 0,
          lateFeeGracePeriod: parseInt(data.lateFeeGracePeriod) || 5,
          preferredPaymentMethod: data.preferredPaymentMethod || null,
          enforcePaymentMethod: data.enforcePaymentMethod,
          autoRenew: data.autoRenew,
          renewalTermMonths: data.renewalTermUnit === "years" 
            ? (parseInt(data.renewalTermValue) || 1) * 12 
            : (parseInt(data.renewalTermValue) || 12),
          notes: data.notes || null,
          status: data.status,
          leaseAgreementStatus: data.generateAgreement ? 'Draft' : null,
          parkingIds: data.parkingIds || [],
          storageIds: data.storageIds || []
        }),
      });
      if (!res.ok) throw new Error('Failed to create lease');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leases'] });
      toast({ title: "Lease created successfully" });
      setViewMode('list');
      resetCreateForm();
    },
    onError: () => {
      toast({ title: "Failed to create lease", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Lease> }) => {
      const res = await fetch(`/api/leases/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update lease');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leases'] });
      toast({ title: "Lease updated" });
    },
    onError: () => {
      toast({ title: "Failed to update lease", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/leases/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete lease');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leases'] });
      toast({ title: "Lease deleted" });
      setDeleteDialogOpen(false);
      setLeaseToDelete(null);
      if (viewMode === 'detail') {
        setViewMode('list');
        setSelectedLease(null);
      }
    },
    onError: () => {
      toast({ title: "Failed to delete lease", variant: "destructive" });
    }
  });

  const resetCreateForm = () => {
    setCreateForm({
      propertyId: "",
      unitId: "",
      tenantId: "",
      tenantName: "",
      tenantEmail: "",
      tenantPhone: "",
      leaseType: "Fixed",
      startDate: "",
      endDate: "",
      monthlyRent: "",
      recommendedRent: "",
      securityDeposit: "",
      rentDueDay: "1",
      lateFee: "",
      lateFeeGracePeriod: "5",
      preferredPaymentMethod: "",
      enforcePaymentMethod: false,
      autoRenew: false,
      renewalTermValue: "1",
      renewalTermUnit: "years",
      notes: "",
      status: "Draft",
      parkingIds: [],
      storageIds: []
    });
    setTenantMode('select');
    setPropertySearch("");
    setUnitSearch("");
    setTenantSearch("");
  };

  const handleSelectTenant = (tenant: Tenant) => {
    setCreateForm(f => ({
      ...f,
      tenantId: String(tenant.id),
      tenantName: tenant.name,
      tenantEmail: tenant.email,
      tenantPhone: tenant.phone || ""
    }));
    setTenantOpen(false);
  };

  const handleSaveAndClose = () => {
    createMutation.mutate(createForm);
  };

  const handleGenerateAndSend = async () => {
    setIsGenerating(true);
    setAgreementWorkspaceMode('generating');
    setGenerationProgress(0);
    
    let progressInterval: NodeJS.Timeout | null = null;
    progressInterval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 15;
      });
    }, 500);
    
    try {
      const res = await fetch('/api/leases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          propertyId: parseInt(createForm.propertyId),
          unitId: parseInt(createForm.unitId),
          tenantId: createForm.tenantId ? parseInt(createForm.tenantId) : null,
          tenantName: createForm.tenantName,
          tenantEmail: createForm.tenantEmail,
          tenantPhone: createForm.tenantPhone || null,
          leaseType: createForm.leaseType,
          startDate: createForm.startDate,
          endDate: createForm.endDate,
          monthlyRent: parseInt(createForm.monthlyRent) || 0,
          recommendedRent: createForm.recommendedRent ? parseInt(createForm.recommendedRent) : null,
          securityDeposit: parseInt(createForm.securityDeposit) || 0,
          rentDueDay: parseInt(createForm.rentDueDay) || 1,
          lateFee: parseInt(createForm.lateFee) || 0,
          lateFeeGracePeriod: parseInt(createForm.lateFeeGracePeriod) || 5,
          preferredPaymentMethod: createForm.preferredPaymentMethod || null,
          enforcePaymentMethod: createForm.enforcePaymentMethod,
          autoRenew: createForm.autoRenew,
          renewalTermMonths: createForm.renewalTermUnit === "years" 
            ? (parseInt(createForm.renewalTermValue) || 1) * 12 
            : (parseInt(createForm.renewalTermValue) || 12),
          notes: createForm.notes || null,
          status: createForm.status,
          leaseAgreementStatus: 'Generating',
          parkingIds: createForm.parkingIds || [],
          storageIds: createForm.storageIds || []
        }),
      });
      if (!res.ok) throw new Error('Failed to create lease');
      const lease = await res.json();
      setCurrentLeaseId(lease.id);

      setGenerationProgress(50);

      const agreementRes = await fetch(`/api/leases/${lease.id}/generate-agreement`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!agreementRes.ok) throw new Error('Failed to generate agreement');
      const agreement = await agreementRes.json();
      
      if (progressInterval) clearInterval(progressInterval);
      setGenerationProgress(100);
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setCurrentAgreementId(agreement.id);
      setAgreementHtml(agreement.htmlContent);
      setAgreementWorkspaceMode('preview');
      setIsPdfLoading(true);
      setPdfVersion(v => v + 1);
      queryClient.invalidateQueries({ queryKey: ['/api/leases'] });
    } catch (error) {
      console.error('Error generating agreement:', error);
      toast({ title: "Failed to generate agreement", variant: "destructive" });
      setAgreementWorkspaceMode('hidden');
    } finally {
      if (progressInterval) clearInterval(progressInterval);
      setIsGenerating(false);
    }
  };

  const handleSendAgreement = async () => {
    if (!currentAgreementId) return;
    setIsSending(true);
    try {
      const res = await fetch(`/api/lease-agreements/${currentAgreementId}/send`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to send agreement');
      
      toast({ title: "Lease agreement sent to tenant" });
      setAgreementWorkspaceMode('hidden');
      setViewMode('list');
      resetCreateForm();
      queryClient.invalidateQueries({ queryKey: ['/api/leases'] });
    } catch (error) {
      console.error('Error sending agreement:', error);
      toast({ title: "Failed to send agreement", variant: "destructive" });
    } finally {
      setIsSending(false);
    }
  };

  const handleClosePreview = () => {
    setAgreementWorkspaceMode('hidden');
    setViewMode('list');
    resetCreateForm();
  };

  const extractTextContent = (html: string): string => {
    const div = document.createElement('div');
    div.innerHTML = html;
    const content = div.querySelector('body') || div;
    return content.innerHTML;
  };

  const openEditMode = useCallback(() => {
    const textContent = extractTextContent(agreementHtml);
    setAgreementWorkspaceMode('edit');
    setTimeout(() => {
      if (editorRef.current) {
        editorRef.current.innerHTML = textContent;
      }
    }, 0);
  }, [agreementHtml]);

  const applyFormatting = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleEditorSave = async () => {
    if (!currentAgreementId || !editorRef.current) return;
    setIsSavingEdit(true);
    try {
      const newContent = editorRef.current.innerHTML;
      const res = await fetch(`/api/lease-agreements/${currentAgreementId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ htmlContent: newContent }),
      });
      if (!res.ok) throw new Error('Failed to save');
      const updated = await res.json();
      setAgreementHtml(updated.htmlContent);
      setPdfVersion(v => v + 1);
      setIsPdfLoading(true);
      setAgreementWorkspaceMode('preview');
      toast({ title: "Agreement updated" });
    } catch (error) {
      console.error('Error saving:', error);
      toast({ title: "Failed to save changes", variant: "destructive" });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!currentAgreementId) return;
    window.open(`/api/lease-agreements/${currentAgreementId}/pdf`, '_blank');
  };

  const handlePrintPdf = () => {
    if (!currentAgreementId) return;
    const printWindow = window.open(`/api/lease-agreements/${currentAgreementId}/pdf`, '_blank');
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  };

  const getPropertyName = (propertyId: number) => {
    return properties.find(p => p.id === propertyId)?.name || 'Unknown';
  };

  const getUnitNumber = (unitId: number) => {
    return units.find(u => u.id === unitId)?.number || 'Unknown';
  };

  const filteredUnits = createForm.propertyId 
    ? units.filter(u => u.propertyId === parseInt(createForm.propertyId))
    : units;

  const filteredLeases = leases.filter(lease => {
    const matchesSearch = lease.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lease.tenantEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || lease.status === statusFilter;
    const matchesProperty = propertyFilter === "all" || lease.propertyId === parseInt(propertyFilter);
    return matchesSearch && matchesStatus && matchesProperty;
  });

  const statusCounts = {
    all: leases.length,
    Draft: leases.filter(l => l.status === 'Draft').length,
    Pending: leases.filter(l => l.status === 'Pending').length,
    Active: leases.filter(l => l.status === 'Active').length,
    Expired: leases.filter(l => l.status === 'Expired').length,
    Terminated: leases.filter(l => l.status === 'Terminated').length,
  };

  const formatCurrency = (amount: number | null) => {
    if (amount === null || amount === undefined) return '$0';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString();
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
              <h1 className="text-2xl font-semibold tracking-tight">Create New Lease</h1>
              <p className="text-sm text-muted-foreground">Enter the lease details below</p>
            </div>
          </div>

          {agreementWorkspaceMode === 'hidden' ? (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Property *</Label>
                    <Popover open={propertyOpen} onOpenChange={setPropertyOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={propertyOpen}
                          className="w-full justify-between"
                          data-testid="select-property"
                        >
                          {createForm.propertyId
                            ? properties.find(p => p.id === parseInt(createForm.propertyId))?.name
                            : "Search and select property..."}
                          <FontAwesomeIcon icon={faSort} className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0">
                        <Command>
                          <CommandInput placeholder="Search properties..." value={propertySearch} onValueChange={setPropertySearch} />
                          <CommandList>
                            <CommandEmpty>No property found.</CommandEmpty>
                            <CommandGroup>
                              {filteredProperties.map(p => (
                                <CommandItem
                                  key={p.id}
                                  value={p.name}
                                  onSelect={() => {
                                    setCreateForm(f => ({ ...f, propertyId: String(p.id), unitId: "" }));
                                    setPropertyOpen(false);
                                  }}
                                >
                                  <FontAwesomeIcon icon={faCheck} className={cn("mr-2 h-4 w-4", createForm.propertyId === String(p.id) ? "opacity-100" : "opacity-0")} />
                                  <div>
                                    <p className="font-medium">{p.name}</p>
                                    <p className="text-xs text-muted-foreground">{p.address}, {p.city}</p>
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>Unit *</Label>
                    <Popover open={unitOpen} onOpenChange={setUnitOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={unitOpen}
                          className="w-full justify-between"
                          disabled={!createForm.propertyId}
                          data-testid="select-unit"
                        >
                          {createForm.unitId
                            ? `Unit ${units.find(u => u.id === parseInt(createForm.unitId))?.number}`
                            : "Search and select unit..."}
                          <FontAwesomeIcon icon={faSort} className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0">
                        <Command>
                          <CommandInput placeholder="Search units..." value={unitSearch} onValueChange={setUnitSearch} />
                          <CommandList>
                            <CommandEmpty>No unit found.</CommandEmpty>
                            <CommandGroup>
                              {filteredUnitsForProperty.filter(u => 
                                !unitSearch || u.number.toLowerCase().includes(unitSearch.toLowerCase())
                              ).map(u => (
                                <CommandItem
                                  key={u.id}
                                  value={u.number}
                                  onSelect={() => {
                                    setCreateForm(f => ({ ...f, unitId: String(u.id) }));
                                    setUnitOpen(false);
                                  }}
                                >
                                  <FontAwesomeIcon icon={faCheck} className={cn("mr-2 h-4 w-4", createForm.unitId === String(u.id) ? "opacity-100" : "opacity-0")} />
                                  <div>
                                    <p className="font-medium">Unit {u.number}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {u.type || 'N/A'} • {u.sqft ? `${u.sqft} sqft` : 'N/A'} • {u.rent ? formatCurrency(u.rent) : 'No rent set'}
                                    </p>
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium">Tenant Information</h3>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant={tenantMode === 'select' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setTenantMode('select')}
                      >
                        <FontAwesomeIcon icon={faUser} className="h-4 w-4 mr-1" /> Select Existing
                      </Button>
                      <Button
                        type="button"
                        variant={tenantMode === 'new' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => {
                          setTenantMode('new');
                          setCreateForm(f => ({ ...f, tenantId: "", tenantName: "", tenantEmail: "", tenantPhone: "" }));
                        }}
                      >
                        <FontAwesomeIcon icon={faUserPlus} className="h-4 w-4 mr-1" /> Add New
                      </Button>
                    </div>
                  </div>

                  {tenantMode === 'select' ? (
                    <div className="space-y-4">
                      <Popover open={tenantOpen} onOpenChange={setTenantOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={tenantOpen}
                            className="w-full justify-between"
                            data-testid="select-tenant"
                          >
                            {createForm.tenantId
                              ? createForm.tenantName
                              : "Search for existing tenant..."}
                            <FontAwesomeIcon icon={faSort} className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[500px] p-0">
                          <Command>
                            <CommandInput placeholder="Search by name or email..." value={tenantSearch} onValueChange={setTenantSearch} />
                            <CommandList>
                              <CommandEmpty>No tenant found.</CommandEmpty>
                              <CommandGroup>
                                {filteredTenants.map(t => (
                                  <CommandItem
                                    key={t.id}
                                    value={`${t.name} ${t.email}`}
                                    onSelect={() => handleSelectTenant(t)}
                                  >
                                    <FontAwesomeIcon icon={faCheck} className={cn("mr-2 h-4 w-4", createForm.tenantId === String(t.id) ? "opacity-100" : "opacity-0")} />
                                    <div className="flex-1">
                                      <p className="font-medium">{t.name}</p>
                                      <div className="flex gap-4 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                          <FontAwesomeIcon icon={faEnvelope} className="h-3 w-3" /> {t.email}
                                        </span>
                                        {t.phone && (
                                          <span className="flex items-center gap-1">
                                            <FontAwesomeIcon icon={faPhone} className="h-3 w-3" /> {t.phone}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>

                      {createForm.tenantId && (
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <FontAwesomeIcon icon={faUser} className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{createForm.tenantName}</p>
                              <div className="flex gap-4 text-sm text-muted-foreground">
                                <span>{createForm.tenantEmail}</span>
                                {createForm.tenantPhone && <span>{createForm.tenantPhone}</span>}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Tenant Name *</Label>
                        <Input value={createForm.tenantName} onChange={(e) => setCreateForm(f => ({ ...f, tenantName: e.target.value }))} data-testid="input-tenant-name" placeholder="Full name" />
                      </div>
                      <div className="space-y-2">
                        <Label>Email *</Label>
                        <Input type="email" value={createForm.tenantEmail} onChange={(e) => setCreateForm(f => ({ ...f, tenantEmail: e.target.value }))} data-testid="input-tenant-email" placeholder="email@example.com" />
                      </div>
                      <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input value={createForm.tenantPhone} onChange={(e) => setCreateForm(f => ({ ...f, tenantPhone: e.target.value }))} data-testid="input-tenant-phone" placeholder="(555) 123-4567" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium mb-4">Lease Terms</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label>Lease Type</Label>
                      <Select value={createForm.leaseType} onValueChange={(v) => setCreateForm(f => ({ ...f, leaseType: v }))}>
                        <SelectTrigger data-testid="select-lease-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LEASE_TYPES.map(t => (
                            <SelectItem key={t} value={t}>{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Start Date *</Label>
                      <DatePicker 
                        value={createForm.startDate} 
                        onChange={(v) => setCreateForm(f => ({ ...f, startDate: v }))} 
                        placeholder="Select start date" 
                        quickSelects={startDateQuickSelects}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date *</Label>
                      <DatePicker 
                        value={createForm.endDate} 
                        onChange={(v) => setCreateForm(f => ({ ...f, endDate: v }))} 
                        placeholder="Select end date"
                        quickSelects={endDateQuickSelects}
                        baseDate={createForm.startDate ? new Date(createForm.startDate) : undefined}
                      />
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
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium mb-4">Financial Terms</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label>Monthly Rent *</Label>
                      <div className="relative">
                        <Input type="number" value={createForm.monthlyRent} onChange={(e) => setCreateForm(f => ({ ...f, monthlyRent: e.target.value }))} data-testid="input-monthly-rent" />
                        {createForm.recommendedRent && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Recommended: {formatCurrency(parseInt(createForm.recommendedRent))}
                            {createForm.monthlyRent !== createForm.recommendedRent && (
                              <Button
                                type="button"
                                variant="link"
                                size="sm"
                                className="h-auto p-0 ml-2 text-xs"
                                onClick={() => setCreateForm(f => ({ ...f, monthlyRent: f.recommendedRent }))}
                              >
                                Use recommended
                              </Button>
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Security Deposit</Label>
                      <Input type="number" value={createForm.securityDeposit} onChange={(e) => setCreateForm(f => ({ ...f, securityDeposit: e.target.value }))} data-testid="input-security-deposit" />
                    </div>
                    <div className="space-y-2">
                      <Label>Rent Due Day</Label>
                      <Select value={createForm.rentDueDay} onValueChange={(v) => setCreateForm(f => ({ ...f, rentDueDay: v }))}>
                        <SelectTrigger data-testid="select-rent-due-day">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 28 }, (_, i) => i + 1).map(d => (
                            <SelectItem key={d} value={String(d)}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Late Fee</Label>
                      <Input type="number" value={createForm.lateFee} onChange={(e) => setCreateForm(f => ({ ...f, lateFee: e.target.value }))} data-testid="input-late-fee" />
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium mb-4">Payment Preferences</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Preferred Payment Method</Label>
                      <Select value={createForm.preferredPaymentMethod} onValueChange={(v) => setCreateForm(f => ({ ...f, preferredPaymentMethod: v }))}>
                        <SelectTrigger data-testid="select-payment-method">
                          <SelectValue placeholder="Select preferred method" />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_METHODS.map(m => (
                            <SelectItem key={m} value={m}>{m}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-3 pt-7">
                      <Switch 
                        checked={createForm.enforcePaymentMethod} 
                        onCheckedChange={(v) => setCreateForm(f => ({ ...f, enforcePaymentMethod: v }))} 
                        disabled={!createForm.preferredPaymentMethod}
                        data-testid="switch-enforce-payment"
                      />
                      <div>
                        <Label>Enforce payment method</Label>
                        <p className="text-xs text-muted-foreground">Tenant cannot change payment method in their portal</p>
                      </div>
                    </div>
                  </div>
                </div>

                {createForm.propertyId && (availableParkingSpaces.length > 0 || availableStorageUnits.length > 0) && (
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-medium mb-4">Additional Resources</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {availableParkingSpaces.length > 0 && (
                        <div className="space-y-3">
                          <Label>Parking Spaces</Label>
                          <p className="text-xs text-muted-foreground">Select parking spaces to include with this lease</p>
                          <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                            {availableParkingSpaces.map(p => (
                              <div key={p.id} className="flex items-center gap-3 p-2 rounded hover:bg-muted/50">
                                <input
                                  type="checkbox"
                                  id={`parking-${p.id}`}
                                  checked={createForm.parkingIds.includes(p.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setCreateForm(f => ({ ...f, parkingIds: [...f.parkingIds, p.id] }));
                                    } else {
                                      setCreateForm(f => ({ ...f, parkingIds: f.parkingIds.filter(id => id !== p.id) }));
                                    }
                                  }}
                                  className="h-4 w-4 rounded border-gray-300"
                                  data-testid={`checkbox-parking-${p.id}`}
                                />
                                <label htmlFor={`parking-${p.id}`} className="flex-1 cursor-pointer">
                                  <p className="font-medium text-sm">{p.label}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {p.type}{p.hasEvCharger ? ' • EV Charger' : ''}
                                  </p>
                                </label>
                              </div>
                            ))}
                          </div>
                          {createForm.parkingIds.length > 0 && (
                            <p className="text-sm text-muted-foreground">
                              {createForm.parkingIds.length} parking space{createForm.parkingIds.length > 1 ? 's' : ''} selected
                            </p>
                          )}
                        </div>
                      )}
                      
                      {availableStorageUnits.length > 0 && (
                        <div className="space-y-3">
                          <Label>Storage Units</Label>
                          <p className="text-xs text-muted-foreground">Select storage units to include with this lease</p>
                          <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                            {availableStorageUnits.map(s => (
                              <div key={s.id} className="flex items-center gap-3 p-2 rounded hover:bg-muted/50">
                                <input
                                  type="checkbox"
                                  id={`storage-${s.id}`}
                                  checked={createForm.storageIds.includes(s.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setCreateForm(f => ({ ...f, storageIds: [...f.storageIds, s.id] }));
                                    } else {
                                      setCreateForm(f => ({ ...f, storageIds: f.storageIds.filter(id => id !== s.id) }));
                                    }
                                  }}
                                  className="h-4 w-4 rounded border-gray-300"
                                  data-testid={`checkbox-storage-${s.id}`}
                                />
                                <label htmlFor={`storage-${s.id}`} className="flex-1 cursor-pointer">
                                  <p className="font-medium text-sm">{s.label}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {s.size}{s.monthlyRate ? ` • $${s.monthlyRate / 100}/mo` : ''}
                                  </p>
                                </label>
                              </div>
                            ))}
                          </div>
                          {createForm.storageIds.length > 0 && (
                            <p className="text-sm text-muted-foreground">
                              {createForm.storageIds.length} storage unit{createForm.storageIds.length > 1 ? 's' : ''} selected
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium mb-4">Renewal Settings</h3>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-3">
                      <Switch checked={createForm.autoRenew} onCheckedChange={(v) => setCreateForm(f => ({ ...f, autoRenew: v }))} data-testid="switch-auto-renew" />
                      <Label>Auto-renew lease</Label>
                    </div>
                    {createForm.autoRenew && (
                      <div className="flex items-center gap-2 ml-4">
                        <Label className="text-muted-foreground">for</Label>
                        <Input 
                          type="number" 
                          className="w-16 text-center" 
                          min="1"
                          value={createForm.renewalTermValue} 
                          onChange={(e) => setCreateForm(f => ({ ...f, renewalTermValue: e.target.value }))} 
                        />
                        <div className="flex rounded-md border border-input overflow-hidden">
                          <button
                            type="button"
                            className={cn(
                              "px-3 py-1.5 text-sm transition-colors",
                              createForm.renewalTermUnit === "months" 
                                ? "bg-primary text-primary-foreground" 
                                : "bg-background hover:bg-muted"
                            )}
                            onClick={() => setCreateForm(f => ({ ...f, renewalTermUnit: "months" }))}
                          >
                            Months
                          </button>
                          <button
                            type="button"
                            className={cn(
                              "px-3 py-1.5 text-sm transition-colors border-l",
                              createForm.renewalTermUnit === "years" 
                                ? "bg-primary text-primary-foreground" 
                                : "bg-background hover:bg-muted"
                            )}
                            onClick={() => setCreateForm(f => ({ ...f, renewalTermUnit: "years" }))}
                          >
                            Years
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  {createForm.autoRenew && (
                    <p className="text-sm text-muted-foreground mt-3">
                      Tenant will be notified before lease expiration to confirm renewal
                    </p>
                  )}
                </div>

                <div className="border-t pt-6">
                  <div className="space-y-2">
                    <Label>Notes</Label>
                    <Textarea value={createForm.notes} onChange={(e) => setCreateForm(f => ({ ...f, notes: e.target.value }))} rows={3} data-testid="textarea-notes" />
                  </div>
                </div>

                <div className="border-t pt-6">
                  <div className="flex flex-col sm:flex-row justify-between gap-4">
                    <Button type="button" variant="outline" onClick={() => setViewMode('list')} data-testid="button-cancel">
                      Cancel
                    </Button>
                    <div className="flex gap-3">
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={handleSaveAndClose}
                        disabled={createMutation.isPending || !createForm.propertyId || !createForm.unitId || !createForm.tenantName || !createForm.tenantEmail || !createForm.startDate || !createForm.endDate || !createForm.monthlyRent}
                        data-testid="button-save-close"
                      >
                        <FontAwesomeIcon icon={faFloppyDisk} className="h-4 w-4 mr-2" />
                        Save & Close
                      </Button>
                      <Button 
                        type="button"
                        onClick={handleGenerateAndSend}
                        disabled={isGenerating || createMutation.isPending || !createForm.propertyId || !createForm.unitId || !createForm.tenantName || !createForm.tenantEmail || !createForm.startDate || !createForm.endDate || !createForm.monthlyRent}
                        data-testid="button-generate-send"
                      >
                        <FontAwesomeIcon icon={faFileLines} className="h-4 w-4 mr-2" />
                        {isGenerating ? 'Generating Agreement...' : 'Generate Agreement'}
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">
                    You can also attach a lease document later from the lease details page.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            {agreementWorkspaceMode === 'generating' && (
              <CardContent className="py-16">
                <div className="flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6">
                    <Sparkles className="w-8 h-8 text-primary animate-pulse" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Generating Lease Agreement</h3>
                  <p className="text-muted-foreground text-center mb-8 max-w-md">
                    AI is creating a customized agreement based on property details and local regulations...
                  </p>
                  <div className="w-full max-w-md">
                    <Progress value={generationProgress} className="h-2 mb-3" />
                    <p className="text-sm text-muted-foreground text-center">
                      {generationProgress < 30 && "Initializing..."}
                      {generationProgress >= 30 && generationProgress < 60 && "Analyzing lease terms..."}
                      {generationProgress >= 60 && generationProgress < 90 && "Generating agreement content..."}
                      {generationProgress >= 90 && "Finalizing document..."}
                    </p>
                  </div>
                </div>
              </CardContent>
            )}

            {agreementWorkspaceMode === 'preview' && (
              <>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Lease Agreement Ready</CardTitle>
                        <CardDescription>Review the agreement before sending to tenant</CardDescription>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={handleClosePreview} className="text-muted-foreground hover:text-foreground">
                      <FontAwesomeIcon icon={faXmark} className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2 pb-4 border-b">
                    <Button variant="outline" size="sm" onClick={openEditMode}>
                      <FontAwesomeIcon icon={faPen} className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleDownloadPdf}>
                      <FontAwesomeIcon icon={faDownload} className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button variant="outline" size="sm" onClick={handlePrintPdf}>
                      <FontAwesomeIcon icon={faPrint} className="h-4 w-4 mr-2" />
                      Print
                    </Button>
                  </div>

                  <div className="border rounded-lg overflow-hidden bg-white dark:bg-[#191919]">
                    {currentAgreementId && (
                      <div className="relative">
                        {isPdfLoading && (
                          <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
                            <FontAwesomeIcon icon={faSpinner} className="h-6 w-6 animate-spin text-primary" />
                            <span className="ml-2 text-sm">Loading preview...</span>
                          </div>
                        )}
                        <iframe
                          key={`pdf-${currentAgreementId}-${pdfVersion}`}
                          src={`/api/lease-agreements/${currentAgreementId}/pdf`}
                          className="w-full h-[600px]"
                          onLoad={() => setIsPdfLoading(false)}
                          title="Lease Agreement PDF"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={handleClosePreview}>
                      Save as Draft
                    </Button>
                    <Button onClick={handleSendAgreement} disabled={isSending}>
                      {isSending ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faPaperPlane} className="h-4 w-4 mr-2" />
                          Send for E-Sign
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </>
            )}

            {agreementWorkspaceMode === 'edit' && (
              <>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Edit Agreement</CardTitle>
                      <CardDescription>Make changes to the agreement content</CardDescription>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setAgreementWorkspaceMode('preview')} className="text-muted-foreground hover:text-foreground">
                      <FontAwesomeIcon icon={faXmark} className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('bold')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faBold} className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('italic')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faItalic} className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('underline')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faUnderline} className="h-4 w-4" />
                    </Button>
                    <div className="w-px bg-border mx-1" />
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('insertUnorderedList')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faList} className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('insertOrderedList')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faListOl} className="h-4 w-4" />
                    </Button>
                  </div>

                  <div
                    ref={editorRef}
                    contentEditable
                    className="min-h-[500px] p-6 border rounded-lg bg-white dark:bg-[#191919] focus:outline-none focus:ring-2 focus:ring-primary/20 prose prose-sm dark:prose-invert max-w-none"
                    style={{ lineHeight: '1.8' }}
                  />

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={() => setAgreementWorkspaceMode('preview')}>
                      Cancel
                    </Button>
                    <Button onClick={handleEditorSave} disabled={isSavingEdit}>
                      {isSavingEdit ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faFloppyDisk} className="h-4 w-4 mr-2" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </>
            )}
          </Card>
        )}
        </div>
      </Layout>
    );
  }

  if (viewMode === 'detail' && selectedLease) {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); setSelectedLease(null); }} data-testid="button-back">
              <FontAwesomeIcon icon={faArrowLeft} className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold tracking-tight">{selectedLease.tenantName}</h1>
              <p className="text-sm text-muted-foreground">
                {getPropertyName(selectedLease.propertyId)} - Unit {getUnitNumber(selectedLease.unitId)}
              </p>
            </div>
            <Badge className={getStatusColor(selectedLease.status)}>{selectedLease.status}</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Lease Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Lease Type</p>
                    <p className="font-medium">{selectedLease.leaseType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Start Date</p>
                    <p className="font-medium">{formatDate(selectedLease.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">End Date</p>
                    <p className="font-medium">{formatDate(selectedLease.endDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Auto-Renew</p>
                    <p className="font-medium">{selectedLease.autoRenew ? `Yes (${selectedLease.renewalTermMonths} months)` : 'No'}</p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium mb-3">Financial Terms</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Monthly Rent</p>
                      <p className="font-medium text-lg">{formatCurrency(selectedLease.monthlyRent)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Security Deposit</p>
                      <p className="font-medium">{formatCurrency(selectedLease.securityDeposit)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Rent Due Day</p>
                      <p className="font-medium">{selectedLease.rentDueDay}th of month</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Late Fee</p>
                      <p className="font-medium">{formatCurrency(selectedLease.lateFee)} (after {selectedLease.lateFeeGracePeriod} days)</p>
                    </div>
                  </div>
                </div>

                {selectedLease.notes && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium mb-2">Notes</h4>
                    <p className="text-sm text-muted-foreground">{selectedLease.notes}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t">
                  <Select value={selectedLease.status} onValueChange={(v) => updateMutation.mutate({ id: selectedLease.id, data: { status: v } })}>
                    <SelectTrigger className="w-40" data-testid="select-update-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="destructive" size="sm" onClick={() => { setLeaseToDelete(selectedLease.id); setDeleteDialogOpen(true); }} data-testid="button-delete-lease">
                    <FontAwesomeIcon icon={faTrash} className="h-4 w-4 mr-2" /> Delete Lease
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tenant Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <FontAwesomeIcon icon={faUser} className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedLease.tenantName}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <FontAwesomeIcon icon={faFileLines} className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedLease.tenantEmail}</span>
                  </div>
                  {selectedLease.tenantPhone && (
                    <div className="flex items-center gap-3">
                      <FontAwesomeIcon icon={faCalendar} className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedLease.tenantPhone}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <LeaseAgreementCard leaseId={selectedLease.id} />
            </div>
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
            <h1 className="text-2xl font-semibold tracking-tight">Leases</h1>
            <p className="text-sm text-muted-foreground">Manage property leases and tenant agreements</p>
          </div>
          <Button onClick={() => setViewMode('create')} data-testid="button-new-lease">
            <FontAwesomeIcon icon={faPlus} className="h-4 w-4 mr-2" /> New Lease
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {[
            { label: 'All', value: 'all', count: statusCounts.all },
            { label: 'Draft', value: 'Draft', count: statusCounts.Draft },
            { label: 'Pending', value: 'Pending', count: statusCounts.Pending },
            { label: 'Active', value: 'Active', count: statusCounts.Active },
            { label: 'Expired', value: 'Expired', count: statusCounts.Expired },
            { label: 'Terminated', value: 'Terminated', count: statusCounts.Terminated },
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
            <Input placeholder="Search by tenant name or email..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} data-testid="input-search" />
          </div>
          <Select value={propertyFilter} onValueChange={setPropertyFilter}>
            <SelectTrigger className="w-full sm:w-48" data-testid="filter-property">
              <SelectValue placeholder="All Properties" />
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
                <TableHead>Tenant</TableHead>
                <TableHead>Property / Unit</TableHead>
                <TableHead>Lease Period</TableHead>
                <TableHead>Monthly Rent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">Loading leases...</TableCell>
                </TableRow>
              ) : filteredLeases.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No leases found. Create your first lease to get started.
                  </TableCell>
                </TableRow>
              ) : (
                filteredLeases.map(lease => (
                  <TableRow key={lease.id} className="cursor-pointer hover:bg-muted/50" onClick={() => { setSelectedLease(lease); setViewMode('detail'); }} data-testid={`row-lease-${lease.id}`}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{lease.tenantName}</p>
                        <p className="text-sm text-muted-foreground">{lease.tenantEmail}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{getPropertyName(lease.propertyId)}</p>
                        <p className="text-sm text-muted-foreground">Unit {getUnitNumber(lease.unitId)}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>{formatDate(lease.startDate)}</p>
                        <p className="text-muted-foreground">to {formatDate(lease.endDate)}</p>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(lease.monthlyRent)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(lease.status)}>{lease.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" data-testid={`menu-lease-${lease.id}`}>
                            <FontAwesomeIcon icon={faEllipsis} className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedLease(lease); setViewMode('detail'); }}>
                            <FontAwesomeIcon icon={faEye} className="h-4 w-4 mr-2" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); setLeaseToDelete(lease.id); setDeleteDialogOpen(true); }}>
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

        {agreementWorkspaceMode !== 'hidden' && (
          <Card className="mt-6">
            {agreementWorkspaceMode === 'generating' && (
              <CardContent className="py-16">
                <div className="flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6">
                    <Sparkles className="w-8 h-8 text-primary animate-pulse" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Generating Lease Agreement</h3>
                  <p className="text-muted-foreground text-center mb-8 max-w-md">
                    AI is creating a customized agreement based on property details and local regulations...
                  </p>
                  <div className="w-full max-w-md">
                    <Progress value={generationProgress} className="h-2 mb-3" />
                    <p className="text-sm text-muted-foreground text-center">
                      {generationProgress < 30 && "Initializing..."}
                      {generationProgress >= 30 && generationProgress < 60 && "Analyzing lease terms..."}
                      {generationProgress >= 60 && generationProgress < 90 && "Generating agreement content..."}
                      {generationProgress >= 90 && "Finalizing document..."}
                    </p>
                  </div>
                </div>
              </CardContent>
            )}

            {agreementWorkspaceMode === 'preview' && (
              <>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Lease Agreement Ready</CardTitle>
                        <CardDescription>Review the agreement before sending to tenant</CardDescription>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={handleClosePreview} className="text-muted-foreground hover:text-foreground">
                      <FontAwesomeIcon icon={faXmark} className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2 pb-4 border-b">
                    <Button variant="outline" size="sm" onClick={openEditMode}>
                      <FontAwesomeIcon icon={faPen} className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleDownloadPdf}>
                      <FontAwesomeIcon icon={faDownload} className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button variant="outline" size="sm" onClick={handlePrintPdf}>
                      <FontAwesomeIcon icon={faPrint} className="h-4 w-4 mr-2" />
                      Print
                    </Button>
                  </div>

                  <div className="border rounded-lg overflow-hidden bg-white dark:bg-[#191919]">
                    {currentAgreementId && (
                      <div className="relative">
                        {isPdfLoading && (
                          <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
                            <FontAwesomeIcon icon={faSpinner} className="h-6 w-6 animate-spin text-primary" />
                            <span className="ml-2 text-sm">Loading preview...</span>
                          </div>
                        )}
                        <iframe
                          key={`pdf-${currentAgreementId}-${pdfVersion}`}
                          src={`/api/lease-agreements/${currentAgreementId}/pdf`}
                          className="w-full h-[600px]"
                          onLoad={() => setIsPdfLoading(false)}
                          title="Lease Agreement PDF"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={handleClosePreview}>
                      Save as Draft
                    </Button>
                    <Button onClick={handleSendAgreement} disabled={isSending}>
                      {isSending ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faPaperPlane} className="h-4 w-4 mr-2" />
                          Send for E-Sign
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </>
            )}

            {agreementWorkspaceMode === 'edit' && (
              <>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Edit Agreement</CardTitle>
                      <CardDescription>Make changes to the agreement content</CardDescription>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setAgreementWorkspaceMode('preview')} className="text-muted-foreground hover:text-foreground">
                      <FontAwesomeIcon icon={faXmark} className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('bold')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faBold} className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('italic')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faItalic} className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('underline')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faUnderline} className="h-4 w-4" />
                    </Button>
                    <div className="w-px bg-border mx-1" />
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('insertUnorderedList')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faList} className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => applyFormatting('insertOrderedList')} className="h-8 w-8 p-0">
                      <FontAwesomeIcon icon={faListOl} className="h-4 w-4" />
                    </Button>
                  </div>

                  <div
                    ref={editorRef}
                    contentEditable
                    className="min-h-[500px] p-6 border rounded-lg bg-white dark:bg-[#191919] focus:outline-none focus:ring-2 focus:ring-primary/20 prose prose-sm dark:prose-invert max-w-none"
                    style={{ lineHeight: '1.8' }}
                  />

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={() => setAgreementWorkspaceMode('preview')}>
                      Cancel
                    </Button>
                    <Button onClick={handleEditorSave} disabled={isSavingEdit}>
                      {isSavingEdit ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faFloppyDisk} className="h-4 w-4 mr-2" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </>
            )}
          </Card>
        )}

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Lease</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this lease? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={() => leaseToDelete && deleteMutation.mutate(leaseToDelete)}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
