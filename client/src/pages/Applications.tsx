import Layout from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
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
import { 
  Search, ArrowLeft, MoreHorizontal, Trash2, Eye, CheckCircle2, XCircle, Archive, UserPlus, Clock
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Application, ApplicationActivityLog, Property, Unit, ApplicationForm } from "@shared/schema";

type ViewMode = 'list' | 'detail';

interface ApplicationWithLog extends Application {
  activityLog?: ApplicationActivityLog[];
}

const STATUS_OPTIONS = ['New', 'Approved', 'Rejected', 'Archived'];

export default function Applications() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedApplication, setSelectedApplication] = useState<ApplicationWithLog | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState<number | null>(null);
  const [convertDialogOpen, setConvertDialogOpen] = useState(false);
  const [leaseStart, setLeaseStart] = useState(new Date().toISOString().split('T')[0]);
  const [leaseEnd, setLeaseEnd] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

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

  const { data: forms = [] } = useQuery<ApplicationForm[]>({
    queryKey: ['/api/application-forms'],
    queryFn: async () => {
      const res = await fetch('/api/application-forms', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch forms');
      return res.json();
    }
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
    onSuccess: (data) => {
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

  const fetchApplicationDetail = async (id: number) => {
    const res = await fetch(`/api/applications/${id}`, { credentials: 'include' });
    if (res.ok) {
      const app = await res.json();
      setSelectedApplication(app);
    }
  };

  const handleViewDetail = async (id: number) => {
    await fetchApplicationDetail(id);
    setViewMode('detail');
  };

  const getPropertyName = (propertyId: number) => {
    return properties.find(p => p.id === propertyId)?.name || "Unknown";
  };

  const getUnitName = (unitId: number | null) => {
    if (!unitId) return "-";
    return units.find(u => u.id === unitId)?.name || "Unknown";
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

  return (
    <Layout>
      <div className="space-y-6" data-testid="applications-list">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Applications</h1>
            <p className="text-sm text-muted-foreground">Review and manage tenant applications</p>
          </div>
        </div>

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
    </Layout>
  );
}
