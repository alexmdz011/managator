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
  Search, ArrowLeft, MoreHorizontal, Trash2, Eye, CheckCircle2, XCircle, Archive, UserPlus, Clock, 
  Plus, Save, Edit2, FileText, Copy, ChevronUp, ChevronDown, X, Sparkles, Loader2, ExternalLink, Settings, Palette
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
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
import type { Application, ApplicationActivityLog, Property, Unit, ApplicationForm, ApplicationFormField } from "@shared/schema";

type ViewMode = 'list' | 'detail' | 'form-create' | 'form-edit';

interface ApplicationWithLog extends Application {
  activityLog?: ApplicationActivityLog[];
}

const STATUS_OPTIONS = ['New', 'Approved', 'Rejected', 'Archived'];

const FIELD_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'file', label: 'File Upload' },
];

interface FormField {
  id?: number;
  label: string;
  fieldType: string;
  isRequired: boolean;
  options: string[];
  sortOrder: number;
}

const initialFormData = {
  name: "",
  description: "",
  propertyId: null as number | null,
  isPublished: false,
};

const defaultFields: FormField[] = [
  { label: "Full Name", fieldType: "text", isRequired: true, options: [], sortOrder: 0 },
  { label: "Email", fieldType: "email", isRequired: true, options: [], sortOrder: 1 },
  { label: "Phone", fieldType: "phone", isRequired: true, options: [], sortOrder: 2 },
  { label: "Date of Birth", fieldType: "date", isRequired: false, options: [], sortOrder: 3 },
  { label: "Employment Status", fieldType: "dropdown", isRequired: true, options: ["Employed", "Self-Employed", "Unemployed", "Student", "Retired"], sortOrder: 4 },
  { label: "Monthly Income", fieldType: "number", isRequired: true, options: [], sortOrder: 5 },
  { label: "ID Document", fieldType: "file", isRequired: true, options: [], sortOrder: 6 },
];

