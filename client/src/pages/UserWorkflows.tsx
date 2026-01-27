import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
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
  CheckCircle2,
  Shield,
  Briefcase,
  DoorOpen,
  Car,
  Box,
  Archive,
  AlertTriangle,
  Megaphone,
  Receipt,
  PieChart,
  Settings,
  Inbox,
  Sparkles,
  FolderOpen,
  ScrollText,
  FileX,
  Waves,
  Video,
  Search,
  LayoutDashboard,
  ListChecks
} from "lucide-react";

const featureWorkflows = [
  {
    id: "dashboard",
    title: "Dashboard",
    icon: LayoutDashboard,
    description: "Central hub for monitoring your property portfolio",
    workflows: [
      {
        title: "Understanding Dashboard Metrics",
        steps: [
          "View total properties, units, and occupancy rate at a glance",
          "Monitor active leases and upcoming expirations",
          "Track open maintenance requests by priority",
          "Review recent payment activity and outstanding balances",
          "Check today's scheduled tasks and showings"
        ],
        tips: "Dashboard updates in real-time. Refresh to see the latest data."
      },
      {
        title: "Using the Showings Coordinator",
        steps: [
          "View scheduled showings by date using the calendar picker",
          "See showing details including property, unit, and prospect name",
          "Click on a showing to view full details or reschedule",
          "Track confirmed vs pending showings"
        ],
        tips: "Color-coded status helps quickly identify showing states."
      },
      {
        title: "Managing Today's Tasks",
        steps: [
          "Review tasks due today in the task panel",
          "Navigate between dates using the date picker",
          "Click a task to mark complete or view details",
          "Add new tasks directly from the dashboard"
        ],
        tips: "Complete tasks promptly to maintain high productivity scores."
      }
    ]
  },
  {
    id: "properties",
    title: "Properties",
    icon: Building2,
    description: "Manage your property portfolio",
    workflows: [
      {
        title: "Adding a New Property",
        steps: [
          "Navigate to Properties from the sidebar",
          "Click 'Add Property' button",
          "Enter property name and address (street, city, state, zip)",
          "Select property type (Apartment, House, Condo, Commercial, Mixed-use)",
          "Add description and any notes",
          "Upload property photos (exterior and common areas)",
          "Save the property"
        ],
        tips: "Complete all fields for better organization and searchability."
      },
      {
        title: "Editing Property Details",
        steps: [
          "Find the property in the list or use search",
          "Click on the property card or row",
          "Click 'Edit' button",
          "Update any fields as needed",
          "Save changes"
        ],
        tips: "Changes take effect immediately across all linked records."
      },
      {
        title: "Viewing Property Analytics",
        steps: [
          "Open a property's detail page",
          "Review occupancy metrics",
          "Check maintenance history and costs",
          "View associated units, tenants, and leases",
          "Export property data for reporting"
        ],
        tips: "Use filters to focus on specific time periods or metrics."
      },
      {
        title: "Archiving a Property",
        steps: [
          "Ensure all units are vacant and leases terminated",
          "Open property details",
          "Change status to 'Inactive'",
          "Confirm the change"
        ],
        tips: "Archived properties remain in records but are hidden from active lists."
      }
    ]
  },
  {
    id: "units",
    title: "Units",
    icon: DoorOpen,
    description: "Manage individual rental units within properties",
    workflows: [
      {
        title: "Creating a New Unit",
        steps: [
          "Navigate to Units section",
          "Click 'Add Unit' button",
          "Select the parent property",
          "Enter unit number/identifier",
          "Specify floor number",
          "Select unit type (Studio, 1BR, 2BR, 3BR, etc.)",
          "Enter square footage",
          "Set monthly rent amount",
          "Add number of bedrooms and bathrooms",
          "Add description and features",
          "Upload unit photos",
          "Save the unit"
        ],
        tips: "Accurate unit details help with marketing and tenant matching."
      },
      {
        title: "Setting Unit Status",
        steps: [
          "Open the unit details",
          "Click on status dropdown",
          "Select appropriate status: Available, Occupied, Maintenance, Reserved",
          "Status changes update property availability automatically"
        ],
        tips: "Keep status current to avoid double-booking."
      },
      {
        title: "Linking Unit to Lease",
        steps: [
          "Open unit details",
          "View current or past leases linked to this unit",
          "Create new lease directly from unit page",
          "Unit status updates automatically when lease is active"
        ],
        tips: "One active lease per unit at a time."
      },
      {
        title: "Unit Maintenance History",
        steps: [
          "Open unit details",
          "Navigate to maintenance tab",
          "View all maintenance requests for this unit",
          "Track costs and recurring issues",
          "Create new maintenance request from unit page"
        ],
        tips: "Review history before move-out to identify pre-existing issues."
      }
    ]
  },
  {
    id: "tenants",
    title: "Tenants",
    icon: Users,
    description: "Manage tenant profiles and information",
    workflows: [
      {
        title: "Adding a New Tenant",
        steps: [
          "Navigate to Tenants section",
          "Click 'Add Tenant' button",
          "Enter personal information: first name, last name, email",
          "Add phone number",
          "Optionally add emergency contact details",
          "Upload profile photo",
          "Save tenant record"
        ],
        tips: "Email is required for tenant portal access."
      },
      {
        title: "Viewing Tenant Profile",
        steps: [
          "Click on tenant name in list",
          "View personal details and contact info",
          "See current and past leases",
          "Review payment history",
          "Check maintenance requests submitted",
          "View any violations or complaints"
        ],
        tips: "Complete profiles help with communication and emergency situations."
      },
      {
        title: "Sending Communication to Tenant",
        steps: [
          "Open tenant profile",
          "Click 'Message' button",
          "Compose your message",
          "Send via internal messaging system",
          "Message appears in both your and tenant's inbox"
        ],
        tips: "All messages are logged for record-keeping."
      },
      {
        title: "Managing Tenant Documents",
        steps: [
          "Open tenant profile",
          "Navigate to documents section",
          "Upload relevant documents (ID, proof of income, etc.)",
          "Documents are stored securely and linked to tenant"
        ],
        tips: "Keep important documents organized and up-to-date."
      }
    ]
  },
  {
    id: "leases",
    title: "Leases",
    icon: ScrollText,
    description: "Create and manage lease agreements",
    workflows: [
      {
        title: "Creating a New Lease",
        steps: [
          "Navigate to Leases section",
          "Click 'New Lease' button",
          "Select property and unit",
          "Choose existing tenant or create new",
          "Set lease start and end dates",
          "Enter monthly rent amount",
          "Add security deposit amount",
          "Configure payment due date (1st, 15th, etc.)",
          "Add late fee policy if applicable",
          "Include any additional charges (pet fee, parking, storage)",
          "Review lease terms",
          "Save as draft or send for signature"
        ],
        tips: "Use lease templates for consistency across similar units."
      },
      {
        title: "Adding Lease Charges",
        steps: [
          "Open lease details",
          "Navigate to Charges tab",
          "Click 'Add Charge'",
          "Select charge type (Rent, Pet Fee, Parking, Storage, Utility, Other)",
          "Enter amount and frequency (monthly, one-time)",
          "Set effective date",
          "Save charge"
        ],
        tips: "Charges automatically appear on tenant's payment schedule."
      },
      {
        title: "Sending Lease for Digital Signature",
        steps: [
          "Open the lease",
          "Click 'Generate Agreement'",
          "Review the generated document",
          "Click 'Send for Signature'",
          "Tenant receives email with signing link",
          "Track signature status in lease details",
          "Completed agreement is stored automatically"
        ],
        tips: "Digital signatures are legally binding and timestamped."
      },
      {
        title: "Renewing a Lease",
        steps: [
          "Find expiring lease (filter by end date)",
          "Click 'Renew' button",
          "Adjust terms if needed (new end date, rent amount)",
          "Send renewal for tenant approval",
          "New lease begins when current expires"
        ],
        tips: "Start renewal process 60-90 days before expiration."
      },
      {
        title: "Assigning Parking and Storage",
        steps: [
          "Open active lease",
          "Navigate to Resources tab",
          "Click 'Assign Parking' or 'Assign Storage'",
          "Select available space from list",
          "Set monthly fee if applicable",
          "Resource is linked to lease and marked as assigned"
        ],
        tips: "Resources auto-release when lease terminates."
      }
    ]
  },
  {
    id: "maintenance",
    title: "Maintenance",
    icon: Wrench,
    description: "Handle maintenance requests and work orders",
    workflows: [
      {
        title: "Creating a Maintenance Request",
        steps: [
          "Navigate to Maintenance section",
          "Click 'New Request' button",
          "Select property and unit",
          "Choose category (Plumbing, Electrical, HVAC, Appliance, etc.)",
          "Set priority level (Low, Medium, High, Emergency)",
          "Enter detailed description of the issue",
          "Upload photos if available",
          "Save request"
        ],
        tips: "Detailed descriptions and photos speed up resolution."
      },
      {
        title: "Assigning to Vendor",
        steps: [
          "Open the maintenance request",
          "Click 'Assign Vendor'",
          "Select vendor from list (filtered by service type)",
          "Add assignment notes if needed",
          "Vendor receives notification",
          "Status changes to 'Assigned'"
        ],
        tips: "Match vendor specialty to issue type for best results."
      },
      {
        title: "Scheduling Work",
        steps: [
          "Open assigned request",
          "Click 'Schedule'",
          "Select date and time for work",
          "Coordinate with tenant if unit access needed",
          "Update request with scheduled date",
          "Status changes to 'Scheduled'"
        ],
        tips: "Confirm tenant availability before scheduling."
      },
      {
        title: "Closing a Request",
        steps: [
          "Open completed maintenance request",
          "Click 'Close Request'",
          "Enter completion date",
          "Add final notes on work performed",
          "Enter actual cost (labor and materials)",
          "Upload completion photos if applicable",
          "Status changes to 'Closed'"
        ],
        tips: "Accurate cost tracking helps with budgeting and asset decisions."
      },
      {
        title: "Filtering and Searching Requests",
        steps: [
          "Use status tabs (New, Assigned, Scheduled, Closed)",
          "Filter by property using dropdown",
          "Filter by priority level",
          "Use search to find by description or unit",
          "Sort by date, priority, or property"
        ],
        tips: "Address high-priority and emergency requests first."
      }
    ]
  },
  {
    id: "vendors",
    title: "Vendors",
    icon: HardHat,
    description: "Manage maintenance contractors and service providers",
    workflows: [
      {
        title: "Adding a New Vendor",
        steps: [
          "Navigate to Vendors section",
          "Click 'Add Vendor' button",
          "Enter company name",
          "Add primary contact name",
          "Enter email and phone number",
          "Add company address",
          "Select service types (Plumbing, Electrical, HVAC, General, etc.)",
          "Enter hourly rate (for reference)",
          "Classify as Internal or External",
          "Set status to Active",
          "Save vendor"
        ],
        tips: "Keep vendor contact info current for quick emergency response."
      },
      {
        title: "Viewing Vendor Work History",
        steps: [
          "Open vendor details",
          "View all maintenance requests assigned to vendor",
          "See completion rate and average time to close",
          "Review total costs from this vendor",
          "Check ratings and feedback if available"
        ],
        tips: "Regular performance reviews help maintain quality."
      },
      {
        title: "Deactivating a Vendor",
        steps: [
          "Open vendor details",
          "Change status to 'Inactive'",
          "Add note explaining reason",
          "Vendor no longer appears in assignment dropdown",
          "Historical records remain intact"
        ],
        tips: "Deactivate rather than delete to preserve history."
      }
    ]
  },
  {
    id: "amenities",
    title: "Amenities",
    icon: Waves,
    description: "Configure and manage property amenities",
    workflows: [
      {
        title: "Adding an Amenity",
        steps: [
          "Navigate to Amenities section",
          "Click 'Add Amenity' button",
          "Select the property",
          "Enter amenity name (Pool, Gym, Clubhouse, etc.)",
          "Add location within property",
          "Set open hours",
          "Add rules and guidelines",
          "Toggle 'Requires Booking' if reservations needed",
          "Toggle 'Is Paid' if there's a fee",
          "Toggle 'Show in Tenant Portal' for visibility",
          "Save amenity"
        ],
        tips: "Clear rules prevent misuse and conflicts."
      },
      {
        title: "Managing Amenity Bookings",
        steps: [
          "Open amenity details",
          "View booking calendar",
          "See all reservations by date",
          "Approve or deny pending bookings",
          "Handle conflicts or double-bookings"
        ],
        tips: "Set reasonable booking limits per tenant."
      },
      {
        title: "Temporarily Closing an Amenity",
        steps: [
          "Open amenity details",
          "Change status to 'Inactive'",
          "Add note explaining reason (maintenance, weather, etc.)",
          "Notify affected tenants via announcement",
          "Reactivate when ready"
        ],
        tips: "Communicate closures proactively to avoid frustration."
      }
    ]
  },
  {
    id: "parking",
    title: "Parking",
    icon: Car,
    description: "Manage parking spaces and assignments",
    workflows: [
      {
        title: "Adding Parking Spaces",
        steps: [
          "Navigate to Parking section",
          "Click 'Add Space' button",
          "Select the property",
          "Enter space label/number",
          "Select type (Covered, Uncovered, Garage)",
          "Toggle EV charger availability",
          "Set initial status to 'Available'",
          "Save parking space"
        ],
        tips: "Use consistent labeling for easy identification."
      },
      {
        title: "Assigning Parking to Tenant",
        steps: [
          "Open the tenant's active lease",
          "Navigate to Resources tab",
          "Click 'Assign Parking'",
          "Select available space from list",
          "Set monthly parking fee",
          "Space status changes to 'Assigned'",
          "Charge is added to lease"
        ],
        tips: "Parking can also be assigned from the Parking section directly."
      },
      {
        title: "Releasing a Parking Space",
        steps: [
          "Open the lease with assigned parking",
          "Navigate to Resources tab",
          "Click 'Remove' next to parking assignment",
          "Confirm removal",
          "Space returns to 'Available' status"
        ],
        tips: "Spaces auto-release when lease terminates."
      }
    ]
  },
  {
    id: "storage",
    title: "Storage",
    icon: Box,
    description: "Manage storage units and rentals",
    workflows: [
      {
        title: "Adding Storage Units",
        steps: [
          "Navigate to Storage section",
          "Click 'Add Storage' button",
          "Select the property",
          "Enter unit label/number",
          "Select size (Small, Medium, Large)",
          "Set monthly rate",
          "Add any notes",
          "Set status to 'Available'",
          "Save storage unit"
        ],
        tips: "Include dimensions in notes for tenant reference."
      },
      {
        title: "Assigning Storage to Tenant",
        steps: [
          "Open tenant's active lease",
          "Navigate to Resources tab",
          "Click 'Assign Storage'",
          "Select available unit from list",
          "Confirm monthly rate",
          "Unit status changes to 'Assigned'",
          "Charge added to lease automatically"
        ],
        tips: "Storage fees appear on tenant's monthly statement."
      }
    ]
  },
  {
    id: "assets",
    title: "Assets",
    icon: Archive,
    description: "Track property and unit assets with maintenance history",
    workflows: [
      {
        title: "Adding an Asset",
        steps: [
          "Navigate to Assets section",
          "Click 'Add Asset' button",
          "Enter asset name (Refrigerator, HVAC Unit, Water Heater, etc.)",
          "Select category (Appliance, HVAC, Plumbing, Electrical, Fixture)",
          "Select property (required) and unit (optional)",
          "Enter serial number, model, manufacturer",
          "Set condition (Excellent, Good, Fair, Poor, Needs Repair)",
          "Set status (Active, Inactive, In Maintenance, Retired)",
          "Add purchase date and cost",
          "Enter warranty expiry date if applicable",
          "Add notes",
          "Save asset"
        ],
        tips: "Track warranty dates to maximize coverage claims."
      },
      {
        title: "Recording Maintenance History",
        steps: [
          "Open asset details",
          "Click 'Add Maintenance Record'",
          "Enter date of service",
          "Select vendor who performed work",
          "Enter description of work performed",
          "Add cost of service",
          "Upload any documentation",
          "Save record"
        ],
        tips: "Complete maintenance history helps with replacement decisions."
      },
      {
        title: "Retiring an Asset",
        steps: [
          "Open asset details",
          "Change status to 'Retired'",
          "Add note with retirement reason",
          "Asset moves to retired list",
          "Create new asset for replacement if applicable"
        ],
        tips: "Keep retired assets for historical cost analysis."
      }
    ]
  },
  {
    id: "inspections",
    title: "Inspections",
    icon: ClipboardCheck,
    description: "Conduct and document property inspections",
    workflows: [
      {
        title: "Scheduling an Inspection",
        steps: [
          "Navigate to Inspections section",
          "Click 'New Inspection' button",
          "Select inspection type (Move-in, Routine, Move-out)",
          "Select property and unit",
          "Set scheduled date",
          "Assign inspector (manager or staff)",
          "Add any notes or special instructions",
          "Save inspection"
        ],
        tips: "Schedule move-in inspections before tenant arrival."
      },
      {
        title: "Conducting the Inspection",
        steps: [
          "Open the scheduled inspection",
          "Click 'Start Inspection'",
          "Status changes to 'In Progress'",
          "Go through each checklist area (Kitchen, Bath, Living, etc.)",
          "For each item, mark as: OK, Needs Attention, or leave Pending",
          "Add notes for any issues found",
          "Take photos of conditions or problems",
          "Add captions to photos"
        ],
        tips: "Be thorough - documentation protects all parties."
      },
      {
        title: "Completing an Inspection",
        steps: [
          "Review all checklist items are marked",
          "Add overall summary notes",
          "Click 'Complete Inspection'",
          "Status changes to 'Completed'",
          "Report is generated and stored"
        ],
        tips: "Share completed reports with tenants for acknowledgment."
      },
      {
        title: "Creating Maintenance from Inspection",
        steps: [
          "Review items marked 'Needs Attention'",
          "Click 'Create Maintenance Request' on the item",
          "Request is pre-filled with inspection details",
          "Add additional information if needed",
          "Submit request for processing"
        ],
        tips: "Link inspection findings to maintenance for complete tracking."
      }
    ]
  },
  {
    id: "violations",
    title: "Violations",
    icon: AlertTriangle,
    description: "Track and manage lease and property violations",
    workflows: [
      {
        title: "Recording a Violation",
        steps: [
          "Navigate to Violations section",
          "Click 'Add Violation' button",
          "Enter violation title",
          "Add detailed description",
          "Select property (required)",
          "Select unit if applicable",
          "Select tenant if applicable",
          "Set date issued",
          "Set status to 'Open'",
          "Upload any supporting attachments (photos, documents)",
          "Save violation"
        ],
        tips: "Document violations promptly with clear evidence."
      },
      {
        title: "Resolving a Violation",
        steps: [
          "Open the violation record",
          "Review tenant response or corrective action",
          "Add resolution notes",
          "Change status to 'Resolved'",
          "Update date of resolution",
          "Save changes"
        ],
        tips: "Keep records of all communications regarding violations."
      },
      {
        title: "Escalating Repeated Violations",
        steps: [
          "Review tenant's violation history",
          "Document pattern of behavior",
          "Issue formal warning or notice",
          "Consult with legal if termination may be necessary",
          "Follow proper lease termination procedures"
        ],
        tips: "Always follow local laws and lease terms for escalations."
      }
    ]
  },
  {
    id: "complaints",
    title: "Complaints",
    icon: Inbox,
    description: "Handle tenant complaints and concerns",
    workflows: [
      {
        title: "Reviewing New Complaints",
        steps: [
          "Navigate to Complaints section",
          "View complaints by status (New, In Progress, Resolved)",
          "Click on complaint to view details",
          "See category, priority, and description",
          "Review any attachments submitted"
        ],
        tips: "Address high-priority complaints promptly."
      },
      {
        title: "Processing a Complaint",
        steps: [
          "Open the complaint",
          "Change status to 'In Progress'",
          "Add internal notes (not visible to tenant)",
          "Investigate the issue",
          "Take appropriate action",
          "Document all steps taken"
        ],
        tips: "Internal notes help team members understand progress."
      },
      {
        title: "Resolving a Complaint",
        steps: [
          "Complete investigation and action",
          "Add resolution summary to notes",
          "Change status to 'Resolved'",
          "Optionally notify tenant of resolution",
          "Complaint is archived"
        ],
        tips: "Follow up with tenant to ensure satisfaction."
      }
    ]
  },
  {
    id: "announcements",
    title: "Announcements",
    icon: Megaphone,
    description: "Communicate with tenants through announcements",
    workflows: [
      {
        title: "Creating an Announcement",
        steps: [
          "Navigate to Announcements section",
          "Click 'New Announcement' button",
          "Enter announcement title",
          "Write the content/message",
          "Select target audience: All, Specific Property, or Specific Floor",
          "Set start date and time",
          "Optionally set end date for expiration",
          "For recurring, select days of week",
          "Save as Draft or Publish immediately"
        ],
        tips: "Preview announcements before publishing."
      },
      {
        title: "Scheduling Recurring Announcements",
        steps: [
          "Create new announcement",
          "Enable recurring option",
          "Select which days of week to repeat",
          "Set the time to display each day",
          "Announcement appears on selected days"
        ],
        tips: "Use for weekly reminders like trash collection days."
      },
      {
        title: "Archiving Announcements",
        steps: [
          "Find the announcement in list",
          "Change status to 'Archived'",
          "Announcement no longer displays to tenants",
          "Record remains for historical reference"
        ],
        tips: "Archive outdated announcements to keep portal clean."
      }
    ]
  },
  {
    id: "showings",
    title: "Showings",
    icon: Calendar,
    description: "Schedule and manage property showings for prospects",
    workflows: [
      {
        title: "Viewing Your Showing Calendar",
        steps: [
          "Navigate to Showings section",
          "View showings in calendar or list format",
          "Filter by property or date range",
          "See status of each showing (Pending, Confirmed, Completed, Cancelled)"
        ],
        tips: "Sync with your personal calendar to avoid conflicts."
      },
      {
        title: "Creating a Showing Manually",
        steps: [
          "Click 'Schedule Showing' button",
          "Select property and unit",
          "Enter prospect name and contact info",
          "Select date and time",
          "Add any notes about the prospect",
          "Save showing"
        ],
        tips: "Confirm showings 24 hours in advance."
      },
      {
        title: "Managing Public Booking Link",
        steps: [
          "Go to Availability Settings",
          "Set your available hours for showings",
          "Add blackout dates for unavailable times",
          "Share public booking link with prospects",
          "Prospects can self-schedule available slots"
        ],
        tips: "Public booking reduces scheduling back-and-forth."
      },
      {
        title: "Completing a Showing",
        steps: [
          "After showing the property, open the record",
          "Update status to 'Completed'",
          "Add notes about prospect interest level",
          "If interested, create application or follow-up task"
        ],
        tips: "Quick notes help remember prospects when reviewing applications."
      }
    ]
  },
  {
    id: "applications",
    title: "Applications",
    icon: FileText,
    description: "Manage rental applications and applicant screening",
    workflows: [
      {
        title: "Creating an Application Form",
        steps: [
          "Navigate to Application Forms section",
          "Click 'Create Form' button",
          "Enter form name and description",
          "Add form fields: Personal Info, Employment, References, etc.",
          "Configure required vs optional fields",
          "Set form status to Active",
          "Save and get shareable link"
        ],
        tips: "Customize forms for different property types."
      },
      {
        title: "Reviewing Applications",
        steps: [
          "Navigate to Applications section",
          "View applications by status (Submitted, Under Review, Approved, Denied)",
          "Click on application to view details",
          "Review all submitted information",
          "Check attachments (ID, proof of income, etc.)",
          "View activity log for application history"
        ],
        tips: "Use consistent criteria for fair evaluation."
      },
      {
        title: "Processing an Application",
        steps: [
          "Open application details",
          "Change status to 'Under Review'",
          "Run background and credit checks as needed",
          "Verify employment and references",
          "Add notes at each step",
          "Make approval decision"
        ],
        tips: "Document all verification steps for compliance."
      },
      {
        title: "Approving an Application",
        steps: [
          "Complete review process",
          "Change status to 'Approved'",
          "Notify applicant of approval",
          "Create new lease from application",
          "Application data pre-fills tenant record"
        ],
        tips: "Move quickly on approvals to secure good tenants."
      }
    ]
  },
  {
    id: "terminations",
    title: "Terminations",
    icon: FileX,
    description: "Handle lease terminations and move-outs",
    workflows: [
      {
        title: "Initiating a Lease Termination",
        steps: [
          "Navigate to Terminations section",
          "Click 'New Termination' button",
          "Select the lease to terminate",
          "Select termination type (End of Lease, Early, Eviction)",
          "Enter expected move-out date",
          "Add reason for termination",
          "Note any fees or charges applicable",
          "Save termination request"
        ],
        tips: "Follow required notice periods per lease terms."
      },
      {
        title: "Processing Move-Out",
        steps: [
          "Schedule move-out inspection",
          "Conduct final walkthrough",
          "Document unit condition",
          "Note any damages beyond normal wear",
          "Calculate security deposit disposition"
        ],
        tips: "Compare to move-in inspection photos."
      },
      {
        title: "Completing Termination",
        steps: [
          "Finalize all charges and credits",
          "Process security deposit return or charges",
          "Update lease status to 'Terminated'",
          "Update unit status to 'Available' or 'Maintenance'",
          "Archive tenant records"
        ],
        tips: "Return deposits within legally required timeframe."
      }
    ]
  },
  {
    id: "tasks",
    title: "Tasks",
    icon: ListChecks,
    description: "Manage to-do items and action reminders",
    workflows: [
      {
        title: "Creating a Task",
        steps: [
          "Navigate to Tasks section",
          "Click 'Add Task' button",
          "Enter task title",
          "Add description with details",
          "Set due date",
          "Select priority (Low, Medium, High)",
          "Assign to yourself or team member",
          "Link to property or tenant if relevant",
          "Save task"
        ],
        tips: "Break large projects into smaller, actionable tasks."
      },
      {
        title: "Managing Daily Tasks",
        steps: [
          "View tasks filtered by due date",
          "Check off completed tasks",
          "Reschedule overdue items",
          "Add notes as you work",
          "Track completion over time"
        ],
        tips: "Start each day reviewing your task list."
      },
      {
        title: "Setting Up Recurring Tasks",
        steps: [
          "Create task as normal",
          "Enable recurring option",
          "Set frequency (daily, weekly, monthly)",
          "Task recreates automatically when completed"
        ],
        tips: "Use for regular activities like invoice generation."
      }
    ]
  },
  {
    id: "payments",
    title: "Payments",
    icon: CreditCard,
    description: "Track rent payments and tenant balances",
    workflows: [
      {
        title: "Recording a Payment",
        steps: [
          "Navigate to Payments section",
          "Click 'Record Payment' button",
          "Select the lease",
          "Enter payment amount",
          "Select payment type (Rent, Deposit, Fee, Other)",
          "Select payment method (Check, Cash, ACH, Credit Card)",
          "Enter payment date",
          "Add reference number if applicable",
          "Save payment"
        ],
        tips: "Record payments on the day received for accurate tracking."
      },
      {
        title: "Viewing Payment History",
        steps: [
          "Filter payments by property, tenant, or date range",
          "View payment status (Posted, Pending, Void)",
          "See running balance per lease",
          "Export payment reports for accounting"
        ],
        tips: "Reconcile payments with bank statements regularly."
      },
      {
        title: "Handling Late Payments",
        steps: [
          "Identify overdue accounts",
          "Send payment reminder to tenant",
          "Apply late fee per lease terms",
          "Document all collection attempts",
          "Escalate to formal notice if needed"
        ],
        tips: "Consistent enforcement prevents chronic late payment."
      }
    ]
  },
  {
    id: "expenses",
    title: "Expenses",
    icon: Receipt,
    description: "Track property expenses and costs",
    workflows: [
      {
        title: "Recording an Expense",
        steps: [
          "Navigate to Expenses section",
          "Click 'Add Expense' button",
          "Select expense category (Maintenance, Utilities, Insurance, etc.)",
          "Select property",
          "Enter vendor or payee name",
          "Enter expense amount",
          "Add expense date",
          "Upload receipt or invoice",
          "Add description or notes",
          "Save expense"
        ],
        tips: "Keep receipts for tax and audit purposes."
      },
      {
        title: "Reviewing Expense Reports",
        steps: [
          "Filter expenses by property, category, or date",
          "View totals by category",
          "Compare to budget if set",
          "Identify cost trends",
          "Export for accounting"
        ],
        tips: "Monthly reviews help catch unusual expenses early."
      }
    ]
  },
  {
    id: "documents",
    title: "Documents",
    icon: FolderOpen,
    description: "Store and organize property documents",
    workflows: [
      {
        title: "Uploading a Document",
        steps: [
          "Navigate to Documents section",
          "Click 'Upload Document' button",
          "Select file from your computer",
          "Enter document name",
          "Select category (Lease, Insurance, Legal, Maintenance, etc.)",
          "Link to property if applicable",
          "Add description or notes",
          "Save document"
        ],
        tips: "Use consistent naming conventions for easy searching."
      },
      {
        title: "Organizing Documents",
        steps: [
          "View documents by category or property",
          "Use search to find specific documents",
          "Update document details as needed",
          "Delete outdated documents"
        ],
        tips: "Keep important documents like insurance current."
      }
    ]
  },
  {
    id: "reports",
    title: "Reports",
    icon: PieChart,
    description: "Generate financial and operational reports",
    workflows: [
      {
        title: "Generating a Report",
        steps: [
          "Navigate to Reports section",
          "Select report type (Rent Roll, Income, Expenses, Occupancy)",
          "Set date range",
          "Filter by property if needed",
          "Click 'Generate Report'",
          "View report on screen",
          "Export to PDF or Excel"
        ],
        tips: "Schedule regular reports for consistent monitoring."
      },
      {
        title: "Understanding the Rent Roll",
        steps: [
          "Generate Rent Roll report",
          "View all active leases with rent amounts",
          "See current balances and payment status",
          "Identify upcoming lease expirations",
          "Track occupancy by property"
        ],
        tips: "Review rent roll weekly to catch payment issues early."
      }
    ]
  },
  {
    id: "ai",
    title: "AI Assistant",
    icon: Sparkles,
    description: "Get AI-powered help and insights",
    workflows: [
      {
        title: "Using the AI Assistant",
        steps: [
          "Navigate to AI Assistant section",
          "Type your question or request",
          "AI analyzes your data and provides insights",
          "Ask follow-up questions for clarification",
          "Use suggestions to take action"
        ],
        tips: "Be specific in your questions for better answers."
      },
      {
        title: "Common AI Queries",
        steps: [
          "Ask about maintenance trends: 'Which units have the most maintenance requests?'",
          "Get financial insights: 'What is my total outstanding rent?'",
          "Request summaries: 'Summarize lease expirations this quarter'",
          "Get recommendations: 'Which vendors have the best completion rates?'"
        ],
        tips: "AI learns from your data to provide personalized insights."
      }
    ]
  },
  {
    id: "settings",
    title: "Settings",
    icon: Settings,
    description: "Configure your account and system preferences",
    workflows: [
      {
        title: "Updating Profile Information",
        steps: [
          "Navigate to Settings",
          "Go to Profile tab",
          "Update your name, email, or phone",
          "Upload new profile photo",
          "Save changes"
        ],
        tips: "Keep contact info current for notifications."
      },
      {
        title: "Changing Password",
        steps: [
          "Navigate to Settings",
          "Go to Security tab",
          "Enter current password",
          "Enter new password (twice)",
          "Click 'Update Password'"
        ],
        tips: "Use strong, unique passwords."
      },
      {
        title: "Managing Notification Preferences",
        steps: [
          "Navigate to Settings",
          "Go to Notifications tab",
          "Enable/disable notification types",
          "Choose delivery method (email, in-app)",
          "Save preferences"
        ],
        tips: "Balance staying informed with avoiding notification fatigue."
      },
      {
        title: "Configuring Organization Settings",
        steps: [
          "Navigate to Settings (requires admin role)",
          "Go to Organization tab",
          "Update company name and contact info",
          "Upload company logo",
          "Configure default settings for new users"
        ],
        tips: "Logo appears on tenant-facing communications."
      }
    ]
  },
  {
    id: "messages",
    title: "Messages & Inbox",
    icon: Inbox,
    description: "Internal communication system",
    workflows: [
      {
        title: "Sending a Message",
        steps: [
          "Navigate to Inbox",
          "Click 'New Message' button",
          "Select recipient(s)",
          "Enter subject line",
          "Compose your message",
          "Attach files if needed",
          "Send message"
        ],
        tips: "Use clear subject lines for easy reference."
      },
      {
        title: "Managing Conversations",
        steps: [
          "View inbox for received messages",
          "Click on conversation to open",
          "Read message and any attachments",
          "Reply to continue conversation",
          "Archive old conversations"
        ],
        tips: "Respond promptly to maintain good communication."
      }
    ]
  },
  {
    id: "calendar",
    title: "Calendar",
    icon: Calendar,
    description: "View scheduled events and appointments",
    workflows: [
      {
        title: "Viewing the Calendar",
        steps: [
          "Navigate to Calendar section",
          "View by day, week, or month",
          "See all scheduled events: showings, inspections, tasks",
          "Click on event for details",
          "Filter by event type"
        ],
        tips: "Start each day with calendar review."
      },
      {
        title: "Adding Calendar Events",
        steps: [
          "Click on date to add event",
          "Enter event title and details",
          "Set date and time",
          "Add reminders if needed",
          "Save event"
        ],
        tips: "Color-code events for quick visual reference."
      }
    ]
  }
];

