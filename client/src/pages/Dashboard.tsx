import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Wrench,
  FileText,
  FileX,
  MessageSquare,
  Waves,
  Calendar,
  CheckSquare,
  DollarSign,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { DatePicker } from "@/components/ui/date-picker";
import { useMaintenanceRequests } from "@/lib/api";
import type { Application, Termination, Complaint, Showing, Task, Lease } from "@shared/schema";

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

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

  const newMaintenance = useMemo(() => 
    maintenance.filter(m => m.status === 'Pending' || m.status === 'New').slice(0, 5),
    [maintenance]
  );

  const newApplications = useMemo(() => 
    applications.filter(a => a.status === 'Submitted' || a.status === 'Under Review').slice(0, 5),
    [applications]
  );

  const newTerminations = useMemo(() => 
    terminations.filter(t => t.status === 'Pending' || t.status === 'Under Review').slice(0, 5),
    [terminations]
  );

  const newComplaints = useMemo(() => 
    complaints.filter(c => c.status === 'New' || c.status === 'In Progress').slice(0, 5),
    [complaints]
  );

  const showingsForDate = useMemo(() => {
    return showings.filter(s => {
      if (!s.scheduledDate || s.status === 'Cancelled') return false;
      const showingDate = s.scheduledDate.split('T')[0];
      return showingDate === selectedDate;
    }).slice(0, 5);
  }, [showings, selectedDate]);

  const tasksDueToday = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return tasks.filter(t => t.dueDate === today && t.status !== 'Completed').slice(0, 5);
  }, [tasks]);

  const rentRollStats = useMemo(() => {
    const activeLeases = leases.filter(l => l.status === 'Active');
    const totalRent = activeLeases.reduce((sum, l) => sum + (l.monthlyRent || 0), 0);
    const expiringIn30Days = activeLeases.filter(l => {
      if (!l.endDate) return false;
      const end = new Date(l.endDate);
      const now = new Date();
      const diff = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diff > 0 && diff <= 30;
    }).length;
    return { activeLeases: activeLeases.length, totalRent, expiringIn30Days };
  }, [leases]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="heading-dashboard">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Welcome back. Here's what needs your attention.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Wrench className="h-4 w-4 text-orange-500" />
                New Maintenance Requests
              </CardTitle>
              <Badge variant="secondary">{newMaintenance.length}</Badge>
            </CardHeader>
            <CardContent>
              {newMaintenance.length === 0 ? (
                <p className="text-sm text-muted-foreground">No new requests</p>
              ) : (
                <div className="space-y-3">
                  {newMaintenance.map(req => (
                    <Link key={req.id} href="/manager/maintenance" className="block">
                      <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`maintenance-${req.id}`}>
                        <div>
                          <p className="text-sm font-medium">{req.title}</p>
                          <p className="text-xs text-muted-foreground">{req.property} • {req.unit}</p>
                        </div>
                        <Badge className="text-xs" variant={req.priority === 'Urgent' ? 'destructive' : 'outline'}>
                          {req.priority}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/maintenance">
                <Button variant="ghost" size="sm" className="w-full mt-3">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-500" />
                New Applications
              </CardTitle>
              <Badge variant="secondary">{newApplications.length}</Badge>
            </CardHeader>
            <CardContent>
              {newApplications.length === 0 ? (
                <p className="text-sm text-muted-foreground">No new applications</p>
              ) : (
                <div className="space-y-3">
                  {newApplications.map(app => (
                    <Link key={app.id} href="/manager/applications" className="block">
                      <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`application-${app.id}`}>
                        <div>
                          <p className="text-sm font-medium">{app.applicantName}</p>
                          <p className="text-xs text-muted-foreground">{app.applicantEmail}</p>
                        </div>
                        <Badge className="text-xs" variant="outline">{app.status}</Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/applications">
                <Button variant="ghost" size="sm" className="w-full mt-3">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileX className="h-4 w-4 text-red-500" />
                New Terminations
              </CardTitle>
              <Badge variant="secondary">{newTerminations.length}</Badge>
            </CardHeader>
            <CardContent>
              {newTerminations.length === 0 ? (
                <p className="text-sm text-muted-foreground">No pending terminations</p>
              ) : (
                <div className="space-y-3">
                  {newTerminations.map(term => (
                    <Link key={term.id} href="/manager/terminations" className="block">
                      <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`termination-${term.id}`}>
                        <div>
                          <p className="text-sm font-medium">{term.reason}</p>
                          <p className="text-xs text-muted-foreground">Effective: {term.effectiveDate}</p>
                        </div>
                        <Badge className="text-xs" variant="outline">{term.status}</Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/terminations">
                <Button variant="ghost" size="sm" className="w-full mt-3">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-purple-500" />
                New Complaints
              </CardTitle>
              <Badge variant="secondary">{newComplaints.length}</Badge>
            </CardHeader>
            <CardContent>
              {newComplaints.length === 0 ? (
                <p className="text-sm text-muted-foreground">No new complaints</p>
              ) : (
                <div className="space-y-3">
                  {newComplaints.map(complaint => (
                    <Link key={complaint.id} href="/manager/complaints" className="block">
                      <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`complaint-${complaint.id}`}>
                        <div>
                          <p className="text-sm font-medium">{complaint.category}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">{complaint.description}</p>
                        </div>
                        <Badge className="text-xs" variant={complaint.priority === 'High' ? 'destructive' : 'outline'}>
                          {complaint.priority}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/complaints">
                <Button variant="ghost" size="sm" className="w-full mt-3">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Waves className="h-4 w-4 text-cyan-500" />
                Amenity Bookings
              </CardTitle>
              <Badge variant="secondary">0</Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">No pending bookings</p>
              <Link href="/manager/amenities">
                <Button variant="ghost" size="sm" className="w-full mt-3">
                  View Amenities <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4 text-green-500" />
                Showings
              </CardTitle>
              <div className="w-36">
                <DatePicker 
                  value={selectedDate} 
                  onChange={(v) => setSelectedDate(v || new Date().toISOString().split('T')[0])} 
                  placeholder="Select date"
                />
              </div>
            </CardHeader>
            <CardContent>
              {showingsForDate.length === 0 ? (
                <p className="text-sm text-muted-foreground">No showings scheduled for this date</p>
              ) : (
                <div className="space-y-3">
                  {showingsForDate.map(showing => (
                    <Link key={showing.id} href="/manager/showings" className="block">
                      <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`showing-${showing.id}`}>
                        <div>
                          <p className="text-sm font-medium">{showing.prospectName}</p>
                          <p className="text-xs text-muted-foreground">{showing.scheduledTime}</p>
                        </div>
                        <Badge className="text-xs" variant="outline">{showing.status}</Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/showings">
                <Button variant="ghost" size="sm" className="w-full mt-3">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-yellow-500" />
                Tasks Due Today
              </CardTitle>
              <Badge variant="secondary">{tasksDueToday.length}</Badge>
            </CardHeader>
            <CardContent>
              {tasksDueToday.length === 0 ? (
                <p className="text-sm text-muted-foreground">No tasks due today</p>
              ) : (
                <div className="space-y-3">
                  {tasksDueToday.map(task => (
                    <Link key={task.id} href="/manager/tasks" className="block">
                      <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer" data-testid={`task-${task.id}`}>
                        <div>
                          <p className="text-sm font-medium">{task.title}</p>
                          <p className="text-xs text-muted-foreground">{task.category}</p>
                        </div>
                        <Badge className="text-xs" variant={task.priority === 'Urgent' ? 'destructive' : 'outline'}>
                          {task.priority}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/manager/tasks">
                <Button variant="ghost" size="sm" className="w-full mt-3">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-emerald-500" />
                Rent Roll Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold">{rentRollStats.activeLeases}</p>
                  <p className="text-xs text-muted-foreground">Active Leases</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold text-emerald-500">{formatCurrency(rentRollStats.totalRent)}</p>
                  <p className="text-xs text-muted-foreground">Monthly Revenue</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold text-orange-500">{rentRollStats.expiringIn30Days}</p>
                  <p className="text-xs text-muted-foreground">Expiring in 30 Days</p>
                </div>
              </div>
              <Link href="/manager/rent-roll">
                <Button variant="ghost" size="sm" className="w-full mt-4">
                  View Rent Roll <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
