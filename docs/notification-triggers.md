# Notification Trigger System - Complete Implementation Guide

## Overview

This document outlines when in-app notifications and email notifications should be triggered throughout the Managator platform. Every module and feature is covered with specific trigger events.

---

## Notification Delivery Modes

### In-App Notifications
- Created immediately when an event occurs
- Displayed in the notification bell icon
- Marked as read when clicked
- Can be dismissed or archived
- Persisted in database for history

### Email Notifications
Users can configure their email preferences:
1. **Immediate**: Email sent within 1-5 minutes of event
2. **Digest**: Emails batched and sent at configured intervals (15min, 30min, 1hr, daily)
3. **Disabled**: No email notifications (in-app only)

### Priority Levels

| Priority | In-App Behavior | Email Behavior |
|----------|-----------------|----------------|
| **Critical** | Banner + Bell + Sound | Immediate, bypasses quiet hours |
| **High** | Bell badge + Toast | Immediate or quick digest |
| **Normal** | Bell badge | Follows user preference |
| **Low** | Bell badge only | Digest only or skip |

---

## Complete Notification Triggers by Module

### 1. Properties

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Property created | Manager who created | Yes | No | Low |
| Property details updated | All property managers | Yes | Digest | Low |
| Property deactivated | All property managers + Owners | Yes | Yes | High |
| Property reactivated | All property managers | Yes | Digest | Normal |
| New manager assigned to property | Assigned manager | Yes | Yes | Normal |
| Manager removed from property | Removed manager | Yes | Yes | Normal |

### 2. Units

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Unit created | Property manager | Yes | No | Low |
| Unit marked available | Property manager | Yes | Digest | Normal |
| Unit marked occupied | Property manager | Yes | No | Low |
| Unit marked under maintenance | Maintenance team | Yes | Digest | Normal |
| Unit rent price changed | Property manager | Yes | No | Low |
| Unit details updated | Property manager | Yes | No | Low |

### 3. Tenants

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Tenant account created | Tenant | Yes | Yes (immediate) | High |
| Tenant profile updated | Tenant | Yes | No | Low |
| Tenant moved in | Property manager | Yes | Digest | Normal |
| Tenant moving out soon (30 days) | Property manager | Yes | Yes | Normal |
| Tenant moved out | Property manager | Yes | Digest | Normal |
| Emergency contact updated | Tenant | Yes | No | Low |

### 4. Leases

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Lease created (draft) | Manager | Yes | No | Low |
| Lease sent for signature | Tenant | Yes | Yes (immediate) | High |
| Lease viewed by tenant | Manager | Yes | No | Low |
| Lease signed by tenant | Manager | Yes | Yes (immediate) | High |
| Lease fully executed | Tenant + Manager | Yes | Yes | Normal |
| Lease expiring in 90 days | Manager | Yes | Digest | Low |
| Lease expiring in 60 days | Manager + Tenant | Yes | Yes | Normal |
| Lease expiring in 30 days | Manager + Tenant | Yes | Yes (immediate) | High |
| Lease expiring in 7 days | Manager + Tenant | Yes | Yes (immediate) | Critical |
| Lease renewal offer sent | Tenant | Yes | Yes | High |
| Lease renewed | Tenant + Manager | Yes | Yes | Normal |
| Lease amendment created | Tenant | Yes | Yes | High |
| Lease charge added | Tenant | Yes | Digest | Normal |
| Lease charge removed | Tenant | Yes | Digest | Normal |

### 5. Maintenance Requests

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Request created (by tenant) | Property Manager | Yes | Yes | Based on priority |
| Request created (emergency) | Manager + On-call | Yes | Yes (immediate) | Critical |
| Request acknowledged | Tenant (submitter) | Yes | Digest | Normal |
| Request assigned to vendor | Vendor | Yes | Yes (immediate) | High |
| Request assigned to vendor | Tenant (submitter) | Yes | Digest | Normal |
| Request priority changed | Assigned vendor + Manager | Yes | Yes if escalated | Normal |
| Work scheduled | Tenant | Yes | Yes | Normal |
| Work scheduled | Vendor | Yes | Yes | Normal |
| Vendor en route | Tenant | Yes | Yes (immediate) | Normal |
| Work completed | Tenant | Yes | Yes | Normal |
| Request closed | Tenant | Yes | Digest | Normal |
| Request reopened | Manager + Vendor | Yes | Yes | High |
| Request overdue (no action) | Manager | Yes | Yes | High |
| Photo/document added | Manager | Yes | Digest | Low |

