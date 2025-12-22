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
  Search, Download, DollarSign, Calendar, Building2, TrendingUp, TrendingDown, Users, AlertCircle, CheckCircle
} from "lucide-react";
import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import type { Lease, Property, Unit, LeasePayment } from "@shared/schema";

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Active': return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'Expired': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    case 'Pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

export default function RentRoll() {
  const [searchQuery, setSearchQuery] = useState("");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("Active");
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const { data: leases = [], isLoading: leasesLoading } = useQuery<Lease[]>({
    queryKey: ['/api/leases'],
    queryFn: async () => {
      const res = await fetch('/api/leases', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch leases');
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

  const { data: payments = [] } = useQuery<LeasePayment[]>({
    queryKey: ['/api/lease-payments'],
    queryFn: async () => {
      const res = await fetch('/api/lease-payments', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch payments');
      return res.json();
    }
  });

  const getPropertyName = (propertyId: number) => {
    return properties.find(p => p.id === propertyId)?.name || 'Unknown';
  };

  const getUnitNumber = (unitId: number) => {
    return units.find(u => u.id === unitId)?.number || 'Unknown';
  };

  const formatCurrency = (amount: number | null) => {
    if (amount === null || amount === undefined) return '$0';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString();
  };

  const getDaysUntilExpiry = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getExpiryStatus = (endDate: string) => {
    const days = getDaysUntilExpiry(endDate);
    if (days < 0) return { label: 'Expired', color: 'text-red-500' };
    if (days <= 30) return { label: `${days} days`, color: 'text-orange-500' };
    if (days <= 60) return { label: `${days} days`, color: 'text-yellow-500' };
    return { label: `${days} days`, color: 'text-green-500' };
  };

  const filteredLeases = useMemo(() => {
    return leases.filter(lease => {
      const matchesSearch = lease.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lease.tenantEmail.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesProperty = propertyFilter === "all" || lease.propertyId === parseInt(propertyFilter);
      const matchesStatus = statusFilter === "all" || lease.status === statusFilter;
      return matchesSearch && matchesProperty && matchesStatus;
    });
  }, [leases, searchQuery, propertyFilter, statusFilter]);

  const statistics = useMemo(() => {
    const activeLeases = leases.filter(l => l.status === 'Active');
    const totalMonthlyRent = activeLeases.reduce((sum, l) => sum + (l.monthlyRent || 0), 0);
    const totalSecurityDeposits = activeLeases.reduce((sum, l) => sum + (l.securityDeposit || 0), 0);
    const expiringIn30Days = activeLeases.filter(l => getDaysUntilExpiry(l.endDate) <= 30 && getDaysUntilExpiry(l.endDate) > 0).length;
    const expiredLeases = activeLeases.filter(l => getDaysUntilExpiry(l.endDate) < 0).length;
    const occupiedUnits = new Set(activeLeases.map(l => l.unitId)).size;
    const totalUnits = units.length;
    const occupancyRate = totalUnits > 0 ? (occupiedUnits / totalUnits) * 100 : 0;

    const avgRent = activeLeases.length > 0 
      ? activeLeases.reduce((sum, l) => sum + (l.monthlyRent || 0), 0) / activeLeases.length 
      : 0;

    const rentByProperty: Record<number, number> = {};
    activeLeases.forEach(l => {
      rentByProperty[l.propertyId] = (rentByProperty[l.propertyId] || 0) + (l.monthlyRent || 0);
    });

    return {
      totalMonthlyRent,
      totalSecurityDeposits,
      expiringIn30Days,
      expiredLeases,
      occupiedUnits,
      totalUnits,
      occupancyRate,
      avgRent,
      activeLeaseCount: activeLeases.length,
      rentByProperty
    };
  }, [leases, units]);

  const monthlyPaymentStatus = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);

    const relevantPayments = payments.filter(p => {
      if (!p.dueDate) return false;
      const dueDate = new Date(p.dueDate);
      return dueDate >= monthStart && dueDate <= monthEnd;
    });

    const paid = relevantPayments.filter(p => p.status === 'Paid').reduce((sum, p) => sum + (p.paidAmount || 0), 0);
    const due = relevantPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const outstanding = due - paid;

    return { paid, due, outstanding, paymentCount: relevantPayments.length };
  }, [payments, selectedMonth]);

  const generateMonthOptions = () => {
    const options = [];
    const now = new Date();
    for (let i = -6; i <= 6; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      options.push({ value, label });
    }
    return options;
  };

  const exportToCSV = () => {
    const headers = ['Tenant', 'Email', 'Property', 'Unit', 'Monthly Rent', 'Start Date', 'End Date', 'Status', 'Security Deposit'];
    const rows = filteredLeases.map(l => [
      l.tenantName,
      l.tenantEmail,
      getPropertyName(l.propertyId),
      getUnitNumber(l.unitId),
      l.monthlyRent,
      l.startDate,
      l.endDate,
      l.status,
      l.securityDeposit
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rent-roll-${selectedMonth}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <div className="space-y-6 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Rent Roll</h1>
            <p className="text-sm text-muted-foreground">Overview of rental income and lease status</p>
          </div>
          <div className="flex gap-3">
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-48" data-testid="select-month">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {generateMonthOptions().map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={exportToCSV} data-testid="button-export">
              <Download className="h-4 w-4 mr-2" /> Export CSV
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Monthly Rent</p>
                  <p className="text-2xl font-bold">{formatCurrency(statistics.totalMonthlyRent)}</p>
                  <p className="text-xs text-muted-foreground">{statistics.activeLeaseCount} active leases</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Occupancy Rate</p>
                  <p className="text-2xl font-bold">{statistics.occupancyRate.toFixed(1)}%</p>
                  <p className="text-xs text-muted-foreground">{statistics.occupiedUnits} of {statistics.totalUnits} units</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-blue-500" />
                </div>
              </div>
              <Progress value={statistics.occupancyRate} className="mt-3 h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Expiring Soon</p>
                  <p className="text-2xl font-bold">{statistics.expiringIn30Days}</p>
                  <p className="text-xs text-muted-foreground">Within 30 days</p>
                </div>
                <div className={`h-12 w-12 rounded-full flex items-center justify-center ${statistics.expiringIn30Days > 0 ? 'bg-orange-500/10' : 'bg-green-500/10'}`}>
                  <AlertCircle className={`h-6 w-6 ${statistics.expiringIn30Days > 0 ? 'text-orange-500' : 'text-green-500'}`} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Security Deposits</p>
                  <p className="text-2xl font-bold">{formatCurrency(statistics.totalSecurityDeposits)}</p>
                  <p className="text-xs text-muted-foreground">Held in escrow</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Rent by Property</CardTitle>
              <CardDescription>Monthly rental income breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {properties.map(property => {
                  const rent = statistics.rentByProperty[property.id] || 0;
                  const percentage = statistics.totalMonthlyRent > 0 ? (rent / statistics.totalMonthlyRent) * 100 : 0;
                  return (
                    <div key={property.id} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{property.name}</span>
                        <span>{formatCurrency(rent)}</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
                {properties.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No properties found</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Status</CardTitle>
              <CardDescription>{new Date(selectedMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Collected</span>
                </div>
                <span className="font-medium">{formatCurrency(monthlyPaymentStatus.paid)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                  <span className="text-sm">Outstanding</span>
                </div>
                <span className="font-medium">{formatCurrency(monthlyPaymentStatus.outstanding)}</span>
              </div>
              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total Due</span>
                  <span className="font-bold">{formatCurrency(monthlyPaymentStatus.due)}</span>
                </div>
              </div>
              {monthlyPaymentStatus.due > 0 && (
                <Progress 
                  value={(monthlyPaymentStatus.paid / monthlyPaymentStatus.due) * 100} 
                  className="h-2"
                />
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Lease Details</CardTitle>
                <CardDescription>Complete list of current and historical leases</CardDescription>
              </div>
              <div className="flex gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search tenants..." className="pl-10 w-64" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} data-testid="input-search" />
                </div>
                <Select value={propertyFilter} onValueChange={setPropertyFilter}>
                  <SelectTrigger className="w-40" data-testid="filter-property">
                    <SelectValue placeholder="Property" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Properties</SelectItem>
                    {properties.map(p => (
                      <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32" data-testid="filter-status">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Expired">Expired</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Terminated">Terminated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Property / Unit</TableHead>
                  <TableHead>Monthly Rent</TableHead>
                  <TableHead>Lease Period</TableHead>
                  <TableHead>Expires In</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leasesLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">Loading...</TableCell>
                  </TableRow>
                ) : filteredLeases.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No leases found matching your criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLeases.map(lease => {
                    const expiryStatus = getExpiryStatus(lease.endDate);
                    return (
                      <TableRow key={lease.id} data-testid={`row-lease-${lease.id}`}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{lease.tenantName}</p>
                            <p className="text-sm text-muted-foreground">{lease.tenantEmail}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{getPropertyName(lease.propertyId)}</p>
                            <p className="text-sm text-muted-foreground">Unit {getUnitNumber(lease.unitId)}</p>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium text-lg">{formatCurrency(lease.monthlyRent)}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p>{formatDate(lease.startDate)}</p>
                            <p className="text-muted-foreground">to {formatDate(lease.endDate)}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={expiryStatus.color}>{expiryStatus.label}</span>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(lease.status)}>{lease.status}</Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <TrendingUp className="h-8 w-8 mx-auto text-green-500 mb-2" />
                <p className="text-sm text-muted-foreground">Avg. Monthly Rent</p>
                <p className="text-xl font-bold">{formatCurrency(statistics.avgRent)}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Calendar className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                <p className="text-sm text-muted-foreground">Annual Rent Potential</p>
                <p className="text-xl font-bold">{formatCurrency(statistics.totalMonthlyRent * 12)}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Building2 className="h-8 w-8 mx-auto text-purple-500 mb-2" />
                <p className="text-sm text-muted-foreground">Vacant Units</p>
                <p className="text-xl font-bold">{statistics.totalUnits - statistics.occupiedUnits}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