const roleBasedWorkflows = [
  {
    id: "tenant-portal",
    title: "Tenant Portal",
    icon: Home,
    description: "Complete guide for tenant self-service features",
    workflows: [
      {
        title: "Accessing Your Tenant Portal",
        steps: [
          "Go to the login page",
          "Enter your email and password",
          "View your dashboard with account overview",
          "See lease details, balance, and announcements"
        ],
        tips: "Bookmark the portal for quick access."
      },
      {
        title: "Submitting a Maintenance Request",
        steps: [
          "Click 'Maintenance' in your portal",
          "Click 'New Request' button",
          "Select issue category",
          "Describe the problem in detail",
          "Take and upload photos if possible",
          "Indicate preferred access times",
          "Submit request",
          "Track status and receive updates"
        ],
        tips: "Clear photos help maintenance staff prepare properly."
      },
      {
        title: "Making a Rent Payment",
        steps: [
          "Go to Payments section in portal",
          "View current balance and due date",
          "Click 'Make Payment'",
          "Enter payment amount",
          "Select payment method",
          "Enter payment details",
          "Review and confirm",
          "Download receipt"
        ],
        tips: "Set up autopay to avoid late fees."
      },
      {
        title: "Viewing Your Lease Agreement",
        steps: [
          "Navigate to Lease section in portal",
          "View active lease details",
          "See rent amount, dates, and terms",
          "Download signed lease document",
          "View any addendums or amendments"
        ],
        tips: "Review your lease periodically to understand your rights."
      },
      {
        title: "Viewing Announcements",
        steps: [
          "Check dashboard for latest announcements",
          "Click on announcement for full details",
          "View past announcements in announcements section"
        ],
        tips: "Check announcements regularly for important updates."
      },
      {
        title: "Submitting a Complaint",
        steps: [
          "Navigate to Complaints section",
          "Click 'Submit Complaint'",
          "Select complaint category",
          "Describe the issue",
          "Attach photos or documents if relevant",
          "Submit and track status"
        ],
        tips: "Be specific and factual for faster resolution."
      },
      {
        title: "Booking an Amenity",
        steps: [
          "View available amenities in portal",
          "Select amenity to book",
          "Choose date and time slot",
          "Review any fees or rules",
          "Confirm booking",
          "Receive confirmation"
        ],
        tips: "Book popular amenities in advance."
      }
    ]
  },
  {
    id: "vendor-portal",
    title: "Vendor Portal",
    icon: HardHat,
    description: "Guide for maintenance vendors and contractors",
    workflows: [
      {
        title: "Accessing Vendor Portal",
        steps: [
          "Login with vendor credentials",
          "View assigned work orders dashboard",
          "See pending and scheduled jobs"
        ],
        tips: "Check portal daily for new assignments."
      },
      {
        title: "Viewing Work Order Details",
        steps: [
          "Click on assigned work order",
          "View property and unit information",
          "Read issue description and notes",
          "View photos if attached",
          "See scheduled date and priority"
        ],
        tips: "Review all details before going on-site."
      },
      {
        title: "Updating Work Order Status",
        steps: [
          "Open assigned work order",
          "Update status when starting (In Progress)",
          "Add notes about work performed",
          "Upload completion photos",
          "Mark as completed when done",
          "Enter time and materials used"
        ],
        tips: "Real-time updates keep property managers informed."
      },
      {
        title: "Submitting Work Completion",
        steps: [
          "Complete all work",
          "Take photos of completed work",
          "Enter detailed completion notes",
          "Log labor hours and materials",
          "Submit for manager approval"
        ],
        tips: "Detailed notes prevent disputes later."
      }
    ]
  },
  {
    id: "owner-portal",
    title: "Owner Portal",
    icon: Briefcase,
    description: "Guide for property owners to monitor investments",
    workflows: [
      {
        title: "Viewing Portfolio Overview",
        steps: [
          "Login to owner portal",
          "View dashboard with all properties",
          "See total units and occupancy rate",
          "Review income summary",
          "Check expense totals"
        ],
        tips: "Dashboard provides at-a-glance portfolio health."
      },
      {
        title: "Reviewing Property Performance",
        steps: [
          "Select specific property",
          "View occupancy history",
          "Review income vs expenses",
          "Check maintenance costs",
          "See tenant turnover rates"
        ],
        tips: "Compare properties to identify best performers."
      },
      {
        title: "Accessing Financial Reports",
        steps: [
          "Navigate to Reports section",
          "Select report type (Income, Expense, Cash Flow)",
          "Choose date range",
          "Filter by property",
          "Generate and download report"
        ],
        tips: "Monthly reports help with tax planning."
      },
      {
        title: "Reviewing Maintenance Activity",
        steps: [
          "View maintenance summary by property",
          "See costs by category",
          "Review vendor performance",
          "Identify recurring issues"
        ],
        tips: "High maintenance costs may indicate capital improvement needs."
      }
    ]
  },
  {
    id: "superadmin-portal",
    title: "SuperAdmin Portal",
    icon: Shield,
    description: "Platform administration and system management",
    workflows: [
      {
        title: "Managing Systems/Organizations",
        steps: [
          "Access SuperAdmin dashboard",
          "View all systems in Systems tab",
          "Click 'Create System' for new organization",
          "Enter system name and slug",
          "Set plan type (Trial or Standard)",
          "Configure limits (properties, users)",
          "Save system"
        ],
        tips: "Use meaningful slugs for easy identification."
      },
      {
        title: "Configuring System Modules",
        steps: [
          "Click settings icon on system row",
          "Go to Modules tab",
          "Toggle modules on/off for this system",
          "Changes take effect immediately",
          "Save configuration"
        ],
        tips: "Disable unused modules for cleaner interface."
      },
      {
        title: "Managing Subscription Packages",
        steps: [
          "Go to Packages tab",
          "Click 'Create Package'",
          "Enter package name and description",
          "Set unit limits",
          "Select included modules",
          "Set monthly and yearly pricing",
          "Activate package"
        ],
        tips: "Create packages for different customer segments."
      },
      {
        title: "Approving Trial Requests",
        steps: [
          "Go to Waitlist tab",
          "Review pending trial requests",
          "View company and contact details",
          "Click 'Create as Trial' to approve",
          "System created with 14-day trial",
          "Welcome email sent to user",
          "Request marked as converted"
        ],
        tips: "Follow up with new trials within 3 days for best conversion."
      },
      {
        title: "User Impersonation",
        steps: [
          "Go to Users tab",
          "Search for user by name or email",
          "Click impersonate button",
          "Enter reason for impersonation (required)",
          "Session switches to user's context",
          "Yellow banner shows impersonation active",
          "Click 'Stop Impersonating' when done"
        ],
        tips: "Only impersonate for legitimate support purposes."
      },
      {
        title: "Viewing System Analytics",
        steps: [
          "View system overview on dashboard",
          "See total systems, users, properties",
          "Monitor trial conversion rates",
          "Track active vs suspended systems"
        ],
        tips: "Regular monitoring helps identify trends."
      }
    ]
  }
];