### 6. Vendors

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Vendor account created | Vendor | Yes | Yes (immediate) | High |
| Vendor approved | Vendor | Yes | Yes | Normal |
| Vendor deactivated | Vendor | Yes | Yes | High |
| Work order assigned | Vendor | Yes | Yes (immediate) | High |
| Work order cancelled | Vendor | Yes | Yes | Normal |
| Invoice submitted | Property manager | Yes | Yes | Normal |
| Invoice approved | Vendor | Yes | Yes | Normal |
| Invoice paid | Vendor | Yes | Yes | Normal |
| License/insurance expiring (30 days) | Manager | Yes | Yes | High |
| License/insurance expired | Manager | Yes | Yes (immediate) | Critical |

### 7. Amenities

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Amenity added | All tenants at property | Yes | Digest | Low |
| Amenity closed for maintenance | All tenants at property | Yes | Digest | Normal |
| Amenity reopened | All tenants at property | Yes | Digest | Normal |
| Amenity hours changed | All tenants at property | Yes | Digest | Low |
| Booking confirmed | Tenant who booked | Yes | Yes | Normal |
| Booking cancelled | Tenant who booked | Yes | Yes | Normal |
| Booking reminder (1 hour before) | Tenant who booked | Yes | No | Normal |

### 8. Parking Spaces

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Parking space assigned | Tenant | Yes | Yes | Normal |
| Parking space unassigned | Tenant | Yes | Yes | Normal |
| Parking permit expiring (7 days) | Tenant | Yes | Yes | Normal |
| Parking violation issued | Tenant | Yes | Yes (immediate) | High |
| Parking space unavailable (maintenance) | Assigned tenant | Yes | Yes | Normal |

### 9. Storage Units

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Storage unit assigned | Tenant | Yes | Yes | Normal |
| Storage unit unassigned | Tenant | Yes | Yes | Normal |
| Storage unit rate changed | Tenant | Yes | Yes | Normal |
| Storage access issue reported | Manager | Yes | Yes | Normal |

### 10. Assets

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Asset added | Property manager | Yes | No | Low |
| Asset warranty expiring (30 days) | Property manager | Yes | Yes | Normal |
| Asset warranty expired | Property manager | Yes | Digest | Low |
| Asset marked needs repair | Maintenance team | Yes | Yes | High |
| Asset retired | Property manager | Yes | No | Low |
| Maintenance performed on asset | Property manager | Yes | Digest | Low |
| Asset condition changed to Poor | Property manager | Yes | Yes | Normal |

### 11. Inspections

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Inspection scheduled | Tenant | Yes | Yes | Normal |
| Inspection scheduled | Inspector (manager) | Yes | Digest | Normal |
| Inspection reminder (48hr) | Tenant + Inspector | Yes | Yes | Normal |
| Inspection reminder (24hr) | Tenant + Inspector | Yes | Yes | Normal |
| Inspection started | Tenant | Yes | No | Low |
| Inspection completed | Tenant | Yes | Yes | Normal |
| Issues found requiring attention | Manager | Yes | Yes | High |
| Inspection report available | Tenant | Yes | Digest | Normal |
| Maintenance created from inspection | Manager + Vendor | Yes | Yes | Normal |
| Move-in inspection completed | Tenant + Manager | Yes | Yes | Normal |
| Move-out inspection completed | Tenant + Manager | Yes | Yes | High |

### 12. Violations

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Violation issued | Tenant | Yes | Yes (immediate) | High |
| Violation warning issued | Tenant | Yes | Yes | Normal |
| Violation escalated | Tenant | Yes | Yes (immediate) | Critical |
| Violation resolved | Tenant | Yes | Yes | Normal |
| Violation appeal submitted | Manager | Yes | Yes | High |
| Violation appeal decision | Tenant | Yes | Yes | High |
| Repeated violation (3rd+) | Manager | Yes | Yes (immediate) | High |

