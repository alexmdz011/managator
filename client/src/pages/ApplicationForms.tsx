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
  Plus, Search, ArrowLeft, Save, MoreHorizontal, Trash2, Edit2, FileText, Copy, Link, ChevronUp, ChevronDown, X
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
import type { ApplicationForm, ApplicationFormField, Property } from "@shared/schema";

type ViewMode = 'list' | 'create' | 'edit';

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

export default function ApplicationForms() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingFormId, setEditingFormId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState(initialFormData);
  const [fields, setFields] = useState<FormField[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [formToDelete, setFormToDelete] = useState<number | null>(null);
  const [newFieldDialogOpen, setNewFieldDialogOpen] = useState(false);
  const [editingFieldIndex, setEditingFieldIndex] = useState<number | null>(null);
  const [fieldForm, setFieldForm] = useState<FormField>({ label: "", fieldType: "text", isRequired: false, options: [], sortOrder: 0 });
  const [optionInput, setOptionInput] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: forms = [], isLoading } = useQuery<ApplicationForm[]>({
    queryKey: ['/api/application-forms'],
    queryFn: async () => {
      const res = await fetch('/api/application-forms', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch forms');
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

  const createMutation = useMutation({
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
      resetForm();
    },
    onError: () => toast({ title: "Failed to create form", variant: "destructive" })
  });

  const updateMutation = useMutation({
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
      resetForm();
    },
    onError: () => toast({ title: "Failed to update form", variant: "destructive" })
  });

  const deleteMutation = useMutation({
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
      setDeleteDialogOpen(false);
    },
    onError: () => toast({ title: "Failed to delete form", variant: "destructive" })
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setFields([]);
    setEditingFormId(null);
  };

  const handleCreate = () => {
    setFormData(initialFormData);
    setFields([...defaultFields]);
    setViewMode('create');
  };

  const handleEdit = async (id: number) => {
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
      setViewMode('edit');
    }
  };

  const handleSave = () => {
    if (!formData.name) {
      toast({ title: "Please enter a form name", variant: "destructive" });
      return;
    }
    if (viewMode === 'create') {
      createMutation.mutate(formData);
    } else if (editingFormId) {
      updateMutation.mutate({ id: editingFormId, data: formData });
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

  const filteredForms = forms.filter(form => 
    form.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (viewMode !== 'list') {
    return (
      <Layout>
        <div className="space-y-6" data-testid="application-form-builder">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); resetForm(); }} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold">{viewMode === 'create' ? 'Create Application Form' : 'Edit Application Form'}</h1>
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
                  <Button size="sm" onClick={handleAddField} data-testid="button-add-field">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Field
                  </Button>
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
                              data-testid={`button-move-up-${index}`}
                            >
                              <ChevronUp className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6"
                              onClick={() => moveField(index, 'down')} 
                              disabled={index === fields.length - 1}
                              data-testid={`button-move-down-${index}`}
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
                <Button variant="outline" onClick={() => { setViewMode('list'); resetForm(); }} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleSave} className="flex-1" data-testid="button-save-form">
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
      <div className="space-y-6" data-testid="application-forms-list">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Application Forms</h1>
            <p className="text-sm text-muted-foreground">Create and manage tenant application forms</p>
          </div>
          <Button onClick={handleCreate} data-testid="button-create-form">
            <Plus className="mr-2 h-4 w-4" />
            Create Form
          </Button>
        </div>

        <Card className="glass-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search forms..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : filteredForms.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No application forms yet</p>
                <Button onClick={handleCreate} variant="outline" className="mt-4">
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
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${form.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(form.id)}>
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
            <DialogTitle>Delete Application Form</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this form? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => formToDelete && deleteMutation.mutate(formToDelete)}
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
