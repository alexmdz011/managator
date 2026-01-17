import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Code, Copy, Check, Moon, Sun, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useTheme } from "@/components/theme-provider";
import { Link } from "wouter";
import logoDark from "@/assets/logo-website.png";
import logoLight from "@/assets/logo-website-light.png";

interface Endpoint {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  description: string;
  auth: boolean;
  roles?: string[];
  body?: string;
  response?: string;
}

const endpoints: Record<string, Endpoint[]> = {
  "Authentication": [
    { method: "POST", path: "/api/auth/login", description: "Login with email and password", auth: false, body: '{ "email": "string", "password": "string", "rememberMe": boolean }', response: '{ "id": number, "email": "string", "firstName": "string", "lastName": "string", "role": "string" }' },
    { method: "POST", path: "/api/auth/logout", description: "Logout current user", auth: true },
    { method: "GET", path: "/api/auth/me", description: "Get current authenticated user", auth: true, response: '{ "id": number, "email": "string", "firstName": "string", "lastName": "string", "role": "string", "impersonation": object | null }' },
    { method: "POST", path: "/api/auth/forgot-password", description: "Request password reset", auth: false, body: '{ "email": "string" }' },
    { method: "POST", path: "/api/auth/reset-password", description: "Reset password with code", auth: false, body: '{ "email": "string", "code": "string", "newPassword": "string" }' },
  ],
  "Properties": [
    { method: "GET", path: "/api/properties", description: "List all properties", auth: true },
    { method: "GET", path: "/api/properties/:id", description: "Get a specific property", auth: true },
    { method: "POST", path: "/api/properties", description: "Create a new property", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/properties/:id", description: "Update a property", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/properties/:id", description: "Delete a property", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Units": [
    { method: "GET", path: "/api/units", description: "List all units", auth: true },
    { method: "GET", path: "/api/units/:id", description: "Get a specific unit", auth: true },
    { method: "POST", path: "/api/units", description: "Create a new unit", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/units/:id", description: "Update a unit", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/units/:id", description: "Delete a unit", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Tenants": [
    { method: "GET", path: "/api/tenants", description: "List all tenants", auth: true },
    { method: "GET", path: "/api/tenants/:id", description: "Get a specific tenant", auth: true },
    { method: "POST", path: "/api/tenants", description: "Create a new tenant", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/tenants/:id", description: "Update a tenant", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/tenants/:id", description: "Delete a tenant", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Leases": [
    { method: "GET", path: "/api/leases", description: "List all leases", auth: true },
    { method: "GET", path: "/api/leases/:id", description: "Get a specific lease", auth: true },
    { method: "POST", path: "/api/leases", description: "Create a new lease", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/leases/:id", description: "Update a lease", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/leases/:id", description: "Delete a lease", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Maintenance": [
    { method: "GET", path: "/api/maintenance", description: "List all maintenance requests", auth: true },
    { method: "GET", path: "/api/maintenance/:id", description: "Get a specific maintenance request", auth: true },
    { method: "POST", path: "/api/maintenance", description: "Create a maintenance request", auth: true },
    { method: "PUT", path: "/api/maintenance/:id", description: "Update a maintenance request", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/maintenance/:id", description: "Delete a maintenance request", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Vendors": [
    { method: "GET", path: "/api/vendors", description: "List all vendors", auth: true },
    { method: "GET", path: "/api/vendors/:id", description: "Get a specific vendor", auth: true },
    { method: "POST", path: "/api/vendors", description: "Create a new vendor", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/vendors/:id", description: "Update a vendor", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/vendors/:id", description: "Delete a vendor", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Amenities": [
    { method: "GET", path: "/api/amenities", description: "List all amenities", auth: true },
    { method: "POST", path: "/api/amenities", description: "Create an amenity", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/amenities/:id", description: "Update an amenity", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/amenities/:id", description: "Delete an amenity", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Parking": [
    { method: "GET", path: "/api/parking", description: "List all parking spaces", auth: true },
    { method: "POST", path: "/api/parking", description: "Create a parking space", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/parking/:id", description: "Update a parking space", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/parking/:id", description: "Delete a parking space", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Assets": [
    { method: "GET", path: "/api/assets", description: "List all assets", auth: true },
    { method: "GET", path: "/api/assets/:id", description: "Get a specific asset", auth: true },
    { method: "POST", path: "/api/assets", description: "Create an asset", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/assets/:id", description: "Update an asset", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/assets/:id", description: "Delete an asset", auth: true, roles: ["manager", "superadmin"] },
    { method: "GET", path: "/api/assets/:id/history", description: "Get asset maintenance history", auth: true },
    { method: "POST", path: "/api/assets/:id/history", description: "Add maintenance history entry", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Inspections": [
    { method: "GET", path: "/api/inspections", description: "List all inspections", auth: true },
    { method: "GET", path: "/api/inspections/:id", description: "Get a specific inspection", auth: true },
    { method: "POST", path: "/api/inspections", description: "Create an inspection", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/inspections/:id", description: "Update an inspection", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/inspections/:id", description: "Delete an inspection", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Violations": [
    { method: "GET", path: "/api/violations", description: "List all violations", auth: true },
    { method: "POST", path: "/api/violations", description: "Create a violation", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/violations/:id", description: "Update a violation", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/violations/:id", description: "Delete a violation", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Complaints": [
    { method: "GET", path: "/api/complaints", description: "List all complaints", auth: true },
    { method: "POST", path: "/api/complaints", description: "Create a complaint", auth: true },
    { method: "PUT", path: "/api/complaints/:id", description: "Update a complaint", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/complaints/:id", description: "Delete a complaint", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Announcements": [
    { method: "GET", path: "/api/announcements", description: "List all announcements", auth: true },
    { method: "POST", path: "/api/announcements", description: "Create an announcement", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/announcements/:id", description: "Update an announcement", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/announcements/:id", description: "Delete an announcement", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Showings": [
    { method: "GET", path: "/api/showings", description: "List all showings", auth: true },
    { method: "POST", path: "/api/showings", description: "Create a showing", auth: true },
    { method: "PUT", path: "/api/showings/:id", description: "Update a showing", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/showings/:id", description: "Delete a showing", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Applications": [
    { method: "GET", path: "/api/applications", description: "List all applications", auth: true },
    { method: "GET", path: "/api/applications/:id", description: "Get a specific application", auth: true },
    { method: "POST", path: "/api/applications", description: "Create an application", auth: true },
    { method: "PUT", path: "/api/applications/:id", description: "Update an application", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Tasks": [
    { method: "GET", path: "/api/tasks", description: "List all tasks", auth: true },
    { method: "POST", path: "/api/tasks", description: "Create a task", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/tasks/:id", description: "Update a task", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/tasks/:id", description: "Delete a task", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Payments": [
    { method: "GET", path: "/api/payments", description: "List all payments", auth: true },
    { method: "POST", path: "/api/payments", description: "Record a payment", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/payments/:id", description: "Update a payment", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/payments/:id", description: "Delete a payment", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Expenses": [
    { method: "GET", path: "/api/expenses", description: "List all expenses", auth: true },
    { method: "POST", path: "/api/expenses", description: "Record an expense", auth: true, roles: ["manager", "superadmin"] },
    { method: "PUT", path: "/api/expenses/:id", description: "Update an expense", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/expenses/:id", description: "Delete an expense", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Documents": [
    { method: "GET", path: "/api/documents", description: "List all documents", auth: true },
    { method: "POST", path: "/api/documents", description: "Upload a document", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/documents/:id", description: "Delete a document", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Terminations": [
    { method: "GET", path: "/api/terminations", description: "List all terminations", auth: true },
    { method: "POST", path: "/api/terminations", description: "Create a termination", auth: true },
    { method: "PUT", path: "/api/terminations/:id", description: "Update a termination", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/terminations/:id", description: "Delete a termination", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Tenant Portal": [
    { method: "GET", path: "/api/tenant-portal/my-info", description: "Get tenant's own info", auth: true, roles: ["tenant"] },
    { method: "GET", path: "/api/tenant-portal/my-unit", description: "Get tenant's unit info", auth: true, roles: ["tenant"] },
    { method: "GET", path: "/api/tenant-portal/my-maintenance", description: "Get tenant's maintenance requests", auth: true, roles: ["tenant"] },
    { method: "POST", path: "/api/tenant-portal/maintenance", description: "Submit a maintenance request", auth: true, roles: ["tenant"] },
    { method: "GET", path: "/api/tenant-portal/my-payments", description: "Get tenant's payment history", auth: true, roles: ["tenant"] },
    { method: "GET", path: "/api/tenant-portal/announcements", description: "Get announcements for tenant", auth: true, roles: ["tenant"] },
  ],
  "Vendor Portal": [
    { method: "GET", path: "/api/vendor-portal/my-info", description: "Get vendor's own info", auth: true, roles: ["vendor"] },
    { method: "GET", path: "/api/vendor-portal/my-work-orders", description: "Get vendor's assigned work orders", auth: true, roles: ["vendor"] },
    { method: "PUT", path: "/api/vendor-portal/work-orders/:id/status", description: "Update work order status", auth: true, roles: ["vendor"] },
  ],
  "AI Assistant": [
    { method: "POST", path: "/api/ai/chat", description: "Send a message to AI assistant (streaming)", auth: true, roles: ["manager", "superadmin"], body: '{ "message": "string", "sessionId": number | null }', response: 'Server-Sent Events stream with AI response chunks' },
    { method: "GET", path: "/api/ai/sessions", description: "List all AI chat sessions", auth: true, roles: ["manager", "superadmin"] },
    { method: "GET", path: "/api/ai/sessions/:id", description: "Get a specific AI session with messages", auth: true, roles: ["manager", "superadmin"] },
    { method: "POST", path: "/api/ai/sessions", description: "Create a new AI chat session", auth: true, roles: ["manager", "superadmin"], body: '{ "title": "string" }' },
    { method: "PUT", path: "/api/ai/sessions/:id", description: "Update AI session title", auth: true, roles: ["manager", "superadmin"], body: '{ "title": "string" }' },
    { method: "DELETE", path: "/api/ai/sessions/:id", description: "Delete an AI chat session", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Storage": [
    { method: "GET", path: "/api/storage", description: "List all storage units", auth: true },
    { method: "POST", path: "/api/storage", description: "Create a storage unit", auth: true, roles: ["manager", "superadmin"], body: '{ "propertyId": number, "label": "string", "size": "small" | "medium" | "large", "monthlyRate": number, "status": "available" | "assigned" | "inactive", "notes": "string" }' },
    { method: "PUT", path: "/api/storage/:id", description: "Update a storage unit", auth: true, roles: ["manager", "superadmin"] },
    { method: "DELETE", path: "/api/storage/:id", description: "Delete a storage unit", auth: true, roles: ["manager", "superadmin"] },
  ],
  "Dashboard": [
    { method: "GET", path: "/api/dashboard/stats", description: "Get dashboard statistics (counts for maintenance, applications, terminations, complaints)", auth: true, roles: ["manager", "superadmin"], response: '{ "maintenance": { "new": number, "assigned": number, "scheduled": number }, "applications": { "pending": number, "approved": number }, "terminations": { "pending": number, "approved": number }, "complaints": { "new": number, "inProgress": number } }' },
  ],
};

const methodColors: Record<string, string> = {
  GET: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  POST: "bg-green-500/10 text-green-600 dark:text-green-400",
  PUT: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  PATCH: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  DELETE: "bg-red-500/10 text-red-600 dark:text-red-400",
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleCopy}>
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
    </Button>
  );
}

function EndpointCard({ endpoint }: { endpoint: Endpoint }) {
  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Badge className={methodColors[endpoint.method]}>{endpoint.method}</Badge>
        <code className="text-sm font-mono flex-1">{endpoint.path}</code>
        <CopyButton text={endpoint.path} />
      </div>
      <p className="text-sm text-muted-foreground">{endpoint.description}</p>
      <div className="flex flex-wrap gap-2">
        {endpoint.auth && (
          <Badge variant="outline" className="text-xs">Requires Auth</Badge>
        )}
        {endpoint.roles?.map(role => (
          <Badge key={role} variant="secondary" className="text-xs">{role}</Badge>
        ))}
      </div>
      {endpoint.body && (
        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Request Body:</span>
          <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">{endpoint.body}</pre>
        </div>
      )}
      {endpoint.response && (
        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Response:</span>
          <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">{endpoint.response}</pre>
        </div>
      )}
    </div>
  );
}

export default function ApiDocs() {
  const categories = Object.keys(endpoints);
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur px-6">
        <Link href="/login" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm">Back to Login</span>
        </Link>
        <div className="flex-1 flex justify-center">
          <img 
            src={theme === 'dark' ? logoDark : logoLight} 
            alt="Managator" 
            className="h-7 w-auto"
          />
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </header>
      <main className="container max-w-5xl mx-auto py-8 px-4">
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">API Documentation</h1>
            <p className="text-muted-foreground text-sm">REST API endpoints for mobile app integration</p>
          </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              Getting Started
            </CardTitle>
            <CardDescription>How to use the Managator API</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Base URL</h4>
              <div className="flex items-center gap-2 bg-muted p-3 rounded-lg">
                <code className="text-sm flex-1">{window.location.origin}/api</code>
                <CopyButton text={`${window.location.origin}/api`} />
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Authentication</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Use session-based authentication. First, login to get a session cookie:
              </p>
              <pre className="text-xs bg-muted p-3 rounded-lg overflow-x-auto">
{`POST /api/auth/login
Content-Type: application/json

{
  "email": "your@email.com",
  "password": "yourpassword"
}`}
              </pre>
              <p className="text-sm text-muted-foreground mt-2">
                Include the session cookie in all subsequent requests.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">User Roles</h4>
              <div className="flex flex-wrap gap-2">
                <Badge>superadmin</Badge>
                <Badge>manager</Badge>
                <Badge>owner</Badge>
                <Badge>vendor</Badge>
                <Badge>tenant</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Role-Based Access</CardTitle>
            <CardDescription>What each user type can access via the API</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="superadmin" className="w-full">
              <TabsList className="w-full justify-start h-auto flex-wrap gap-1 bg-transparent p-0 mb-4">
                <TabsTrigger value="superadmin" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">SuperAdmin</TabsTrigger>
                <TabsTrigger value="manager" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Manager</TabsTrigger>
                <TabsTrigger value="owner" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Owner</TabsTrigger>
                <TabsTrigger value="vendor" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Vendor</TabsTrigger>
                <TabsTrigger value="tenant" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Tenant</TabsTrigger>
              </TabsList>
              
              <TabsContent value="superadmin" className="space-y-3 mt-0">
                <div className="p-4 border rounded-lg space-y-3">
                  <h4 className="font-medium">SuperAdmin Access</h4>
                  <p className="text-sm text-muted-foreground">Full platform access including system administration.</p>
                  <div className="space-y-2">
                    <div><span className="font-medium text-sm">Full Access:</span> <span className="text-sm text-muted-foreground">All endpoints across all resources</span></div>
                    <div><span className="font-medium text-sm">System Admin:</span> <span className="text-sm text-muted-foreground">/api/superadmin/* (systems, packages, impersonation)</span></div>
                    <div><span className="font-medium text-sm">User Management:</span> <span className="text-sm text-muted-foreground">/api/admin/users (create, update, delete users)</span></div>
                    <div><span className="font-medium text-sm">All CRUD:</span> <span className="text-sm text-muted-foreground">Properties, Units, Tenants, Leases, Maintenance, Vendors, etc.</span></div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="manager" className="space-y-3 mt-0">
                <div className="p-4 border rounded-lg space-y-3">
                  <h4 className="font-medium">Manager Access</h4>
                  <p className="text-sm text-muted-foreground">Full property management capabilities.</p>
                  <div className="space-y-2">
                    <div><span className="font-medium text-sm">Full CRUD:</span> <span className="text-sm text-muted-foreground">Properties, Units, Tenants, Leases, Maintenance, Vendors, Amenities, Parking, Assets</span></div>
                    <div><span className="font-medium text-sm">Inspections:</span> <span className="text-sm text-muted-foreground">Create, update, and manage property inspections</span></div>
                    <div><span className="font-medium text-sm">Violations/Complaints:</span> <span className="text-sm text-muted-foreground">Full management of violations and complaints</span></div>
                    <div><span className="font-medium text-sm">Financials:</span> <span className="text-sm text-muted-foreground">Payments, Expenses, Reports</span></div>
                    <div><span className="font-medium text-sm">Documents:</span> <span className="text-sm text-muted-foreground">Upload and manage all documents</span></div>
                    <div><span className="font-medium text-sm">Tasks:</span> <span className="text-sm text-muted-foreground">Create and manage tasks</span></div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="owner" className="space-y-3 mt-0">
                <div className="p-4 border rounded-lg space-y-3">
                  <h4 className="font-medium">Owner Access</h4>
                  <p className="text-sm text-muted-foreground">Read-only access to properties and financial data.</p>
                  <div className="space-y-2">
                    <div><span className="font-medium text-sm">Read Access:</span> <span className="text-sm text-muted-foreground">Properties, Units, Leases assigned to them</span></div>
                    <div><span className="font-medium text-sm">Financials:</span> <span className="text-sm text-muted-foreground">View payments and expenses for their properties</span></div>
                    <div><span className="font-medium text-sm">Maintenance:</span> <span className="text-sm text-muted-foreground">View maintenance requests for their properties</span></div>
                    <div><span className="font-medium text-sm">Documents:</span> <span className="text-sm text-muted-foreground">View documents related to their properties</span></div>
                    <div><span className="font-medium text-sm">Reports:</span> <span className="text-sm text-muted-foreground">View financial reports and analytics</span></div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="vendor" className="space-y-3 mt-0">
                <div className="p-4 border rounded-lg space-y-3">
                  <h4 className="font-medium">Vendor Access</h4>
                  <p className="text-sm text-muted-foreground">Limited access to assigned work orders.</p>
                  <div className="space-y-2">
                    <div><span className="font-medium text-sm">Vendor Portal:</span></div>
                    <div className="ml-4 text-sm text-muted-foreground">GET /api/vendor-portal/my-info - View own vendor profile</div>
                    <div className="ml-4 text-sm text-muted-foreground">GET /api/vendor-portal/my-work-orders - View assigned work orders</div>
                    <div className="ml-4 text-sm text-muted-foreground">PUT /api/vendor-portal/work-orders/:id/status - Update work order status</div>
                    <div><span className="font-medium text-sm">Notes:</span> <span className="text-sm text-muted-foreground">Can only see maintenance requests assigned to them</span></div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="tenant" className="space-y-3 mt-0">
                <div className="p-4 border rounded-lg space-y-3">
                  <h4 className="font-medium">Tenant Access</h4>
                  <p className="text-sm text-muted-foreground">Access to their own unit, lease, and maintenance requests.</p>
                  <div className="space-y-2">
                    <div><span className="font-medium text-sm">Tenant Portal:</span></div>
                    <div className="ml-4 text-sm text-muted-foreground">GET /api/tenant-portal/my-info - View own tenant profile</div>
                    <div className="ml-4 text-sm text-muted-foreground">GET /api/tenant-portal/my-unit - View assigned unit details</div>
                    <div className="ml-4 text-sm text-muted-foreground">GET /api/tenant-portal/my-maintenance - View own maintenance requests</div>
                    <div className="ml-4 text-sm text-muted-foreground">POST /api/tenant-portal/maintenance - Submit new maintenance request</div>
                    <div className="ml-4 text-sm text-muted-foreground">GET /api/tenant-portal/my-payments - View payment history</div>
                    <div className="ml-4 text-sm text-muted-foreground">GET /api/tenant-portal/announcements - View announcements</div>
                    <div><span className="font-medium text-sm">Complaints:</span> <span className="text-sm text-muted-foreground">POST /api/complaints - Submit complaints</span></div>
                    <div><span className="font-medium text-sm">Terminations:</span> <span className="text-sm text-muted-foreground">POST /api/terminations - Request lease termination</span></div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Endpoints</CardTitle>
            <CardDescription>All available API endpoints grouped by resource</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={categories[0]} className="w-full">
              <ScrollArea className="w-full">
                <TabsList className="w-full justify-start h-auto flex-wrap gap-1 bg-transparent p-0 mb-4">
                  {categories.map(category => (
                    <TabsTrigger 
                      key={category} 
                      value={category}
                      className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    >
                      {category}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </ScrollArea>
              {categories.map(category => (
                <TabsContent key={category} value={category} className="space-y-4 mt-0">
                  {endpoints[category].map((endpoint, idx) => (
                    <EndpointCard key={idx} endpoint={endpoint} />
                  ))}
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
        </div>
      </main>
    </div>
  );
}