### 13. Complaints

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Complaint submitted | Manager | Yes | Yes | High |
| Complaint submitted (high priority) | Manager | Yes | Yes (immediate) | High |
| Complaint acknowledged | Tenant (submitter) | Yes | Digest | Normal |
| Complaint status updated | Tenant (submitter) | Yes | Digest | Normal |
| Complaint escalated | Senior manager | Yes | Yes (immediate) | High |
| Complaint resolved | Tenant (submitter) | Yes | Yes | Normal |
| Response added to complaint | Tenant (submitter) | Yes | Digest | Normal |
| Complaint reopened | Manager | Yes | Yes | High |

### 14. Announcements

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| General announcement posted | All tenants in scope | Yes | Digest | Normal |
| Important announcement posted | All tenants in scope | Yes | Yes | High |
| Emergency announcement posted | All tenants in scope | Yes | Yes (immediate) | Critical |
| Scheduled maintenance announcement | Affected tenants | Yes | Yes | Normal |
| Community event announcement | All tenants in scope | Yes | Digest | Low |
| Announcement updated | Previously notified tenants | Yes | No | Low |

### 15. Showings

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Showing requested (public booking) | Manager | Yes | Yes | High |
| Showing confirmed | Prospect (email) | - | Yes | Normal |
| Showing confirmed | Manager | Yes | Digest | Normal |
| Showing reminder (24hr) | Manager | Yes | Yes | Normal |
| Showing reminder (24hr) | Prospect (email) | - | Yes | Normal |
| Showing reminder (1hr) | Manager | Yes | No | Normal |
| Showing cancelled by prospect | Manager | Yes | Yes | High |
| Showing cancelled by manager | Prospect (email) | - | Yes | High |
| Showing rescheduled | Manager or Prospect | Yes | Yes | Normal |
| Showing completed | Manager | Yes | No | Low |
| Showing no-show | Manager | Yes | Digest | Normal |
| Follow-up reminder (after showing) | Manager | Yes | Digest | Normal |

### 16. Applications

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Application started (saved draft) | Applicant (email) | - | Digest | Low |
| Application submitted | Manager | Yes | Yes | High |
| Application submitted | Applicant (email) | - | Yes | Normal |
| Application viewed by manager | - | - | - | - |
| Application under review | Applicant (email) | - | Digest | Normal |
| Additional documents requested | Applicant (email) | - | Yes (immediate) | High |
| Documents uploaded by applicant | Manager | Yes | Yes | Normal |
| Background check initiated | Applicant (email) | - | Yes | Normal |
| Background check completed | Manager | Yes | Yes | Normal |
| Application approved | Applicant (email) | - | Yes (immediate) | High |
| Application approved | Manager | Yes | Yes | Normal |
| Application conditionally approved | Applicant (email) | - | Yes | High |
| Application denied | Applicant (email) | - | Yes | Normal |
| Application withdrawn | Manager | Yes | Digest | Normal |
| Application expiring (no action 7 days) | Manager | Yes | Yes | Normal |
| Application expired | Manager | Yes | Digest | Normal |

### 17. Terminations

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Termination notice filed (by tenant) | Manager | Yes | Yes (immediate) | High |
| Termination notice filed (by manager) | Tenant | Yes | Yes (immediate) | Critical |
| Termination notice acknowledged | Initiator | Yes | Digest | Normal |
| Move-out date confirmed | Tenant + Manager | Yes | Yes | High |
| Move-out inspection scheduled | Tenant | Yes | Yes | Normal |
| Move-out inspection completed | Tenant | Yes | Yes | High |
| Keys returned | Manager | Yes | Digest | Normal |
| Security deposit calculation ready | Tenant | Yes | Yes (immediate) | High |
| Security deposit refund processed | Tenant | Yes | Yes | High |
| Security deposit deductions itemized | Tenant | Yes | Yes | High |
| Final walkthrough reminder (24hr) | Tenant + Manager | Yes | Yes | Normal |
| Move-out day reminder | Tenant | Yes | Yes | High |

