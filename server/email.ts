// SendGrid email service integration using Replit connector with fallback
import sgMail from '@sendgrid/mail';

const LOGO_URL = 'http://cdn.mcauto-images-production.sendgrid.net/7c71728e837d7d84/74b03521-793b-4442-9f69-53bb426fc461/1796x239.png';
const FALLBACK_FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'no-reply@managator.com';

// Try Replit SendGrid connector first, then fall back to environment variable
async function getCredentials(): Promise<{ apiKey: string; email: string }> {
  // First, try the Replit connector
  try {
    const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
    const xReplitToken = process.env.REPL_IDENTITY 
      ? 'repl ' + process.env.REPL_IDENTITY 
      : process.env.WEB_REPL_RENEWAL 
      ? 'depl ' + process.env.WEB_REPL_RENEWAL 
      : null;

    if (xReplitToken && hostname) {
      const connectionSettings = await fetch(
        'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=sendgrid',
        {
          headers: {
            'Accept': 'application/json',
            'X_REPLIT_TOKEN': xReplitToken
          }
        }
      ).then(res => res.json()).then(data => data.items?.[0]);

      if (connectionSettings?.settings?.api_key && connectionSettings.settings.api_key.startsWith('SG.')) {
        console.log('[EMAIL] Using Replit SendGrid connector');
        return { 
          apiKey: connectionSettings.settings.api_key, 
          email: connectionSettings.settings.from_email || FALLBACK_FROM_EMAIL 
        };
      }
    }
  } catch (error) {
    console.log('[EMAIL] Replit connector not available, trying fallback');
  }

  // Fallback to SENDGRID_API_KEY environment variable
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) {
    throw new Error('No SendGrid API key available');
  }
  
  console.log('[EMAIL] Using SENDGRID_API_KEY environment variable');
  return { apiKey, email: FALLBACK_FROM_EMAIL };
}

// Get fresh SendGrid client each time
async function getSendGridClient() {
  const { apiKey, email } = await getCredentials();
  sgMail.setApiKey(apiKey);
  return {
    client: sgMail,
    fromEmail: email
  };
}

export interface InviteEmailOptions {
  toEmail: string;
  inviteUrl: string;
  organizationName: string;
  inviterName?: string;
  role: string;
}

