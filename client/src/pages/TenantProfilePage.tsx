import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  MessageSquare, 
  Home, 
  FileText, 
  Wrench, 
  CreditCard, 
  AlertTriangle, 
  MessageCircle,
  Calendar,
  Mail,
  Phone,
  Building
} from "lucide-react";

interface TenantProfile {
  id: number;
  userId: number | null;
  name: string;
  email: string;
  phone?: string;
  property: string;
  propertyId?: number;
  unit: string;
  unitId?: number;
  leaseStart: string;
  leaseEnd: string;
  status: string;
  balance: number;
  leaseId?: number;
  maintenanceCount?: number;
  paymentCount?: number;
  violationCount?: number;
  complaintCount?: number;
}

export default function TenantProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const tenantId = parseInt(id || "0");

  const { data: tenant, isLoading, error } = useQuery<TenantProfile>({
    queryKey: ['/api/tenants', tenantId, 'profile'],
    queryFn: async () => {
      const res = await fetch(`/api/tenants/${tenantId}/profile`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch tenant profile');
      return res.json();
    },
    enabled: tenantId > 0
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading tenant profile...</div>
        </div>
      </Layout>
    );
  }

  if (error || !tenant) {
    return (
      <Layout>
        <div className="space-y-4">
          <Button variant="ghost" onClick={() => navigate('/manager/tenants')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Tenants
          </Button>
          <div className="text-center py-10 text-muted-foreground">
            Tenant not found or you don't have permission to view this profile.
          </div>
        </div>
      </Layout>
    );
  }

  const handleMessageTenant = () => {
    if (tenant.userId) {
      navigate(`/messages?startWith=${tenant.userId}`);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/manager/tenants')} data-testid="button-back-tenants">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Tenants
          </Button>
          {tenant.userId && (
            <Button onClick={() => navigate(`/manager/inbox?userId=${tenant.userId}`)} data-testid="button-send-message">
              <MessageSquare className="mr-2 h-4 w-4" /> Send Message
            </Button>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2 border-sidebar-border/50">
            <CardHeader>
              <div className="flex items-start gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-xl">{tenant.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-2xl" data-testid="text-tenant-name">{tenant.name}</CardTitle>
                    <Badge 
                      variant="outline" 
                      className={tenant.status === "Active" 
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" 
                        : "border-muted bg-muted/50 text-muted-foreground"
                      }
                      data-testid="badge-tenant-status"
                    >
                      {tenant.status}
                    </Badge>
                  </div>
                  <CardDescription className="mt-1">Tenant</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span data-testid="text-tenant-email">{tenant.email}</span>
                </div>
                {tenant.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span data-testid="text-tenant-phone">{tenant.phone}</span>
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-3">
                <h3 className="font-medium flex items-center gap-2">
                  <Building className="h-4 w-4" /> Property Information
                </h3>
                <div className="grid gap-2 sm:grid-cols-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Property:</span>{" "}
                    {tenant.propertyId ? (
                      <Button 
                        variant="link" 
                        className="p-0 h-auto font-medium"
                        onClick={() => navigate(`/manager/properties?propertyId=${tenant.propertyId}`)}
                        data-testid="link-tenant-property"
                      >
                        {tenant.property}
                      </Button>
                    ) : (
                      <span className="font-medium" data-testid="text-tenant-property">{tenant.property}</span>
                    )}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Unit:</span>{" "}
                    {tenant.unitId ? (
                      <Button 
                        variant="link" 
                        className="p-0 h-auto font-medium"
                        onClick={() => navigate(`/manager/units?unitId=${tenant.unitId}`)}
                        data-testid="link-tenant-unit"
                      >
                        {tenant.unit}
                      </Button>
                    ) : (
                      <span className="font-medium" data-testid="text-tenant-unit">{tenant.unit}</span>
                    )}
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Lease Information
                  </h3>
                  {tenant.leaseId && (
                    <Button 
                      variant="link" 
                      size="sm"
                      className="h-auto p-0 text-xs"
                      onClick={() => navigate(`/manager/leases?leaseId=${tenant.leaseId}`)}
                      data-testid="link-view-lease"
                    >
                      View Lease
                    </Button>
                  )}
                </div>
                <div className="grid gap-2 sm:grid-cols-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Start:</span>{" "}
                    <span data-testid="text-lease-start">{new Date(tenant.leaseStart).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">End:</span>{" "}
                    <span data-testid="text-lease-end">{new Date(tenant.leaseEnd).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Current Balance</span>
                <span 
                  className={`text-xl font-semibold ${tenant.balance > 0 ? 'text-rose-500' : 'text-emerald-500'}`}
                  data-testid="text-tenant-balance"
                >
                  ${tenant.balance.toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="border-sidebar-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  onClick={() => navigate(`/manager/maintenance?tenantId=${tenantId}`)}
                  data-testid="button-view-maintenance"
                >
                  <Wrench className="mr-2 h-4 w-4" /> 
                  Maintenance Requests
                  {tenant.maintenanceCount !== undefined && tenant.maintenanceCount > 0 && (
                    <Badge variant="secondary" className="ml-auto">{tenant.maintenanceCount}</Badge>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => navigate(`/manager/payments?tenantId=${tenantId}`)}
                  data-testid="button-view-payments"
                >
                  <CreditCard className="mr-2 h-4 w-4" /> 
                  Payment History
                  {tenant.paymentCount !== undefined && tenant.paymentCount > 0 && (
                    <Badge variant="secondary" className="ml-auto">{tenant.paymentCount}</Badge>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => navigate(`/manager/violations?tenantId=${tenantId}`)}
                  data-testid="button-view-violations"
                >
                  <AlertTriangle className="mr-2 h-4 w-4" /> 
                  Violations
                  {tenant.violationCount !== undefined && tenant.violationCount > 0 && (
                    <Badge variant="secondary" className="ml-auto">{tenant.violationCount}</Badge>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => navigate(`/manager/complaints?tenantId=${tenantId}`)}
                  data-testid="button-view-complaints"
                >
                  <MessageCircle className="mr-2 h-4 w-4" /> 
                  Complaints
                  {tenant.complaintCount !== undefined && tenant.complaintCount > 0 && (
                    <Badge variant="secondary" className="ml-auto">{tenant.complaintCount}</Badge>
                  )}
                </Button>
                {tenant.leaseId && (
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => navigate(`/manager/leases?leaseId=${tenant.leaseId}`)}
                    data-testid="button-view-lease"
                  >
                    <FileText className="mr-2 h-4 w-4" /> View Lease Details
                  </Button>
                )}
                {tenant.unitId && (
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => navigate(`/manager/units?unitId=${tenant.unitId}`)}
                    data-testid="button-view-unit"
                  >
                    <Home className="mr-2 h-4 w-4" /> View Unit Details
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
