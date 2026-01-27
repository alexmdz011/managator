import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Building2,
  Users,
  Key,
  Wrench,
  CreditCard,
  ClipboardCheck,
  FileText,
  Calendar,
  Bell,
  HardHat,
  Home,
  ArrowRight,
  CheckCircle2,
  UserCircle,
  Shield,
  Briefcase
} from "lucide-react";

const workflowCategories = [
  {
    id: "manager",
    title: "Property Manager",
    icon: Building2,
    description: "Workflows for property managers to manage properties, tenants, and operations",
    workflows: [
      {
        title: "Onboarding a New Property",
        steps: [
          "Navigate to Properties and click 'Add Property'",
          "Enter property details: name, address, type, and amenities",
          "Add units to the property with floor plans and pricing",
          "Configure property-level settings (parking, storage, amenities)",
          "Set up maintenance contacts and preferred vendors"
        ],
        tips: "Complete property setup before adding tenants for smoother lease creation."
      },
      {
        title: "Creating a Lease Agreement",
        steps: [
          "Go to Leases and click 'New Lease'",
          "Select the property and unit",
          "Choose or add a tenant",
          "Set lease terms: start date, end date, rent amount",
          "Add any additional charges (parking, storage, pet fees)",
          "Generate and send lease agreement for digital signature"
        ],
        tips: "Use lease templates to speed up the process for similar units."
      },
      {
        title: "Processing a Maintenance Request",
        steps: [
          "Review incoming request in Maintenance section",
          "Assess priority level (Low, Medium, High, Emergency)",
          "Assign to appropriate vendor",
          "Schedule the work date",
          "Track progress and update status",
          "Close request and record costs when completed"
        ],
        tips: "Link maintenance to assets for tracking repair history."
      },
      {
        title: "Move-In Inspection",
        steps: [
          "Create new inspection in Inspections section",
          "Select 'Move-in' as inspection type",
          "Complete checklist for each room/area",
          "Take photos of existing conditions",
          "Note any issues or pre-existing damage",
          "Save and share report with tenant for acknowledgment"
        ],
        tips: "Thorough move-in inspections protect both parties during move-out."
      },
      {
        title: "Tenant Communication",
        steps: [
          "Use Announcements for property-wide notices",
          "Send targeted messages via Inbox for individual matters",
          "Schedule recurring announcements for regular reminders",
          "Track message read receipts and responses"
        ],
        tips: "Keep communication professional and documented."
      }
    ]
  },
  {
    id: "tenant",
    title: "Tenant",
    icon: Home,
    description: "Workflows for tenants to manage their rental experience",
    workflows: [
      {
        title: "Submitting a Maintenance Request",
        steps: [
          "Log into your tenant portal",
          "Click 'Submit Maintenance Request'",
          "Describe the issue in detail",
          "Add photos if applicable",
          "Select the urgency level",
          "Submit and track status updates"
        ],
        tips: "Include photos for faster issue diagnosis."
      },
      {
        title: "Making a Rent Payment",
        steps: [
          "Go to Payments in your dashboard",
          "View current balance and due date",
          "Select payment method",
          "Enter payment amount",
          "Confirm and submit payment",
          "Download receipt for your records"
        ],
        tips: "Set up autopay to never miss a due date."
      },
      {
        title: "Viewing Lease Documents",
        steps: [
          "Navigate to Documents section",
          "Find your lease agreement",
          "View or download the signed document",
          "Access any addendums or amendments"
        ],
        tips: "Keep a personal copy of all signed documents."
      },
      {
        title: "Booking an Amenity",
        steps: [
          "Check available amenities in your portal",
          "Select the amenity you want to book",
          "Choose your preferred date and time",
          "Review any applicable fees",
          "Confirm your booking"
        ],
        tips: "Book popular amenities well in advance."
      },
      {
        title: "Filing a Complaint",
        steps: [
          "Go to the Complaints section",
          "Select the complaint category",
          "Provide detailed description",
          "Attach any supporting evidence",
          "Submit and track resolution progress"
        ],
        tips: "Be specific and factual in your description."
      }
    ]
  },
  {
    id: "vendor",
    title: "Vendor",
    icon: HardHat,
    description: "Workflows for maintenance vendors and contractors",
    workflows: [
      {
        title: "Viewing Assigned Work Orders",
        steps: [
          "Log into vendor portal",
          "View list of assigned maintenance requests",
          "Review work order details and location",
          "Accept or request reassignment"
        ],
        tips: "Check portal daily for new assignments."
      },
      {
        title: "Completing a Work Order",
        steps: [
          "Navigate to the work order",
          "Update status to 'In Progress' when starting",
          "Document work performed",
          "Add completion notes and photos",
          "Record time and materials used",
          "Mark as completed"
        ],
        tips: "Detailed notes help with future similar issues."
      },
      {
        title: "Submitting an Invoice",
        steps: [
          "Go to completed work orders",
          "Enter labor hours and material costs",
          "Attach any receipts or documentation",
          "Submit for property manager approval"
        ],
        tips: "Submit invoices promptly after completion."
      }
    ]
  },
  {
    id: "owner",
    title: "Property Owner",
    icon: Briefcase,
    description: "Workflows for property owners to monitor their investments",
    workflows: [
      {
        title: "Reviewing Financial Reports",
        steps: [
          "Access owner portal dashboard",
          "View income and expense summary",
          "Drill down into specific properties",
          "Download detailed financial reports",
          "Review profit/loss statements"
        ],
        tips: "Set up monthly report email notifications."
      },
      {
        title: "Monitoring Property Performance",
        steps: [
          "View occupancy rates across properties",
          "Check maintenance cost trends",
          "Review tenant satisfaction metrics",
          "Compare performance across portfolio"
        ],
        tips: "Use trends to identify improvement opportunities."
      },
      {
        title: "Reviewing Maintenance Expenses",
        steps: [
          "Navigate to Expenses section",
          "Filter by property and date range",
          "Review individual expense items",
          "Approve or question specific costs"
        ],
        tips: "Regular review helps catch unusual expenses early."
      }
    ]
  },
  {
    id: "superadmin",
    title: "System Administrator",
    icon: Shield,
    description: "Workflows for platform administrators",
    workflows: [
      {
        title: "Creating a New System/Organization",
        steps: [
          "Go to SuperAdmin dashboard",
          "Click 'Create System'",
          "Enter organization details",
          "Set plan type and limits",
          "Configure enabled modules",
          "Create initial admin user"
        ],
        tips: "Start with trial plan for new customers."
      },
      {
        title: "Approving Trial Requests",
        steps: [
          "View pending trial requests in Waitlist tab",
          "Review company and contact details",
          "Click 'Create as Trial' to approve",
          "System and user are auto-created",
          "Welcome email sent automatically"
        ],
        tips: "Follow up with new trials within 3 days."
      },
      {
        title: "Managing Subscription Packages",
        steps: [
          "Go to Packages tab",
          "Create or edit packages",
          "Set pricing and unit limits",
          "Configure available modules per package",
          "Activate package for use"
        ],
        tips: "Keep package names clear and descriptive."
      },
      {
        title: "User Impersonation for Support",
        steps: [
          "Search for user in Users tab",
          "Click impersonate button",
          "Enter reason for impersonation (required)",
          "Work in user's context with yellow banner visible",
          "Click 'Stop Impersonating' when done"
        ],
        tips: "Always document reason for audit trail."
      }
    ]
  }
];

