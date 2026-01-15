import Layout from "@/components/layout/Layout";
import { 
  Wrench,
  FileText,
  MessageSquare,
  AlertCircle,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMemo } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useMaintenanceRequests } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Application, Termination, Complaint } from "@shared/schema";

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

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <Layout>
      <div className="p-8 max-w-6xl mx-auto">
        <div className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="heading-dashboard">
            {getGreeting()}, {user?.firstName || 'there'}
          </h1>
          <p className="text-muted-foreground mt-1">Here's what needs your attention today.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-y divide-border">
          <div className="p-6 md:pr-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <Wrench className="h-5 w-5 text-orange-500" />
                <h2 className="font-medium">Maintenance</h2>
              </div>
              <span className="text-2xl font-semibold">{urgentMaintenance.length}</span>
            </div>
            
            {urgentMaintenance.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending requests</p>
            ) : (
              <div className="space-y-3">
                {urgentMaintenance.slice(0, 4).map(req => (
                  <Link key={req.id} href="/manager/maintenance">
                    <div className="group flex items-center justify-between py-2 cursor-pointer" data-testid={`maintenance-${req.id}`}>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{req.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{req.property} • {req.unit}</p>
                      </div>
                      {(req.priority === 'Urgent' || req.priority === 'Emergency') && (
                        <span className="text-xs text-red-500 font-medium ml-3 flex-shrink-0">Urgent</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
            
            <Link href="/manager/maintenance">
              <Button variant="ghost" size="sm" className="mt-4 -ml-2 text-muted-foreground hover:text-foreground">
                View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </div>

          <div className="p-6 md:pl-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-blue-500" />
                <h2 className="font-medium">Applications</h2>
              </div>
              <span className="text-2xl font-semibold">{pendingApplications.length}</span>
            </div>
            
            {pendingApplications.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending applications</p>
            ) : (
              <div className="space-y-3">
                {pendingApplications.slice(0, 4).map(app => (
                  <Link key={app.id} href="/manager/applications">
                    <div className="group flex items-center justify-between py-2 cursor-pointer" data-testid={`application-${app.id}`}>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{app.applicantName}</p>
                        <p className="text-xs text-muted-foreground truncate">{app.applicantEmail}</p>
                      </div>
                      <span className="text-xs text-muted-foreground ml-3 flex-shrink-0">{app.status}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            
            <Link href="/manager/applications">
              <Button variant="ghost" size="sm" className="mt-4 -ml-2 text-muted-foreground hover:text-foreground">
                View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </div>

          <div className="p-6 md:pr-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-red-500" />
                <h2 className="font-medium">Terminations</h2>
              </div>
              <span className="text-2xl font-semibold">{pendingTerminations.length}</span>
            </div>
            
            {pendingTerminations.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending terminations</p>
            ) : (
              <div className="space-y-3">
                {pendingTerminations.slice(0, 4).map(term => (
                  <Link key={term.id} href="/manager/terminations">
                    <div className="group flex items-center justify-between py-2 cursor-pointer" data-testid={`termination-${term.id}`}>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{term.reason || 'Lease Termination'}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {term.effectiveDate ? `Effective: ${new Date(term.effectiveDate).toLocaleDateString()}` : 'No date set'}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground ml-3 flex-shrink-0">{term.status}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            
            <Link href="/manager/terminations">
              <Button variant="ghost" size="sm" className="mt-4 -ml-2 text-muted-foreground hover:text-foreground">
                View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </div>

          <div className="p-6 md:pl-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-purple-500" />
                <h2 className="font-medium">Complaints</h2>
              </div>
              <span className="text-2xl font-semibold">{openComplaints.length}</span>
            </div>
            
            {openComplaints.length === 0 ? (
              <p className="text-sm text-muted-foreground">No open complaints</p>
            ) : (
              <div className="space-y-3">
                {openComplaints.slice(0, 4).map(complaint => (
                  <Link key={complaint.id} href="/manager/complaints">
                    <div className="group flex items-center justify-between py-2 cursor-pointer" data-testid={`complaint-${complaint.id}`}>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{complaint.category}</p>
                        <p className="text-xs text-muted-foreground truncate">{complaint.description?.slice(0, 40)}</p>
                      </div>
                      {complaint.priority === 'High' && (
                        <span className="text-xs text-red-500 font-medium ml-3 flex-shrink-0">High</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
            
            <Link href="/manager/complaints">
              <Button variant="ghost" size="sm" className="mt-4 -ml-2 text-muted-foreground hover:text-foreground">
                View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
