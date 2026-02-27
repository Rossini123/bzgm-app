import { storage } from "./storage";
import type { Booking, InsertEmailNotification } from "@shared/schema";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@bzgm.com";

interface EmailTemplate {
  subject: string;
  body: string;
}

function formatBookingEmail(booking: Booking): EmailTemplate {
  const formattedDate = new Date(booking.projectDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return {
    subject: `New Booking Request: ${booking.serviceType} - ${booking.clientName}`,
    body: `
New Booking Request

Client Information:
- Name: ${booking.clientName}
- Email: ${booking.email}
- Phone: ${booking.phone}

Project Details:
- Service Type: ${booking.serviceType}
- Package: ${booking.package}
- Date: ${formattedDate}

Additional Details:
${booking.details || 'None provided'}

${booking.inspirationNotes ? `Inspiration Notes:\n${booking.inspirationNotes}` : ''}

---
This is an automated notification from Business Zone Global Media.
View this booking in the admin dashboard.
    `.trim()
  };
}

export async function sendBookingNotification(booking: Booking): Promise<void> {
  const template = formatBookingEmail(booking);
  
  const notification: InsertEmailNotification = {
    type: "booking_created",
    recipientEmail: ADMIN_EMAIL,
    subject: template.subject,
    body: template.body,
    status: "pending",
    bookingId: booking.id,
  };

  try {
    await storage.createEmailNotification(notification);
    
    // Log for development - in production this would integrate with email service
    console.log("\n=== NEW BOOKING NOTIFICATION ===");
    console.log(`To: ${ADMIN_EMAIL}`);
    console.log(`Subject: ${template.subject}`);
    console.log("Body:", template.body);
    console.log("================================\n");
    
    // Mark as sent (simulated)
    // In production, this would happen after actual email delivery
    
  } catch (error) {
    console.error("Failed to create email notification:", error);
  }
}

export async function sendBookingStatusUpdate(booking: Booking, newStatus: string): Promise<void> {
  const formattedDate = new Date(booking.projectDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const notification: InsertEmailNotification = {
    type: "booking_status_update",
    recipientEmail: booking.email,
    subject: `Booking Update: Your ${booking.serviceType} project status`,
    body: `
Dear ${booking.clientName},

Your booking for ${booking.serviceType} on ${formattedDate} has been updated.

New Status: ${newStatus.replace(/_/g, ' ').toUpperCase()}

If you have any questions, please don't hesitate to contact us.

Best regards,
Business Zone Global Media Team
    `.trim(),
    status: "pending",
    bookingId: booking.id,
  };

  try {
    await storage.createEmailNotification(notification);
    console.log(`Status update notification created for booking ${booking.id}`);
  } catch (error) {
    console.error("Failed to create status update notification:", error);
  }
}
