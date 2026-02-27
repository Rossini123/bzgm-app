import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Available time slots for booking
export const timeSlots = pgTable("time_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: timestamp("date").notNull(),
  startTime: text("start_time").notNull(), // e.g., "09:00"
  endTime: text("end_time").notNull(), // e.g., "12:00"
  isAvailable: integer("is_available").notNull().default(1), // 1 = available, 0 = booked
  bookedByBookingId: varchar("booked_by_booking_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTimeSlotSchema = createInsertSchema(timeSlots).omit({
  id: true,
  createdAt: true,
});

export type InsertTimeSlot = z.infer<typeof insertTimeSlotSchema>;
export type TimeSlot = typeof timeSlots.$inferSelect;

// Bookings table
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientName: text("client_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  serviceType: text("service_type").notNull(), // "videography", "photography", "both"
  projectDate: timestamp("project_date").notNull(),
  timeSlotId: varchar("time_slot_id"), // Reference to selected time slot
  package: text("package").notNull(), // "basic", "standard", "premium"
  details: text("details"),
  inspirationLinks: text("inspiration_links"), // JSON array of inspiration link URLs
  inspirationImages: text("inspiration_images"), // JSON array of uploaded inspiration image paths
  inspirationNotes: text("inspiration_notes"), // Client notes about their vision
  status: text("status").notNull().default("pending"), // "pending", "confirmed", "completed", "cancelled"
  assignedTo: text("assigned_to"),
  amount: text("amount"), // Stored as text for flexibility with pricing
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  status: true,
  assignedTo: true,
});

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

// Team members table
export const teamMembers = pgTable("team_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  role: text("role").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  status: text("status").notNull().default("active"), // "active", "busy", "on_leave"
  avatarInitials: text("avatar_initials").notNull(),
  activeProjects: integer("active_projects").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true,
  createdAt: true,
});

export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type TeamMember = typeof teamMembers.$inferSelect;

// Contact submissions table
export const contactSubmissions = pgTable("contact_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContactSubmissionSchema = createInsertSchema(contactSubmissions).omit({
  id: true,
  createdAt: true,
});

export type InsertContactSubmission = z.infer<typeof insertContactSubmissionSchema>;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;

// Newsletter subscribers table
export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertNewsletterSubscriberSchema = createInsertSchema(newsletterSubscribers).omit({
  id: true,
  createdAt: true,
});

export type InsertNewsletterSubscriber = z.infer<typeof insertNewsletterSubscriberSchema>;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;

// User roles enum
export const userRoles = ["admin", "photographer", "videographer", "editor", "makeup_artist", "assistant"] as const;
export type UserRole = typeof userRoles[number];

// Admin users table for custom authentication
export const adminUsers = pgTable("admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("admin"), // "admin", "photographer", "videographer", "editor", "makeup_artist", "assistant"
  teamMemberId: varchar("team_member_id"), // Links to team_members table for non-admin users
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true,
});

export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminUser = typeof adminUsers.$inferSelect;

