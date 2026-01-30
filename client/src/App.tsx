import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ImpersonationBanner } from "@/components/ImpersonationBanner";
import NotFound from "@/pages/not-found";

// Auth Pages
import Login from "@/pages/Login";
import FreeTrial from "@/pages/FreeTrial";

// Manager Portal Pages
import Dashboard from "@/pages/Dashboard";
import Properties from "@/pages/Properties";
import Units from "@/pages/Units";
import Tenants from "@/pages/Tenants";
import TenantProfilePage from "@/pages/TenantProfilePage";
import Prospects from "@/pages/Prospects";
import Maintenance from "@/pages/Maintenance";
import CalendarPage from "@/pages/Calendar";
import Inbox from "@/pages/Inbox";
import Settings from "@/pages/Settings";
import AIAssistant from "@/pages/AI";
import Amenities from "@/pages/Amenities";
import Parking from "@/pages/Parking";
import Storage from "@/pages/Storage";
import Assets from "@/pages/Assets";
import Vendors from "@/pages/Vendors";
import Announcements from "@/pages/Announcements";
import Inspections from "@/pages/Inspections";
import Violations from "@/pages/Violations";
import Complaints from "@/pages/Complaints";
import ApplicationForms from "@/pages/ApplicationForms";
import Applications from "@/pages/Applications";
import PublicApplicationForm from "@/pages/PublicApplicationForm";
import PublicTenantApplications from "@/pages/PublicTenantApplications";
import Notifications from "@/pages/Notifications";
import Showings from "@/pages/Showings";
import PublicBooking from "@/pages/PublicBooking";
import AcceptInvite from "@/pages/AcceptInvite";
import PublicSignAgreement from "@/pages/PublicSignAgreement";
import Leases from "@/pages/Leases";
import Terminations from "@/pages/Terminations";
import RentRoll from "@/pages/RentRoll";
import Tasks from "@/pages/Tasks";
import Payments from "@/pages/Payments";
import Expenses from "@/pages/Expenses";
import Documents from "@/pages/Documents";
import Reports from "@/pages/Reports";
import ApiDocs from "@/pages/ApiDocs";
import UserWorkflows from "@/pages/UserWorkflows";
import NotificationsGuide from "@/pages/NotificationsGuide";

// Portal Dashboards
import OwnerDashboard from "@/pages/portals/OwnerDashboard";
import TenantDashboard from "@/pages/portals/TenantDashboard";
import TenantLeaseAgreement from "@/pages/portals/TenantLeaseAgreement";
import VendorDashboard from "@/pages/portals/VendorDashboard";
import SuperAdminDashboard from "@/pages/portals/SuperAdminDashboard";

function ProtectedRoute({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode; 
  allowedRoles?: string[];
}) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to user's appropriate portal
    switch (user.role) {
      case "superadmin":
        return <Redirect to="/superadmin" />;
      case "manager":
        return <Redirect to="/manager" />;
      case "owner":
        return <Redirect to="/owner" />;
      case "vendor":
        return <Redirect to="/vendor" />;
      case "tenant":
        return <Redirect to="/tenant" />;
      default:
        return <Redirect to="/login" />;
    }
  }

  return <>{children}</>;
}

function AuthRedirect() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  // Redirect to user's portal
  switch (user.role) {
    case "superadmin":
      return <Redirect to="/superadmin" />;
    case "manager":
      return <Redirect to="/manager" />;
    case "owner":
      return <Redirect to="/owner" />;
    case "vendor":
      return <Redirect to="/vendor" />;
    case "tenant":
      return <Redirect to="/tenant" />;
    default:
      return <Redirect to="/login" />;
  }
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/login" component={Login} />
      <Route path="/trial" component={FreeTrial} />
      <Route path="/api-docs" component={ApiDocs} />
      <Route path="/mngtr-user-workflows" component={UserWorkflows} />
      <Route path="/mngtr-notifications" component={NotificationsGuide} />
      <Route path="/apply/:shareToken" component={PublicApplicationForm} />
      <Route path="/:slug/apply" component={PublicTenantApplications} />
      <Route path="/book" component={PublicBooking} />
      <Route path="/sign/:token" component={PublicSignAgreement} />
      <Route path="/invite/:token" component={AcceptInvite} />
      
      {/* Root redirect based on auth */}
      <Route path="/">
        <AuthRedirect />
      </Route>

      {/* Manager Portal */}
      <Route path="/manager">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/properties">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Properties />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/units">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Units />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/tenants">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Tenants />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/tenants/:id">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <TenantProfilePage />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/prospects">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Prospects />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/maintenance">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Maintenance />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/calendar">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <CalendarPage />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/inbox">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Inbox />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/settings">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Settings />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/ai">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <AIAssistant />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/amenities">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Amenities />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/parking">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Parking />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/storage">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Storage />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/assets">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Assets />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/vendors">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Vendors />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/announcements">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Announcements />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/inspections">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Inspections />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/violations">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Violations />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/complaints">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Complaints />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/application-forms">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <ApplicationForms />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/applications">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Applications />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/notifications">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Notifications />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/showings">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Showings />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/leases">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Leases />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/terminations">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Terminations />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/rent-roll">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <RentRoll />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/tasks">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Tasks />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/payments">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Payments />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/expenses">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Expenses />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/documents">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Documents />
        </ProtectedRoute>
      </Route>
      <Route path="/manager/reports">
        <ProtectedRoute allowedRoles={["manager", "superadmin"]}>
          <Reports />
        </ProtectedRoute>
      </Route>
      {/* Owner Portal */}
      <Route path="/owner">
        <ProtectedRoute allowedRoles={["owner", "superadmin"]}>
          <OwnerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/owner/:rest*">
        <ProtectedRoute allowedRoles={["owner", "superadmin"]}>
          <OwnerDashboard />
        </ProtectedRoute>
      </Route>

      {/* Tenant Portal */}
      <Route path="/tenant">
        <ProtectedRoute allowedRoles={["tenant", "superadmin"]}>
          <TenantDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/tenant/agreements/:id">
        <ProtectedRoute allowedRoles={["tenant", "superadmin"]}>
          <TenantLeaseAgreement />
        </ProtectedRoute>
      </Route>
      <Route path="/tenant/:rest*">
        <ProtectedRoute allowedRoles={["tenant", "superadmin"]}>
          <TenantDashboard />
        </ProtectedRoute>
      </Route>

      {/* Vendor Portal */}
      <Route path="/vendor">
        <ProtectedRoute allowedRoles={["vendor", "superadmin"]}>
          <VendorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/vendor/:rest*">
        <ProtectedRoute allowedRoles={["vendor", "superadmin"]}>
          <VendorDashboard />
        </ProtectedRoute>
      </Route>

      {/* SuperAdmin Portal */}
      <Route path="/superadmin">
        <ProtectedRoute allowedRoles={["superadmin"]}>
          <SuperAdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/superadmin/:rest*">
        <ProtectedRoute allowedRoles={["superadmin"]}>
          <SuperAdminDashboard />
        </ProtectedRoute>
      </Route>

      {/* Legacy routes redirect to manager */}
      <Route path="/properties">
        <Redirect to="/manager/properties" />
      </Route>
      <Route path="/units">
        <Redirect to="/manager/units" />
      </Route>
      <Route path="/tenants">
        <Redirect to="/manager/tenants" />
      </Route>
      <Route path="/maintenance">
        <Redirect to="/manager/maintenance" />
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <ImpersonationBanner />
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
