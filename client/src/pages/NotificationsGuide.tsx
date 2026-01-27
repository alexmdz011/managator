import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Bell,
  Mail,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Building2,
  Users,
  Key,
  Wrench,
  CreditCard,
  ClipboardCheck,
  FileText,
  Calendar,
  HardHat,
  Home,
  Shield,
  Briefcase,
  DoorOpen,
  Car,
  Box,
  Archive,
  Megaphone,
  Receipt,
  PieChart,
  Settings,
  Inbox,
  Sparkles,
  FolderOpen,
  ScrollText,
  Video,
  LayoutDashboard,
  ListChecks,
  Zap,
  Timer,
  BellOff,
  Send
} from "lucide-react";

interface NotificationEvent {
  event: string;
  recipients: string;
  inApp: boolean;
  email: "immediate" | "digest" | "preference" | "no";
  priority: "critical" | "high" | "normal" | "low";
}

interface ModuleNotifications {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  events: NotificationEvent[];
}

const moduleNotifications: ModuleNotifications[] = [
  {
    id: "properties",
    title: "Properties",
    icon: Building2,
    description: "Property management notifications",
    events: [
      { event: "Property created", recipients: "Manager who created", inApp: true, email: "no", priority: "low" },
      { event: "Property details updated", recipients: "All property managers", inApp: true, email: "digest", priority: "low" },
      { event: "Property deactivated", recipients: "All property managers + Owners", inApp: true, email: "immediate", priority: "high" },
      { event: "Property reactivated", recipients: "All property managers", inApp: true, email: "digest", priority: "normal" },
      { event: "New manager assigned to property", recipients: "Assigned manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Manager removed from property", recipients: "Removed manager", inApp: true, email: "immediate", priority: "normal" }
    ]
  },
  {
    id: "units",
    title: "Units",
    icon: Home,
    description: "Unit status and changes",
    events: [
      { event: "Unit created", recipients: "Property manager", inApp: true, email: "no", priority: "low" },
      { event: "Unit marked available", recipients: "Property manager", inApp: true, email: "digest", priority: "normal" },
      { event: "Unit marked occupied", recipients: "Property manager", inApp: true, email: "no", priority: "low" },
      { event: "Unit marked under maintenance", recipients: "Maintenance team", inApp: true, email: "digest", priority: "normal" },
      { event: "Unit rent price changed", recipients: "Property manager", inApp: true, email: "no", priority: "low" }
    ]
  },
  {
    id: "tenants",
    title: "Tenants",
    icon: Users,
    description: "Tenant lifecycle notifications",
    events: [
      { event: "Tenant account created", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Tenant profile updated", recipients: "Tenant", inApp: true, email: "no", priority: "low" },
      { event: "Tenant moved in", recipients: "Property manager", inApp: true, email: "digest", priority: "normal" },
      { event: "Tenant moving out soon (30 days)", recipients: "Property manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Tenant moved out", recipients: "Property manager", inApp: true, email: "digest", priority: "normal" }
    ]
  },
  {
    id: "leases",
    title: "Leases",
    icon: Key,
    description: "Lease lifecycle and signature notifications",
    events: [
      { event: "Lease created (draft)", recipients: "Manager", inApp: true, email: "no", priority: "low" },
      { event: "Lease sent for signature", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Lease viewed by tenant", recipients: "Manager", inApp: true, email: "no", priority: "low" },
      { event: "Lease signed by tenant", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Lease fully executed", recipients: "Tenant + Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Lease expiring in 90 days", recipients: "Manager", inApp: true, email: "digest", priority: "low" },
      { event: "Lease expiring in 60 days", recipients: "Manager + Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Lease expiring in 30 days", recipients: "Manager + Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Lease expiring in 7 days", recipients: "Manager + Tenant", inApp: true, email: "immediate", priority: "critical" },
      { event: "Lease renewal offer sent", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Lease renewed", recipients: "Tenant + Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Lease amendment created", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Lease charge added", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" }
    ]
  },
  {
    id: "maintenance",
    title: "Maintenance",
    icon: Wrench,
    description: "Maintenance request lifecycle",
    events: [
      { event: "Request created (by tenant)", recipients: "Property Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Request created (emergency)", recipients: "Manager + On-call", inApp: true, email: "immediate", priority: "critical" },
      { event: "Request acknowledged", recipients: "Tenant (submitter)", inApp: true, email: "digest", priority: "normal" },
      { event: "Request assigned to vendor", recipients: "Vendor", inApp: true, email: "immediate", priority: "high" },
      { event: "Request assigned to vendor", recipients: "Tenant (submitter)", inApp: true, email: "digest", priority: "normal" },
      { event: "Request priority changed", recipients: "Assigned vendor + Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Work scheduled", recipients: "Tenant + Vendor", inApp: true, email: "immediate", priority: "normal" },
      { event: "Vendor en route", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Work completed", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Request closed", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" },
      { event: "Request reopened", recipients: "Manager + Vendor", inApp: true, email: "immediate", priority: "high" },
      { event: "Request overdue (no action)", recipients: "Manager", inApp: true, email: "immediate", priority: "high" }
    ]
  },
  {
    id: "vendors",
    title: "Vendors",
    icon: HardHat,
    description: "Vendor management notifications",
    events: [
      { event: "Vendor account created", recipients: "Vendor", inApp: true, email: "immediate", priority: "high" },
      { event: "Vendor approved", recipients: "Vendor", inApp: true, email: "immediate", priority: "normal" },
      { event: "Vendor deactivated", recipients: "Vendor", inApp: true, email: "immediate", priority: "high" },
      { event: "Work order assigned", recipients: "Vendor", inApp: true, email: "immediate", priority: "high" },
      { event: "Work order cancelled", recipients: "Vendor", inApp: true, email: "immediate", priority: "normal" },
      { event: "Invoice submitted", recipients: "Property manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Invoice approved", recipients: "Vendor", inApp: true, email: "immediate", priority: "normal" },
      { event: "Invoice paid", recipients: "Vendor", inApp: true, email: "immediate", priority: "normal" },
      { event: "License/insurance expiring (30 days)", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "License/insurance expired", recipients: "Manager", inApp: true, email: "immediate", priority: "critical" }
    ]
  },
  {
    id: "amenities",
    title: "Amenities",
    icon: Sparkles,
    description: "Amenity booking and status",
    events: [
      { event: "Amenity added", recipients: "All tenants at property", inApp: true, email: "digest", priority: "low" },
      { event: "Amenity closed for maintenance", recipients: "All tenants at property", inApp: true, email: "digest", priority: "normal" },
      { event: "Amenity reopened", recipients: "All tenants at property", inApp: true, email: "digest", priority: "normal" },
      { event: "Amenity hours changed", recipients: "All tenants at property", inApp: true, email: "digest", priority: "low" },
      { event: "Booking confirmed", recipients: "Tenant who booked", inApp: true, email: "immediate", priority: "normal" },
      { event: "Booking cancelled", recipients: "Tenant who booked", inApp: true, email: "immediate", priority: "normal" },
      { event: "Booking reminder (1 hour before)", recipients: "Tenant who booked", inApp: true, email: "no", priority: "normal" }
    ]
  },
  {
    id: "parking",
    title: "Parking",
    icon: Car,
    description: "Parking space assignments",
    events: [
      { event: "Parking space assigned", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Parking space unassigned", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Parking permit expiring (7 days)", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Parking violation issued", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Parking space unavailable (maintenance)", recipients: "Assigned tenant", inApp: true, email: "immediate", priority: "normal" }
    ]
  },
  {
    id: "storage",
    title: "Storage",
    icon: Box,
    description: "Storage unit assignments",
    events: [
      { event: "Storage unit assigned", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Storage unit unassigned", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Storage unit rate changed", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Storage access issue reported", recipients: "Manager", inApp: true, email: "immediate", priority: "normal" }
    ]
  },
  {
    id: "assets",
    title: "Assets",
    icon: Archive,
    description: "Asset tracking and maintenance",
    events: [
      { event: "Asset added", recipients: "Property manager", inApp: true, email: "no", priority: "low" },
      { event: "Asset warranty expiring (30 days)", recipients: "Property manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Asset warranty expired", recipients: "Property manager", inApp: true, email: "digest", priority: "low" },
      { event: "Asset marked needs repair", recipients: "Maintenance team", inApp: true, email: "immediate", priority: "high" },
      { event: "Asset retired", recipients: "Property manager", inApp: true, email: "no", priority: "low" },
      { event: "Maintenance performed on asset", recipients: "Property manager", inApp: true, email: "digest", priority: "low" },
      { event: "Asset condition changed to Poor", recipients: "Property manager", inApp: true, email: "immediate", priority: "normal" }
    ]
  },
  {
    id: "inspections",
    title: "Inspections",
    icon: ClipboardCheck,
    description: "Inspection scheduling and results",
    events: [
      { event: "Inspection scheduled", recipients: "Tenant + Inspector", inApp: true, email: "immediate", priority: "normal" },
      { event: "Inspection reminder (48hr)", recipients: "Tenant + Inspector", inApp: true, email: "immediate", priority: "normal" },
      { event: "Inspection reminder (24hr)", recipients: "Tenant + Inspector", inApp: true, email: "immediate", priority: "normal" },
      { event: "Inspection started", recipients: "Tenant", inApp: true, email: "no", priority: "low" },
      { event: "Inspection completed", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Issues found requiring attention", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Inspection report available", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" },
      { event: "Maintenance created from inspection", recipients: "Manager + Vendor", inApp: true, email: "immediate", priority: "normal" },
      { event: "Move-in inspection completed", recipients: "Tenant + Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Move-out inspection completed", recipients: "Tenant + Manager", inApp: true, email: "immediate", priority: "high" }
    ]
  },
  {
    id: "violations",
    title: "Violations",
    icon: AlertTriangle,
    description: "Violation issuance and resolution",
    events: [
      { event: "Violation issued", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Violation warning issued", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Violation escalated", recipients: "Tenant", inApp: true, email: "immediate", priority: "critical" },
      { event: "Violation resolved", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Violation appeal submitted", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Violation appeal decision", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Repeated violation (3rd+)", recipients: "Manager", inApp: true, email: "immediate", priority: "high" }
    ]
  },
  {
    id: "complaints",
    title: "Complaints",
    icon: ScrollText,
    description: "Complaint submission and resolution",
    events: [
      { event: "Complaint submitted", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Complaint submitted (high priority)", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Complaint acknowledged", recipients: "Tenant (submitter)", inApp: true, email: "digest", priority: "normal" },
      { event: "Complaint status updated", recipients: "Tenant (submitter)", inApp: true, email: "digest", priority: "normal" },
      { event: "Complaint escalated", recipients: "Senior manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Complaint resolved", recipients: "Tenant (submitter)", inApp: true, email: "immediate", priority: "normal" },
      { event: "Response added to complaint", recipients: "Tenant (submitter)", inApp: true, email: "digest", priority: "normal" },
      { event: "Complaint reopened", recipients: "Manager", inApp: true, email: "immediate", priority: "high" }
    ]
  },
  {
    id: "announcements",
    title: "Announcements",
    icon: Megaphone,
    description: "Property announcements",
    events: [
      { event: "General announcement posted", recipients: "All tenants in scope", inApp: true, email: "digest", priority: "normal" },
      { event: "Important announcement posted", recipients: "All tenants in scope", inApp: true, email: "immediate", priority: "high" },
      { event: "Emergency announcement posted", recipients: "All tenants in scope", inApp: true, email: "immediate", priority: "critical" },
      { event: "Scheduled maintenance announcement", recipients: "Affected tenants", inApp: true, email: "immediate", priority: "normal" },
      { event: "Community event announcement", recipients: "All tenants in scope", inApp: true, email: "digest", priority: "low" },
      { event: "Announcement updated", recipients: "Previously notified tenants", inApp: true, email: "no", priority: "low" }
    ]
  },
  {
    id: "showings",
    title: "Showings",
    icon: Video,
    description: "Property showing scheduling",
    events: [
      { event: "Showing requested (public booking)", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Showing confirmed", recipients: "Prospect (email only)", inApp: false, email: "immediate", priority: "normal" },
      { event: "Showing confirmed", recipients: "Manager", inApp: true, email: "digest", priority: "normal" },
      { event: "Showing reminder (24hr)", recipients: "Manager + Prospect", inApp: true, email: "immediate", priority: "normal" },
      { event: "Showing reminder (1hr)", recipients: "Manager", inApp: true, email: "no", priority: "normal" },
      { event: "Showing cancelled by prospect", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Showing cancelled by manager", recipients: "Prospect (email only)", inApp: false, email: "immediate", priority: "high" },
      { event: "Showing rescheduled", recipients: "Manager or Prospect", inApp: true, email: "immediate", priority: "normal" },
      { event: "Showing completed", recipients: "Manager", inApp: true, email: "no", priority: "low" },
      { event: "Showing no-show", recipients: "Manager", inApp: true, email: "digest", priority: "normal" },
      { event: "Follow-up reminder (after showing)", recipients: "Manager", inApp: true, email: "digest", priority: "normal" }
    ]
  },
  {
    id: "applications",
    title: "Applications",
    icon: FileText,
    description: "Rental application workflow",
    events: [
      { event: "Application started (saved draft)", recipients: "Applicant (email only)", inApp: false, email: "digest", priority: "low" },
      { event: "Application submitted", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Application submitted", recipients: "Applicant (email only)", inApp: false, email: "immediate", priority: "normal" },
      { event: "Application under review", recipients: "Applicant (email only)", inApp: false, email: "digest", priority: "normal" },
      { event: "Additional documents requested", recipients: "Applicant (email only)", inApp: false, email: "immediate", priority: "high" },
      { event: "Documents uploaded by applicant", recipients: "Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Background check initiated", recipients: "Applicant (email only)", inApp: false, email: "immediate", priority: "normal" },
      { event: "Background check completed", recipients: "Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Application approved", recipients: "Applicant (email only)", inApp: false, email: "immediate", priority: "high" },
      { event: "Application approved", recipients: "Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Application conditionally approved", recipients: "Applicant (email only)", inApp: false, email: "immediate", priority: "high" },
      { event: "Application denied", recipients: "Applicant (email only)", inApp: false, email: "immediate", priority: "normal" },
      { event: "Application withdrawn", recipients: "Manager", inApp: true, email: "digest", priority: "normal" },
      { event: "Application expiring (no action 7 days)", recipients: "Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Application expired", recipients: "Manager", inApp: true, email: "digest", priority: "normal" }
    ]
  },
  {
    id: "terminations",
    title: "Terminations",
    icon: DoorOpen,
    description: "Lease termination and move-out",
    events: [
      { event: "Termination notice filed (by tenant)", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Termination notice filed (by manager)", recipients: "Tenant", inApp: true, email: "immediate", priority: "critical" },
      { event: "Termination notice acknowledged", recipients: "Initiator", inApp: true, email: "digest", priority: "normal" },
      { event: "Move-out date confirmed", recipients: "Tenant + Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Move-out inspection scheduled", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Move-out inspection completed", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Keys returned", recipients: "Manager", inApp: true, email: "digest", priority: "normal" },
      { event: "Security deposit calculation ready", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Security deposit refund processed", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Security deposit deductions itemized", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Final walkthrough reminder (24hr)", recipients: "Tenant + Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Move-out day reminder", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" }
    ]
  },
  {
    id: "tasks",
    title: "Tasks",
    icon: ListChecks,
    description: "Task assignments and deadlines",
    events: [
      { event: "Task created and assigned", recipients: "Assignee", inApp: true, email: "immediate", priority: "normal" },
      { event: "Task assigned (reassigned)", recipients: "New assignee", inApp: true, email: "immediate", priority: "normal" },
      { event: "Task priority changed", recipients: "Assignee", inApp: true, email: "digest", priority: "normal" },
      { event: "Task due in 3 days", recipients: "Assignee", inApp: true, email: "digest", priority: "normal" },
      { event: "Task due tomorrow", recipients: "Assignee", inApp: true, email: "immediate", priority: "high" },
      { event: "Task due today", recipients: "Assignee", inApp: true, email: "immediate", priority: "high" },
      { event: "Task overdue", recipients: "Assignee", inApp: true, email: "immediate", priority: "high" },
      { event: "Task overdue (3+ days)", recipients: "Assignee + Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Task completed", recipients: "Assigner (if different)", inApp: true, email: "digest", priority: "low" },
      { event: "Task comment added", recipients: "Assignee or Assigner", inApp: true, email: "digest", priority: "normal" },
      { event: "Task reopened", recipients: "Assignee", inApp: true, email: "immediate", priority: "normal" }
    ]
  },
  {
    id: "payments",
    title: "Payments",
    icon: CreditCard,
    description: "Payment processing and reminders",
    events: [
      { event: "Payment received", recipients: "Tenant (confirmation)", inApp: true, email: "immediate", priority: "normal" },
      { event: "Payment received", recipients: "Manager", inApp: true, email: "digest", priority: "low" },
      { event: "Payment failed", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Payment failed", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Payment retry scheduled", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" },
      { event: "Rent due in 5 days", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" },
      { event: "Rent due in 3 days", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Rent due tomorrow", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Rent due today", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Rent overdue (1 day)", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Rent overdue (5 days)", recipients: "Tenant + Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Late fee applied", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Late fee waived", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" },
      { event: "Partial payment received", recipients: "Manager", inApp: true, email: "digest", priority: "normal" },
      { event: "Payment plan created", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "Payment plan installment due", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "AutoPay enabled", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" },
      { event: "AutoPay disabled", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" },
      { event: "AutoPay failed", recipients: "Tenant", inApp: true, email: "immediate", priority: "high" },
      { event: "Credit applied to account", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" },
      { event: "Refund processed", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" }
    ]
  },
  {
    id: "expenses",
    title: "Expenses",
    icon: Receipt,
    description: "Expense tracking and approval",
    events: [
      { event: "Expense submitted", recipients: "Manager/Approver", inApp: true, email: "digest", priority: "normal" },
      { event: "Expense approved", recipients: "Submitter", inApp: true, email: "digest", priority: "normal" },
      { event: "Expense rejected", recipients: "Submitter", inApp: true, email: "immediate", priority: "normal" },
      { event: "Expense paid", recipients: "Submitter", inApp: true, email: "digest", priority: "normal" },
      { event: "Recurring expense due", recipients: "Manager", inApp: true, email: "digest", priority: "normal" },
      { event: "Budget threshold reached (80%)", recipients: "Manager", inApp: true, email: "immediate", priority: "normal" },
      { event: "Budget exceeded", recipients: "Manager", inApp: true, email: "immediate", priority: "high" }
    ]
  },
  {
    id: "messages",
    title: "Messages",
    icon: Inbox,
    description: "Internal messaging",
    events: [
      { event: "New message received", recipients: "Recipient", inApp: true, email: "preference", priority: "normal" },
      { event: "Message reply received", recipients: "Recipient", inApp: true, email: "preference", priority: "normal" },
      { event: "Message marked urgent", recipients: "Recipient", inApp: true, email: "immediate", priority: "high" },
      { event: "Unread messages (after 24hr)", recipients: "Recipient", inApp: true, email: "digest", priority: "normal" },
      { event: "Attachment added to thread", recipients: "Other participants", inApp: true, email: "digest", priority: "low" }
    ]
  },
  {
    id: "documents",
    title: "Documents",
    icon: FolderOpen,
    description: "Document sharing and signatures",
    events: [
      { event: "Document uploaded for tenant", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" },
      { event: "Document requires signature", recipients: "Recipient", inApp: true, email: "immediate", priority: "high" },
      { event: "Signature reminder (48hr)", recipients: "Recipient", inApp: true, email: "immediate", priority: "normal" },
      { event: "Signature reminder (24hr)", recipients: "Recipient", inApp: true, email: "immediate", priority: "high" },
      { event: "Document signed", recipients: "Uploader/Requester", inApp: true, email: "immediate", priority: "normal" },
      { event: "Document fully executed", recipients: "All parties", inApp: true, email: "immediate", priority: "normal" },
      { event: "Document expiring (30 days)", recipients: "Manager", inApp: true, email: "digest", priority: "normal" },
      { event: "Document expired", recipients: "Manager", inApp: true, email: "immediate", priority: "high" },
      { event: "Lease document uploaded", recipients: "Tenant", inApp: true, email: "digest", priority: "normal" },
      { event: "Important document flagged", recipients: "Tenant", inApp: true, email: "immediate", priority: "normal" }
    ]
  },
  {
    id: "reports",
    title: "Reports",
    icon: PieChart,
    description: "Scheduled reports",
    events: [
      { event: "Scheduled report generated", recipients: "Report owner", inApp: true, email: "immediate", priority: "normal" },
      { event: "Report generation failed", recipients: "Report owner", inApp: true, email: "immediate", priority: "high" },
      { event: "Report shared with user", recipients: "Recipient", inApp: true, email: "digest", priority: "normal" },
      { event: "Monthly summary ready", recipients: "Manager + Owner", inApp: true, email: "immediate", priority: "normal" }
    ]
  },
  {
    id: "calendar",
    title: "Calendar",
    icon: Calendar,
    description: "Event reminders",
    events: [
      { event: "Event reminder (configurable)", recipients: "Event participants", inApp: true, email: "preference", priority: "normal" },
      { event: "Event cancelled", recipients: "Event participants", inApp: true, email: "immediate", priority: "normal" },
      { event: "Event rescheduled", recipients: "Event participants", inApp: true, email: "immediate", priority: "normal" },
      { event: "New event invitation", recipients: "Invitee", inApp: true, email: "immediate", priority: "normal" }
    ]
  },
  {
    id: "accounts",
    title: "User Accounts",
    icon: Shield,
    description: "Account security and access",
    events: [
      { event: "User invited to platform", recipients: "Invitee (email only)", inApp: false, email: "immediate", priority: "high" },
      { event: "Invitation reminder (3 days)", recipients: "Invitee (email only)", inApp: false, email: "immediate", priority: "normal" },
      { event: "Invitation accepted", recipients: "Inviter", inApp: true, email: "digest", priority: "normal" },
      { event: "Invitation expired", recipients: "Inviter", inApp: true, email: "digest", priority: "low" },
      { event: "Password reset requested", recipients: "User (email only)", inApp: false, email: "immediate", priority: "critical" },
      { event: "Password changed", recipients: "User", inApp: true, email: "immediate", priority: "high" },
      { event: "Account locked (failed attempts)", recipients: "User (email only)", inApp: false, email: "immediate", priority: "critical" },
      { event: "Account unlocked", recipients: "User", inApp: true, email: "immediate", priority: "normal" },
      { event: "Role changed", recipients: "User", inApp: true, email: "immediate", priority: "high" },
      { event: "User deactivated", recipients: "User (email only)", inApp: false, email: "immediate", priority: "high" },
      { event: "User reactivated", recipients: "User", inApp: true, email: "immediate", priority: "normal" },
      { event: "New device login", recipients: "User", inApp: true, email: "immediate", priority: "high" }
    ]
  },
  {
    id: "subscription",
    title: "Trial & Subscription",
    icon: Briefcase,
    description: "System billing and trials",
    events: [
      { event: "Trial started", recipients: "System admin", inApp: true, email: "immediate", priority: "normal" },
      { event: "Trial expiring (7 days)", recipients: "System admin", inApp: true, email: "immediate", priority: "high" },
      { event: "Trial expiring (3 days)", recipients: "System admin", inApp: true, email: "immediate", priority: "high" },
      { event: "Trial expired", recipients: "System admin", inApp: true, email: "immediate", priority: "critical" },
      { event: "Subscription upgraded", recipients: "System admin", inApp: true, email: "immediate", priority: "normal" },
      { event: "Subscription downgraded", recipients: "System admin", inApp: true, email: "immediate", priority: "normal" },
      { event: "Subscription cancelled", recipients: "System admin", inApp: true, email: "immediate", priority: "high" },
      { event: "Payment method expiring", recipients: "System admin", inApp: true, email: "immediate", priority: "high" },
      { event: "Subscription payment failed", recipients: "System admin", inApp: true, email: "immediate", priority: "critical" }
    ]
  }
];

function getPriorityBadge(priority: string) {
  const variants: Record<string, { className: string; label: string }> = {
    critical: { className: "bg-red-500 text-white", label: "Critical" },
    high: { className: "bg-orange-500 text-white", label: "High" },
    normal: { className: "bg-blue-500 text-white", label: "Normal" },
    low: { className: "bg-gray-400 text-white", label: "Low" }
  };
  const v = variants[priority] || variants.normal;
  return <Badge className={v.className}>{v.label}</Badge>;
}

function getEmailBadge(email: string) {
  const variants: Record<string, { className: string; label: string }> = {
    immediate: { className: "bg-green-600 text-white", label: "Immediate" },
    digest: { className: "bg-yellow-500 text-black", label: "Digest" },
    preference: { className: "bg-purple-500 text-white", label: "User Pref" },
    no: { className: "bg-gray-300 text-gray-700", label: "No Email" }
  };
  const v = variants[email] || variants.no;
  return <Badge className={v.className}>{v.label}</Badge>;
}

export default function NotificationsGuide() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4 max-w-6xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Bell className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Notification System</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Understanding when and how notifications are triggered across the platform
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 bg-muted p-1">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="modules" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              By Module
            </TabsTrigger>
            <TabsTrigger value="priorities" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Priority Levels
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              User Preferences
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-blue-500" />
                    In-App Notifications
                  </CardTitle>
                  <CardDescription>Real-time alerts within the platform</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Created Immediately</p>
                        <p className="text-sm text-muted-foreground">Every significant event triggers an in-app notification instantly</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Bell className="h-5 w-5 text-blue-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Bell Icon Badge</p>
                        <p className="text-sm text-muted-foreground">Unread count displayed on the notification bell</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Click to Mark Read</p>
                        <p className="text-sm text-muted-foreground">Notifications marked as read when opened</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Archive className="h-5 w-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Dismiss or Archive</p>
                        <p className="text-sm text-muted-foreground">Clean up notifications you've addressed</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-green-500" />
                    Email Notifications
                  </CardTitle>
                  <CardDescription>Notifications delivered to your inbox</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <Zap className="h-5 w-5 text-yellow-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Immediate</p>
                        <p className="text-sm text-muted-foreground">Sent within 1-5 minutes for urgent matters</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Timer className="h-5 w-5 text-blue-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Digest</p>
                        <p className="text-sm text-muted-foreground">Batched emails at your preferred interval (15min, 30min, 1hr, daily)</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Settings className="h-5 w-5 text-purple-500 mt-0.5" />
                      <div>
                        <p className="font-medium">User Preference</p>
                        <p className="text-sm text-muted-foreground">Some notifications follow your configured settings</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <BellOff className="h-5 w-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="font-medium">Disabled</p>
                        <p className="text-sm text-muted-foreground">Option to receive in-app only, no emails</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Quick Reference: When Email is Sent Immediately</CardTitle>
                <CardDescription>These events always trigger an immediate email notification</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { icon: AlertTriangle, text: "Emergency maintenance requests" },
                    { icon: Key, text: "Lease documents requiring signature" },
                    { icon: CreditCard, text: "Payment failures or overdue rent" },
                    { icon: AlertTriangle, text: "Violations issued" },
                    { icon: FileText, text: "Application decisions (approved/denied)" },
                    { icon: DoorOpen, text: "Termination notices" },
                    { icon: Shield, text: "Password reset requests" },
                    { icon: Shield, text: "Account security alerts" },
                    { icon: Megaphone, text: "Emergency announcements" }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
                      <item.icon className="h-4 w-4 text-red-500" />
                      <span className="text-sm">{item.text}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Reference: Digest-Only Notifications</CardTitle>
                <CardDescription>These are batched together to reduce email volume</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { icon: Building2, text: "Property details updated" },
                    { icon: ListChecks, text: "Task completed confirmations" },
                    { icon: Megaphone, text: "General announcements" },
                    { icon: Receipt, text: "Expense approvals" },
                    { icon: FolderOpen, text: "Documents uploaded" },
                    { icon: Inbox, text: "Unread message reminders" }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800">
                      <item.icon className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm">{item.text}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="modules" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Notification Events by Module</CardTitle>
                <CardDescription>Expand each module to see all notification triggers</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <Accordion type="single" collapsible className="space-y-2">
                    {moduleNotifications.map((module) => (
                      <AccordionItem key={module.id} value={module.id} className="border px-4">
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-3">
                            <module.icon className="h-5 w-5 text-primary" />
                            <div className="text-left">
                              <div className="font-medium">{module.title}</div>
                              <div className="text-sm text-muted-foreground">{module.description}</div>
                            </div>
                            <Badge variant="secondary" className="ml-auto mr-4">
                              {module.events.length} events
                            </Badge>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b">
                                  <th className="text-left py-2 font-medium">Event</th>
                                  <th className="text-left py-2 font-medium">Recipients</th>
                                  <th className="text-center py-2 font-medium">In-App</th>
                                  <th className="text-center py-2 font-medium">Email</th>
                                  <th className="text-center py-2 font-medium">Priority</th>
                                </tr>
                              </thead>
                              <tbody>
                                {module.events.map((event, idx) => (
                                  <tr key={idx} className="border-b last:border-0">
                                    <td className="py-2 pr-4">{event.event}</td>
                                    <td className="py-2 pr-4 text-muted-foreground">{event.recipients}</td>
                                    <td className="py-2 text-center">
                                      {event.inApp ? (
                                        <CheckCircle2 className="h-4 w-4 text-green-500 inline" />
                                      ) : (
                                        <span className="text-muted-foreground">-</span>
                                      )}
                                    </td>
                                    <td className="py-2 text-center">{getEmailBadge(event.email)}</td>
                                    <td className="py-2 text-center">{getPriorityBadge(event.priority)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="priorities" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-red-200 dark:border-red-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-5 w-5" />
                    Critical Priority
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <p className="font-medium">In-App Behavior:</p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>Banner notification at top of screen</li>
                      <li>Bell badge with count</li>
                      <li>Optional sound alert</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium">Email Behavior:</p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>Sent immediately</li>
                      <li>Bypasses quiet hours</li>
                      <li>High-visibility template</li>
                    </ul>
                  </div>
                  <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/20">
                    <p className="text-sm font-medium">Examples:</p>
                    <p className="text-sm text-muted-foreground">Emergency maintenance, termination notices, account locked, payment failed</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-orange-200 dark:border-orange-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-600">
                    <Zap className="h-5 w-5" />
                    High Priority
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <p className="font-medium">In-App Behavior:</p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>Bell badge with count</li>
                      <li>Toast notification popup</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium">Email Behavior:</p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>Sent immediately or quick digest</li>
                      <li>Respects quiet hours</li>
                    </ul>
                  </div>
                  <div className="mt-4 p-3 bg-orange-50 dark:bg-orange-950/20">
                    <p className="text-sm font-medium">Examples:</p>
                    <p className="text-sm text-muted-foreground">Lease signature needed, rent overdue, new application, violation issued</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-blue-200 dark:border-blue-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-blue-600">
                    <Bell className="h-5 w-5" />
                    Normal Priority
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <p className="font-medium">In-App Behavior:</p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>Bell badge with count</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium">Email Behavior:</p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>Follows user preference</li>
                      <li>May be immediate or digest</li>
                    </ul>
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20">
                    <p className="text-sm font-medium">Examples:</p>
                    <p className="text-sm text-muted-foreground">Payment received, work scheduled, showing confirmed, task assigned</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-600">
                    <Clock className="h-5 w-5" />
                    Low Priority
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <p className="font-medium">In-App Behavior:</p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>Bell badge only</li>
                      <li>No toast or popup</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium">Email Behavior:</p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>Digest only or skipped</li>
                      <li>May be omitted from digest</li>
                    </ul>
                  </div>
                  <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800/20">
                    <p className="text-sm font-medium">Examples:</p>
                    <p className="text-sm text-muted-foreground">Property created, unit updated, asset added, invitation expired</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>Users can customize how they receive notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email Settings
                    </h3>
                    <div className="space-y-3">
                      <div className="p-3 border bg-muted/50">
                        <p className="font-medium">Global Email Toggle</p>
                        <p className="text-sm text-muted-foreground">Turn all email notifications on or off</p>
                      </div>
                      <div className="p-3 border bg-muted/50">
                        <p className="font-medium">Delivery Frequency</p>
                        <p className="text-sm text-muted-foreground">Choose: Immediate, Digest, or Disabled</p>
                      </div>
                      <div className="p-3 border bg-muted/50">
                        <p className="font-medium">Digest Interval</p>
                        <p className="text-sm text-muted-foreground">15 minutes, 30 minutes, 1 hour, 4 hours, or daily</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <BellOff className="h-4 w-4" />
                      Quiet Hours
                    </h3>
                    <div className="space-y-3">
                      <div className="p-3 border bg-muted/50">
                        <p className="font-medium">Enable Quiet Hours</p>
                        <p className="text-sm text-muted-foreground">Set times when non-critical emails are held</p>
                      </div>
                      <div className="p-3 border bg-muted/50">
                        <p className="font-medium">Start & End Time</p>
                        <p className="text-sm text-muted-foreground">Example: 10:00 PM - 7:00 AM</p>
                      </div>
                      <div className="p-3 border bg-muted/50">
                        <p className="font-medium">Critical Bypass</p>
                        <p className="text-sm text-muted-foreground">Critical notifications always come through</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <ListChecks className="h-4 w-4" />
                    Category-Specific Overrides
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Override default settings for specific notification categories:
                  </p>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {["Maintenance", "Payments", "Leases", "Tasks", "Messages", "Announcements", "Showings", "Inspections"].map((cat) => (
                      <div key={cat} className="p-3 border bg-muted/50 text-center">
                        <p className="font-medium">{cat}</p>
                        <p className="text-xs text-muted-foreground">Custom settings</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Timer className="h-4 w-4" />
                    Do Not Disturb
                  </h3>
                  <div className="p-4 border bg-muted/50">
                    <p className="font-medium mb-2">Temporary Snooze</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      Pause all notifications temporarily. Choose duration:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {["1 hour", "4 hours", "24 hours", "Until tomorrow"].map((dur) => (
                        <Badge key={dur} variant="outline">{dur}</Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-3">
                      Note: Critical notifications can optionally bypass Do Not Disturb
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Role-Based Defaults</CardTitle>
                <CardDescription>Different roles receive different notifications by default</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 border">
                    <h4 className="font-semibold flex items-center gap-2 mb-3">
                      <Users className="h-4 w-4 text-blue-500" />
                      Tenants
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>Lease lifecycle updates</li>
                      <li>Payment reminders</li>
                      <li>Maintenance updates</li>
                      <li>Violations & complaints</li>
                      <li>Announcements</li>
                      <li>Move-in/move-out milestones</li>
                    </ul>
                  </div>
                  <div className="p-4 border">
                    <h4 className="font-semibold flex items-center gap-2 mb-3">
                      <Briefcase className="h-4 w-4 text-green-500" />
                      Managers
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>All operational events</li>
                      <li>Tenant submissions</li>
                      <li>Payment issues</li>
                      <li>Lease expirations</li>
                      <li>Vendor updates</li>
                      <li>Task assignments</li>
                    </ul>
                  </div>
                  <div className="p-4 border">
                    <h4 className="font-semibold flex items-center gap-2 mb-3">
                      <HardHat className="h-4 w-4 text-orange-500" />
                      Vendors
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>Work order assignments</li>
                      <li>Schedule changes</li>
                      <li>Payment updates</li>
                      <li>License reminders</li>
                      <li>Manager communication</li>
                    </ul>
                  </div>
                  <div className="p-4 border">
                    <h4 className="font-semibold flex items-center gap-2 mb-3">
                      <Building2 className="h-4 w-4 text-purple-500" />
                      Owners
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>Financial reports</li>
                      <li>Property events</li>
                      <li>Occupancy changes</li>
                      <li>Major expenses</li>
                      <li>Distributions</li>
                    </ul>
                  </div>
                  <div className="p-4 border">
                    <h4 className="font-semibold flex items-center gap-2 mb-3">
                      <Shield className="h-4 w-4 text-red-500" />
                      SuperAdmin
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>System-level alerts</li>
                      <li>Trial/subscription events</li>
                      <li>Impersonation audit logs</li>
                      <li>Critical system errors</li>
                      <li>User management events</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