// Workflow stages for tracking booking progress
export const workflowStages = pgTable("workflow_stages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull(),
  stageKey: text("stage_key").notNull(), // "booked", "prep", "shoot", "editing", "review", "delivered"
  stageLabel: text("stage_label").notNull(),
  sequence: integer("sequence").notNull(),
  status: text("status").notNull().default("pending"), // "pending", "in_progress", "completed", "skipped"
  assignedTeamMemberId: varchar("assigned_team_member_id"),
  notes: text("notes"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertWorkflowStageSchema = createInsertSchema(workflowStages).omit({
  id: true,
  createdAt: true,
});

export type InsertWorkflowStage = z.infer<typeof insertWorkflowStageSchema>;
export type WorkflowStage = typeof workflowStages.$inferSelect;

// Role assignments linking team members to specific roles on a booking
export const bookingRoleAssignments = pgTable("booking_role_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull(),
  roleKey: text("role_key").notNull(), // "photographer", "videographer", "makeup_artist", "editor", "assistant"
  roleLabel: text("role_label").notNull(),
  teamMemberId: varchar("team_member_id"),
  status: text("status").notNull().default("unassigned"), // "unassigned", "assigned", "accepted", "completed"
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertBookingRoleAssignmentSchema = createInsertSchema(bookingRoleAssignments).omit({
  id: true,
  createdAt: true,
});

export type InsertBookingRoleAssignment = z.infer<typeof insertBookingRoleAssignmentSchema>;
export type BookingRoleAssignment = typeof bookingRoleAssignments.$inferSelect;

// Activity log for tracking all workflow changes
export const workflowActivityLog = pgTable("workflow_activity_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull(),
  activityType: text("activity_type").notNull(), // "stage_started", "stage_completed", "role_assigned", "note_added", "status_changed"
  description: text("description").notNull(),
  performedBy: text("performed_by"), // Admin name who performed the action
  metadata: jsonb("metadata"), // Additional data like stage_key, team_member_id, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertWorkflowActivityLogSchema = createInsertSchema(workflowActivityLog).omit({
  id: true,
  createdAt: true,
});

export type InsertWorkflowActivityLog = z.infer<typeof insertWorkflowActivityLogSchema>;
export type WorkflowActivityLog = typeof workflowActivityLog.$inferSelect;

// Ratings table for client feedback on team members
export const ratings = pgTable("ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull(),
  teamMemberId: varchar("team_member_id").notNull(),
  clientEmail: text("client_email").notNull(),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  ratingToken: varchar("rating_token").notNull().unique(), // Unique token for rating link
  isSubmitted: integer("is_submitted").notNull().default(0), // 0 = pending, 1 = submitted
  createdAt: timestamp("created_at").defaultNow().notNull(),
  submittedAt: timestamp("submitted_at"),
});

export const insertRatingSchema = createInsertSchema(ratings).omit({
  id: true,
  createdAt: true,
  submittedAt: true,
  isSubmitted: true,
});

export type InsertRating = z.infer<typeof insertRatingSchema>;
export type Rating = typeof ratings.$inferSelect;

// Raw files for client selection (preview only, not downloadable)
export const rawFiles = pgTable("raw_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(), // "video", "photo"
  thumbnailUrl: text("thumbnail_url").notNull(), // Low-res preview or watermarked version
  originalUrl: text("original_url").notNull(), // Full quality file (admin only access)
  fileSize: text("file_size"),
  duration: text("duration"), // For videos, e.g. "00:03:45"
  description: text("description"),
  isSelected: integer("is_selected").notNull().default(0), // 0 = not selected, 1 = selected by client
  selectionStatus: text("selection_status").notNull().default("available"), // "available", "selected", "editing", "completed"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRawFileSchema = createInsertSchema(rawFiles).omit({
  id: true,
  createdAt: true,
});

export type InsertRawFile = z.infer<typeof insertRawFileSchema>;
export type RawFile = typeof rawFiles.$inferSelect;

