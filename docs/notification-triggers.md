# Notification Trigger System - Implementation Guide

## Overview

This document outlines when in-app notifications and email notifications should be triggered throughout the Managator platform. The system should support both immediate and digest-based email delivery based on user preferences.

## Notification Delivery Modes

### In-App Notifications
- Always created immediately when an event occurs
- Displayed in the notification bell icon
- Marked as read when clicked
- Can be dismissed or archived

### Email Notifications
Users can configure their email preferences:
1. **Immediate**: Email sent within 1-5 minutes of event
2. **Digest**: Emails batched and sent at configured intervals (15min, 30min, 1hr, daily)
3. **Disabled**: No email notifications (in-app only)

---

## Notification Triggers by Module

### 1. Maintenance Requests

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| New request created (by tenant) | Property Manager | Yes | Yes (immediate for Emergency) | Based on priority |
| Request assigned to vendor | Vendor | Yes | Yes | High |
| Request assigned to vendor | Tenant (submitter) | Yes | Digest | Normal |
| Work scheduled | Tenant | Yes | Yes | Normal |
| Request completed | Tenant | Yes | Yes | Normal |
| Request closed | Tenant | Yes | Digest | Normal |
| Emergency request created | Manager + On-call | Yes | Yes (immediate) | Critical |

### 2. Payments

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Payment received | Tenant (confirmation) | Yes | Yes | Normal |
| Payment received | Manager | Yes | Digest | Low |
| Payment failed | Tenant | Yes | Yes (immediate) | High |
| Payment failed | Manager | Yes | Yes | High |
| Rent due in 3 days | Tenant | Yes | Yes | Normal |
| Rent overdue | Tenant | Yes | Yes (immediate) | High |
| Rent overdue (5+ days) | Manager | Yes | Yes | High |
| Late fee applied | Tenant | Yes | Yes | Normal |

### 3. Leases

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Lease created (pending signature) | Tenant | Yes | Yes (immediate) | High |
| Lease signed by tenant | Manager | Yes | Yes | High |
| Lease fully executed | Tenant + Manager | Yes | Yes | Normal |
| Lease expiring in 90 days | Manager | Yes | Digest | Low |
| Lease expiring in 60 days | Manager + Tenant | Yes | Yes | Normal |
| Lease expiring in 30 days | Manager + Tenant | Yes | Yes | High |
| Lease renewed | Tenant | Yes | Yes | Normal |
| Lease terminated | Tenant | Yes | Yes | High |

### 4. Applications

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| New application submitted | Manager | Yes | Yes | High |
| Application status changed | Applicant | Yes | Yes | High |
| Application approved | Applicant | Yes | Yes (immediate) | High |
| Application denied | Applicant | Yes | Yes | Normal |
| Additional info requested | Applicant | Yes | Yes | High |
| Application expiring (no action) | Manager | Yes | Digest | Normal |

### 5. Showings

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Showing booked (by prospect) | Manager | Yes | Yes | High |
| Showing confirmed | Prospect | - | Yes | Normal |
| Showing reminder (24hr before) | Manager + Prospect | Yes | Yes | Normal |
| Showing cancelled | Manager or Prospect | Yes | Yes | High |
| Showing rescheduled | Manager or Prospect | Yes | Yes | Normal |

### 6. Inspections

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Inspection scheduled | Tenant | Yes | Yes | Normal |
| Inspection reminder (24hr) | Tenant + Inspector | Yes | Yes | Normal |
| Inspection completed | Tenant | Yes | Yes | Normal |
| Issues found requiring attention | Manager | Yes | Yes | High |
| Inspection report available | Tenant | Yes | Digest | Normal |

### 7. Violations & Complaints

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Violation issued | Tenant | Yes | Yes (immediate) | High |
| Violation resolved | Tenant | Yes | Digest | Normal |
| Complaint submitted | Manager | Yes | Yes | High |
| Complaint status updated | Tenant (submitter) | Yes | Digest | Normal |
| Complaint resolved | Tenant | Yes | Yes | Normal |

### 8. Announcements

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| New announcement (all tenants) | All tenants in scope | Yes | Digest | Normal |
| Emergency announcement | All tenants in scope | Yes | Yes (immediate) | Critical |

### 9. Tasks

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Task assigned | Assignee | Yes | Yes | Normal |
| Task due today | Assignee | Yes | Yes | High |
| Task overdue | Assignee | Yes | Yes | High |
| Task completed | Assigner (if different) | Yes | Digest | Low |

### 10. Messages/Inbox

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| New message received | Recipient | Yes | Based on preference | Normal |
| Message reply received | Recipient | Yes | Based on preference | Normal |

### 11. Terminations

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Termination notice filed | Tenant | Yes | Yes (immediate) | Critical |
| Move-out inspection scheduled | Tenant | Yes | Yes | High |
| Security deposit disposition | Tenant | Yes | Yes | High |

### 12. Documents

