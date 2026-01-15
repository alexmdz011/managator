import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faWrench,
  faFileLines,
  faCommentDots,
  faCalendar,
  faDollarSign,
  faArrowRight,
  faBuilding,
  faUsers,
  faCircleExclamation,
  faClock,
  faArrowTrendUp
} from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/components/ui/button";
import { useMemo } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useMaintenanceRequests } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Application, Termination, Complaint, Showing, Task, Lease, Property, Unit } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: maintenance = [] } = useMaintenanceRequests();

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

  const { data: leases = [] } = useQuery<Lease[]>({
    queryKey: ['/api/leases'],
    queryFn: async () => {
      const res = await fetch('/api/leases', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ['properties'],
    queryFn: async () => {
      const res = await fetch('/api/properties', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: units = [] } = useQuery<Unit[]>({
    queryKey: ['units'],
    queryFn: async () => {
      const res = await fetch('/api/units', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const urgentMaintenance = useMemo(() => 
    maintenance.filter(m => m.status === 'Pending' || m.status === 'New'),
    [maintenance]
  );

  const pendingApplications = useMemo(() => 
    applications.filter(a => a.status === 'Submitted' || a.status === 'Under Review'),
    [applications]
  );

  const pendingTerminations = useMemo(() => 
    terminations.filter(t => t.status === 'Pending' || t.status === 'Under Review'),
    [terminations]
  );

  const openComplaints = useMemo(() => 
    complaints.filter(c => c.status === 'New' || c.status === 'In Progress'),
    [complaints]
  );

  const upcomingShowings = useMemo(() => {
    const today = new Date();
    return showings.filter(s => {
      if (!s.scheduledDate || s.status === 'Cancelled') return false;
      return new Date(s.scheduledDate) >= today;
    }).slice(0, 3);
  }, [showings]);

  const pendingTasks = useMemo(() => 
    tasks.filter(t => t.status !== 'Completed').slice(0, 3),
    [tasks]
  );

  const stats = useMemo(() => {
    const activeLeases = leases.filter(l => l.status === 'Active');
    const totalRent = activeLeases.reduce((sum, l) => sum + (l.monthlyRent || 0), 0);
    const occupiedUnits = units.filter(u => u.status === 'Occupied').length;
    const totalUnits = units.length;
    const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;
    
    return { 
      properties: properties.length,
      totalUnits,
      occupiedUnits,
      occupancyRate,
      activeLeases: activeLeases.length, 
      totalRent
    };
  }, [leases, properties, units]);

  const attentionItems = useMemo(() => {
    const items: { id: string; type: string; title: string; subtitle: string; priority: string; href: string }[] = [];
    
    urgentMaintenance.slice(0, 3).forEach(m => {
      items.push({
        id: `maintenance-${m.id}`,
        type: 'Maintenance',
        title: m.title,
        subtitle: `${m.property} • ${m.unit}`,
        priority: m.priority === 'Urgent' || m.priority === 'Emergency' ? 'high' : 'normal',
        href: '/manager/maintenance'
      });
    });
    
    pendingApplications.slice(0, 2).forEach(a => {
      items.push({
        id: `application-${a.id}`,
        type: 'Application',
        title: a.applicantName || 'New Application',
        subtitle: a.applicantEmail || '',
        priority: 'normal',
        href: '/manager/applications'
      });
    });
    
    openComplaints.filter(c => c.priority === 'High').slice(0, 2).forEach(c => {
      items.push({
        id: `complaint-${c.id}`,
        type: 'Complaint',
        title: c.category || 'Complaint',
        subtitle: c.description?.slice(0, 50) || '',
        priority: 'high',
        href: '/manager/complaints'
      });
    });
    
    pendingTerminations.slice(0, 2).forEach(t => {
      items.push({
        id: `termination-${t.id}`,
        type: 'Termination',
        title: t.reason || 'Lease Termination',
        subtitle: t.effectiveDate ? `Effective: ${new Date(t.effectiveDate).toLocaleDateString()}` : '',
        priority: 'high',
        href: '/manager/terminations'
      });
    });
    
    return items.slice(0, 6);
  }, [urgentMaintenance, pendingApplications, openComplaints, pendingTerminations]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight" data-testid="heading-dashboard">
            {getGreeting()}, {user?.firstName || 'there'}
          </h1>
          <p className="text-muted-foreground">Here's an overview of your properties today.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-background to-muted/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <FontAwesomeIcon icon={faBuilding} className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.properties}</p>
                  <p className="text-xs text-muted-foreground">Properties</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-background to-muted/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <FontAwesomeIcon icon={faUsers} className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.activeLeases}</p>
                  <p className="text-xs text-muted-foreground">Active Leases</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-background to-muted/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/10">
                  <FontAwesomeIcon icon={faArrowTrendUp} className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.occupancyRate}%</p>
                  <p className="text-xs text-muted-foreground">Occupancy</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-background to-muted/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <FontAwesomeIcon icon={faDollarSign} className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{formatCurrency(stats.totalRent)}</p>
                  <p className="text-xs text-muted-foreground">Monthly Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium">Needs Attention</h2>
                <span className="text-sm text-muted-foreground">
                  {urgentMaintenance.length + pendingApplications.length + openComplaints.length + pendingTerminations.length} items
                </span>
              </div>
              
              {attentionItems.length === 0 ? (
                <Card className="border-0 shadow-sm">
                  <CardContent className="py-12 text-center">
                    <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                      <FontAwesomeIcon icon={faCircleExclamation} className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">All caught up! No urgent items.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2">
                  {attentionItems.map(item => (
                    <Link key={item.id} href={item.href}>
                      <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="py-4">
                          <div className="flex items-center gap-4">
                            <div className={`w-1 h-10 rounded-full ${item.priority === 'high' ? 'bg-red-500' : 'bg-blue-500'}`} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{item.type}</span>
                              </div>
                              <p className="font-medium truncate">{item.title}</p>
                              <p className="text-sm text-muted-foreground truncate">{item.subtitle}</p>
                            </div>
                            <FontAwesomeIcon icon={faArrowRight} className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-4 gap-3 mt-4">
                <Link href="/manager/maintenance">
                  <Button variant="outline" size="sm" className="w-full justify-start gap-2 h-auto py-3">
                    <FontAwesomeIcon icon={faWrench} className="h-4 w-4 text-orange-500" />
                    <span className="text-left">
                      <span className="block font-medium">{urgentMaintenance.length}</span>
                      <span className="text-xs text-muted-foreground">Maintenance</span>
                    </span>
                  </Button>
                </Link>
                <Link href="/manager/applications">
                  <Button variant="outline" size="sm" className="w-full justify-start gap-2 h-auto py-3">
                    <FontAwesomeIcon icon={faFileLines} className="h-4 w-4 text-blue-500" />
                    <span className="text-left">
                      <span className="block font-medium">{pendingApplications.length}</span>
                      <span className="text-xs text-muted-foreground">Applications</span>
                    </span>
                  </Button>
                </Link>
                <Link href="/manager/complaints">
                  <Button variant="outline" size="sm" className="w-full justify-start gap-2 h-auto py-3">
                    <FontAwesomeIcon icon={faCommentDots} className="h-4 w-4 text-purple-500" />
                    <span className="text-left">
                      <span className="block font-medium">{openComplaints.length}</span>
                      <span className="text-xs text-muted-foreground">Complaints</span>
                    </span>
                  </Button>
                </Link>
                <Link href="/manager/terminations">
                  <Button variant="outline" size="sm" className="w-full justify-start gap-2 h-auto py-3">
                    <FontAwesomeIcon icon={faCircleExclamation} className="h-4 w-4 text-red-500" />
                    <span className="text-left">
                      <span className="block font-medium">{pendingTerminations.length}</span>
                      <span className="text-xs text-muted-foreground">Terminations</span>
                    </span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium">Upcoming</h2>
                <Link href="/manager/showings">
                  <Button variant="ghost" size="sm" className="text-xs">View all</Button>
                </Link>
              </div>
              
              <Card className="border-0 shadow-sm">
                <CardContent className="py-4">
                  {upcomingShowings.length === 0 && pendingTasks.length === 0 ? (
                    <div className="py-6 text-center">
                      <FontAwesomeIcon icon={faCalendar} className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No upcoming events</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {upcomingShowings.map(showing => (
                        <Link key={showing.id} href="/manager/showings">
                          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`showing-${showing.id}`}>
                            <div className="p-2 rounded-lg bg-green-500/10">
                              <FontAwesomeIcon icon={faCalendar} className="h-4 w-4 text-green-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{showing.prospectName}</p>
                              <p className="text-xs text-muted-foreground">
                                {showing.scheduledDate && new Date(showing.scheduledDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                {showing.scheduledTime && ` at ${showing.scheduledTime}`}
                              </p>
                            </div>
                          </div>
                        </Link>
                      ))}
                      
                      {pendingTasks.map(task => (
                        <Link key={task.id} href="/manager/tasks">
                          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`task-${task.id}`}>
                            <div className="p-2 rounded-lg bg-amber-500/10">
                              <FontAwesomeIcon icon={faClock} className="h-4 w-4 text-amber-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{task.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No due date'}
                              </p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div>
              <h2 className="text-lg font-medium mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/manager/maintenance">
                  <Button variant="outline" className="w-full h-auto py-4 flex-col gap-1">
                    <FontAwesomeIcon icon={faWrench} className="h-5 w-5" />
                    <span className="text-xs">New Work Order</span>
                  </Button>
                </Link>
                <Link href="/manager/leases">
                  <Button variant="outline" className="w-full h-auto py-4 flex-col gap-1">
                    <FontAwesomeIcon icon={faFileLines} className="h-5 w-5" />
                    <span className="text-xs">Create Lease</span>
                  </Button>
                </Link>
                <Link href="/manager/payments">
                  <Button variant="outline" className="w-full h-auto py-4 flex-col gap-1">
                    <FontAwesomeIcon icon={faDollarSign} className="h-5 w-5" />
                    <span className="text-xs">Record Payment</span>
                  </Button>
                </Link>
                <Link href="/manager/showings">
                  <Button variant="outline" className="w-full h-auto py-4 flex-col gap-1">
                    <FontAwesomeIcon icon={faCalendar} className="h-5 w-5" />
                    <span className="text-xs">Schedule Showing</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
