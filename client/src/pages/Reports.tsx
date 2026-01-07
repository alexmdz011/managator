import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from "recharts";
import { Building2, DollarSign, Users, Wrench, TrendingUp, TrendingDown, Home, FileText, Download, Calendar } from "lucide-react";
import { format, subMonths, parseISO, isAfter, isBefore, startOfMonth, endOfMonth } from "date-fns";

const COLORS = ["#10b981", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6", "#ec4899"];

interface Property { id: number; name: string; address: string; totalUnits: number; }
interface Unit { id: number; propertyId: number; unitNumber: string; status: string; monthlyRent: number; }
interface Tenant { id: number; firstName: string; lastName: string; unitId: number; status: string; }
interface Lease { id: number; propertyId: number; unitId: number; tenantName: string; monthlyRent: number; status: string; startDate: string; endDate: string; }
interface MaintenanceRequest { id: number; propertyId: number; status: string; priority: string; cost: number | null; date: string; }
interface Payment { id: number; propertyId: number; amount: number; status: string; type: string; paymentDate: string; }
interface Expense { id: number; propertyId: number; amount: number; category: string; date: string; paymentStatus: string; }

export default function Reports() {
  const [selectedProperty, setSelectedProperty] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("12months");

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ["properties"],
    queryFn: async () => {
      const response = await fetch("/api/properties");
      if (!response.ok) throw new Error("Failed to fetch properties");
      return response.json();
    },
  });

  const { data: units = [] } = useQuery<Unit[]>({
    queryKey: ["units"],
    queryFn: async () => {
      const response = await fetch("/api/units");
      if (!response.ok) throw new Error("Failed to fetch units");
      return response.json();
    },
  });

  const { data: tenants = [] } = useQuery<Tenant[]>({
    queryKey: ["tenants"],
    queryFn: async () => {
      const response = await fetch("/api/tenants");
      if (!response.ok) throw new Error("Failed to fetch tenants");
      return response.json();
    },
  });

  const { data: leases = [] } = useQuery<Lease[]>({
    queryKey: ["leases"],
    queryFn: async () => {
      const response = await fetch("/api/leases");
      if (!response.ok) throw new Error("Failed to fetch leases");
      return response.json();
    },
  });

  const { data: maintenanceRequests = [] } = useQuery<MaintenanceRequest[]>({
    queryKey: ["maintenance"],
    queryFn: async () => {
      const response = await fetch("/api/maintenance");
      if (!response.ok) throw new Error("Failed to fetch maintenance");
      return response.json();
    },
  });

  const { data: payments = [] } = useQuery<Payment[]>({
    queryKey: ["payments"],
    queryFn: async () => {
      const response = await fetch("/api/payments");
      if (!response.ok) throw new Error("Failed to fetch payments");
      return response.json();
    },
  });

  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ["expenses"],
    queryFn: async () => {
      const response = await fetch("/api/expenses");
      if (!response.ok) throw new Error("Failed to fetch expenses");
      return response.json();
    },
  });

  const filteredData = useMemo(() => {
    const propertyFilter = selectedProperty === "all" ? null : parseInt(selectedProperty);
    
    return {
      units: propertyFilter ? units.filter(u => u.propertyId === propertyFilter) : units,
      leases: propertyFilter ? leases.filter(l => l.propertyId === propertyFilter) : leases,
      maintenance: propertyFilter ? maintenanceRequests.filter(m => m.propertyId === propertyFilter) : maintenanceRequests,
      payments: propertyFilter ? payments.filter(p => p.propertyId === propertyFilter) : payments,
      expenses: propertyFilter ? expenses.filter(e => e.propertyId === propertyFilter) : expenses,
    };
  }, [selectedProperty, units, leases, maintenanceRequests, payments, expenses]);

  const summaryStats = useMemo(() => {
    const totalUnits = filteredData.units.length;
    const occupiedUnits = filteredData.units.filter(u => u.status === "Occupied").length;
    const vacantUnits = filteredData.units.filter(u => u.status === "Vacant" || u.status === "Available").length;
    const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;
    
    const activeLeases = filteredData.leases.filter(l => l.status === "Active");
    const monthlyRentPotential = activeLeases.reduce((sum, l) => sum + (l.monthlyRent || 0), 0);
    
    const totalPayments = filteredData.payments.filter(p => p.status === "Completed").reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalExpenses = filteredData.expenses.filter(e => e.paymentStatus === "Paid").reduce((sum, e) => sum + (e.amount || 0), 0);
    
    const openMaintenanceRequests = filteredData.maintenance.filter(m => m.status !== "Completed" && m.status !== "Closed").length;
    const maintenanceCosts = filteredData.maintenance.filter(m => m.cost).reduce((sum, m) => sum + (m.cost || 0), 0);

    return {
      totalUnits,
      occupiedUnits,
      vacantUnits,
      occupancyRate,
      monthlyRentPotential,
      totalPayments,
      totalExpenses,
      netIncome: totalPayments - totalExpenses,
      openMaintenanceRequests,
      maintenanceCosts,
    };
  }, [filteredData]);

  const occupancyChartData = useMemo(() => {
    return [
      { name: "Occupied", value: summaryStats.occupiedUnits, color: "#10b981" },
      { name: "Vacant", value: summaryStats.vacantUnits, color: "#f59e0b" },
    ].filter(d => d.value > 0);
  }, [summaryStats]);

  const maintenanceByStatus = useMemo(() => {
    const statusCounts: Record<string, number> = {};
    filteredData.maintenance.forEach(m => {
      statusCounts[m.status] = (statusCounts[m.status] || 0) + 1;
    });
    return Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
  }, [filteredData.maintenance]);

  const maintenanceByPriority = useMemo(() => {
    const priorityCounts: Record<string, number> = {};
    filteredData.maintenance.forEach(m => {
      priorityCounts[m.priority] = (priorityCounts[m.priority] || 0) + 1;
    });
    return Object.entries(priorityCounts).map(([priority, count]) => ({ priority, count }));
  }, [filteredData.maintenance]);

  const expensesByCategory = useMemo(() => {
    const categorySums: Record<string, number> = {};
    filteredData.expenses.forEach(e => {
      categorySums[e.category] = (categorySums[e.category] || 0) + (e.amount || 0);
    });
    return Object.entries(categorySums).map(([category, amount]) => ({ category, amount: amount / 100 }));
  }, [filteredData.expenses]);

  const rentRollData = useMemo(() => {
    return filteredData.leases
      .filter(l => l.status === "Active")
      .map(lease => {
        const property = properties.find(p => p.id === lease.propertyId);
        const unit = units.find(u => u.id === lease.unitId);
        return {
          id: lease.id,
          property: property?.name || "Unknown",
          unit: unit?.unitNumber || "Unknown",
          tenant: lease.tenantName,
          monthlyRent: lease.monthlyRent,
          leaseEnd: lease.endDate,
        };
      });
  }, [filteredData.leases, properties, units]);

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(cents / 100);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
            <p className="text-muted-foreground text-sm">Analyze your property portfolio performance</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={selectedProperty} onValueChange={setSelectedProperty}>
              <SelectTrigger className="w-[200px]" data-testid="select-property-filter">
                <Building2 className="h-4 w-4 mr-2" />
                <SelectValue placeholder="All Properties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Properties</SelectItem>
                {properties.map(p => (
                  <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
              <Home className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summaryStats.occupancyRate}%</div>
              <p className="text-xs text-muted-foreground">
                {summaryStats.occupiedUnits} of {summaryStats.totalUnits} units occupied
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Rent Potential</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(summaryStats.monthlyRentPotential)}</div>
              <p className="text-xs text-muted-foreground">
                From {filteredData.leases.filter(l => l.status === "Active").length} active leases
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Income</CardTitle>
              {summaryStats.netIncome >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${summaryStats.netIncome >= 0 ? "text-green-600" : "text-red-600"}`}>
                {formatCurrency(summaryStats.netIncome)}
              </div>
              <p className="text-xs text-muted-foreground">
                Revenue: {formatCurrency(summaryStats.totalPayments)} | Expenses: {formatCurrency(summaryStats.totalExpenses)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Maintenance</CardTitle>
              <Wrench className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summaryStats.openMaintenanceRequests}</div>
              <p className="text-xs text-muted-foreground">
                Total maintenance costs: {formatCurrency(summaryStats.maintenanceCosts)}
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="rent-roll" data-testid="tab-rent-roll">Rent Roll</TabsTrigger>
            <TabsTrigger value="maintenance" data-testid="tab-maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="financials" data-testid="tab-financials">Financials</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Occupancy Overview</CardTitle>
                  <CardDescription>Current unit occupancy status</CardDescription>
                </CardHeader>
                <CardContent>
                  {occupancyChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={occupancyChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {occupancyChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                      No unit data available
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Expenses by Category</CardTitle>
                  <CardDescription>Breakdown of expenses</CardDescription>
                </CardHeader>
                <CardContent>
                  {expensesByCategory.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={expensesByCategory} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" tickFormatter={(v) => `$${v}`} />
                        <YAxis type="category" dataKey="category" width={100} tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, "Amount"]} />
                        <Bar dataKey="amount" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                      No expense data available
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="rent-roll" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Rent Roll</CardTitle>
                <CardDescription>Active leases and monthly rent breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                {rentRollData.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Property</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Tenant</TableHead>
                        <TableHead className="text-right">Monthly Rent</TableHead>
                        <TableHead>Lease End</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rentRollData.map((row) => (
                        <TableRow key={row.id} data-testid={`row-rent-roll-${row.id}`}>
                          <TableCell className="font-medium">{row.property}</TableCell>
                          <TableCell>{row.unit}</TableCell>
                          <TableCell>{row.tenant}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.monthlyRent)}</TableCell>
                          <TableCell>
                            {row.leaseEnd ? format(new Date(row.leaseEnd), "MMM d, yyyy") : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-muted/50 font-medium">
                        <TableCell colSpan={3}>Total</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(rentRollData.reduce((sum, r) => sum + r.monthlyRent, 0))}
                        </TableCell>
                        <TableCell></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No active leases found
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Requests by Status</CardTitle>
                  <CardDescription>Current maintenance request distribution</CardDescription>
                </CardHeader>
                <CardContent>
                  {maintenanceByStatus.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={maintenanceByStatus}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                      No maintenance data available
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Requests by Priority</CardTitle>
                  <CardDescription>Priority breakdown of requests</CardDescription>
                </CardHeader>
                <CardContent>
                  {maintenanceByPriority.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={maintenanceByPriority}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="count"
                          nameKey="priority"
                          label={({ priority, count }) => `${priority}: ${count}`}
                        >
                          {maintenanceByPriority.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                      No maintenance data available
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="financials" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(summaryStats.totalPayments)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{formatCurrency(summaryStats.totalExpenses)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Net Operating Income</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${summaryStats.netIncome >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {formatCurrency(summaryStats.netIncome)}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Expense Breakdown</CardTitle>
                <CardDescription>Expenses by category</CardDescription>
              </CardHeader>
              <CardContent>
                {expensesByCategory.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">% of Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {expensesByCategory.map((row, index) => {
                        const total = expensesByCategory.reduce((sum, e) => sum + e.amount, 0);
                        const percentage = total > 0 ? ((row.amount / total) * 100).toFixed(1) : 0;
                        return (
                          <TableRow key={row.category} data-testid={`row-expense-${index}`}>
                            <TableCell className="font-medium">{row.category}</TableCell>
                            <TableCell className="text-right">${row.amount.toFixed(2)}</TableCell>
                            <TableCell className="text-right">{percentage}%</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No expense data available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
