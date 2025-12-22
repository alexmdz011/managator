import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useState, useEffect, useRef } from "react";
import { useParams } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Building2, Upload, X, FileIcon } from "lucide-react";

interface FormField {
  id: number;
  label: string;
  fieldType: string;
  isRequired: boolean;
  options: string[] | null;
  sortOrder: number;
}

interface FormData {
  id: number;
  name: string;
  description: string | null;
  propertyId: number | null;
  propertyName: string | null;
  fields: FormField[];
}

export default function PublicApplicationForm() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const [formData, setFormData] = useState<FormData | null>(null);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [fileUploads, setFileUploads] = useState<Record<string, { name: string; data: string }>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const { toast } = useToast();

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await fetch(`/api/public/application-forms/${shareToken}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("This application form is not available.");
          } else {
            setError("Failed to load application form.");
          }
          return;
        }
        const data = await res.json();
        setFormData(data);
        
        const initialResponses: Record<string, any> = {};
        data.fields.forEach((field: FormField) => {
          initialResponses[field.label] = field.fieldType === 'checkbox' ? false : '';
        });
        setResponses(initialResponses);
      } catch (err) {
        setError("Failed to load application form.");
      } finally {
        setIsLoading(false);
      }
    };

    if (shareToken) {
      fetchForm();
    }
  }, [shareToken]);

  const handleInputChange = (label: string, value: any) => {
    setResponses({ ...responses, [label]: value });
  };

  const handleFileChange = (fieldId: number, label: string, file: File | null) => {
    if (!file) {
      const updated = { ...fileUploads };
      delete updated[label];
      setFileUploads(updated);
      setResponses({ ...responses, [label]: '' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large. Maximum size is 5MB.", variant: "destructive" });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = e.target?.result as string;
      setFileUploads({ ...fileUploads, [label]: { name: file.name, data } });
      setResponses({ ...responses, [label]: file.name });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData) return;

    const requiredFields = formData.fields.filter(f => f.isRequired);
    for (const field of requiredFields) {
      const value = responses[field.label];
      if (value === undefined || value === '' || value === null) {
        toast({ title: `Please fill in ${field.label}`, variant: "destructive" });
        return;
      }
    }

    const nameField = formData.fields.find(f => f.fieldType === 'text' && f.label.toLowerCase().includes('name'));
    const emailField = formData.fields.find(f => f.fieldType === 'email');
    const phoneField = formData.fields.find(f => f.fieldType === 'phone');

    const applicantName = nameField ? responses[nameField.label] : responses[formData.fields[0]?.label] || 'Unknown';
    const applicantEmail = emailField ? responses[emailField.label] : '';
    const applicantPhone = phoneField ? responses[phoneField.label] : null;

    if (!applicantEmail) {
      toast({ title: "Please provide an email address", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);

    try {
      const fileData = Object.entries(fileUploads).map(([label, file]) => ({
        label,
        name: file.name,
        data: file.data,
      }));

      const res = await fetch('/api/public/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shareToken,
          propertyId: formData.propertyId,
          applicantName,
          applicantEmail,
          applicantPhone,
          responses,
          files: fileData,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to submit application');
      }

      setIsSubmitted(true);
    } catch (err) {
      toast({ title: "Failed to submit application", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: FormField) => {
    const value = responses[field.label];

    switch (field.fieldType) {
      case 'text':
      case 'email':
      case 'phone':
      case 'number':
        return (
          <Input
            type={field.fieldType === 'phone' ? 'tel' : field.fieldType}
            value={value || ''}
            onChange={(e) => handleInputChange(field.label, e.target.value)}
            placeholder={field.label}
            data-testid={`input-${field.id}`}
          />
        );
      case 'date':
        return (
          <Input
            type="date"
            value={value || ''}
            onChange={(e) => handleInputChange(field.label, e.target.value)}
            data-testid={`input-${field.id}`}
          />
        );
      case 'dropdown':
        return (
          <Select value={value || ''} onValueChange={(v) => handleInputChange(field.label, v)}>
            <SelectTrigger data-testid={`select-${field.id}`}>
              <SelectValue placeholder="Select..." />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option, i) => (
                <SelectItem key={i} value={option}>{option}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={`checkbox-${field.id}`}
              checked={value || false}
              onCheckedChange={(checked) => handleInputChange(field.label, checked)}
              data-testid={`checkbox-${field.id}`}
            />
            <label htmlFor={`checkbox-${field.id}`} className="text-sm">Yes</label>
          </div>
        );
      case 'file':
        const uploadedFile = fileUploads[field.label];
        return (
          <div className="space-y-2">
            <input
              type="file"
              ref={(el) => { fileInputRefs.current[field.id] = el; }}
              onChange={(e) => handleFileChange(field.id, field.label, e.target.files?.[0] || null)}
              className="hidden"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              data-testid={`file-input-${field.id}`}
            />
            {uploadedFile ? (
              <div className="flex items-center gap-2 p-3 border rounded-md bg-accent/30">
                <FileIcon className="h-5 w-5 text-muted-foreground" />
                <span className="flex-1 text-sm truncate">{uploadedFile.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => handleFileChange(field.id, field.label, null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div 
                className="border-2 border-dashed rounded-md p-4 text-center cursor-pointer hover:bg-accent/50"
                onClick={() => fileInputRefs.current[field.id]?.click()}
              >
                <Upload className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Click to upload file</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, DOC, or images (max 5MB)</p>
              </div>
            )}
          </div>
        );
      default:
        return (
          <Input
            value={value || ''}
            onChange={(e) => handleInputChange(field.label, e.target.value)}
            placeholder={field.label}
          />
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading application form...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold">Application Submitted!</h2>
            <p className="text-muted-foreground">
              Thank you for your application. We will review it and get back to you soon.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!formData) return null;

  const sortedFields = [...formData.fields].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="min-h-screen bg-background py-8 px-4" data-testid="public-application-form">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="glass-card">
          <CardHeader className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">{formData.name}</CardTitle>
            {formData.propertyName && (
              <p className="text-sm text-muted-foreground">{formData.propertyName}</p>
            )}
            {formData.description && (
              <CardDescription className="mt-2">{formData.description}</CardDescription>
            )}
          </CardHeader>
        </Card>

        <form onSubmit={handleSubmit}>
          <Card className="glass-card">
            <CardContent className="pt-6 space-y-6">
              {sortedFields.map((field) => (
                <div key={field.id} className="space-y-2">
                  <Label>
                    {field.label}
                    {field.isRequired && <span className="text-destructive ml-1">*</span>}
                  </Label>
                  {renderField(field)}
                </div>
              ))}

              <Button type="submit" className="w-full" disabled={isSubmitting} data-testid="button-submit">
                {isSubmitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            </CardContent>
          </Card>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Powered by Managator
        </p>
      </div>
    </div>
  );
}
