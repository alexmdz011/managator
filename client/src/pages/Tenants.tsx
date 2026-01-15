import { useLocation } from "wouter";
import Layout from "@/components/layout/Layout";
import { DataTable } from "@/components/ui/data-table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserPlus } from "@fortawesome/free-solid-svg-icons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTenants } from "@/lib/api";

export default function Tenants() {
  const [, navigate] = useLocation();
  const { data: tenants = [], isLoading } = useTenants();

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
            <p className="text-muted-foreground mt-2">
              View and manage tenant information and lease details.
            </p>
          </div>
          <div className="text-center py-10 text-muted-foreground">Loading tenants...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-tenants">Tenants</h1>
          <p className="text-muted-foreground mt-2">
            View and manage tenant information and lease details.
          </p>
        </div>

        <DataTable
          title="All Tenants"
          action={
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="button-add-tenant">
              <FontAwesomeIcon icon={faUserPlus} className="mr-2 h-4 w-4" /> Add Tenant
            </Button>
          }
          data={tenants}
          onRowClick={(tenant) => navigate(`/manager/tenants/${tenant.id}`)}
          columns={[
            {
              header: "Tenant",
              cell: (item) => (
                <div className="flex items-center gap-3" data-testid={`tenant-name-${item.id}`}>
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{item.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-foreground">{item.name}</div>
                    <div className="text-xs text-muted-foreground">{item.email}</div>
                  </div>
                </div>
              ),
            },
            {
              header: "Property / Unit",
              cell: (item) => (
                <div data-testid={`tenant-property-${item.id}`}>
                  <div className="text-sm font-medium">{item.property}</div>
                  <div className="text-xs text-muted-foreground">Unit {item.unit}</div>
                </div>
              )
            },
            {
              header: "Lease Period",
              cell: (item) => (
                <div className="text-sm" data-testid={`tenant-lease-${item.id}`}>
                  {new Date(item.leaseStart).toLocaleDateString()} - {new Date(item.leaseEnd).toLocaleDateString()}
                </div>
              )
            },
            {
              header: "Balance",
              cell: (item) => (
                <span className={item.balance > 0 ? "text-rose-500 font-medium" : "text-muted-foreground"} data-testid={`tenant-balance-${item.id}`}>
                  ${item.balance.toLocaleString()}
                </span>
              ),
              className: "text-right"
            },
            {
              header: "Status",
              cell: (item) => (
                <Badge variant="outline" className={
                  item.status === "Active" 
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" 
                    : "border-muted bg-muted/50 text-muted-foreground"
                } data-testid={`tenant-status-${item.id}`}>
                  {item.status}
                </Badge>
              )
            }
          ]}
        />
      </div>
    </Layout>
  );
}
