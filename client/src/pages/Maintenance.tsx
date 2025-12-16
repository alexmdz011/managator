import Layout from "@/components/layout/Layout";
import { DataTable } from "@/components/ui/data-table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, AlertCircle, Clock } from "lucide-react";
import { useMaintenanceRequests } from "@/lib/api";

export default function Maintenance() {
  const { data: requests = [], isLoading } = useMaintenanceRequests();

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Maintenance</h1>
            <p className="text-muted-foreground mt-2">
              Track and manage maintenance requests and work orders.
            </p>
          </div>
          <div className="text-center py-10 text-muted-foreground">Loading maintenance requests...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="heading-maintenance">Maintenance</h1>
          <p className="text-muted-foreground mt-2">
            Track and manage maintenance requests and work orders.
          </p>
        </div>

        <DataTable
          title="Maintenance Requests"
          action={
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="button-new-request">
              <Plus className="mr-2 h-4 w-4" /> New Request
            </Button>
          }
          data={requests}
          columns={[
            {
              header: "ID",
              accessorKey: "requestId",
              className: "font-mono text-xs text-muted-foreground w-[80px]"
            },
            {
              header: "Issue",
              cell: (item) => (
                <div data-testid={`request-issue-${item.id}`}>
                  <div className="font-medium text-foreground">{item.title}</div>
                  <div className="text-xs text-muted-foreground">Reported by {item.requestedBy}</div>
                </div>
              ),
            },
            {
              header: "Location",
              cell: (item) => (
                <div data-testid={`request-location-${item.id}`}>
                  <div className="text-sm">{item.property}</div>
                  <div className="text-xs text-muted-foreground">Unit {item.unit}</div>
                </div>
              )
            },
            {
              header: "Priority",
              cell: (item) => (
                <div className="flex items-center gap-2" data-testid={`request-priority-${item.id}`}>
                  {item.priority === "Urgent" && <AlertCircle className="h-4 w-4 text-rose-500" />}
                  {item.priority === "High" && <AlertCircle className="h-4 w-4 text-orange-500" />}
                  {item.priority === "Medium" && <Clock className="h-4 w-4 text-yellow-500" />}
                  {item.priority === "Low" && <Clock className="h-4 w-4 text-blue-500" />}
                  <span className={
                    item.priority === "Urgent" ? "text-rose-500 font-medium" :
                    item.priority === "High" ? "text-orange-500 font-medium" :
                    "text-muted-foreground"
                  }>
                    {item.priority}
                  </span>
                </div>
              )
            },
            {
              header: "Date",
              accessorKey: "date",
              className: "text-muted-foreground"
            },
            {
              header: "Status",
              cell: (item) => (
                <Badge variant="outline" className={
                  item.status === "Completed" ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" :
                  item.status === "In Progress" ? "border-blue-500/20 bg-blue-500/10 text-blue-500" :
                  item.status === "Pending" ? "border-orange-500/20 bg-orange-500/10 text-orange-500" :
                  "border-muted bg-muted/50 text-muted-foreground"
                } data-testid={`request-status-${item.id}`}>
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