export default function Applications() {
  const [mainTab, setMainTab] = useState<'submissions' | 'forms' | 'portal-settings'>('submissions');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedApplication, setSelectedApplication] = useState<ApplicationWithLog | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [formSearchQuery, setFormSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState<number | null>(null);
  const [convertDialogOpen, setConvertDialogOpen] = useState(false);
  const [leaseStart, setLeaseStart] = useState(new Date().toISOString().split('T')[0]);
  const [leaseEnd, setLeaseEnd] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  
  const [editingFormId, setEditingFormId] = useState<number | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [fields, setFields] = useState<FormField[]>([]);
  const [formDeleteDialogOpen, setFormDeleteDialogOpen] = useState(false);
  const [formToDelete, setFormToDelete] = useState<number | null>(null);
  const [newFieldDialogOpen, setNewFieldDialogOpen] = useState(false);
  const [editingFieldIndex, setEditingFieldIndex] = useState<number | null>(null);
  const [fieldForm, setFieldForm] = useState<FormField>({ label: "", fieldType: "text", isRequired: false, options: [], sortOrder: 0 });
  const [optionInput, setOptionInput] = useState("");

  const [portalSettings, setPortalSettings] = useState({
    portalTitle: "",
    portalTagline: "",
    portalPrimaryColor: "#3B82F6",
    portalAccentColor: "#10B981",
    portalLogoUrl: "",
    slug: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: applications = [], isLoading } = useQuery<Application[]>({
    queryKey: ['/api/applications'],
    queryFn: async () => {
      const res = await fetch('/api/applications', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch applications');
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

  const { data: forms = [], isLoading: formsLoading } = useQuery<ApplicationForm[]>({
    queryKey: ['/api/application-forms'],
    queryFn: async () => {
      const res = await fetch('/api/application-forms', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch forms');
      return res.json();
    }
  });

  const { data: portalSettingsData, isLoading: portalSettingsLoading, refetch: refetchPortalSettings } = useQuery({
    queryKey: ['/api/portal-settings'],
    queryFn: async () => {
      const res = await fetch('/api/portal-settings', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch portal settings');
      return res.json();
    },
    enabled: mainTab === 'portal-settings',
  });

  // Handle action=view&id=X URL parameters from dashboard
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const id = params.get('id');
    
    if (action === 'view' && id && applications.length > 0) {
      const application = applications.find(a => a.id === parseInt(id));
      if (application) {
        setSelectedApplication(application as ApplicationWithLog);
        setViewMode('detail');
        // Clear the URL params after handling
        window.history.replaceState({}, '', '/manager/applications');
      }
    }
  }, [applications]);

  useEffect(() => {
    if (portalSettingsData) {
      setPortalSettings({
        portalTitle: portalSettingsData.portalTitle || "",
        portalTagline: portalSettingsData.portalTagline || "",
        portalPrimaryColor: portalSettingsData.portalPrimaryColor || "#3B82F6",
        portalAccentColor: portalSettingsData.portalAccentColor || "#10B981",
        portalLogoUrl: portalSettingsData.portalLogoUrl || "",
        slug: portalSettingsData.slug || "",
      });
    }
  }, [portalSettingsData]);

  const savePortalSettingsMutation = useMutation({
    mutationFn: async (settings: typeof portalSettings) => {
      const res = await fetch('/api/portal-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          portalTitle: settings.portalTitle,
          portalTagline: settings.portalTagline,
          portalPrimaryColor: settings.portalPrimaryColor,
          portalAccentColor: settings.portalAccentColor,
          portalLogoUrl: settings.portalLogoUrl,
        }),
      });
      if (!res.ok) throw new Error('Failed to save portal settings');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/portal-settings'] });
      toast({ title: "Portal settings saved" });
    },
    onError: () => toast({ title: "Failed to save portal settings", variant: "destructive" })
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/applications'] });
      toast({ title: "Application status updated" });
      if (selectedApplication) {
        fetchApplicationDetail(selectedApplication.id);
      }
    },
    onError: () => toast({ title: "Failed to update status", variant: "destructive" })
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete application');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/applications'] });
      toast({ title: "Application deleted" });
      setDeleteDialogOpen(false);
      if (viewMode === 'detail') {
        setViewMode('list');
        setSelectedApplication(null);
      }
    },
    onError: () => toast({ title: "Failed to delete application", variant: "destructive" })
  });

  const convertMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/applications/${id}/convert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ leaseStart, leaseEnd }),
      });
      if (!res.ok) throw new Error('Failed to convert application');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/applications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tenants'] });
      toast({ title: "Application converted to tenant" });
      setConvertDialogOpen(false);
      if (selectedApplication) {
        fetchApplicationDetail(selectedApplication.id);
      }
    },
    onError: () => toast({ title: "Failed to convert application", variant: "destructive" })
  });

  const createFormMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/application-forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create form');
      return res.json();
    },
    onSuccess: async (form) => {
      if (fields.length > 0) {
        await fetch(`/api/application-forms/${form.id}/fields`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(fields),
        });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/application-forms'] });
      toast({ title: "Application form created" });
      setViewMode('list');
      resetFormBuilder();
    },
    onError: () => toast({ title: "Failed to create form", variant: "destructive" })
  });

  const updateFormMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      const res = await fetch(`/api/application-forms/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update form');
      return res.json();
    },
    onSuccess: async (form) => {
      await fetch(`/api/application-forms/${form.id}/fields`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(fields),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/application-forms'] });
      toast({ title: "Application form updated" });
      setViewMode('list');
      resetFormBuilder();
    },
    onError: () => toast({ title: "Failed to update form", variant: "destructive" })
  });

  const deleteFormMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/application-forms/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete form');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/application-forms'] });
      toast({ title: "Application form deleted" });
      setFormDeleteDialogOpen(false);
    },
    onError: () => toast({ title: "Failed to delete form", variant: "destructive" })
  });

  const aiGenerateMutation = useMutation({
    mutationFn: async () => {
      const selectedProperty = properties.find(p => p.id === formData.propertyId);
      const res = await fetch('/api/application-forms/ai-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          propertyType: selectedProperty?.type || 'Rental Property',
          formPurpose: formData.name || 'General Rental Application',
          existingFields: fields.map(f => f.label),
        }),
      });
      if (!res.ok) throw new Error('Failed to generate fields');
      return res.json();
    },
    onSuccess: (data) => {
      if (data.fields && Array.isArray(data.fields)) {
        const newFields = data.fields.map((f: any, i: number) => ({
          label: f.label,
          fieldType: f.fieldType,
          isRequired: f.isRequired,
          options: f.options || [],
          sortOrder: fields.length + i,
        }));
        setFields(prev => [...prev, ...newFields]);
        toast({ title: `Added ${newFields.length} fields with AI` });
      }
    },
    onError: () => toast({ title: "Failed to generate fields", variant: "destructive" })
  });

  const [aiTriageResult, setAiTriageResult] = useState<{
    score: number;
    category: string;
    flags: string[];
    recommendation: string;
    summary: string;
  } | null>(null);

  const aiTriageMutation = useMutation({
    mutationFn: async (applicationId: number) => {
      const res = await fetch(`/api/applications/${applicationId}/ai-triage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to analyze application');
      return res.json();
    },
    onSuccess: (data) => {
      setAiTriageResult(data);
      queryClient.invalidateQueries({ queryKey: ['/api/applications'] });
      toast({ title: "AI Analysis Complete", description: `Score: ${data.score}/100 - ${data.category}` });
    },
    onError: () => toast({ title: "Failed to analyze application", variant: "destructive" })
  });

  const fetchApplicationDetail = async (id: number) => {
    setAiTriageResult(null);
    const res = await fetch(`/api/applications/${id}`, { credentials: 'include' });
    if (res.ok) {
      const app = await res.json();
      setSelectedApplication(app);
      if (app.aiScore !== null && app.aiScore !== undefined) {
        setAiTriageResult({
          score: app.aiScore,
          category: app.aiCategory || '',
          flags: app.aiFlags || [],
          recommendation: app.aiRecommendation || '',
          summary: '',
        });
      }
    }
  };

  const handleViewDetail = async (id: number) => {
    await fetchApplicationDetail(id);
    setViewMode('detail');
  };

  const resetFormBuilder = () => {
    setFormData(initialFormData);
    setFields([]);
    setEditingFormId(null);
  };

  const handleCreateForm = () => {
    setFormData(initialFormData);
    setFields([...defaultFields]);
    setViewMode('form-create');
  };

  const handleEditForm = async (id: number) => {
    const res = await fetch(`/api/application-forms/${id}`, { credentials: 'include' });
    if (res.ok) {
      const form = await res.json();
      setFormData({
        name: form.name,
        description: form.description || "",
        propertyId: form.propertyId,
        isPublished: form.isPublished,
      });
      setFields(form.fields?.map((f: ApplicationFormField, i: number) => ({
        id: f.id,
        label: f.label,
        fieldType: f.fieldType,
        isRequired: f.isRequired,
        options: f.options || [],
        sortOrder: i,
      })) || []);
      setEditingFormId(id);
      setViewMode('form-edit');
    }
  };

  const handleSaveForm = () => {
    if (!formData.name) {
      toast({ title: "Please enter a form name", variant: "destructive" });
      return;
    }
    if (viewMode === 'form-create') {
      createFormMutation.mutate(formData);
    } else if (editingFormId) {
      updateFormMutation.mutate({ id: editingFormId, data: formData });
    }
  };

  const handleAddField = () => {
    setFieldForm({ label: "", fieldType: "text", isRequired: false, options: [], sortOrder: fields.length });
    setEditingFieldIndex(null);
    setNewFieldDialogOpen(true);
  };

  const handleEditField = (index: number) => {
    setFieldForm({ ...fields[index] });
    setEditingFieldIndex(index);
    setNewFieldDialogOpen(true);
  };

  const handleSaveField = () => {
    if (!fieldForm.label) {
      toast({ title: "Please enter a field label", variant: "destructive" });
      return;
    }
    if (editingFieldIndex !== null) {
      const updated = [...fields];
      updated[editingFieldIndex] = { ...fieldForm, sortOrder: editingFieldIndex };
      setFields(updated);
    } else {
      setFields([...fields, { ...fieldForm, sortOrder: fields.length }]);
    }
    setNewFieldDialogOpen(false);
    setOptionInput("");
  };

  const handleDeleteField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index).map((f, i) => ({ ...f, sortOrder: i })));
  };

  const handleAddOption = () => {
    if (optionInput.trim()) {
      setFieldForm({ ...fieldForm, options: [...fieldForm.options, optionInput.trim()] });
      setOptionInput("");
    }
  };

  const handleRemoveOption = (index: number) => {
    setFieldForm({ ...fieldForm, options: fieldForm.options.filter((_, i) => i !== index) });
  };

  const moveField = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      const updated = [...fields];
      [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
      setFields(updated.map((f, i) => ({ ...f, sortOrder: i })));
    } else if (direction === 'down' && index < fields.length - 1) {
      const updated = [...fields];
      [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
      setFields(updated.map((f, i) => ({ ...f, sortOrder: i })));
    }
  };

  const copyShareLink = (shareToken: string) => {
    const url = `${window.location.origin}/apply/${shareToken}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Link copied to clipboard" });
  };

  const getPropertyName = (propertyId: number | null) => {
    if (!propertyId) return "All Properties";
    return properties.find(p => p.id === propertyId)?.name || "Unknown";
  };

  const getUnitName = (unitId: number | null) => {
    if (!unitId) return "-";
    return units.find(u => u.id === unitId)?.number || "Unknown";
  };

  const getFormName = (formId: number) => {
    return forms.find(f => f.id === formId)?.name || "Unknown Form";
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'New': return 'default';
      case 'Approved': return 'default';
      case 'Rejected': return 'destructive';
      case 'Archived': return 'secondary';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'New': return <Clock className="h-3 w-3" />;
      case 'Approved': return <CheckCircle2 className="h-3 w-3" />;
      case 'Rejected': return <XCircle className="h-3 w-3" />;
      case 'Archived': return <Archive className="h-3 w-3" />;
      default: return null;
    }
  };

  const parseResponses = (responsesJson: string) => {
    try {
      return JSON.parse(responsesJson);
    } catch {
      return {};
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicantEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesProperty = propertyFilter === 'all' || app.propertyId.toString() === propertyFilter;
    return matchesSearch && matchesStatus && matchesProperty;
  });

  const filteredForms = forms.filter(form => 
    form.name.toLowerCase().includes(formSearchQuery.toLowerCase())
  );

  const statusCounts = {
    all: applications.length,
    New: applications.filter(a => a.status === 'New').length,
    Approved: applications.filter(a => a.status === 'Approved').length,
    Rejected: applications.filter(a => a.status === 'Rejected').length,
    Archived: applications.filter(a => a.status === 'Archived').length,
  };

  if (viewMode === 'detail' && selectedApplication) {
    const responses = parseResponses(selectedApplication.responses);
    
    return (
      <Layout>
        <div className="space-y-6" data-testid="application-detail">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); setSelectedApplication(null); }} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold">{selectedApplication.applicantName}</h1>
              <p className="text-sm text-muted-foreground">{selectedApplication.applicantEmail}</p>
            </div>
            <Badge variant={getStatusBadgeVariant(selectedApplication.status)} className="flex items-center gap-1">
              {getStatusIcon(selectedApplication.status)}
              {selectedApplication.status}
            </Badge>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr,300px]">
            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Application Details</CardTitle>
                  <CardDescription>Submitted on {selectedApplication.submittedAt ? new Date(selectedApplication.submittedAt).toLocaleString() : '-'}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground text-xs">Property</Label>
                      <p className="font-medium">{getPropertyName(selectedApplication.propertyId)}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Unit</Label>
                      <p className="font-medium">{getUnitName(selectedApplication.unitId)}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Phone</Label>
                      <p className="font-medium">{selectedApplication.applicantPhone || '-'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Form</Label>
                      <p className="font-medium">{getFormName(selectedApplication.formId)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Form Responses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(responses).map(([key, value]) => (
                      <div key={key} className="border-b pb-3 last:border-0 last:pb-0">
                        <Label className="text-muted-foreground text-xs">{key}</Label>
                        <p className="font-medium">{String(value) || '-'}</p>
                      </div>
                    ))}
                    {Object.keys(responses).length === 0 && (
                      <p className="text-muted-foreground text-sm">No form responses</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {selectedApplication.files && selectedApplication.files.length > 0 && (
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle>Uploaded Documents</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {selectedApplication.files.map((file, index) => (
                        <a
                          key={index}
                          href={file}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-2 rounded border hover:bg-accent text-sm"
                        >
                          Document {index + 1}
                        </a>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      AI Analysis
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => aiTriageMutation.mutate(selectedApplication.id)}
                      disabled={aiTriageMutation.isPending}
                      data-testid="button-ai-triage"
                    >
                      {aiTriageMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Analyze"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {aiTriageResult ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Score</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all ${
                                aiTriageResult.score >= 80 ? 'bg-green-500' : 
                                aiTriageResult.score >= 60 ? 'bg-blue-500' : 
                                aiTriageResult.score >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${aiTriageResult.score}%` }}
                            />
                          </div>
                          <span className="font-bold text-lg">{aiTriageResult.score}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Category</span>
                        <Badge 
                          className={`ml-2 ${
                            aiTriageResult.category === 'Highly Qualified' ? 'bg-green-500' :
                            aiTriageResult.category === 'Qualified' ? 'bg-blue-500' :
                            aiTriageResult.category === 'Needs Review' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                        >
                          {aiTriageResult.category}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Recommendation</span>
                        <p className="font-medium mt-1">{aiTriageResult.recommendation}</p>
                      </div>
                      {aiTriageResult.flags && aiTriageResult.flags.length > 0 && (
                        <div>
                          <span className="text-sm text-muted-foreground">Flags</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {aiTriageResult.flags.map((flag, i) => (
                              <Badge key={i} variant="outline" className="text-xs">{flag}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {aiTriageResult.summary && (
                        <div>
                          <span className="text-sm text-muted-foreground">Summary</span>
                          <p className="text-sm mt-1">{aiTriageResult.summary}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Click "Analyze" to run AI analysis on this application
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {selectedApplication.status === 'New' && (
                    <>
                      <Button 
                        className="w-full justify-start" 
                        variant="default"
                        onClick={() => updateStatusMutation.mutate({ id: selectedApplication.id, status: 'Approved' })}
                        data-testid="button-approve"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                      <Button 
                        className="w-full justify-start" 
                        variant="destructive"
                        onClick={() => updateStatusMutation.mutate({ id: selectedApplication.id, status: 'Rejected' })}
                        data-testid="button-reject"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </>
                  )}
                  {selectedApplication.status === 'Approved' && !selectedApplication.convertedTenantId && (
                    <Button 
                      className="w-full justify-start" 
                      onClick={() => setConvertDialogOpen(true)}
                      data-testid="button-convert"
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      Convert to Tenant
                    </Button>
                  )}
                  {selectedApplication.convertedTenantId && (
                    <div className="p-3 rounded bg-primary/10 text-primary text-sm">
                      Converted to Tenant #{selectedApplication.convertedTenantId}
                    </div>
                  )}
                  {selectedApplication.status !== 'Archived' && (
                    <Button 
                      className="w-full justify-start" 
                      variant="outline"
                      onClick={() => updateStatusMutation.mutate({ id: selectedApplication.id, status: 'Archived' })}
                    >
                      <Archive className="h-4 w-4 mr-2" />
                      Archive
                    </Button>
                  )}
                  <Button 
                    className="w-full justify-start" 
                    variant="ghost"
                    onClick={() => {
                      setApplicationToDelete(selectedApplication.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-2 text-destructive" />
                    <span className="text-destructive">Delete</span>
                  </Button>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Activity Log</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedApplication.activityLog?.map((log, index) => (
                      <div key={index} className="text-sm border-l-2 pl-3 py-1">
                        <p className="font-medium">{log.action}</p>
                        {log.previousStatus && log.newStatus && (
                          <p className="text-muted-foreground text-xs">
                            {log.previousStatus} → {log.newStatus}
                          </p>
                        )}
                        {log.notes && <p className="text-muted-foreground text-xs">{log.notes}</p>}
                        <p className="text-muted-foreground text-xs">
                          {log.performedAt ? new Date(log.performedAt).toLocaleString() : ''}
                        </p>
                      </div>
                    ))}
                    {(!selectedApplication.activityLog || selectedApplication.activityLog.length === 0) && (
                      <p className="text-muted-foreground text-sm">No activity yet</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <Dialog open={convertDialogOpen} onOpenChange={setConvertDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Convert to Tenant</DialogTitle>
              <DialogDescription>
                Create a tenant record from this application. Set the lease dates below.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Lease Start Date</Label>
                <Input
                  type="date"
                  value={leaseStart}
                  onChange={(e) => setLeaseStart(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Lease End Date</Label>
                <Input
                  type="date"
                  value={leaseEnd}
                  onChange={(e) => setLeaseEnd(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConvertDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => convertMutation.mutate(selectedApplication.id)} data-testid="button-confirm-convert">
                <UserPlus className="h-4 w-4 mr-2" />
                Convert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Application</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this application? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
              <Button
                variant="destructive"
                onClick={() => applicationToDelete && deleteMutation.mutate(applicationToDelete)}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Layout>
    );
  }

  if (viewMode === 'form-create' || viewMode === 'form-edit') {
    return (
      <Layout>
        <div className="space-y-6" data-testid="application-form-builder">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); resetFormBuilder(); }} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold">{viewMode === 'form-create' ? 'Create Application Form' : 'Edit Application Form'}</h1>
              <p className="text-sm text-muted-foreground">Configure form settings and fields</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr,400px]">
            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Form Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Form Name</Label>
                    <Input
                      id="name"
                      placeholder="e.g. General Application Form"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      data-testid="input-form-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Optional description for applicants"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      data-testid="input-form-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Property</Label>
                    <Select
                      value={formData.propertyId?.toString() || "all"}
                      onValueChange={(value) => setFormData({ ...formData, propertyId: value === "all" ? null : parseInt(value) })}
                    >
                      <SelectTrigger data-testid="select-property">
                        <SelectValue placeholder="Select property" />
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
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Published</Label>
                      <p className="text-xs text-muted-foreground">Make form available for submissions</p>
                    </div>
                    <Switch
                      checked={formData.isPublished}
                      onCheckedChange={(checked) => setFormData({ ...formData, isPublished: checked })}
                      data-testid="switch-published"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Form Fields</CardTitle>
                    <CardDescription>Add and arrange form fields</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => aiGenerateMutation.mutate()}
                      disabled={aiGenerateMutation.isPending}
                      data-testid="button-ai-generate"
                    >
                      {aiGenerateMutation.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4 mr-2" />
                      )}
                      AI Assist
                    </Button>
                    <Button size="sm" onClick={handleAddField} data-testid="button-add-field">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Field
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {fields.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">No fields added yet</p>
                  ) : (
                    <div className="space-y-2">
                      {fields.map((field, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                          data-testid={`field-item-${index}`}
                        >
                          <div className="flex flex-col">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6"
                              onClick={() => moveField(index, 'up')} 
                              disabled={index === 0}
                            >
                              <ChevronUp className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6"
                              onClick={() => moveField(index, 'down')} 
                              disabled={index === fields.length - 1}
                            >
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{field.label}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="capitalize">{field.fieldType}</span>
                              {field.isRequired && <Badge variant="secondary" className="text-xs">Required</Badge>}
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => handleEditField(index)}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteField(index)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Preview</CardTitle>
                  <CardDescription>How applicants will see the form</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {formData.name && <h3 className="font-semibold">{formData.name}</h3>}
                  {formData.description && <p className="text-sm text-muted-foreground">{formData.description}</p>}
                  <div className="space-y-3 pt-2">
                    {fields.map((field, index) => (
                      <div key={index} className="space-y-1">
                        <Label className="text-xs">
                          {field.label}
                          {field.isRequired && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        {field.fieldType === 'dropdown' ? (
                          <Select disabled>
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue placeholder="Select..." />
                            </SelectTrigger>
                          </Select>
                        ) : field.fieldType === 'checkbox' ? (
                          <div className="flex items-center gap-2">
                            <input type="checkbox" disabled className="h-4 w-4" />
                            <span className="text-xs text-muted-foreground">Yes</span>
                          </div>
                        ) : field.fieldType === 'file' ? (
                          <div className="border-2 border-dashed rounded-md p-2 text-center">
                            <p className="text-xs text-muted-foreground">Click to upload</p>
                          </div>
                        ) : (
                          <Input className="h-8 text-xs" placeholder={field.label} disabled />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => { setViewMode('list'); resetFormBuilder(); }} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleSaveForm} className="flex-1" data-testid="button-save-form">
                  <Save className="h-4 w-4 mr-2" />
                  Save Form
                </Button>
              </div>
            </div>
          </div>
        </div>

        <Dialog open={newFieldDialogOpen} onOpenChange={setNewFieldDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingFieldIndex !== null ? 'Edit Field' : 'Add Field'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Label</Label>
                <Input
                  value={fieldForm.label}
                  onChange={(e) => setFieldForm({ ...fieldForm, label: e.target.value })}
                  placeholder="e.g. Full Name"
                  data-testid="input-field-label"
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={fieldForm.fieldType}
                  onValueChange={(value) => setFieldForm({ ...fieldForm, fieldType: value, options: [] })}
                >
                  <SelectTrigger data-testid="select-field-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FIELD_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {fieldForm.fieldType === 'dropdown' && (
                <div className="space-y-2">
                  <Label>Options</Label>
                  <div className="flex gap-2">
                    <Input
                      value={optionInput}
                      onChange={(e) => setOptionInput(e.target.value)}
                      placeholder="Add option"
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddOption())}
                    />
                    <Button type="button" size="sm" onClick={handleAddOption}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {fieldForm.options.map((option, i) => (
                      <Badge key={i} variant="secondary" className="flex items-center gap-1">
                        {option}
                        <button onClick={() => handleRemoveOption(i)}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Switch
                  checked={fieldForm.isRequired}
                  onCheckedChange={(checked) => setFieldForm({ ...fieldForm, isRequired: checked })}
                />
                <Label>Required field</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setNewFieldDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveField} data-testid="button-save-field">Save Field</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6" data-testid="applications-page">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Applications</h1>
            <p className="text-sm text-muted-foreground">Manage tenant applications and forms</p>
          </div>
        </div>

        <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as 'submissions' | 'forms' | 'portal-settings')}>
          <TabsList>
            <TabsTrigger value="submissions" data-testid="tab-submissions">
              <UserPlus className="h-4 w-4 mr-2" />
              Submissions
            </TabsTrigger>
            <TabsTrigger value="forms" data-testid="tab-forms">
              <FileText className="h-4 w-4 mr-2" />
              Forms
            </TabsTrigger>
            <TabsTrigger value="portal-settings" data-testid="tab-portal-settings">
              <Palette className="h-4 w-4 mr-2" />
              Portal Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="submissions" className="space-y-6 mt-6">
            <Tabs value={statusFilter} onValueChange={setStatusFilter}>
              <TabsList>
                <TabsTrigger value="all" data-testid="tab-all">
                  All ({statusCounts.all})
                </TabsTrigger>
                <TabsTrigger value="New" data-testid="tab-new">
                  New ({statusCounts.New})
                </TabsTrigger>
                <TabsTrigger value="Approved" data-testid="tab-approved">
                  Approved ({statusCounts.Approved})
                </TabsTrigger>
                <TabsTrigger value="Rejected" data-testid="tab-rejected">
                  Rejected ({statusCounts.Rejected})
                </TabsTrigger>
                <TabsTrigger value="Archived" data-testid="tab-archived">
                  Archived ({statusCounts.Archived})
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
                    <SelectTrigger className="w-[200px]" data-testid="filter-property">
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
                </div>

                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : filteredApplications.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No applications found</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Applicant</TableHead>
                        <TableHead>Property</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead className="w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredApplications.map((app) => (
                        <TableRow key={app.id} data-testid={`application-row-${app.id}`}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{app.applicantName}</p>
                              <p className="text-sm text-muted-foreground">{app.applicantEmail}</p>
                            </div>
                          </TableCell>
                          <TableCell>{getPropertyName(app.propertyId)}</TableCell>
                          <TableCell>{getUnitName(app.unitId)}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(app.status)} className="flex items-center gap-1 w-fit">
                              {getStatusIcon(app.status)}
                              {app.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : '-'}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" data-testid={`button-actions-${app.id}`}>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleViewDetail(app.id)}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                {app.status === 'New' && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => updateStatusMutation.mutate({ id: app.id, status: 'Approved' })}>
                                      <CheckCircle2 className="h-4 w-4 mr-2" />
                                      Approve
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => updateStatusMutation.mutate({ id: app.id, status: 'Rejected' })}>
                                      <XCircle className="h-4 w-4 mr-2" />
                                      Reject
                                    </DropdownMenuItem>
                                  </>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => {
                                    setApplicationToDelete(app.id);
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

          <TabsContent value="forms" className="space-y-6 mt-6">
            <div className="flex items-center justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search forms..."
                  className="pl-9"
                  value={formSearchQuery}
                  onChange={(e) => setFormSearchQuery(e.target.value)}
                  data-testid="input-search-forms"
                />
              </div>
              <Button onClick={handleCreateForm} data-testid="button-create-form">
                <Plus className="mr-2 h-4 w-4" />
                Create Form
              </Button>
            </div>

            <Card className="glass-card">
              <CardContent className="pt-6">
                {formsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : filteredForms.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No application forms yet</p>
                    <Button onClick={handleCreateForm} variant="outline" className="mt-4">
                      Create your first form
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Form Name</TableHead>
                        <TableHead>Property</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredForms.map((form) => (
                        <TableRow key={form.id} data-testid={`form-row-${form.id}`}>
                          <TableCell className="font-medium">{form.name}</TableCell>
                          <TableCell>{getPropertyName(form.propertyId)}</TableCell>
                          <TableCell>
                            <Badge variant={form.isPublished ? "default" : "secondary"}>
                              {form.isPublished ? "Published" : "Draft"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {form.createdAt ? new Date(form.createdAt).toLocaleDateString() : '-'}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" data-testid={`button-form-actions-${form.id}`}>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEditForm(form.id)}>
                                  <Edit2 className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                {form.isPublished && (
                                  <DropdownMenuItem onClick={() => copyShareLink(form.shareToken)}>
                                    <Copy className="h-4 w-4 mr-2" />
                                    Copy Link
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => {
                                    setFormToDelete(form.id);
                                    setFormDeleteDialogOpen(true);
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

          <TabsContent value="portal-settings" className="space-y-6 mt-6">
            {portalSettingsLoading ? (
              <div className="text-center py-8">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                <p className="text-muted-foreground mt-2">Loading portal settings...</p>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[1fr,300px]">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Palette className="h-5 w-5" />
                      Portal Customization
                    </CardTitle>
                    <CardDescription>Customize how your public application portal looks</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="portal-title">Portal Title</Label>
                      <Input
                        id="portal-title"
                        placeholder="e.g. Apply for Housing"
                        value={portalSettings.portalTitle}
                        onChange={(e) => setPortalSettings({ ...portalSettings, portalTitle: e.target.value })}
                        data-testid="input-portal-title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="portal-tagline">Portal Tagline</Label>
                      <Input
                        id="portal-tagline"
                        placeholder="e.g. Find your perfect home today"
                        value={portalSettings.portalTagline}
                        onChange={(e) => setPortalSettings({ ...portalSettings, portalTagline: e.target.value })}
                        data-testid="input-portal-tagline"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="portal-primary-color">Primary Color</Label>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={portalSettings.portalPrimaryColor}
                            onChange={(e) => setPortalSettings({ ...portalSettings, portalPrimaryColor: e.target.value })}
                            className="h-10 w-10 rounded border cursor-pointer"
                            data-testid="input-primary-color-picker"
                          />
                          <Input
                            id="portal-primary-color"
                            value={portalSettings.portalPrimaryColor}
                            onChange={(e) => setPortalSettings({ ...portalSettings, portalPrimaryColor: e.target.value })}
                            placeholder="#3B82F6"
                            data-testid="input-primary-color"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="portal-accent-color">Accent Color</Label>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={portalSettings.portalAccentColor}
                            onChange={(e) => setPortalSettings({ ...portalSettings, portalAccentColor: e.target.value })}
                            className="h-10 w-10 rounded border cursor-pointer"
                            data-testid="input-accent-color-picker"
                          />
                          <Input
                            id="portal-accent-color"
                            value={portalSettings.portalAccentColor}
                            onChange={(e) => setPortalSettings({ ...portalSettings, portalAccentColor: e.target.value })}
                            placeholder="#10B981"
                            data-testid="input-accent-color"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="portal-logo-url">Portal Logo URL</Label>
                      <Input
                        id="portal-logo-url"
                        placeholder="https://example.com/logo.png"
                        value={portalSettings.portalLogoUrl}
                        onChange={(e) => setPortalSettings({ ...portalSettings, portalLogoUrl: e.target.value })}
                        data-testid="input-portal-logo-url"
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={() => savePortalSettingsMutation.mutate(portalSettings)}
                        disabled={savePortalSettingsMutation.isPending}
                        data-testid="button-save-portal-settings"
                      >
                        {savePortalSettingsMutation.isPending ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        Save Settings
                      </Button>
                      {portalSettings.slug && (
                        <Button
                          variant="outline"
                          onClick={() => window.open(`/${portalSettings.slug}/apply`, '_blank')}
                          data-testid="button-preview-portal"
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Preview Public Portal
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle>Preview</CardTitle>
                    <CardDescription>How your portal header will look</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div 
                      className="rounded-lg p-4 text-white"
                      style={{ backgroundColor: portalSettings.portalPrimaryColor || '#3B82F6' }}
                    >
                      {portalSettings.portalLogoUrl && (
                        <img 
                          src={portalSettings.portalLogoUrl} 
                          alt="Logo" 
                          className="h-10 w-auto mb-3"
                          onError={(e) => (e.currentTarget.style.display = 'none')}
                        />
                      )}
                      <h3 className="font-semibold text-lg">{portalSettings.portalTitle || "Portal Title"}</h3>
                      <p className="text-sm opacity-80">{portalSettings.portalTagline || "Portal Tagline"}</p>
                      <div 
                        className="mt-3 inline-block px-3 py-1 rounded text-sm font-medium"
                        style={{ backgroundColor: portalSettings.portalAccentColor || '#10B981' }}
                      >
                        Apply Now
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Application</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this application? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => applicationToDelete && deleteMutation.mutate(applicationToDelete)}
              data-testid="button-confirm-delete"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={formDeleteDialogOpen} onOpenChange={setFormDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Application Form</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this form? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormDeleteDialogOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => formToDelete && deleteFormMutation.mutate(formToDelete)}
              data-testid="button-confirm-form-delete"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
