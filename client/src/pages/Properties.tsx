import Layout from "@/components/layout/Layout";
import { DataTable } from "@/components/ui/data-table-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const properties = [
  {
    id: 1,
    name: "Sunset Apartments",
    address: "123 Sunset Blvd, Los Angeles, CA",
    units: 24,
    occupancy: 96,
    status: "Active",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
  },
  {
    id: 2,
    name: "Highland Towers",
    address: "456 Highland Ave, Seattle, WA",
    units: 48,
    occupancy: 92,
    status: "Active",
    image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
  },
  {
    id: 3,
    name: "Downtown Lofts",
    address: "789 Main St, New York, NY",
    units: 12,
    occupancy: 100,
    status: "Active",
    image: "https://images.unsplash.com/photo-1460317442991-0ec209397118?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
  },
  {
    id: 4,
    name: "The Garden Complex",
    address: "321 Garden Ln, Austin, TX",
    units: 36,
    occupancy: 88,
    status: "Maintenance",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
  },
  {
    id: 5,
    name: "Riverside Condos",
    address: "555 River Rd, Chicago, IL",
    units: 60,
    occupancy: 95,
    status: "Active",
    image: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
  }
];

export default function Properties() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Properties</h1>
          <p className="text-muted-foreground mt-2">
            Manage your real estate portfolio, units, and occupancy.
          </p>
        </div>

        <DataTable
          title="All Properties"
          action={
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="mr-2 h-4 w-4" /> Add Property
            </Button>
          }
          data={properties}
          columns={[
            {
              header: "Property",
              cell: (item) => (
                <div className="flex items-center gap-4">
                  <div className="h-12 w-16 overflow-hidden rounded-md bg-muted">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">{item.name}</div>
                    <div className="text-xs text-muted-foreground">{item.address}</div>
                  </div>
                </div>
              ),
            },
            {
              header: "Units",
              accessorKey: "units",
              className: "text-right"
            },
            {
              header: "Occupancy",
              cell: (item) => (
                <div className="flex items-center justify-end gap-2">
                  <span className={item.occupancy >= 95 ? "text-emerald-500" : item.occupancy >= 90 ? "text-blue-500" : "text-yellow-500"}>
                    {item.occupancy}%
                  </span>
                  <div className="h-2 w-16 rounded-full bg-secondary overflow-hidden">
                    <div 
                      className={item.occupancy >= 95 ? "bg-emerald-500 h-full" : item.occupancy >= 90 ? "bg-blue-500 h-full" : "bg-yellow-500 h-full"} 
                      style={{ width: `${item.occupancy}%` }}
                    />
                  </div>
                </div>
              ),
              className: "text-right"
            },
            {
              header: "Status",
              cell: (item) => (
                <Badge variant="outline" className={
                  item.status === "Active" 
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" 
                    : "border-orange-500/20 bg-orange-500/10 text-orange-500"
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