### 18. Tasks

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Task created and assigned | Assignee | Yes | Yes | Normal |
| Task assigned (reassigned) | New assignee | Yes | Yes | Normal |
| Task priority changed | Assignee | Yes | Digest | Normal |
| Task due in 3 days | Assignee | Yes | Digest | Normal |
| Task due tomorrow | Assignee | Yes | Yes | High |
| Task due today | Assignee | Yes | Yes | High |
| Task overdue | Assignee | Yes | Yes (immediate) | High |
| Task overdue (3+ days) | Assignee + Manager | Yes | Yes | High |
| Task completed | Assigner (if different) | Yes | Digest | Low |
| Task comment added | Assignee or Assigner | Yes | Digest | Normal |
| Task reopened | Assignee | Yes | Yes | Normal |

### 19. Payments

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Payment received | Tenant (confirmation) | Yes | Yes | Normal |
| Payment received | Manager | Yes | Digest | Low |
| Payment failed | Tenant | Yes | Yes (immediate) | High |
| Payment failed | Manager | Yes | Yes | High |
| Payment retry scheduled | Tenant | Yes | Digest | Normal |
| Rent due in 5 days | Tenant | Yes | Digest | Normal |
| Rent due in 3 days | Tenant | Yes | Yes | Normal |
| Rent due tomorrow | Tenant | Yes | Yes | High |
| Rent due today | Tenant | Yes | Yes | High |
| Rent overdue (1 day) | Tenant | Yes | Yes (immediate) | High |
| Rent overdue (5 days) | Tenant | Yes | Yes (immediate) | High |
| Rent overdue (5 days) | Manager | Yes | Yes | High |
| Late fee applied | Tenant | Yes | Yes | Normal |
| Late fee waived | Tenant | Yes | Digest | Normal |
| Partial payment received | Manager | Yes | Digest | Normal |
| Payment plan created | Tenant | Yes | Yes | Normal |
| Payment plan installment due | Tenant | Yes | Yes | Normal |
| AutoPay enabled | Tenant | Yes | Digest | Normal |
| AutoPay disabled | Tenant | Yes | Yes | Normal |
| AutoPay failed | Tenant | Yes | Yes (immediate) | High |
| Credit applied to account | Tenant | Yes | Digest | Normal |
| Refund processed | Tenant | Yes | Yes | Normal |

### 20. Expenses

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Expense submitted | Manager/Approver | Yes | Digest | Normal |
| Expense approved | Submitter | Yes | Digest | Normal |
| Expense rejected | Submitter | Yes | Yes | Normal |
| Expense paid | Submitter | Yes | Digest | Normal |
| Recurring expense due | Manager | Yes | Digest | Normal |
| Budget threshold reached (80%) | Manager | Yes | Yes | Normal |
| Budget exceeded | Manager | Yes | Yes (immediate) | High |

### 21. Messages/Inbox

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| New message received | Recipient | Yes | Based on user preference | Normal |
| Message reply received | Recipient | Yes | Based on user preference | Normal |
| Message marked urgent | Recipient | Yes | Yes (immediate) | High |
| Unread messages (after 24hr) | Recipient | Yes | Digest | Normal |
| Attachment added to thread | Other participants | Yes | Digest | Low |

### 22. Documents

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Document uploaded for tenant | Tenant | Yes | Digest | Normal |
| Document requires signature | Recipient | Yes | Yes (immediate) | High |
| Signature reminder (48hr) | Recipient | Yes | Yes | Normal |
| Signature reminder (24hr) | Recipient | Yes | Yes | High |
| Document signed | Uploader/Requester | Yes | Yes | Normal |
| Document fully executed | All parties | Yes | Yes | Normal |
| Document expiring (30 days) | Manager | Yes | Digest | Normal |
| Document expired | Manager | Yes | Yes | High |
| Lease document uploaded | Tenant | Yes | Digest | Normal |
| Important document flagged | Tenant | Yes | Yes | Normal |

### 23. Reports

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Scheduled report generated | Report owner | Yes | Yes (with attachment) | Normal |
| Report generation failed | Report owner | Yes | Yes | High |
| Report shared with user | Recipient | Yes | Digest | Normal |
| Monthly summary ready | Manager + Owner | Yes | Yes | Normal |

### 24. Calendar

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Event reminder (configurable) | Event participants | Yes | Based on preference | Normal |
| Event cancelled | Event participants | Yes | Yes | Normal |
| Event rescheduled | Event participants | Yes | Yes | Normal |
| New event invitation | Invitee | Yes | Yes | Normal |

