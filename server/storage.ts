import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import {
  bookings,
  teamMembers,
  contactSubmissions,
  newsletterSubscribers,
  users,
  adminUsers,
  workflowStages,
  bookingRoleAssignments,
  workflowActivityLog,
  ratings,
  clientTrackingTokens,
  deliverables,
  payments,
  rawFiles,
  fileSelections,
  timeSlots,
  equipment,
  equipmentCheckouts,
  siteContent,
  testimonials,
  type Booking,
  type InsertBooking,
  type TeamMember,
  type InsertTeamMember,
  type ContactSubmission,
  type InsertContactSubmission,
  type NewsletterSubscriber,
  type InsertNewsletterSubscriber,
  type User,
  type UpsertUser,
  type AdminUser,
  type InsertAdminUser,
  type WorkflowStage,
  type InsertWorkflowStage,
  type BookingRoleAssignment,
  type InsertBookingRoleAssignment,
  type WorkflowActivityLog,
  type InsertWorkflowActivityLog,
  type Rating,
  type InsertRating,
  type ClientTrackingToken,
  type InsertClientTrackingToken,
  type Deliverable,
  type InsertDeliverable,
  type Payment,
  type InsertPayment,
  type RawFile,
  type InsertRawFile,
  type FileSelection,
  type InsertFileSelection,
  type TimeSlot,
  type InsertTimeSlot,
  type Equipment,
  type InsertEquipment,
  type EquipmentCheckout,
  type InsertEquipmentCheckout,
  type SiteContent,
  type InsertSiteContent,
  type Testimonial,
  type InsertTestimonial,
  emailNotifications,
  type EmailNotification,
  type InsertEmailNotification,
  partners,
  type Partner,
  type InsertPartner,
} from "@shared/schema";
import { eq, desc, count } from "drizzle-orm";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

