import { storage } from './storage';
import { sendMessageDigestEmail } from './email';
import type { PendingMessageNotification } from '@shared/schema';

const PROCESS_INTERVAL_MS = 60000; // Check every minute
let processorInterval: NodeJS.Timeout | null = null;

export async function processMessageNotifications(): Promise<void> {
  try {
    const pendingNotifications = await storage.getUnsentPendingNotifications();
    
    if (pendingNotifications.length === 0) {
      return;
    }

    // Group notifications by recipient
    const notificationsByRecipient = new Map<number, PendingMessageNotification[]>();
    
    for (const notification of pendingNotifications) {
      const existing = notificationsByRecipient.get(notification.recipientId) || [];
      existing.push(notification);
      notificationsByRecipient.set(notification.recipientId, existing);
    }

    // Process each recipient's notifications
    for (const [recipientId, notifications] of Array.from(notificationsByRecipient.entries())) {
      try {
        const recipient = await storage.getUser(recipientId);
        if (!recipient) continue;

        const prefs = await storage.getUserNotificationPreferences(recipientId);
        const frequency = prefs?.messageEmailFrequency || 'digest';
        const digestInterval = prefs?.digestIntervalMinutes || 30;

        if (frequency === 'disabled') {
          // Mark as sent without sending email
          await storage.markNotificationsSent(notifications.map(n => n.id));
          continue;
        }

        // Check if it's time to send based on digest interval
        const oldestNotification = notifications[0];
        const notificationAge = Date.now() - new Date(oldestNotification.createdAt!).getTime();
        const shouldSend = frequency === 'immediate' || notificationAge >= digestInterval * 60 * 1000;

        if (!shouldSend) {
          continue;
        }

        // Fetch message details for the email
        const messagesForEmail: Array<{
          senderName: string;
          content: string;
          subject?: string;
          sentAt: Date;
        }> = [];

        for (const notification of notifications) {
          const message = await storage.getMessage(notification.messageId);
          const sender = await storage.getUser(notification.senderId);
          const conversation = await storage.getConversation(notification.conversationId);
          
          if (message && sender) {
            messagesForEmail.push({
              senderName: `${sender.firstName} ${sender.lastName}`,
              content: message.content,
              subject: conversation?.subject || undefined,
              sentAt: message.createdAt || new Date()
            });
          }
        }

        if (messagesForEmail.length > 0) {
          const success = await sendMessageDigestEmail({
            toEmail: recipient.email,
            recipientName: recipient.firstName,
            messages: messagesForEmail
          });

          if (success) {
            await storage.markNotificationsSent(notifications.map(n => n.id));
            console.log(`[NOTIFICATION] Sent ${messagesForEmail.length} message notifications to ${recipient.email}`);
          }
        }
      } catch (error) {
        console.error(`[NOTIFICATION] Failed to process notifications for user ${recipientId}:`, error);
      }
    }
  } catch (error) {
    console.error('[NOTIFICATION] Failed to process message notifications:', error);
  }
}

export function startNotificationProcessor(): void {
  if (processorInterval) {
    console.log('[NOTIFICATION] Processor already running');
    return;
  }

  console.log('[NOTIFICATION] Starting notification processor (interval: 1 minute)');
  
  // Run immediately on start
  processMessageNotifications();
  
  // Then run every minute
  processorInterval = setInterval(processMessageNotifications, PROCESS_INTERVAL_MS);
}

export function stopNotificationProcessor(): void {
  if (processorInterval) {
    clearInterval(processorInterval);
    processorInterval = null;
    console.log('[NOTIFICATION] Notification processor stopped');
  }
}