### 25. AI Assistant

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| AI analysis completed | Requester | Yes | No | Low |
| AI recommendation available | Requester | Yes | No | Low |
| AI-detected issue (anomaly) | Manager | Yes | Yes | High |

### 26. User Accounts & Invitations

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| User invited to platform | Invitee (email) | - | Yes (immediate) | High |
| Invitation reminder (3 days) | Invitee (email) | - | Yes | Normal |
| Invitation accepted | Inviter | Yes | Digest | Normal |
| Invitation expired | Inviter | Yes | Digest | Low |
| Password reset requested | User (email) | - | Yes (immediate) | Critical |
| Password changed | User | Yes | Yes (immediate) | High |
| Account locked (failed attempts) | User (email) | - | Yes (immediate) | Critical |
| Account unlocked | User | Yes | Yes | Normal |
| Role changed | User | Yes | Yes | High |
| User deactivated | User (email if possible) | - | Yes | High |
| User reactivated | User | Yes | Yes | Normal |
| New device login | User | Yes | Yes (immediate) | High |

### 27. Trial & Subscription (SuperAdmin/System)

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Trial started | System admin | Yes | Yes | Normal |
| Trial expiring (7 days) | System admin | Yes | Yes | High |
| Trial expiring (3 days) | System admin | Yes | Yes (immediate) | High |
| Trial expired | System admin | Yes | Yes (immediate) | Critical |
| Subscription upgraded | System admin | Yes | Yes | Normal |
| Subscription downgraded | System admin | Yes | Yes | Normal |
| Subscription cancelled | System admin | Yes | Yes (immediate) | High |
| Payment method expiring | System admin | Yes | Yes | High |
| Subscription payment failed | System admin | Yes | Yes (immediate) | Critical |

### 28. Owner Portal

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Monthly owner statement ready | Owner | Yes | Yes | Normal |
| Property occupancy changed | Owner | Yes | Digest | Normal |
| Major maintenance expense | Owner | Yes | Yes | High |
| Lease signed on owner property | Owner | Yes | Yes | Normal |
| Tenant moved out | Owner | Yes | Yes | Normal |
| Distribution/payout processed | Owner | Yes | Yes | Normal |

---

## Role-Based Notification Matrix

### Tenant Receives Notifications For:
- Lease lifecycle (signature requests, renewals, expiring)
- Payment reminders and confirmations
- Maintenance request updates
- Violations and complaints
- Announcements
- Documents requiring action
- Amenity bookings
- Parking/storage assignments
- Move-in/move-out milestones

### Manager Receives Notifications For:
- All operational events requiring action
- Tenant submissions (applications, complaints, maintenance)
- Payment issues and late payments
- Lease expirations and renewals
- Vendor updates and assignments
- Task assignments and due dates
- System alerts and anomalies

### Vendor Receives Notifications For:
- Work order assignments
- Schedule changes
- Payment/invoice updates
- License/certification reminders
- Communication from managers

### Owner Receives Notifications For:
- Financial reports and statements
- Significant property events
- Occupancy changes
- Major expenses
- Distributions/payouts

### SuperAdmin Receives Notifications For:
- System-level alerts
- Trial/subscription events
- Impersonation audit logs
- Critical system errors
- User management events

---

## Implementation Notes

### Notification Service Interface

```typescript
interface NotificationTrigger {
  module: string;
  event: string;
  recipients: RecipientRule[];
  inApp: boolean;
  email: EmailRule;
  priority: 'critical' | 'high' | 'normal' | 'low';
  template: string;
}

interface RecipientRule {
  type: 'user' | 'role' | 'property' | 'unit';
  value: string | number;
  condition?: string;
}

interface EmailRule {
  enabled: boolean;
  timing: 'immediate' | 'digest' | 'user_preference';
  overrideQuietHours?: boolean;
}
```

### Batch Processing
- Digest emails processed every X minutes (user configurable)
- Group notifications by module for digest emails
- Maximum 50 notifications per digest email
- Unsubscribe link in all emails

### Quiet Hours
- Users can set quiet hours (e.g., 10 PM - 7 AM)
- Critical notifications bypass quiet hours
- Queued notifications sent at quiet hours end

### Do Not Disturb
- Temporary snooze for all notifications
- Configurable duration (1hr, 4hr, 24hr, until tomorrow)
- Critical notifications can optionally bypass