| Event | Recipient(s) | In-App | Email | Priority |
|-------|-------------|--------|-------|----------|
| Document shared with tenant | Tenant | Yes | Digest | Normal |
| Document requires signature | Recipient | Yes | Yes | High |
| Document signed | Uploader | Yes | Digest | Normal |

---

## Implementation Architecture

### Database Schema Addition

```sql
-- User notification preferences table
CREATE TABLE user_notification_preferences (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  
  -- Global settings
  email_enabled BOOLEAN DEFAULT true,
  email_frequency TEXT DEFAULT 'digest', -- 'immediate', 'digest', 'disabled'
  digest_interval_minutes INTEGER DEFAULT 30,
  
  -- Category-specific overrides (JSON)
  category_overrides JSONB DEFAULT '{}',
  
  -- Quiet hours
  quiet_hours_enabled BOOLEAN DEFAULT false,
  quiet_hours_start TIME,
  quiet_hours_end TIME,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Notification queue for batch processing
CREATE TABLE notification_queue (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  notification_id INTEGER REFERENCES notifications(id),
  
  delivery_type TEXT NOT NULL, -- 'email', 'push'
  status TEXT DEFAULT 'pending', -- 'pending', 'sent', 'failed'
  priority TEXT DEFAULT 'normal', -- 'critical', 'high', 'normal', 'low'
  
  scheduled_for TIMESTAMP,
  sent_at TIMESTAMP,
  error_message TEXT,
  
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Notification Service Pattern

```typescript
// server/services/notificationService.ts

interface NotificationPayload {
  userId: number;
  type: string;
  entityType: string;
  entityId: number;
  title: string;
  message: string;
  priority: 'critical' | 'high' | 'normal' | 'low';
  data?: Record<string, any>;
}

class NotificationService {
  async send(payload: NotificationPayload): Promise<void> {
    // 1. Create in-app notification
    const notification = await storage.createNotification({
      userId: payload.userId,
      type: payload.type,
      entityType: payload.entityType,
      entityId: payload.entityId,
      title: payload.title,
      message: payload.message,
      isRead: false
    });

    // 2. Check user preferences
    const prefs = await storage.getUserNotificationPreferences(payload.userId);
    
    // 3. Queue email based on preferences and priority
    if (prefs.emailEnabled) {
      const shouldSendImmediately = 
        payload.priority === 'critical' || 
        prefs.emailFrequency === 'immediate';

      await storage.queueNotificationEmail({
        userId: payload.userId,
        notificationId: notification.id,
        priority: payload.priority,
        scheduledFor: shouldSendImmediately ? new Date() : null
      });
    }
  }

  // Bulk notifications (e.g., announcements)
  async sendBulk(userIds: number[], payload: Omit<NotificationPayload, 'userId'>): Promise<void> {
    await Promise.all(userIds.map(userId => 
      this.send({ ...payload, userId })
    ));
  }
}

export const notificationService = new NotificationService();
```

### Usage Example

```typescript
// In maintenance route handler
app.post("/api/maintenance", async (req, res) => {
  const request = await storage.createMaintenanceRequest(req.body);
  
  // Get property manager
  const managerId = await getPropertyManager(request.propertyId);
  
  // Send notification
  await notificationService.send({
    userId: managerId,
    type: 'create',
    entityType: 'maintenance',
    entityId: request.id,
    title: 'New Maintenance Request',
    message: `${request.category} issue reported in Unit ${request.unitNumber}`,
    priority: request.priority === 'emergency' ? 'critical' : 'normal'
  });

  res.status(201).json(request);
});
```

---

## Email Templates Needed

1. **Single Notification Email** - For immediate delivery
2. **Digest Email** - Summary of multiple notifications
3. **Critical Alert Email** - High-visibility emergency template
4. **Reminder Email** - For upcoming events (payments, inspections)
5. **Confirmation Email** - For completed actions (payment received, lease signed)

---

## Settings UI Requirements

### User Settings Page (/manager/settings)

Add "Notifications" tab with:
- Global email toggle (on/off)
- Delivery frequency (immediate/digest/disabled)
- Digest interval (15min, 30min, 1hr, 4hr, daily)
- Category-specific overrides
- Quiet hours configuration
- Test notification button

---

## Priority Levels

| Priority | In-App Behavior | Email Behavior |
|----------|-----------------|----------------|
| Critical | Banner + Bell + Sound | Immediate, bypasses quiet hours |
| High | Bell badge + Toast | Immediate or quick digest |
| Normal | Bell badge | Follows user preference |
| Low | Bell badge only | Digest only or skip |

---

## Implementation Phases

### Phase 1: Foundation
- Add notification preferences table
- Create NotificationService class
- Update existing notification calls to use service

### Phase 2: Core Notifications
- Maintenance request lifecycle
- Payment notifications
- Lease signature notifications

### Phase 3: Full Coverage
- All remaining modules
- Category-specific preferences UI
- Quiet hours support

### Phase 4: Enhancements
- Push notifications (mobile)
- SMS for critical alerts
- Notification analytics