// File selection submissions from clients
export const fileSelections = pgTable("file_selections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull(),
  clientEmail: text("client_email").notNull(),
  selectionToken: varchar("selection_token").notNull().unique(), // Token for selection page access
  status: text("status").notNull().default("pending"), // "pending", "submitted", "approved", "in_editing"
  submittedAt: timestamp("submitted_at"),
  approvedAt: timestamp("approved_at"),
  approvedBy: text("approved_by"), // Admin who approved
  notes: text("notes"), // Client notes about their selections
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFileSelectionSchema = createInsertSchema(fileSelections).omit({
  id: true,
  createdAt: true,
  submittedAt: true,
  approvedAt: true,
});

export type InsertFileSelection = z.infer<typeof insertFileSelectionSchema>;
export type FileSelection = typeof fileSelections.$inferSelect;

// Client tracking tokens for progress viewing
export const clientTrackingTokens = pgTable("client_tracking_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull(),
  token: varchar("token").notNull().unique(),
  clientEmail: text("client_email").notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertClientTrackingTokenSchema = createInsertSchema(clientTrackingTokens).omit({
  id: true,
  createdAt: true,
});

export type InsertClientTrackingToken = z.infer<typeof insertClientTrackingTokenSchema>;
export type ClientTrackingToken = typeof clientTrackingTokens.$inferSelect;

// Deliverable files for completed projects
export const deliverables = pgTable("deliverables", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(), // "video", "photo", "document"
  fileUrl: text("file_url").notNull(), // External link (Google Drive, Dropbox, etc.) or internal path
  fileSize: text("file_size"), // Human readable like "1.5 GB"
  description: text("description"),
  isLocked: integer("is_locked").notNull().default(1), // 1 = locked (requires payment), 0 = unlocked
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDeliverableSchema = createInsertSchema(deliverables).omit({
  id: true,
  createdAt: true,
});

export type InsertDeliverable = z.infer<typeof insertDeliverableSchema>;
export type Deliverable = typeof deliverables.$inferSelect;

// Payment records for tracking client payments
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull(),
  amount: text("amount").notNull(),
  currency: text("currency").notNull().default("ZMW"),
  paymentMethod: text("payment_method").notNull(), // "stripe", "paypal", "mtn_momo", "airtel_money"
  paymentStatus: text("payment_status").notNull().default("pending"), // "pending", "completed", "failed"
  transactionId: text("transaction_id"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  paidAt: true,
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Equipment/Property management table
export const equipment = pgTable("equipment", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(), // "camera", "lens", "tripod", "lighting", "audio", "drone", "accessory", "other"
  brand: text("brand"),
  model: text("model"),
  serialNumber: text("serial_number"),
  purchaseDate: timestamp("purchase_date"),
  purchasePrice: text("purchase_price"),
  condition: text("condition").notNull().default("good"), // "excellent", "good", "fair", "needs_repair", "retired"
  status: text("status").notNull().default("available"), // "available", "checked_out", "maintenance", "retired"
  description: text("description"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEquipmentSchema = createInsertSchema(equipment).omit({
  id: true,
  createdAt: true,
});

export type InsertEquipment = z.infer<typeof insertEquipmentSchema>;
export type Equipment = typeof equipment.$inferSelect;

// Equipment checkout log for tracking who took what and when
export const equipmentCheckouts = pgTable("equipment_checkouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  teamMemberId: varchar("team_member_id").notNull(),
  bookingId: varchar("booking_id"), // Optional - which project it was used for
  checkedOutAt: timestamp("checked_out_at").defaultNow().notNull(),
  expectedReturnAt: timestamp("expected_return_at"),
  returnedAt: timestamp("returned_at"),
  checkoutNotes: text("checkout_notes"),
  returnNotes: text("return_notes"),
  conditionOnCheckout: text("condition_on_checkout"),
  conditionOnReturn: text("condition_on_return"),
  status: text("status").notNull().default("checked_out"), // "checked_out", "returned", "overdue"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEquipmentCheckoutSchema = createInsertSchema(equipmentCheckouts).omit({
  id: true,
  createdAt: true,
});

export type InsertEquipmentCheckout = z.infer<typeof insertEquipmentCheckoutSchema>;
export type EquipmentCheckout = typeof equipmentCheckouts.$inferSelect;

// Site content management for dynamic landing page
export const siteContent = pgTable("site_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sectionKey: text("section_key").notNull().unique(), // "hero_title", "hero_subtitle", "about_text", etc.
  contentType: text("content_type").notNull().default("text"), // "text", "image", "html", "json"
  content: text("content").notNull(),
  label: text("label").notNull(), // Human-readable label for admin UI
  category: text("category").notNull().default("general"), // "hero", "about", "services", "footer", "contact"
  sortOrder: integer("sort_order").notNull().default(0),
  updatedBy: text("updated_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSiteContentSchema = createInsertSchema(siteContent).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSiteContent = z.infer<typeof insertSiteContentSchema>;
export type SiteContent = typeof siteContent.$inferSelect;

// Testimonials table for customer reviews
export const testimonials = pgTable("testimonials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientName: text("client_name").notNull(),
  clientTitle: text("client_title"), // e.g., "CEO, Company Name"
  clientImage: text("client_image"),
  content: text("content").notNull(),
  rating: integer("rating").notNull().default(5), // 1-5 stars
  projectType: text("project_type"), // e.g., "Wedding", "Corporate"
  isPublished: integer("is_published").notNull().default(1),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTestimonialSchema = createInsertSchema(testimonials).omit({
  id: true,
  createdAt: true,
});

export type InsertTestimonial = z.infer<typeof insertTestimonialSchema>;
export type Testimonial = typeof testimonials.$inferSelect;

// Email notifications log
export const emailNotifications = pgTable("email_notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // booking_created, booking_updated, etc.
  recipientEmail: text("recipient_email").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("pending"), // pending, sent, failed
  bookingId: varchar("booking_id").references(() => bookings.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  sentAt: timestamp("sent_at"),
  errorMessage: text("error_message"),
});

export const insertEmailNotificationSchema = createInsertSchema(emailNotifications).omit({
  id: true,
  createdAt: true,
});

export type InsertEmailNotification = z.infer<typeof insertEmailNotificationSchema>;
export type EmailNotification = typeof emailNotifications.$inferSelect;

// Partners/Collaborators table - for showcasing companies worked with
export const partners = pgTable("partners", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  logo: text("logo"), // URL to logo image
  website: text("website"), // Optional link to partner website
  category: text("category"), // e.g., "School", "Hotel", "Venue", "Company"
  description: text("description"), // Brief description of collaboration
  isPublished: integer("is_published").notNull().default(1),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPartnerSchema = createInsertSchema(partners).omit({
  id: true,
  createdAt: true,
});

export type InsertPartner = z.infer<typeof insertPartnerSchema>;
export type Partner = typeof partners.$inferSelect;