export interface IStorage {
  // Users (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Bookings
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: string): Promise<Booking | undefined>;
  getAllBookings(): Promise<Booking[]>;
  updateBookingStatus(id: string, status: string): Promise<Booking | undefined>;
  assignBooking(id: string, assignedTo: string): Promise<Booking | undefined>;
  
  // Team Members
  createTeamMember(member: InsertTeamMember): Promise<TeamMember>;
  getTeamMember(id: string): Promise<TeamMember | undefined>;
  getAllTeamMembers(): Promise<TeamMember[]>;
  updateTeamMemberStatus(id: string, status: string): Promise<TeamMember | undefined>;
  updateTeamMemberProjects(id: string, activeProjects: number): Promise<TeamMember | undefined>;
  
  // Contact Submissions
  createContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission>;
  getAllContactSubmissions(): Promise<ContactSubmission[]>;
  
  // Newsletter
  addNewsletterSubscriber(subscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber>;
  getAllNewsletterSubscribers(): Promise<NewsletterSubscriber[]>;
  
  // Analytics
  getBookingStats(): Promise<{
    totalRevenue: string;
    activeBookings: number;
    completedProjects: number;
  }>;
  
  // Admin Users
  getAdminByUsername(username: string): Promise<AdminUser | undefined>;
  createAdminUser(admin: InsertAdminUser): Promise<AdminUser>;
  
  // Workflow Stages
  createWorkflowStages(stages: InsertWorkflowStage[]): Promise<WorkflowStage[]>;
  getWorkflowStages(bookingId: string): Promise<WorkflowStage[]>;
  getWorkflowStageById(id: string): Promise<WorkflowStage | undefined>;
  updateWorkflowStage(id: string, updates: Partial<WorkflowStage>): Promise<WorkflowStage | undefined>;
  
  // Role Assignments
  createRoleAssignments(assignments: InsertBookingRoleAssignment[]): Promise<BookingRoleAssignment[]>;
  getRoleAssignments(bookingId: string): Promise<BookingRoleAssignment[]>;
  updateRoleAssignment(id: string, updates: Partial<BookingRoleAssignment>): Promise<BookingRoleAssignment | undefined>;
  
  // Activity Log
  logActivity(activity: InsertWorkflowActivityLog): Promise<WorkflowActivityLog>;
  getActivityLog(bookingId: string): Promise<WorkflowActivityLog[]>;
  
  // Role-based access
  getBookingsForTeamMember(teamMemberId: string): Promise<Booking[]>;
  getTasksForTeamMember(teamMemberId: string): Promise<{ stage: WorkflowStage; booking: Booking }[]>;
  getAllAdminUsers(): Promise<AdminUser[]>;
  
  // Ratings
  createRating(rating: InsertRating): Promise<Rating>;
  getRatingByToken(token: string): Promise<Rating | undefined>;
  submitRating(id: string, rating: number, comment: string | null): Promise<Rating | undefined>;
  getRatingsForTeamMember(teamMemberId: string): Promise<Rating[]>;
  getRatingsForBooking(bookingId: string): Promise<Rating[]>;
  
  // Client Tracking
  createTrackingToken(token: InsertClientTrackingToken): Promise<ClientTrackingToken>;
  getTrackingTokenByToken(token: string): Promise<ClientTrackingToken | undefined>;
  getTrackingTokensForBooking(bookingId: string): Promise<ClientTrackingToken[]>;
  
  // Deliverables
  createDeliverable(deliverable: InsertDeliverable): Promise<Deliverable>;
  getDeliverablesForBooking(bookingId: string): Promise<Deliverable[]>;
  updateDeliverable(id: string, updates: Partial<Deliverable>): Promise<Deliverable | undefined>;
  deleteDeliverable(id: string): Promise<void>;
  unlockDeliverablesForBooking(bookingId: string): Promise<void>;
  
  // Payments
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentsForBooking(bookingId: string): Promise<Payment[]>;
  updatePaymentStatus(id: string, status: string, transactionId?: string): Promise<Payment | undefined>;
  
  // Raw Files (for client selection)
  createRawFile(file: InsertRawFile): Promise<RawFile>;
  getRawFilesForBooking(bookingId: string): Promise<RawFile[]>;
  updateRawFile(id: string, updates: Partial<RawFile>): Promise<RawFile | undefined>;
  deleteRawFile(id: string): Promise<void>;
  selectRawFiles(ids: string[]): Promise<void>;
  getSelectedRawFiles(bookingId: string): Promise<RawFile[]>;
  
  // File Selections
  createFileSelection(selection: InsertFileSelection): Promise<FileSelection>;
  getFileSelectionByToken(token: string): Promise<FileSelection | undefined>;
  getFileSelectionsForBooking(bookingId: string): Promise<FileSelection[]>;
  updateFileSelection(id: string, updates: Partial<FileSelection>): Promise<FileSelection | undefined>;
  submitFileSelection(id: string, notes: string | null): Promise<FileSelection | undefined>;
  approveFileSelection(id: string, approvedBy: string): Promise<FileSelection | undefined>;
  
  // Time Slots
  createTimeSlot(slot: InsertTimeSlot): Promise<TimeSlot>;
  getAvailableTimeSlots(date?: Date): Promise<TimeSlot[]>;
  getAllTimeSlots(): Promise<TimeSlot[]>;
  bookTimeSlot(id: string, bookingId: string): Promise<TimeSlot | undefined>;
  releaseTimeSlot(id: string): Promise<TimeSlot | undefined>;
  deleteTimeSlot(id: string): Promise<void>;
  
  // Equipment
  createEquipment(item: InsertEquipment): Promise<Equipment>;
  getEquipment(id: string): Promise<Equipment | undefined>;
  getAllEquipment(): Promise<Equipment[]>;
  updateEquipment(id: string, updates: Partial<Equipment>): Promise<Equipment | undefined>;
  deleteEquipment(id: string): Promise<void>;
  
  // Equipment Checkouts
  createCheckout(checkout: InsertEquipmentCheckout): Promise<EquipmentCheckout>;
  getCheckout(id: string): Promise<EquipmentCheckout | undefined>;
  getActiveCheckouts(): Promise<EquipmentCheckout[]>;
  getCheckoutsForEquipment(equipmentId: string): Promise<EquipmentCheckout[]>;
  getCheckoutsForTeamMember(teamMemberId: string): Promise<EquipmentCheckout[]>;
  returnEquipment(id: string, returnNotes: string | null, conditionOnReturn: string): Promise<EquipmentCheckout | undefined>;
  getAllCheckouts(): Promise<EquipmentCheckout[]>;
  
  // Site Content
  createSiteContent(content: InsertSiteContent): Promise<SiteContent>;
  getSiteContent(sectionKey: string): Promise<SiteContent | undefined>;
  getAllSiteContent(): Promise<SiteContent[]>;
  getSiteContentByCategory(category: string): Promise<SiteContent[]>;
  updateSiteContent(id: string, updates: Partial<SiteContent>): Promise<SiteContent | undefined>;
  upsertSiteContent(sectionKey: string, content: Partial<InsertSiteContent>): Promise<SiteContent>;
  deleteSiteContent(id: string): Promise<void>;
  
  // Testimonials
  createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial>;
  getTestimonial(id: string): Promise<Testimonial | undefined>;
  getAllTestimonials(): Promise<Testimonial[]>;
  getPublishedTestimonials(): Promise<Testimonial[]>;
  updateTestimonial(id: string, updates: Partial<InsertTestimonial>): Promise<Testimonial | undefined>;
  deleteTestimonial(id: string): Promise<void>;
  
  // Email Notifications
  createEmailNotification(notification: InsertEmailNotification): Promise<EmailNotification>;
  getEmailNotifications(): Promise<EmailNotification[]>;
  updateEmailNotificationStatus(id: string, status: string, errorMessage?: string): Promise<EmailNotification | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Users (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Bookings
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }

  async getAllBookings(): Promise<Booking[]> {
    return await db.select().from(bookings).orderBy(desc(bookings.createdAt));
  }

  async updateBookingStatus(id: string, status: string): Promise<Booking | undefined> {
    const [updated] = await db
      .update(bookings)
      .set({ status })
      .where(eq(bookings.id, id))
      .returning();
    return updated;
  }

  async assignBooking(id: string, assignedTo: string): Promise<Booking | undefined> {
    const [updated] = await db
      .update(bookings)
      .set({ assignedTo })
      .where(eq(bookings.id, id))
      .returning();
    return updated;
  }

  // Team Members
  async createTeamMember(member: InsertTeamMember): Promise<TeamMember> {
    const [newMember] = await db.insert(teamMembers).values(member).returning();
    return newMember;
  }

  async getTeamMember(id: string): Promise<TeamMember | undefined> {
    const [member] = await db.select().from(teamMembers).where(eq(teamMembers.id, id));
    return member;
  }

  async getAllTeamMembers(): Promise<TeamMember[]> {
    return await db.select().from(teamMembers);
  }

  async updateTeamMemberStatus(id: string, status: string): Promise<TeamMember | undefined> {
    const [updated] = await db
      .update(teamMembers)
      .set({ status })
      .where(eq(teamMembers.id, id))
      .returning();
    return updated;
  }

  async updateTeamMemberProjects(id: string, activeProjects: number): Promise<TeamMember | undefined> {
    const [updated] = await db
      .update(teamMembers)
      .set({ activeProjects })
      .where(eq(teamMembers.id, id))
      .returning();
    return updated;
  }

  // Contact Submissions
  async createContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission> {
    const [newSubmission] = await db.insert(contactSubmissions).values(submission).returning();
    return newSubmission;
  }

  async getAllContactSubmissions(): Promise<ContactSubmission[]> {
    return await db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
  }

  // Newsletter
  async addNewsletterSubscriber(subscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber> {
    const [newSubscriber] = await db.insert(newsletterSubscribers).values(subscriber).returning();
    return newSubscriber;
  }

  async getAllNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    return await db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt));
  }

  // Analytics
  async getBookingStats(): Promise<{
    totalRevenue: string;
    activeBookings: number;
    completedProjects: number;
  }> {
    const activeCount = await db
      .select({ count: count() })
      .from(bookings)
      .where(eq(bookings.status, "confirmed"));

    const completedCount = await db
      .select({ count: count() })
      .from(bookings)
      .where(eq(bookings.status, "completed"));

    // For simplicity, calculate revenue from completed bookings
    // In production, you'd want a proper revenue tracking system
    const allBookings = await db.select().from(bookings);
    const totalRevenue = allBookings
      .filter(b => b.status === "completed" && b.amount)
      .reduce((sum, b) => {
        const amount = parseFloat(b.amount?.replace(/[$,]/g, '') || '0');
        return sum + amount;
      }, 0);

    return {
      totalRevenue: `$${totalRevenue.toLocaleString()}`,
      activeBookings: activeCount[0]?.count || 0,
      completedProjects: completedCount[0]?.count || 0,
    };
  }

  // Admin Users
  async getAdminByUsername(username: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.username, username));
    return admin;
  }

  async createAdminUser(admin: InsertAdminUser): Promise<AdminUser> {
    const [newAdmin] = await db.insert(adminUsers).values(admin).returning();
    return newAdmin;
  }

  // Workflow Stages
  async createWorkflowStages(stages: InsertWorkflowStage[]): Promise<WorkflowStage[]> {
    const created = await db.insert(workflowStages).values(stages).returning();
    return created;
  }

  async getWorkflowStages(bookingId: string): Promise<WorkflowStage[]> {
    return await db.select().from(workflowStages)
      .where(eq(workflowStages.bookingId, bookingId))
      .orderBy(workflowStages.sequence);
  }

  async getWorkflowStageById(id: string): Promise<WorkflowStage | undefined> {
    const [stage] = await db.select().from(workflowStages).where(eq(workflowStages.id, id));
    return stage;
  }

  async updateWorkflowStage(id: string, updates: Partial<WorkflowStage>): Promise<WorkflowStage | undefined> {
    const [updated] = await db.update(workflowStages)
      .set(updates)
      .where(eq(workflowStages.id, id))
      .returning();
    return updated;
  }

  // Role Assignments
  async createRoleAssignments(assignments: InsertBookingRoleAssignment[]): Promise<BookingRoleAssignment[]> {
    const created = await db.insert(bookingRoleAssignments).values(assignments).returning();
    return created;
  }

  async getRoleAssignments(bookingId: string): Promise<BookingRoleAssignment[]> {
    return await db.select().from(bookingRoleAssignments)
      .where(eq(bookingRoleAssignments.bookingId, bookingId));
  }

  async updateRoleAssignment(id: string, updates: Partial<BookingRoleAssignment>): Promise<BookingRoleAssignment | undefined> {
    const [updated] = await db.update(bookingRoleAssignments)
      .set(updates)
      .where(eq(bookingRoleAssignments.id, id))
      .returning();
    return updated;
  }

  // Activity Log
  async logActivity(activity: InsertWorkflowActivityLog): Promise<WorkflowActivityLog> {
    const [logged] = await db.insert(workflowActivityLog).values(activity).returning();
    return logged;
  }

  async getActivityLog(bookingId: string): Promise<WorkflowActivityLog[]> {
    return await db.select().from(workflowActivityLog)
      .where(eq(workflowActivityLog.bookingId, bookingId))
      .orderBy(desc(workflowActivityLog.createdAt));
  }
  
  // Role-based access
  async getBookingsForTeamMember(teamMemberId: string): Promise<Booking[]> {
    const assignments = await db.select()
      .from(bookingRoleAssignments)
      .where(eq(bookingRoleAssignments.teamMemberId, teamMemberId));
    
    const bookingIds = Array.from(new Set(assignments.map(a => a.bookingId)));
    
    if (bookingIds.length === 0) {
      return [];
    }
    
    const result: Booking[] = [];
    for (const id of bookingIds) {
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
      if (booking) {
        result.push(booking);
      }
    }
    
    return result.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
  
  async getTasksForTeamMember(teamMemberId: string): Promise<{ stage: WorkflowStage; booking: Booking }[]> {
    const stages = await db.select()
      .from(workflowStages)
      .where(eq(workflowStages.assignedTeamMemberId, teamMemberId));
    
    const result: { stage: WorkflowStage; booking: Booking }[] = [];
    
    for (const stage of stages) {
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, stage.bookingId));
      if (booking) {
        result.push({ stage, booking });
      }
    }
    
    return result.sort((a, b) => {
      if (a.stage.status === "in_progress" && b.stage.status !== "in_progress") return -1;
      if (b.stage.status === "in_progress" && a.stage.status !== "in_progress") return 1;
      if (a.stage.status === "pending" && b.stage.status === "completed") return -1;
      if (b.stage.status === "pending" && a.stage.status === "completed") return 1;
      return a.stage.sequence - b.stage.sequence;
    });
  }
  
  async getAllAdminUsers(): Promise<AdminUser[]> {
    return await db.select().from(adminUsers).orderBy(desc(adminUsers.createdAt));
  }
  
  // Ratings
  async createRating(rating: InsertRating): Promise<Rating> {
    const [newRating] = await db.insert(ratings).values(rating).returning();
    return newRating;
  }
  
  async getRatingByToken(token: string): Promise<Rating | undefined> {
    const [rating] = await db.select().from(ratings).where(eq(ratings.ratingToken, token));
    return rating;
  }
  
  async submitRating(id: string, ratingValue: number, comment: string | null): Promise<Rating | undefined> {
    const [updated] = await db.update(ratings)
      .set({ 
        rating: ratingValue, 
        comment, 
        isSubmitted: 1,
        submittedAt: new Date()
      })
      .where(eq(ratings.id, id))
      .returning();
    return updated;
  }
  
  async getRatingsForTeamMember(teamMemberId: string): Promise<Rating[]> {
    return await db.select().from(ratings)
      .where(eq(ratings.teamMemberId, teamMemberId))
      .orderBy(desc(ratings.createdAt));
  }
  
  async getRatingsForBooking(bookingId: string): Promise<Rating[]> {
    return await db.select().from(ratings)
      .where(eq(ratings.bookingId, bookingId))
      .orderBy(desc(ratings.createdAt));
  }
  
  // Client Tracking
  async createTrackingToken(token: InsertClientTrackingToken): Promise<ClientTrackingToken> {
    const [newToken] = await db.insert(clientTrackingTokens).values(token).returning();
    return newToken;
  }
  
  async getTrackingTokenByToken(token: string): Promise<ClientTrackingToken | undefined> {
    const [trackingToken] = await db.select().from(clientTrackingTokens)
      .where(eq(clientTrackingTokens.token, token));
    return trackingToken;
  }
  
  async getTrackingTokensForBooking(bookingId: string): Promise<ClientTrackingToken[]> {
    return await db.select().from(clientTrackingTokens)
      .where(eq(clientTrackingTokens.bookingId, bookingId))
      .orderBy(desc(clientTrackingTokens.createdAt));
  }
  
  // Deliverables
  async createDeliverable(deliverable: InsertDeliverable): Promise<Deliverable> {
    const [newDeliverable] = await db.insert(deliverables).values(deliverable).returning();
    return newDeliverable;
  }
  
  async getDeliverablesForBooking(bookingId: string): Promise<Deliverable[]> {
    return await db.select().from(deliverables)
      .where(eq(deliverables.bookingId, bookingId))
      .orderBy(desc(deliverables.createdAt));
  }
  
  async updateDeliverable(id: string, updates: Partial<Deliverable>): Promise<Deliverable | undefined> {
    const [updated] = await db.update(deliverables)
      .set(updates)
      .where(eq(deliverables.id, id))
      .returning();
    return updated;
  }
  
  async deleteDeliverable(id: string): Promise<void> {
    await db.delete(deliverables).where(eq(deliverables.id, id));
  }
  
  async unlockDeliverablesForBooking(bookingId: string): Promise<void> {
    await db.update(deliverables)
      .set({ isLocked: 0 })
      .where(eq(deliverables.bookingId, bookingId));
  }
  
  // Payments
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }
  
  async getPaymentsForBooking(bookingId: string): Promise<Payment[]> {
    return await db.select().from(payments)
      .where(eq(payments.bookingId, bookingId))
      .orderBy(desc(payments.createdAt));
  }
  
  async updatePaymentStatus(id: string, status: string, transactionId?: string): Promise<Payment | undefined> {
    const updates: Partial<Payment> = { paymentStatus: status };
    if (transactionId) updates.transactionId = transactionId;
    if (status === "completed") updates.paidAt = new Date();
    
    const [updated] = await db.update(payments)
      .set(updates)
      .where(eq(payments.id, id))
      .returning();
    return updated;
  }
  
  // Raw Files (for client selection)
  async createRawFile(file: InsertRawFile): Promise<RawFile> {
    const [newFile] = await db.insert(rawFiles).values(file).returning();
    return newFile;
  }
  
  async getRawFilesForBooking(bookingId: string): Promise<RawFile[]> {
    return await db.select().from(rawFiles)
      .where(eq(rawFiles.bookingId, bookingId))
      .orderBy(desc(rawFiles.createdAt));
  }
  
  async updateRawFile(id: string, updates: Partial<RawFile>): Promise<RawFile | undefined> {
    const [updated] = await db.update(rawFiles)
      .set(updates)
      .where(eq(rawFiles.id, id))
      .returning();
    return updated;
  }
  
  async deleteRawFile(id: string): Promise<void> {
    await db.delete(rawFiles).where(eq(rawFiles.id, id));
  }
  
  async selectRawFiles(ids: string[]): Promise<void> {
    for (const id of ids) {
      await db.update(rawFiles)
        .set({ isSelected: 1, selectionStatus: "selected" })
        .where(eq(rawFiles.id, id));
    }
  }
  
  async getSelectedRawFiles(bookingId: string): Promise<RawFile[]> {
    return await db.select().from(rawFiles)
      .where(eq(rawFiles.bookingId, bookingId))
      .orderBy(desc(rawFiles.createdAt));
  }
  
  // File Selections
  async createFileSelection(selection: InsertFileSelection): Promise<FileSelection> {
    const [newSelection] = await db.insert(fileSelections).values(selection).returning();
    return newSelection;
  }
  
  async getFileSelectionByToken(token: string): Promise<FileSelection | undefined> {
    const [selection] = await db.select().from(fileSelections)
      .where(eq(fileSelections.selectionToken, token));
    return selection;
  }
  
  async getFileSelectionsForBooking(bookingId: string): Promise<FileSelection[]> {
    return await db.select().from(fileSelections)
      .where(eq(fileSelections.bookingId, bookingId))
      .orderBy(desc(fileSelections.createdAt));
  }
  
  async updateFileSelection(id: string, updates: Partial<FileSelection>): Promise<FileSelection | undefined> {
    const [updated] = await db.update(fileSelections)
      .set(updates)
      .where(eq(fileSelections.id, id))
      .returning();
    return updated;
  }
  
  async submitFileSelection(id: string, notes: string | null): Promise<FileSelection | undefined> {
    const [updated] = await db.update(fileSelections)
      .set({ status: "submitted", submittedAt: new Date(), notes })
      .where(eq(fileSelections.id, id))
      .returning();
    return updated;
  }
  
  async approveFileSelection(id: string, approvedBy: string): Promise<FileSelection | undefined> {
    const [updated] = await db.update(fileSelections)
      .set({ status: "approved", approvedAt: new Date(), approvedBy })
      .where(eq(fileSelections.id, id))
      .returning();
    return updated;
  }
  
  // Time Slots
  async createTimeSlot(slot: InsertTimeSlot): Promise<TimeSlot> {
    const [newSlot] = await db.insert(timeSlots).values(slot).returning();
    return newSlot;
  }
  
  async getAvailableTimeSlots(date?: Date): Promise<TimeSlot[]> {
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      return await db.select().from(timeSlots)
        .where(eq(timeSlots.isAvailable, 1))
        .orderBy(timeSlots.date, timeSlots.startTime);
    }
    return await db.select().from(timeSlots)
      .where(eq(timeSlots.isAvailable, 1))
      .orderBy(timeSlots.date, timeSlots.startTime);
  }
  
  async getAllTimeSlots(): Promise<TimeSlot[]> {
    return await db.select().from(timeSlots)
      .orderBy(desc(timeSlots.date), timeSlots.startTime);
  }
  
  async bookTimeSlot(id: string, bookingId: string): Promise<TimeSlot | undefined> {
    const [updated] = await db.update(timeSlots)
      .set({ isAvailable: 0, bookedByBookingId: bookingId })
      .where(eq(timeSlots.id, id))
      .returning();
    return updated;
  }
  
  async releaseTimeSlot(id: string): Promise<TimeSlot | undefined> {
    const [updated] = await db.update(timeSlots)
      .set({ isAvailable: 1, bookedByBookingId: null })
      .where(eq(timeSlots.id, id))
      .returning();
    return updated;
  }
  
  async deleteTimeSlot(id: string): Promise<void> {
    await db.delete(timeSlots).where(eq(timeSlots.id, id));
  }
  
  // Equipment
  async createEquipment(item: InsertEquipment): Promise<Equipment> {
    const [newItem] = await db.insert(equipment).values(item).returning();
    return newItem;
  }
  
  async getEquipment(id: string): Promise<Equipment | undefined> {
    const [item] = await db.select().from(equipment).where(eq(equipment.id, id));
    return item;
  }
  
  async getAllEquipment(): Promise<Equipment[]> {
    return await db.select().from(equipment).orderBy(desc(equipment.createdAt));
  }
  
  async updateEquipment(id: string, updates: Partial<Equipment>): Promise<Equipment | undefined> {
    const [updated] = await db.update(equipment)
      .set(updates)
      .where(eq(equipment.id, id))
      .returning();
    return updated;
  }
  
  async deleteEquipment(id: string): Promise<void> {
    await db.delete(equipment).where(eq(equipment.id, id));
  }
  
  // Equipment Checkouts
  async createCheckout(checkout: InsertEquipmentCheckout): Promise<EquipmentCheckout> {
    const [newCheckout] = await db.insert(equipmentCheckouts).values(checkout).returning();
    await db.update(equipment)
      .set({ status: "checked_out" })
      .where(eq(equipment.id, checkout.equipmentId));
    return newCheckout;
  }
  
  async getCheckout(id: string): Promise<EquipmentCheckout | undefined> {
    const [checkout] = await db.select().from(equipmentCheckouts).where(eq(equipmentCheckouts.id, id));
    return checkout;
  }
  
  async getActiveCheckouts(): Promise<EquipmentCheckout[]> {
    return await db.select().from(equipmentCheckouts)
      .where(eq(equipmentCheckouts.status, "checked_out"))
      .orderBy(desc(equipmentCheckouts.checkedOutAt));
  }
  
  async getCheckoutsForEquipment(equipmentId: string): Promise<EquipmentCheckout[]> {
    return await db.select().from(equipmentCheckouts)
      .where(eq(equipmentCheckouts.equipmentId, equipmentId))
      .orderBy(desc(equipmentCheckouts.checkedOutAt));
  }
  
  async getCheckoutsForTeamMember(teamMemberId: string): Promise<EquipmentCheckout[]> {
    return await db.select().from(equipmentCheckouts)
      .where(eq(equipmentCheckouts.teamMemberId, teamMemberId))
      .orderBy(desc(equipmentCheckouts.checkedOutAt));
  }
  
  async returnEquipment(id: string, returnNotes: string | null, conditionOnReturn: string): Promise<EquipmentCheckout | undefined> {
    const [checkout] = await db.select().from(equipmentCheckouts).where(eq(equipmentCheckouts.id, id));
    if (!checkout) return undefined;
    
    const [updated] = await db.update(equipmentCheckouts)
      .set({ 
        status: "returned", 
        returnedAt: new Date(), 
        returnNotes,
        conditionOnReturn 
      })
      .where(eq(equipmentCheckouts.id, id))
      .returning();
    
    await db.update(equipment)
      .set({ status: "available", condition: conditionOnReturn })
      .where(eq(equipment.id, checkout.equipmentId));
    
    return updated;
  }
  
  async getAllCheckouts(): Promise<EquipmentCheckout[]> {
    return await db.select().from(equipmentCheckouts)
      .orderBy(desc(equipmentCheckouts.checkedOutAt));
  }
  
  // Site Content
  async createSiteContent(content: InsertSiteContent): Promise<SiteContent> {
    const [newContent] = await db.insert(siteContent).values(content).returning();
    return newContent;
  }
  
  async getSiteContent(sectionKey: string): Promise<SiteContent | undefined> {
    const [content] = await db.select().from(siteContent)
      .where(eq(siteContent.sectionKey, sectionKey));
    return content;
  }
  
  async getAllSiteContent(): Promise<SiteContent[]> {
    return await db.select().from(siteContent)
      .orderBy(siteContent.category, siteContent.sortOrder);
  }
  
  async getSiteContentByCategory(category: string): Promise<SiteContent[]> {
    return await db.select().from(siteContent)
      .where(eq(siteContent.category, category))
      .orderBy(siteContent.sortOrder);
  }
  
  async updateSiteContent(id: string, updates: Partial<SiteContent>): Promise<SiteContent | undefined> {
    const [updated] = await db.update(siteContent)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(siteContent.id, id))
      .returning();
    return updated;
  }
  
  async upsertSiteContent(sectionKey: string, content: Partial<InsertSiteContent>): Promise<SiteContent> {
    const existing = await this.getSiteContent(sectionKey);
    if (existing) {
      const [updated] = await db.update(siteContent)
        .set({ ...content, updatedAt: new Date() })
        .where(eq(siteContent.sectionKey, sectionKey))
        .returning();
      return updated;
    } else {
      const [newContent] = await db.insert(siteContent)
        .values({ sectionKey, ...content } as InsertSiteContent)
        .returning();
      return newContent;
    }
  }
  
  async deleteSiteContent(id: string): Promise<void> {
    await db.delete(siteContent).where(eq(siteContent.id, id));
  }
  
  // Testimonials
  async createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial> {
    const [newTestimonial] = await db.insert(testimonials)
      .values(testimonial)
      .returning();
    return newTestimonial;
  }
  
  async getTestimonial(id: string): Promise<Testimonial | undefined> {
    const [testimonial] = await db.select()
      .from(testimonials)
      .where(eq(testimonials.id, id));
    return testimonial;
  }
  
  async getAllTestimonials(): Promise<Testimonial[]> {
    return db.select()
      .from(testimonials)
      .orderBy(testimonials.sortOrder, testimonials.createdAt);
  }
  
  async getPublishedTestimonials(): Promise<Testimonial[]> {
    return db.select()
      .from(testimonials)
      .where(eq(testimonials.isPublished, 1))
      .orderBy(testimonials.sortOrder, testimonials.createdAt);
  }
  
  async updateTestimonial(id: string, updates: Partial<InsertTestimonial>): Promise<Testimonial | undefined> {
    const [updated] = await db.update(testimonials)
      .set(updates)
      .where(eq(testimonials.id, id))
      .returning();
    return updated;
  }
  
  async deleteTestimonial(id: string): Promise<void> {
    await db.delete(testimonials).where(eq(testimonials.id, id));
  }
  
  // Email Notifications
  async createEmailNotification(notification: InsertEmailNotification): Promise<EmailNotification> {
    const [newNotification] = await db.insert(emailNotifications)
      .values(notification)
      .returning();
    return newNotification;
  }
  
  async getEmailNotifications(): Promise<EmailNotification[]> {
    return db.select()
      .from(emailNotifications)
      .orderBy(desc(emailNotifications.createdAt));
  }
  
  async updateEmailNotificationStatus(id: string, status: string, errorMessage?: string): Promise<EmailNotification | undefined> {
    const updates: { status: string; sentAt?: Date; errorMessage?: string } = { status };
    if (status === "sent") {
      updates.sentAt = new Date();
    }
    if (errorMessage) {
      updates.errorMessage = errorMessage;
    }
    const [updated] = await db.update(emailNotifications)
      .set(updates)
      .where(eq(emailNotifications.id, id))
      .returning();
    return updated;
  }
  
  // Partners
  async createPartner(partner: InsertPartner): Promise<Partner> {
    const [newPartner] = await db.insert(partners)
      .values(partner)
      .returning();
    return newPartner;
  }
  
  async getPartner(id: string): Promise<Partner | undefined> {
    const [partner] = await db.select()
      .from(partners)
      .where(eq(partners.id, id));
    return partner;
  }
  
  async getAllPartners(): Promise<Partner[]> {
    return db.select()
      .from(partners)
      .orderBy(partners.sortOrder, partners.createdAt);
  }
  
  async getPublishedPartners(): Promise<Partner[]> {
    return db.select()
      .from(partners)
      .where(eq(partners.isPublished, 1))
      .orderBy(partners.sortOrder, partners.createdAt);
  }
  
  async updatePartner(id: string, updates: Partial<InsertPartner>): Promise<Partner | undefined> {
    const [updated] = await db.update(partners)
      .set(updates)
      .where(eq(partners.id, id))
      .returning();
    return updated;
  }
  
  async deletePartner(id: string): Promise<void> {
    await db.delete(partners).where(eq(partners.id, id));
  }
}

export const storage = new DatabaseStorage();