export default function UserWorkflows() {
  const [activeCategory, setActiveCategory] = useState("manager");

  const activeWorkflows = workflowCategories.find(c => c.id === activeCategory);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">User Workflow Guides</h1>
          <p className="text-muted-foreground mt-2">
            Step-by-step instructions for common tasks across all user roles
          </p>
        </div>

        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="space-y-6">
          <TabsList className="flex flex-wrap gap-2 h-auto p-2 bg-muted/50">
            {workflowCategories.map((category) => {
              const Icon = category.icon;
              return (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="flex items-center gap-2 px-4 py-2"
                  data-testid={`tab-workflow-${category.id}`}
                >
                  <Icon className="h-4 w-4" />
                  {category.title}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {workflowCategories.map((category) => {
            const CategoryIcon = category.icon;
            return (
              <TabsContent key={category.id} value={category.id} className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded">
                        <CategoryIcon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle>{category.title} Workflows</CardTitle>
                        <CardDescription>{category.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                <div className="grid gap-6 md:grid-cols-2">
                  {category.workflows.map((workflow, idx) => (
                    <Card key={idx} className="overflow-hidden">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {idx + 1}
                          </Badge>
                          {workflow.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          {workflow.steps.map((step, stepIdx) => (
                            <div
                              key={stepIdx}
                              className="flex items-start gap-3 text-sm"
                            >
                              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                                {stepIdx + 1}
                              </div>
                              <span className="text-muted-foreground pt-0.5">{step}</span>
                            </div>
                          ))}
                        </div>
                        {workflow.tips && (
                          <div className="pt-3 border-t">
                            <div className="flex items-start gap-2 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-muted-foreground">
                                <span className="font-medium text-foreground">Tip:</span> {workflow.tips}
                              </span>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </div>
  );
}