export async function sendInviteEmail(options: InviteEmailOptions): Promise<boolean> {
  const { toEmail, inviteUrl, organizationName, inviterName, role } = options;
  
  try {
    const { client, fromEmail } = await getSendGridClient();
    
    const inviterText = inviterName ? ` by ${inviterName}` : '';
    const roleDisplay = role.charAt(0).toUpperCase() + role.slice(1);
    
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: `You've been invited to join ${organizationName} on Managator`,
      text: `You have been invited${inviterText} to join ${organizationName} on Managator as a ${roleDisplay}.\n\nClick the link below to accept your invitation and set up your account:\n${inviteUrl}\n\nThis invitation will expire in 7 days.\n\nIf you did not expect this invitation, please ignore this email.`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc;">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                  <!-- Header with Logo -->
                  <tr>
                    <td style="padding: 32px 40px 24px 40px; text-align: center; border-bottom: 1px solid #e2e8f0;">
                      <img src="${LOGO_URL}" alt="Managator" style="max-width: 100px; height: auto;" />
                    </td>
                  </tr>
                  
                  <!-- Main Content -->
                  <tr>
                    <td style="padding: 40px;">
                      <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #1e293b; text-align: center;">
                        You're Invited!
                      </h1>
                      <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #475569; text-align: center;">
                        You have been invited${inviterText} to join <strong style="color: #1e293b;">${organizationName}</strong> on Managator as a <strong style="color: #10b981;">${roleDisplay}</strong>.
                      </p>
                      
                      <!-- Organization Card -->
                      <div style="background-color: #f1f5f9; border-radius: 8px; padding: 20px; margin-bottom: 30px; text-align: center;">
                        <p style="margin: 0; font-size: 14px; color: #64748b;">Organization</p>
                        <p style="margin: 8px 0 0 0; font-size: 20px; font-weight: 600; color: #1e293b;">${organizationName}</p>
                      </div>
                      
                      <!-- CTA Button -->
                      <div style="text-align: center; margin-bottom: 30px;">
                        <a href="${inviteUrl}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; padding: 14px 32px; border-radius: 8px; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);">
                          Accept Invitation
                        </a>
                      </div>
                      
                      <p style="margin: 0 0 16px 0; font-size: 14px; color: #64748b; text-align: center;">
                        This invitation will expire in <strong>7 days</strong>.
                      </p>
                      
                      <!-- Link Fallback -->
                      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 16px; margin-top: 24px;">
                        <p style="margin: 0 0 8px 0; font-size: 12px; color: #64748b;">
                          If the button doesn't work, copy and paste this link into your browser:
                        </p>
                        <p style="margin: 0; font-size: 12px; color: #10b981; word-break: break-all;">
                          ${inviteUrl}
                        </p>
                      </div>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="padding: 24px 40px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
                      <p style="margin: 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        If you did not expect this invitation, you can safely ignore this email.
                      </p>
                      <p style="margin: 12px 0 0 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        &copy; ${new Date().getFullYear()} Managator. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    await client.send(msg);
    console.log(`[EMAIL] Invitation email sent to ${toEmail}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send invitation email:', error);
    return false;
  }
}

export async function sendPasswordResetEmail(toEmail: string, resetCode: string): Promise<boolean> {
  try {
    const { client, fromEmail } = await getSendGridClient();
    
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: 'Password Reset Code - Managator',
      text: `Your password reset code is: ${resetCode}\n\nThis code will expire in 15 minutes.\n\nIf you did not request this reset, please ignore this email.`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc;">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                  <!-- Header with Logo -->
                  <tr>
                    <td style="padding: 32px 40px 24px 40px; text-align: center; border-bottom: 1px solid #e2e8f0;">
                      <img src="${LOGO_URL}" alt="Managator" style="max-width: 100px; height: auto;" />
                    </td>
                  </tr>
                  
                  <!-- Main Content -->
                  <tr>
                    <td style="padding: 40px;">
                      <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #1e293b; text-align: center;">
                        Password Reset
                      </h1>
                      <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #475569; text-align: center;">
                        You requested to reset your password for your Managator account.
                      </p>
                      
                      <!-- Reset Code -->
                      <div style="background-color: #f1f5f9; border-radius: 8px; padding: 24px; margin-bottom: 24px; text-align: center;">
                        <p style="margin: 0 0 8px 0; font-size: 14px; color: #64748b;">Your reset code is:</p>
                        <p style="margin: 0; font-size: 36px; font-weight: 700; letter-spacing: 6px; color: #1e293b;">${resetCode}</p>
                      </div>
                      
                      <p style="margin: 0; font-size: 14px; color: #64748b; text-align: center;">
                        This code will expire in <strong>15 minutes</strong>.
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="padding: 24px 40px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
                      <p style="margin: 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        If you did not request this reset, please ignore this email.
                      </p>
                      <p style="margin: 12px 0 0 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        &copy; ${new Date().getFullYear()} Managator. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    await client.send(msg);
    console.log(`[EMAIL] Password reset code sent to ${toEmail}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send password reset email:', error);
    return false;
  }
}

export interface WaitlistEmailOptions {
  fullName: string;
  email: string;
  companyOrWebsite: string;
  phone: string;
  numberOfUnits: number;
}

export async function sendWaitlistConfirmationEmail(options: WaitlistEmailOptions): Promise<boolean> {
  const { fullName, email } = options;
  
  try {
    const { client, fromEmail } = await getSendGridClient();
    
    const msg = {
      to: email,
      from: fromEmail,
      subject: "You're on the Managator Early Access Waitlist!",
      text: `Hi ${fullName},\n\nThank you for signing up for early access to Managator! You've been added to our waitlist.\n\nWe'll reach out soon with more information about getting started.\n\nBest regards,\nThe Managator Team`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc;">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                  <!-- Header with Logo -->
                  <tr>
                    <td style="padding: 32px 40px 24px 40px; text-align: center; border-bottom: 1px solid #e2e8f0;">
                      <img src="${LOGO_URL}" alt="Managator" style="max-width: 100px; height: auto;" />
                    </td>
                  </tr>
                  
                  <!-- Main Content -->
                  <tr>
                    <td style="padding: 40px;">
                      <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #1e293b; text-align: center;">
                        You're on the Waitlist!
                      </h1>
                      <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #475569; text-align: center;">
                        Hi <strong style="color: #1e293b;">${fullName}</strong>,
                      </p>
                      <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #475569; text-align: center;">
                        Thank you for signing up for early access to Managator! You've been added to our waitlist and we're excited to have you.
                      </p>
                      
                      <!-- Confirmation Box -->
                      <div style="background-color: #f1f5f9; border-radius: 8px; padding: 24px; margin-bottom: 24px; text-align: center;">
                        <p style="margin: 0 0 8px 0; font-size: 14px; color: #64748b;">What's next?</p>
                        <p style="margin: 0; font-size: 16px; color: #1e293b;">We'll reach out soon with more information about getting started with Managator.</p>
                      </div>
                      
                      <p style="margin: 0; font-size: 14px; color: #64748b; text-align: center;">
                        We appreciate your patience and look forward to welcoming you to Managator!
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="padding: 24px 40px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
                      <p style="margin: 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        &copy; ${new Date().getFullYear()} Managator. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    await client.send(msg);
    console.log(`[EMAIL] Waitlist confirmation sent to ${email}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send waitlist confirmation email:', error);
    return false;
  }
}

export async function sendWaitlistNotificationToAdmin(options: WaitlistEmailOptions): Promise<boolean> {
  const { fullName, email, companyOrWebsite, phone, numberOfUnits } = options;
  
  try {
    const { client, fromEmail } = await getSendGridClient();
    
    const adminEmails = ['alekmadzarac@gmail.com', 'alex@managator.com'];
    
    const msg = {
      to: adminEmails,
      from: fromEmail,
      subject: `New Waitlist Signup: ${fullName}`,
      text: `New early access waitlist signup:\n\nName: ${fullName}\nEmail: ${email}\nCompany/Website: ${companyOrWebsite}\nPhone: ${phone}\nNumber of Units: ${numberOfUnits}\n\nView all waitlist entries in the SuperAdmin portal.`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc;">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                  <!-- Header with Logo -->
                  <tr>
                    <td style="padding: 32px 40px 24px 40px; text-align: center; border-bottom: 1px solid #e2e8f0;">
                      <img src="${LOGO_URL}" alt="Managator" style="max-width: 100px; height: auto;" />
                    </td>
                  </tr>
                  
                  <!-- Main Content -->
                  <tr>
                    <td style="padding: 40px;">
                      <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #1e293b; text-align: center;">
                        New Waitlist Signup
                      </h1>
                      <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #475569; text-align: center;">
                        A new user has joined the Managator early access waitlist.
                      </p>
                      
                      <!-- Details Box -->
                      <div style="background-color: #f1f5f9; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
                        <table style="width: 100%;">
                          <tr>
                            <td style="padding: 8px 0; font-size: 14px; color: #64748b;">Name:</td>
                            <td style="padding: 8px 0; font-size: 14px; color: #1e293b; font-weight: 600;">${fullName}</td>
                          </tr>
                          <tr>
                            <td style="padding: 8px 0; font-size: 14px; color: #64748b;">Email:</td>
                            <td style="padding: 8px 0; font-size: 14px; color: #1e293b;"><a href="mailto:${email}" style="color: #10b981;">${email}</a></td>
                          </tr>
                          <tr>
                            <td style="padding: 8px 0; font-size: 14px; color: #64748b;">Company/Website:</td>
                            <td style="padding: 8px 0; font-size: 14px; color: #1e293b;">${companyOrWebsite}</td>
                          </tr>
                          <tr>
                            <td style="padding: 8px 0; font-size: 14px; color: #64748b;">Phone:</td>
                            <td style="padding: 8px 0; font-size: 14px; color: #1e293b;">${phone}</td>
                          </tr>
                          <tr>
                            <td style="padding: 8px 0; font-size: 14px; color: #64748b;">Number of Units:</td>
                            <td style="padding: 8px 0; font-size: 14px; color: #1e293b; font-weight: 600;">${numberOfUnits}</td>
                          </tr>
                        </table>
                      </div>
                      
                      <p style="margin: 0; font-size: 14px; color: #64748b; text-align: center;">
                        View all waitlist entries in the SuperAdmin portal.
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="padding: 24px 40px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
                      <p style="margin: 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        &copy; ${new Date().getFullYear()} Managator. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    await client.send(msg);
    console.log(`[EMAIL] Waitlist admin notification sent to ${adminEmails.join(', ')}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send waitlist admin notification:', error);
    return false;
  }
}

export interface MessageDigestEmailOptions {
  toEmail: string;
  recipientName: string;
  messages: Array<{
    senderName: string;
    content: string;
    subject?: string;
    sentAt: Date;
  }>;
}

export async function sendMessageDigestEmail(options: MessageDigestEmailOptions): Promise<boolean> {
  const { toEmail, recipientName, messages } = options;
  
  try {
    const { client, fromEmail } = await getSendGridClient();
    
    const messageCount = messages.length;
    const messageText = messageCount === 1 ? '1 new message' : `${messageCount} new messages`;
    
    const messagesHtml = messages.map(msg => {
      const time = new Date(msg.sentAt).toLocaleString('en-US', { 
        month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true 
      });
      return `
        <div style="background-color: #f8fafc; border-left: 3px solid #10b981; padding: 16px; margin-bottom: 12px; border-radius: 0 6px 6px 0;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="font-weight: 600; color: #1e293b;">${msg.senderName}</span>
            <span style="font-size: 12px; color: #64748b;">${time}</span>
          </div>
          ${msg.subject ? `<p style="margin: 0 0 8px 0; font-size: 14px; font-weight: 500; color: #475569;">Re: ${msg.subject}</p>` : ''}
          <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.5;">${msg.content.substring(0, 200)}${msg.content.length > 200 ? '...' : ''}</p>
        </div>
      `;
    }).join('');
    
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: `You have ${messageText} on Managator`,
      text: `Hi ${recipientName},\n\nYou have ${messageText} waiting for you on Managator.\n\n${messages.map(m => `From: ${m.senderName}\n${m.content}\n`).join('\n---\n')}\n\nLog in to Managator to respond.`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc;">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                  <!-- Header with Logo -->
                  <tr>
                    <td style="padding: 32px 40px 24px 40px; text-align: center; border-bottom: 1px solid #e2e8f0;">
                      <img src="${LOGO_URL}" alt="Managator" style="max-width: 100px; height: auto;" />
                    </td>
                  </tr>
                  
                  <!-- Main Content -->
                  <tr>
                    <td style="padding: 40px;">
                      <h1 style="margin: 0 0 8px 0; font-size: 24px; font-weight: 600; color: #1e293b; text-align: center;">
                        You Have New Messages
                      </h1>
                      <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #475569; text-align: center;">
                        Hi ${recipientName}, you have <strong style="color: #10b981;">${messageText}</strong> waiting for you.
                      </p>
                      
                      <!-- Messages -->
                      <div style="margin-bottom: 30px;">
                        ${messagesHtml}
                      </div>
                      
                      <!-- CTA Button -->
                      <div style="text-align: center; margin-bottom: 20px;">
                        <a href="https://managator.replit.app/messages" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; padding: 14px 32px; border-radius: 8px; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);">
                          View Messages
                        </a>
                      </div>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="padding: 24px 40px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
                      <p style="margin: 0 0 8px 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        You can manage your notification preferences in your Settings.
                      </p>
                      <p style="margin: 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        &copy; ${new Date().getFullYear()} Managator. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    await client.send(msg);
    console.log(`[EMAIL] Message digest sent to ${toEmail} with ${messageCount} messages`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send message digest email:', error);
    return false;
  }
}

export async function sendLeaseAgreementEmail(
  toEmail: string,
  tenantName: string,
  propertyName: string,
  agreementId: number,
  signToken: string
): Promise<boolean> {
  try {
    const { client, fromEmail } = await getSendGridClient();
    if (!client) {
      console.log(`[EMAIL] SendGrid not configured. Lease agreement notification for ${toEmail}`);
      console.log(`[EMAIL] Agreement ID: ${agreementId}, Property: ${propertyName}`);
      return false;
    }

    const baseUrl = process.env.APP_BASE_URL || 'https://app.managator.com';
    const signUrl = `${baseUrl}/sign/${signToken}`;

    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: `Managator sent you a Lease Agreement to sign`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f1f5f9;">
            <tr>
              <td style="padding: 40px 20px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                  
                  <!-- Header -->
                  <tr>
                    <td style="padding: 32px 40px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 12px 12px 0 0;">
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                        <tr>
                          <td>
                            <img src="https://imagedelivery.net/f6S0elXmb5l8rr-Cim4aeA/06b3f1f9-cd01-4d49-5127-eab30f0e0c00/public" alt="Managator" height="40" style="display: block;">
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  
                  <!-- Content -->
                  <tr>
                    <td style="padding: 40px;">
                      <h1 style="margin: 0 0 24px 0; font-size: 24px; font-weight: 600; color: #0f172a;">
                        Managator sent you a Lease Agreement to sign
                      </h1>
                      
                      <p style="margin: 0 0 16px 0; font-size: 16px; line-height: 1.6; color: #475569;">
                        Hello ${tenantName},
                      </p>
                      
                      <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #475569;">
                        A lease agreement for <strong>${propertyName}</strong> has been sent to you for review and digital signature. Please click the button below to review the agreement and sign it electronically.
                      </p>
                      
                      <div style="background-color: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
                        <p style="margin: 0; font-size: 14px; color: #166534;">
                          <strong>Important:</strong> Please review and sign your lease agreement within 7 days to secure your rental.
                        </p>
                      </div>
                      
                      <div style="text-align: center; margin: 32px 0;">
                        <a href="${signUrl}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; padding: 14px 32px; border-radius: 8px; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);">
                          Review & Sign Agreement
                        </a>
                      </div>
                      
                      <p style="margin: 24px 0 0 0; font-size: 14px; color: #94a3b8;">
                        If the button doesn't work, copy and paste this link into your browser:<br>
                        <a href="${signUrl}" style="color: #10b981;">${signUrl}</a>
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="padding: 24px 40px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
                      <p style="margin: 0 0 8px 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        This is an automated message from Managator.
                      </p>
                      <p style="margin: 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        &copy; ${new Date().getFullYear()} Managator. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    await client.send(msg);
    console.log(`[EMAIL] Lease agreement notification sent to ${toEmail}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send lease agreement email:', error);
    return false;
  }
}

export interface WelcomeEmailOptions {
  toEmail: string;
  firstName: string;
  organizationName: string;
  temporaryPassword: string;
  loginUrl: string;
}

export async function sendWelcomeEmail(options: WelcomeEmailOptions): Promise<boolean> {
  const { toEmail, firstName, organizationName, temporaryPassword, loginUrl } = options;
  
  try {
    const { client, fromEmail } = await getSendGridClient();
    
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: `Welcome to ${organizationName} on Managator - Your Login Credentials`,
      text: `Hello ${firstName},\n\nYour account has been created for ${organizationName} on Managator.\n\nEmail: ${toEmail}\nTemporary Password: ${temporaryPassword}\n\nPlease log in at ${loginUrl} and change your password on first login.\n\nIf you have any questions, please contact your administrator.`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc;">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                  <!-- Header with Logo -->
                  <tr>
                    <td style="padding: 32px 40px 24px 40px; text-align: center; border-bottom: 1px solid #e2e8f0;">
                      <img src="${LOGO_URL}" alt="Managator" style="max-width: 100px; height: auto;" />
                    </td>
                  </tr>
                  
                  <!-- Main Content -->
                  <tr>
                    <td style="padding: 40px;">
                      <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #1e293b; text-align: center;">
                        Welcome to Managator!
                      </h1>
                      <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #475569; text-align: center;">
                        Hello ${firstName}, your account has been created for <strong style="color: #1e293b;">${organizationName}</strong>.
                      </p>
                      
                      <!-- Credentials Card -->
                      <div style="background-color: #f1f5f9; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
                        <p style="margin: 0 0 12px 0; font-size: 14px; color: #64748b; text-align: center;">Your login credentials</p>
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="8">
                          <tr>
                            <td style="font-size: 14px; color: #64748b; text-align: right; width: 40%;">Email:</td>
                            <td style="font-size: 14px; font-weight: 600; color: #1e293b;">${toEmail}</td>
                          </tr>
                          <tr>
                            <td style="font-size: 14px; color: #64748b; text-align: right;">Temporary Password:</td>
                            <td style="font-size: 14px; font-weight: 600; color: #1e293b; font-family: monospace; background-color: #e2e8f0; padding: 4px 8px; border-radius: 4px;">${temporaryPassword}</td>
                          </tr>
                        </table>
                      </div>
                      
                      <div style="background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
                        <p style="margin: 0; font-size: 14px; color: #92400e; text-align: center;">
                          <strong>Important:</strong> You will be prompted to change your password after your first login.
                        </p>
                      </div>
                      
                      <!-- CTA Button -->
                      <div style="text-align: center; margin-bottom: 30px;">
                        <a href="${loginUrl}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; padding: 14px 32px; border-radius: 8px; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);">
                          Log In Now
                        </a>
                      </div>
                      
                      <!-- Link Fallback -->
                      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 16px; margin-top: 24px;">
                        <p style="margin: 0 0 8px 0; font-size: 12px; color: #64748b;">
                          If the button doesn't work, copy and paste this link into your browser:
                        </p>
                        <p style="margin: 0; font-size: 12px; color: #10b981; word-break: break-all;">
                          ${loginUrl}
                        </p>
                      </div>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="padding: 24px 40px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
                      <p style="margin: 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        If you did not expect this email, please contact your administrator.
                      </p>
                      <p style="margin: 12px 0 0 0; font-size: 12px; color: #94a3b8; text-align: center;">
                        &copy; ${new Date().getFullYear()} Managator. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    await client.send(msg);
    console.log(`[EMAIL] Welcome email sent to ${toEmail}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Failed to send welcome email:', error);
    // Log the temporary password to console as fallback
    console.log(`[EMAIL FALLBACK] Welcome email for ${toEmail}:`);
    console.log(`[EMAIL FALLBACK] Temporary Password: ${temporaryPassword}`);
    return false;
  }
}
