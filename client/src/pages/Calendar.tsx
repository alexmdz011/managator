import Layout from "@/components/layout/Layout";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

const events = [
  { date: new Date(2025, 4, 15), title: "Lease Renewal - Unit 4B", type: "lease" },
  { date: new Date(2025, 4, 18), title: "HVAC Inspection", type: "maintenance" },
  { date: new Date(2025, 4, 20), title: "Rent Due", type: "financial" },
  { date: new Date(2025, 4, 22), title: "Property Tour - 2pm", type: "showing" },
];

export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground mt-2">
            Manage appointments, lease renewals, and maintenance schedules.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-12">
          <Card className="md:col-span-4 lg:col-span-3 border-sidebar-border/50 h-fit">
            <CardHeader>
              <CardTitle>Select Date</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border border-sidebar-border"
              />
            </CardContent>
          </Card>

          <Card className="md:col-span-8 lg:col-span-9 border-sidebar-border/50 min-h-[500px]">
            <CardHeader>
              <CardTitle>Schedule for {date?.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Mock events for demo purposes - in real app would filter by date */}
                <div className="flex items-start gap-4 p-4 rounded-lg border border-sidebar-border bg-card/50">
                  <div className="h-full w-2 bg-emerald-500 rounded-full" />
                  <div>
                    <h4 className="font-semibold">Lease Signing - Unit 304</h4>
                    <p className="text-sm text-muted-foreground">10:00 AM - 11:00 AM</p>
                    <Badge variant="outline" className="mt-2">Leasing</Badge>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-4 rounded-lg border border-sidebar-border bg-card/50">
                  <div className="h-full w-2 bg-orange-500 rounded-full" />
                  <div>
                    <h4 className="font-semibold">Plumbing Repair - Unit 12B</h4>
                    <p className="text-sm text-muted-foreground">1:00 PM - 2:30 PM</p>
                    <Badge variant="outline" className="mt-2">Maintenance</Badge>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-lg border border-sidebar-border bg-card/50">
                  <div className="h-full w-2 bg-blue-500 rounded-full" />
                  <div>
                    <h4 className="font-semibold">Property Viewing - Prospective Tenant</h4>
                    <p className="text-sm text-muted-foreground">3:30 PM - 4:00 PM</p>
                    <Badge variant="outline" className="mt-2">Showing</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
