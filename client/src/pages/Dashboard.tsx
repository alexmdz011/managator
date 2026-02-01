import Layout from "@/components/layout/Layout";
import { 
  Wrench,
  FileText,
  MessageSquare,
  AlertCircle,
  ArrowRight,
  Building2,
  Users,
  DollarSign,
  Calendar,
  CheckSquare,
  Clock,
  MapPin,
  User,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Home,
  AlertTriangle,
  Phone,
  Mail,
  Eye,
  UserMinus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useMaintenanceRequests, useProperties, useUnits, useTenants } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Application, Termination, Complaint, Showing, Task, Payment, Expense } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: maintenance = [] } = useMaintenanceRequests();
  const { data: properties = [] } = useProperties();
  const { data: units = [] } = useUnits();
  const { data: tenants = [] } = useTenants();

  const [showingsDate, setShowingsDate] = useState(new Date().toISOString().split('T')[0]);
  const [tasksDate, setTasksDate] = useState(new Date().toISOString().split('T')[0]);
  const [financialTab, setFinancialTab] = useState<'recent' | 'expenses' | 'overdue'>('recent');

  const { data: applications = [] } = useQuery<Application[]>({
    queryKey: ['/api/applications'],
    queryFn: async () => {
      const res = await fetch('/api/applications', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: terminations = [] } = useQuery<Termination[]>({
    queryKey: ['/api/terminations'],
    queryFn: async () => {
      const res = await fetch('/api/terminations', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: complaints = [] } = useQuery<Complaint[]>({
    queryKey: ['/api/complaints'],
    queryFn: async () => {
      const res = await fetch('/api/complaints', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: showings = [] } = useQuery<Showing[]>({
    queryKey: ['/api/showings'],
    queryFn: async () => {
      const res = await fetch('/api/showings', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ['/api/tasks'],
    queryFn: async () => {
      const res = await fetch('/api/tasks', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: payments = [] } = useQuery<Payment[]>({
    queryKey: ['/api/payments'],
    queryFn: async () => {
      const res = await fetch('/api/payments', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ['/api/expenses'],
    queryFn: async () => {
      const res = await fetch('/api/expenses', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const recentPayments = useMemo(() => 
    payments.slice().sort((a, b) => 
      new Date(b.paidDate || b.createdAt || '').getTime() - new Date(a.paidDate || a.createdAt || '').getTime()
    ).slice(0, 5),
    [payments]
  );

  const overduePayments = useMemo(() => 
    payments.filter(p => p.status === 'Overdue' || p.status === 'overdue'),
    [payments]
  );

  const recentExpenses = useMemo(() => 
    expenses.slice().sort((a, b) => 
      new Date(b.date || b.createdAt || '').getTime() - new Date(a.date || a.createdAt || '').getTime()
    ).slice(0, 5),
    [expenses]
  );

  const urgentMaintenance = useMemo(() => 
    maintenance.filter(m => m.status === 'Pending' || m.status === 'New'),
    [maintenance]
  );

  const pendingApplications = useMemo(() => 
    applications.filter(a => a.status === 'Submitted' || a.status === 'Under Review'),
    [applications]
  );

  const pendingTerminations = useMemo(() => 
    terminations.filter(t => t.status === 'Pending' || t.status === 'Submitted'),
    [terminations]
  );

  const openComplaints = useMemo(() => 
    complaints.filter(c => c.status === 'New' || c.status === 'In Progress'),
    [complaints]
  );

  const occupiedUnits = units.filter(u => u.status === 'Occupied').length;
  const totalUnits = units.length;
  const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

  const activeProperties = properties.filter(p => p.status === 'Active').length;
  const activeTenants = tenants.filter(t => t.status === 'Active').length;

  const getPropertyName = (propertyId: number) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || 'Property';
  };

  const filteredShowings = useMemo(() => {
    return showings.filter(s => {
      const showingDate = s.scheduledDate?.split('T')[0];
      return showingDate === showingsDate;
    });
  }, [showings, showingsDate]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (!t.dueDate) return false;
      const taskDate = t.dueDate.split('T')[0];
      return taskDate === tasksDate && t.status !== 'Completed';
    });
  }, [tasks, tasksDate]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (dateStr === today.toISOString().split('T')[0]) return 'Today';
    if (dateStr === tomorrow.toISOString().split('T')[0]) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const changeDate = (current: string, delta: number) => {
    const date = new Date(current);
    date.setDate(date.getDate() + delta);
    return date.toISOString().split('T')[0];
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'Low': return 'bg-green-500/10 text-green-500 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'Pending': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'Cancelled': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="heading-dashboard">
            {getGreeting()}, {user?.firstName || 'there'}
          </h1>
          <p className="text-muted-foreground mt-1">Here's your property management overview.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                New Maintenance Requests
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {maintenance.filter(m => m.status === 'New').length === 0 ? (
                <p className="text-sm text-muted-foreground">No new requests</p>
              ) : (
                <div className="space-y-2">
                  {maintenance.filter(m => m.status === 'New').slice(0, 1).map(m => (
                    <Link key={m.id} href={`/manager/maintenance?action=view&id=${m.id}`}>
                      <div className="p-2 bg-muted/50 hover:bg-muted transition-colors cursor-pointer" data-testid={`maintenance-preview-${m.id}`}>
                        <p className="text-sm font-medium truncate">{m.title || m.description}</p>
                        <p className="text-xs text-muted-foreground">{m.priority}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/maintenance">
                <Button variant="ghost" size="sm" className="w-full text-xs" data-testid="view-all-maintenance">
                  View all <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4" />
                New Applications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {applications.filter(a => a.status === 'New').length === 0 ? (
                <p className="text-sm text-muted-foreground">No new applications</p>
              ) : (
                <div className="space-y-2">
                  {applications.filter(a => a.status === 'New').slice(0, 1).map(a => (
                    <Link key={a.id} href={`/manager/applications?action=view&id=${a.id}`}>
                      <div className="p-2 bg-muted/50 hover:bg-muted transition-colors cursor-pointer" data-testid={`application-preview-${a.id}`}>
                        <p className="text-sm font-medium truncate">{a.applicantName}</p>
                        <p className="text-xs text-muted-foreground">{a.propertyId ? 'Property assigned' : 'No property'}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/applications">
                <Button variant="ghost" size="sm" className="w-full text-xs" data-testid="view-all-applications">
                  View all <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                New Complaints
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {complaints.filter(c => c.status === 'New').length === 0 ? (
                <p className="text-sm text-muted-foreground">No new complaints</p>
              ) : (
                <div className="space-y-2">
                  {complaints.filter(c => c.status === 'New').slice(0, 1).map(c => (
                    <Link key={c.id} href={`/manager/complaints?action=view&id=${c.id}`}>
                      <div className="p-2 bg-muted/50 hover:bg-muted transition-colors cursor-pointer" data-testid={`complaint-preview-${c.id}`}>
                        <p className="text-sm font-medium truncate">{c.category}</p>
                        <p className="text-xs text-muted-foreground">{c.priority}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/complaints">
                <Button variant="ghost" size="sm" className="w-full text-xs" data-testid="view-all-complaints">
                  View all <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <UserMinus className="h-4 w-4" />
                New Terminations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {terminations.filter(t => t.status === 'Pending').length === 0 ? (
                <p className="text-sm text-muted-foreground">No new terminations</p>
              ) : (
                <div className="space-y-2">
                  {terminations.filter(t => t.status === 'Pending').slice(0, 1).map(t => (
                    <Link key={t.id} href={`/manager/terminations?action=view&id=${t.id}`}>
                      <div className="p-2 bg-muted/50 hover:bg-muted transition-colors cursor-pointer" data-testid={`termination-preview-${t.id}`}>
                        <p className="text-sm font-medium truncate">{t.tenantName}</p>
                        <p className="text-xs text-muted-foreground">{t.reason}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/terminations">
                <Button variant="ghost" size="sm" className="w-full text-xs" data-testid="view-all-terminations">
                  View all <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gradient-to-br from-blue-500/5 to-indigo-500/5 border-blue-500/20">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Showings Coordinator</CardTitle>
                    <p className="text-xs text-muted-foreground">{formatDate(showingsDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => setShowingsDate(changeDate(showingsDate, -1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Input
                    type="date"
                    value={showingsDate}
                    onChange={(e) => setShowingsDate(e.target.value)}
                    className="w-[130px] h-8 text-xs cursor-pointer"
                  />
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => setShowingsDate(changeDate(showingsDate, 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredShowings.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No showings scheduled</p>
                  <Link href="/manager/showings?action=create">
                    <Button variant="outline" size="sm" className="mt-3">
                      Schedule Showing
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredShowings.slice(0, 4).map((showing) => (
                    <div key={showing.id} className="flex items-center gap-3 p-3 bg-background/50 hover:bg-background transition-colors group">
                      <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                        <Clock className="h-5 w-5 text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">{showing.prospectName}</p>
                          <Badge variant="outline" className={getStatusColor(showing.status || 'Scheduled')}>
                            {showing.status || 'Scheduled'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {showing.scheduledTime || 'TBD'}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {getPropertyName(showing.propertyId)}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {filteredShowings.length > 4 && (
                    <Link href="/manager/showings">
                      <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-foreground">
                        View all {filteredShowings.length} showings <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500/5 to-teal-500/5 border-emerald-500/20">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <CheckSquare className="h-5 w-5 text-emerald-500" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Today's Tasks</CardTitle>
                    <p className="text-xs text-muted-foreground">{formatDate(tasksDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => setTasksDate(changeDate(tasksDate, -1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Input
                    type="date"
                    value={tasksDate}
                    onChange={(e) => setTasksDate(e.target.value)}
                    className="w-[130px] h-8 text-xs cursor-pointer"
                  />
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => setTasksDate(changeDate(tasksDate, 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredTasks.length === 0 ? (
                <div className="text-center py-8">
                  <CheckSquare className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No tasks due</p>
                  <Link href="/manager/tasks?action=create">
                    <Button variant="outline" size="sm" className="mt-3">
                      Add Task
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredTasks.slice(0, 5).map((task) => (
                    <div key={task.id} className="flex items-center gap-3 p-3 bg-background/50 hover:bg-background transition-colors group">
                      <div className={`h-2 w-2 rounded-full flex-shrink-0 ${
                        task.priority === 'High' ? 'bg-red-500' : 
                        task.priority === 'Medium' ? 'bg-amber-500' : 'bg-green-500'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{task.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{task.description || 'No description'}</p>
                      </div>
                      <Badge variant="outline" className={getPriorityColor(task.priority || 'Medium')}>
                        {task.priority || 'Medium'}
                      </Badge>
                    </div>
                  ))}
                  {filteredTasks.length > 5 && (
                    <Link href="/manager/tasks">
                      <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-foreground">
                        View all {filteredTasks.length} tasks <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="pt-6">
            <Tabs value={financialTab} onValueChange={(v) => setFinancialTab(v as 'recent' | 'expenses' | 'overdue')}>
              <TabsList className="mb-4">
                <TabsTrigger value="recent" data-testid="tab-recent-payments">Recent Payments</TabsTrigger>
                <TabsTrigger value="expenses" data-testid="tab-expenses">Recent Expenses</TabsTrigger>
                <TabsTrigger value="overdue" data-testid="tab-overdue-payments">Overdue</TabsTrigger>
              </TabsList>
              
              <TabsContent value="recent">
                {recentPayments.length === 0 ? (
                  <div className="text-center py-6">
                    <DollarSign className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No recent payments</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {recentPayments.map(payment => (
                      <Link key={payment.id} href="/manager/payments">
                        <div className="flex items-center justify-between p-3 bg-muted/50 hover:bg-muted transition-colors" data-testid={`payment-${payment.id}`}>
                          <div>
                            <p className="text-sm font-medium">{payment.description || payment.type}</p>
                            <p className="text-xs text-muted-foreground">
                              {payment.paidDate ? new Date(payment.paidDate).toLocaleDateString() : 'No date'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-green-600">
                              ${((payment.amount || 0) / 100).toFixed(2)}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {payment.status}
                            </Badge>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                <Link href="/manager/payments">
                  <Button variant="ghost" size="sm" className="w-full mt-3 text-xs">
                    View all payments <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
              </TabsContent>
              
              <TabsContent value="expenses">
                {recentExpenses.length === 0 ? (
                  <div className="text-center py-6">
                    <DollarSign className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No recent expenses</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {recentExpenses.map(expense => (
                      <Link key={expense.id} href="/manager/expenses">
                        <div className="flex items-center justify-between p-3 bg-muted/50 hover:bg-muted transition-colors" data-testid={`expense-${expense.id}`}>
                          <div>
                            <p className="text-sm font-medium">{expense.description || expense.category}</p>
                            <p className="text-xs text-muted-foreground">
                              {expense.date ? new Date(expense.date).toLocaleDateString() : 'No date'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-orange-600">
                              ${((expense.amount || 0) / 100).toFixed(2)}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {expense.category}
                            </Badge>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                <Link href="/manager/expenses">
                  <Button variant="ghost" size="sm" className="w-full mt-3 text-xs">
                    View all expenses <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
              </TabsContent>
              
              <TabsContent value="overdue">
                {overduePayments.length === 0 ? (
                  <div className="text-center py-6">
                    <CheckSquare className="h-10 w-10 text-green-500/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No overdue payments</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {overduePayments.slice(0, 5).map(payment => (
                      <Link key={payment.id} href="/manager/payments">
                        <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/30 transition-colors" data-testid={`overdue-payment-${payment.id}`}>
                          <div>
                            <p className="text-sm font-medium">{payment.description || payment.type}</p>
                            <p className="text-xs text-muted-foreground">
                              Due: {payment.dueDate ? new Date(payment.dueDate).toLocaleDateString() : 'No date'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-red-600">
                              ${((payment.amount || 0) / 100).toFixed(2)}
                            </p>
                            <Badge variant="destructive" className="text-xs">
                              Overdue
                            </Badge>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                <Link href="/manager/payments?status=overdue">
                  <Button variant="ghost" size="sm" className="w-full mt-3 text-xs">
                    View all overdue <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Link href="/manager/maintenance?action=create">
                <Button variant="outline" size="sm">
                  <Wrench className="h-3.5 w-3.5 mr-1.5" />
                  New Request
                </Button>
              </Link>
              <Link href="/manager/showings?action=create">
                <Button variant="outline" size="sm">
                  <Calendar className="h-3.5 w-3.5 mr-1.5" />
                  Schedule Showing
                </Button>
              </Link>
              <Link href="/manager/tasks?action=create">
                <Button variant="outline" size="sm">
                  <CheckSquare className="h-3.5 w-3.5 mr-1.5" />
                  Add Task
                </Button>
              </Link>
              <Link href="/manager/announcements?action=create">
                <Button variant="outline" size="sm">
                  <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                  Post Announcement
                </Button>
              </Link>
              <Link href="/manager/leases?action=create">
                <Button variant="outline" size="sm">
                  <FileText className="h-3.5 w-3.5 mr-1.5" />
                  Create Lease
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
