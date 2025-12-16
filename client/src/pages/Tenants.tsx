import Layout from "@/components/layout/Layout";
import { DataTable } from "@/components/ui/data-table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const tenants = [
  {
    id: 1,
    name: "Sarah Smith",
    email: "sarah.smith@example.com",
    property: "Sunset Apartments",
    unit: "4B",
    leaseStart: "2023-01-15",
    leaseEnd: "2024-01-15",
    status: "Active",
    balance: 0
  },
  {
    id: 2,
    name: "Michael Johnson",
    email: "m.johnson@example.com",
    property: "Highland Towers",
    unit: "12A",
    leaseStart: "2023-03-01",
    leaseEnd: "2024-02-28",
    status: "Active",
    balance: 1200
  },
  {
    id: 3,
    name: "Emily Davis",
    email: "emily.d@example.com",
    property: "Downtown Lofts",
    unit: "305",
    leaseStart: "2022-06-01",
    leaseEnd: "2023-05-31",
    status: "Active",
    balance: 0
  },
  {
    id: 4,
    name: "Robert Wilson",
    email: "r.wilson@example.com",
    property: "Sunset Apartments",
    unit: "2C",
    leaseStart: "2021-11-01",
    leaseEnd: "2022-10-31",
    status: "Past",
    balance: 0
  },
  {
    id: 5,
    name: "Jennifer Brown",
    email: "j.brown@example.com",
    property: "Riverside Condos",
    unit: "101",
    leaseStart: "2023-08-01",
    leaseEnd: "2024-07-31",
    status: "Active",
    balance: 0
  }
];

export default function Tenants() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
          <p className="text-muted-foreground mt-2">
            View and manage tenant information and lease details.
          </p>
        </div>

        <DataTable
          title="All Tenants"
          action={
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <UserPlus className="mr-2 h-4 w-4" /> Add Tenant
            </Button>
          }
          data={tenants}
          columns={[
            {
              header: "Tenant",
              cell: (item) => (
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.name}`} />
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
                <div>
                  <div className="text-sm font-medium">{item.property}</div>
                  <div className="text-xs text-muted-foreground">Unit {item.unit}</div>
                </div>
              )
            },
            {
              header: "Lease Period",
              cell: (item) => (
                <div className="text-sm">
                  {new Date(item.leaseStart).toLocaleDateString()} - {new Date(item.leaseEnd).toLocaleDateString()}
                </div>
              )
            },
            {
              header: "Balance",
              cell: (item) => (
                <span className={item.balance > 0 ? "text-rose-500 font-medium" : "text-muted-foreground"}>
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
                }>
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
