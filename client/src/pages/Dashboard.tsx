import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Building2, 
  Users, 
  Wrench, 
  AlertCircle,
  TrendingUp,
  DollarSign,
  Calendar as CalendarIcon,
  ArrowUpRight,
  ArrowDownRight,
  FileText
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";

const data = [
  { name: "Jan", revenue: 45000, expense: 24000 },
  { name: "Feb", revenue: 52000, expense: 22000 },
  { name: "Mar", revenue: 49000, expense: 27000 },
  { name: "Apr", revenue: 63000, expense: 25000 },
  { name: "May", revenue: 58000, expense: 32000 },
  { name: "Jun", revenue: 71000, expense: 28000 },
];

const occupancyData = [
  { name: "Jan", rate: 88 },
  { name: "Feb", rate: 89 },
  { name: "Mar", rate: 88 },
  { name: "Apr", rate: 92 },
  { name: "May", rate: 94 },
  { name: "Jun", rate: 96 },
];

const recentActivities = [
  {
    id: 1,
    type: "maintenance",
    title: "Leaking pipe fixed at Unit 4B",
    time: "2 hours ago",
    status: "completed",
    property: "Sunset Apartments"
  },
  {
    id: 2,
    type: "lease",
    title: "New lease signed - Sarah Smith",
    time: "4 hours ago",
    status: "success",
    property: "Highland Towers"
  },
  {
    id: 3,
    type: "payment",
    title: "Rent payment received - $1,200",
    time: "5 hours ago",
    status: "success",
    property: "Sunset Apartments"
  },
  {
    id: 4,
    type: "violation",
    title: "Noise complaint - Unit 12A",
    time: "1 day ago",
    status: "warning",
    property: "Downtown Lofts"
  }
];

export default function Dashboard() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Welcome back, John. Here's what's happening across your portfolio today.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="h-9">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date?.toLocaleDateString()}
            </Button>
          </div>
        </div>

        {/* Calendar and Stats Grid */}
        <div className="grid gap-6 md:grid-cols-12">
          {/* Calendar Widget */}
          <Card className="md:col-span-4 lg:col-span-3 border-sidebar-border/50 h-fit bg-card/50 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-primary" />
                Calendar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border border-sidebar-border p-0 w-full flex justify-center"
              />
              <div className="mt-4 space-y-3">
                 <div className="flex items-center gap-3 text-sm">
                   <div className="w-1 h-8 bg-primary rounded-full" />
                   <div>
                     <p className="font-medium">Lease Renewal</p>
                     <p className="text-xs text-muted-foreground">Unit 4B • 2:00 PM</p>
                   </div>
                 </div>
                 <div className="flex items-center gap-3 text-sm">
                   <div className="w-1 h-8 bg-orange-500 rounded-full" />
                   <div>
                     <p className="font-medium">HVAC Inspection</p>
                     <p className="text-xs text-muted-foreground">Building A • 4:30 PM</p>
                   </div>
                 </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Grid - Moved here */}
          <div className="md:col-span-8 lg:col-span-9 grid gap-4 md:grid-cols-2 lg:grid-cols-4 content-start">
          <Card className="bg-gradient-to-br from-card to-card/50 border-sidebar-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$71,025.00</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                <span className="text-emerald-500 flex items-center mr-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" /> +12.5%
                </span>
                from last month
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-card to-card/50 border-sidebar-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">96.2%</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                <span className="text-emerald-500 flex items-center mr-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" /> +2.1%
                </span>
                from last month
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-card to-card/50 border-sidebar-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Requests</CardTitle>
              <Wrench className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                <span className="text-rose-500 flex items-center mr-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" /> +4
                </span>
                since yesterday
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-card to-card/50 border-sidebar-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vacant Units</CardTitle>
              <Building2 className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                <span className="text-emerald-500 flex items-center mr-1">
                  <ArrowDownRight className="h-3 w-3 mr-1" /> -2
                </span>
                from last month
              </p>
            </CardContent>
          </Card>
          
           {/* Charts Row - Moved inside grid to flow naturally */}
           <Card className="col-span-full lg:col-span-4 border-sidebar-border/50">
            <CardHeader>
              <CardTitle>Financial Overview</CardTitle>
              <CardDescription>Revenue vs Expenses</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#94a3b8" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`} 
                  />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
        </div>

        {/* Recent Activity */}
        <Card className="border-sidebar-border/50">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates from across your portfolio</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between border-b border-border/50 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full border",
                      activity.type === "maintenance" && "bg-orange-500/10 border-orange-500/20 text-orange-500",
                      activity.type === "lease" && "bg-blue-500/10 border-blue-500/20 text-blue-500",
                      activity.type === "payment" && "bg-emerald-500/10 border-emerald-500/20 text-emerald-500",
                      activity.type === "violation" && "bg-rose-500/10 border-rose-500/20 text-rose-500",
                    )}>
                      {activity.type === "maintenance" && <Wrench className="h-4 w-4" />}
                      {activity.type === "lease" && <FileText className="h-4 w-4" />}
                      {activity.type === "payment" && <DollarSign className="h-4 w-4" />}
                      {activity.type === "violation" && <AlertCircle className="h-4 w-4" />}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.property}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                    {/* <Badge variant="outline" className="mt-1 text-[10px] h-5">{activity.status}</Badge> */}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