export default function UserWorkflows() {
  const [activeTab, setActiveTab] = useState("features");
  const [activeFeature, setActiveFeature] = useState("dashboard");
  const [activeRole, setActiveRole] = useState("tenant-portal");

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Managator User Workflow Guides</h1>
          <p className="text-muted-foreground mt-2">
            Comprehensive step-by-step instructions for every feature in the platform
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="h-auto p-1">
            <TabsTrigger value="features" className="px-6 py-2" data-testid="tab-features">
              All Features
            </TabsTrigger>
            <TabsTrigger value="roles" className="px-6 py-2" data-testid="tab-roles">
              By User Role
            </TabsTrigger>
          </TabsList>

          <TabsContent value="features" className="space-y-6">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 md:col-span-3">
                <Card className="sticky top-4">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">Features</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="max-h-[600px] overflow-y-auto">
                      {featureWorkflows.map((feature) => {
                        const Icon = feature.icon;
                        return (
                          <button
                            key={feature.id}
                            onClick={() => setActiveFeature(feature.id)}
                            className={`w-full flex items-center gap-2 px-4 py-2 text-left text-sm hover:bg-muted transition-colors ${
                              activeFeature === feature.id ? "bg-muted font-medium" : ""
                            }`}
                            data-testid={`feature-nav-${feature.id}`}
                          >
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            {feature.title}
                          </button>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="col-span-12 md:col-span-9">
                {featureWorkflows.filter(f => f.id === activeFeature).map((feature) => {
                  const FeatureIcon = feature.icon;
                  return (
                    <div key={feature.id} className="space-y-6">
                      <Card>
                        <CardHeader>
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded">
                              <FeatureIcon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <CardTitle>{feature.title}</CardTitle>
                              <CardDescription>{feature.description}</CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                      </Card>

                      <Accordion type="single" collapsible className="space-y-2">
                        {feature.workflows.map((workflow, idx) => (
                          <AccordionItem
                            key={idx}
                            value={`workflow-${idx}`}
                            className="border bg-card rounded px-4"
                          >
                            <AccordionTrigger className="hover:no-underline py-4">
                              <div className="flex items-center gap-3">
                                <Badge variant="outline" className="text-xs shrink-0">
                                  {idx + 1}
                                </Badge>
                                <span className="text-left font-medium">{workflow.title}</span>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent className="pb-4">
                              <div className="space-y-4 pt-2">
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
                                        <span className="font-medium text-foreground">Pro Tip:</span> {workflow.tips}
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="roles" className="space-y-6">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 md:col-span-3">
                <Card className="sticky top-4">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">User Portals</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    {roleBasedWorkflows.map((role) => {
                      const Icon = role.icon;
                      return (
                        <button
                          key={role.id}
                          onClick={() => setActiveRole(role.id)}
                          className={`w-full flex items-center gap-2 px-4 py-3 text-left text-sm hover:bg-muted transition-colors ${
                            activeRole === role.id ? "bg-muted font-medium" : ""
                          }`}
                          data-testid={`role-nav-${role.id}`}
                        >
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          {role.title}
                        </button>
                      );
                    })}
                  </CardContent>
                </Card>
              </div>

              <div className="col-span-12 md:col-span-9">
                {roleBasedWorkflows.filter(r => r.id === activeRole).map((role) => {
                  const RoleIcon = role.icon;
                  return (
                    <div key={role.id} className="space-y-6">
                      <Card>
                        <CardHeader>
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded">
                              <RoleIcon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <CardTitle>{role.title}</CardTitle>
                              <CardDescription>{role.description}</CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                      </Card>

                      <Accordion type="single" collapsible className="space-y-2">
                        {role.workflows.map((workflow, idx) => (
                          <AccordionItem
                            key={idx}
                            value={`workflow-${idx}`}
                            className="border bg-card rounded px-4"
                          >
                            <AccordionTrigger className="hover:no-underline py-4">
                              <div className="flex items-center gap-3">
                                <Badge variant="outline" className="text-xs shrink-0">
                                  {idx + 1}
                                </Badge>
                                <span className="text-left font-medium">{workflow.title}</span>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent className="pb-4">
                              <div className="space-y-4 pt-2">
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
                                        <span className="font-medium text-foreground">Pro Tip:</span> {workflow.tips}
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  );
                })}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
