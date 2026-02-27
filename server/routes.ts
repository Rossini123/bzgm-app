import type { Express, RequestHandler } from "express";
import { createServer, type Server } from "http";
import crypto from "crypto";
import { storage } from "./storage";
import session from "express-session";
import connectPg from "connect-pg-simple";
import bcrypt from "bcryptjs";
import {
  insertBookingSchema,
  insertTeamMemberSchema,
  insertContactSubmissionSchema,
  insertNewsletterSubscriberSchema
} from "@shared/schema";
import { sendBookingNotification } from "./email";

declare module 'express-session' {
  interface SessionData {
    adminId?: string;
    adminName?: string;
    adminRole?: string;
    teamMemberId?: string | null;
  }
}

const isAuthenticated: RequestHandler = (req, res, next) => {
  if (req.session && req.session.adminId) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};

const requireRole = (...roles: string[]): RequestHandler => (req, res, next) => {
  if (!req.session || !req.session.adminId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (!roles.includes(req.session.adminRole || "")) {
    return res.status(403).json({ message: "Forbidden - insufficient permissions" });
  }
  return next();
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  app.use(session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  }));

  app.post('/api/admin/login', async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      const admin = await storage.getAdminByUsername(username);

      if (!admin) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValid = await bcrypt.compare(password, admin.password);

      if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session.adminId = admin.id;
      req.session.adminName = admin.name;
      req.session.adminRole = admin.role;
      req.session.teamMemberId = admin.teamMemberId;

      res.json({
        success: true,
        user: {
          id: admin.id,
          name: admin.name,
          username: admin.username,
          role: admin.role,
          teamMemberId: admin.teamMemberId
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post('/api/admin/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  app.get('/api/admin/me', (req, res) => {
    if (req.session && req.session.adminId) {
      res.json({
        id: req.session.adminId,
        name: req.session.adminName,
        role: req.session.adminRole,
        teamMemberId: req.session.teamMemberId,
        isAuthenticated: true
      });
    } else {
      res.json({ isAuthenticated: false });
    }
  });


  app.post("/api/bookings", async (req, res) => {
    try {
      const { timeSlotId, inspirationLinks, ...rest } = req.body;

      if (timeSlotId) {
        const allSlots = await storage.getAllTimeSlots();
        const slot = allSlots.find(s => s.id === timeSlotId);
        if (!slot) {
          return res.status(400).json({ error: "Time slot not found" });
        }
        if (slot.isAvailable === 0) {
          return res.status(409).json({ error: "Time slot is no longer available" });
        }
      }

      const data = {
        ...rest,
        projectDate: new Date(rest.projectDate),
        timeSlotId: timeSlotId || null,
        inspirationLinks: Array.isArray(inspirationLinks) ? JSON.stringify(inspirationLinks) : null,
        inspirationNotes: rest.inspirationNotes || null,
      };

      const validatedData = insertBookingSchema.parse(data);
      const booking = await storage.createBooking(validatedData);

      if (timeSlotId) {
        await storage.bookTimeSlot(timeSlotId, booking.id);
      }

      sendBookingNotification(booking).catch(err => {
        console.error("Failed to send booking notification:", err);
      });

      res.json(booking);
    } catch (error) {
      console.error("Booking validation error:", error);
      res.status(400).json({ error: "Invalid booking data" });
    }
  });

  app.get("/api/bookings", isAuthenticated, async (req, res) => {
    try {
      const bookings = await storage.getAllBookings();
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  app.get("/api/bookings/:id", isAuthenticated, async (req, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch booking" });
    }
  });

  app.patch("/api/bookings/:id/status", isAuthenticated, async (req, res) => {
    try {
      const { status } = req.body;
      const booking = await storage.updateBookingStatus(req.params.id, status);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to update booking status" });
    }
  });

  app.patch("/api/bookings/:id/assign", isAuthenticated, async (req, res) => {
    try {
      const { assignedTo } = req.body;
      const booking = await storage.assignBooking(req.params.id, assignedTo);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to assign booking" });
    }
  });

  app.post("/api/team", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertTeamMemberSchema.parse(req.body);
      const member = await storage.createTeamMember(validatedData);
      res.json(member);
    } catch (error) {
      res.status(400).json({ error: "Invalid team member data" });
    }
  });

  app.get("/api/team", isAuthenticated, async (req, res) => {
    try {
      const members = await storage.getAllTeamMembers();
      res.json(members);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch team members" });
    }
  });

  app.patch("/api/team/:id/status", isAuthenticated, async (req, res) => {
    try {
      const { status } = req.body;
      const member = await storage.updateTeamMemberStatus(req.params.id, status);
      if (!member) {
        return res.status(404).json({ error: "Team member not found" });
      }
      res.json(member);
    } catch (error) {
      res.status(500).json({ error: "Failed to update team member status" });
    }
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactSubmissionSchema.parse(req.body);
      const submission = await storage.createContactSubmission(validatedData);
      res.json(submission);
    } catch (error) {
      res.status(400).json({ error: "Invalid contact submission data" });
    }
  });

  app.get("/api/contact", isAuthenticated, async (req, res) => {
    try {
      const submissions = await storage.getAllContactSubmissions();
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contact submissions" });
    }
  });

  app.post("/api/newsletter", async (req, res) => {
    try {
      const validatedData = insertNewsletterSubscriberSchema.parse(req.body);
      const subscriber = await storage.addNewsletterSubscriber(validatedData);
      res.json(subscriber);
    } catch (error) {
      if (error instanceof Error && error.message.includes('unique')) {
        return res.status(409).json({ error: "Email already subscribed" });
      }
      res.status(400).json({ error: "Invalid subscription data" });
    }
  });

  app.get("/api/newsletter", isAuthenticated, async (req, res) => {
    try {
      const subscribers = await storage.getAllNewsletterSubscribers();
      res.json(subscribers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch newsletter subscribers" });
    }
  });

  app.get("/api/analytics/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getBookingStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.get("/api/my-bookings", isAuthenticated, async (req, res) => {
    try {
      const teamMemberId = req.session.teamMemberId;
      if (!teamMemberId) {
        return res.json([]);
      }
      const bookings = await storage.getBookingsForTeamMember(teamMemberId);
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  app.get("/api/my-tasks", isAuthenticated, async (req, res) => {
    try {
      const teamMemberId = req.session.teamMemberId;
      if (!teamMemberId) {
        return res.json([]);
      }
      const tasks = await storage.getTasksForTeamMember(teamMemberId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.patch("/api/my-tasks/:stageId", isAuthenticated, async (req, res) => {
    try {
      const teamMemberId = req.session.teamMemberId;
      if (!teamMemberId) {
        return res.status(403).json({ error: "Not a team member" });
      }

      const { stageId } = req.params;
      const { status, notes } = req.body;

      const stage = await storage.getWorkflowStageById(stageId);

      if (!stage) {
        return res.status(404).json({ error: "Task not found" });
      }

      if (stage.assignedTeamMemberId !== teamMemberId) {
        return res.status(403).json({ error: "Not authorized to update this task" });
      }

      const updates: any = {};
      if (status) {
        updates.status = status;
        if (status === "in_progress") updates.startedAt = new Date();
        if (status === "completed") updates.completedAt = new Date();
      }
      if (notes !== undefined) updates.notes = notes;

      const updated = await storage.updateWorkflowStage(stageId, updates);

      if (status) {
        const member = await storage.getTeamMember(teamMemberId);
        await storage.logActivity({
          bookingId: stage.bookingId,
          activityType: "stage_updated",
          description: `${member?.name || "Team member"} marked "${stage.stageLabel}" as ${status}`,
          performedBy: member?.name || "Team Member",
          metadata: { stageKey: stage.stageKey, status, teamMemberId },
        });
      }

      res.json(updated);
    } catch (error) {
      console.error("Update task error:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  app.get("/api/admin/users", requireRole("admin"), async (req, res) => {
    try {
      const users = await storage.getAllAdminUsers();
      res.json(users.map(u => ({
        id: u.id,
        username: u.username,
        name: u.name,
        role: u.role,
        teamMemberId: u.teamMemberId,
        createdAt: u.createdAt,
      })));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/admin/users", requireRole("admin"), async (req, res) => {
    try {
      const { username, password, name, role, teamMemberId } = req.body;

      if (!username || !password || !name || !role) {
        return res.status(400).json({ error: "Username, password, name, and role are required" });
      }

      const existing = await storage.getAdminByUsername(username);
      if (existing) {
        return res.status(409).json({ error: "Username already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createAdminUser({
        username,
        password: hashedPassword,
        name,
        role,
        teamMemberId: teamMemberId || null,
      });

      res.json({
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        teamMemberId: user.teamMemberId,
      });
    } catch (error) {
      console.error("Create user error:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.post("/api/bookings/:id/workflow/initialize", isAuthenticated, async (req, res) => {
    try {
      const bookingId = req.params.id;
      const booking = await storage.getBooking(bookingId);

      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const existingStages = await storage.getWorkflowStages(bookingId);
      if (existingStages.length > 0) {
        return res.status(400).json({ error: "Workflow already initialized" });
      }

      const stageTemplates = [
        { stageKey: "booked", stageLabel: "Booking Confirmed", sequence: 1 },
        { stageKey: "prep", stageLabel: "Pre-Production", sequence: 2 },
        { stageKey: "shoot", stageLabel: "Shoot Day", sequence: 3 },
        { stageKey: "editing", stageLabel: "Editing & Post", sequence: 4 },
        { stageKey: "review", stageLabel: "Client Review", sequence: 5 },
        { stageKey: "delivered", stageLabel: "Delivered", sequence: 6 },
      ];

      const stages = await storage.createWorkflowStages(
        stageTemplates.map(t => ({
          bookingId,
          stageKey: t.stageKey,
          stageLabel: t.stageLabel,
          sequence: t.sequence,
          status: t.sequence === 1 ? "completed" : "pending",
          completedAt: t.sequence === 1 ? new Date() : null,
        }))
      );

      const roleTemplates = booking.serviceType === "videography"
        ? [
            { roleKey: "videographer", roleLabel: "Videographer" },
            { roleKey: "assistant", roleLabel: "Camera Assistant" },
            { roleKey: "editor", roleLabel: "Video Editor" },
          ]
        : booking.serviceType === "photography"
        ? [
            { roleKey: "photographer", roleLabel: "Photographer" },
            { roleKey: "makeup_artist", roleLabel: "Makeup Artist" },
            { roleKey: "editor", roleLabel: "Photo Editor" },
          ]
        : [
            { roleKey: "photographer", roleLabel: "Photographer" },
            { roleKey: "videographer", roleLabel: "Videographer" },
            { roleKey: "makeup_artist", roleLabel: "Makeup Artist" },
            { roleKey: "editor", roleLabel: "Editor" },
          ];

      const roles = await storage.createRoleAssignments(
        roleTemplates.map(r => ({
          bookingId,
          roleKey: r.roleKey,
          roleLabel: r.roleLabel,
          status: "unassigned",
        }))
      );

      await storage.logActivity({
        bookingId,
        activityType: "workflow_created",
        description: "Workflow initialized for this booking",
        performedBy: req.session.adminName || "Admin",
      });

      res.json({ stages, roles });
    } catch (error) {
      console.error("Workflow init error:", error);
      res.status(500).json({ error: "Failed to initialize workflow" });
    }
  });

  app.get("/api/bookings/:id/workflow", isAuthenticated, async (req, res) => {
    try {
      const bookingId = req.params.id;
      const [stages, roles, activityLog] = await Promise.all([
        storage.getWorkflowStages(bookingId),
        storage.getRoleAssignments(bookingId),
        storage.getActivityLog(bookingId),
      ]);
      res.json({ stages, roles, activityLog });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workflow" });
    }
  });

  app.patch("/api/workflow/stages/:id", isAuthenticated, async (req, res) => {
    try {
      const { status, notes, assignedTeamMemberId } = req.body;
      const updates: any = {};

      if (status) {
        updates.status = status;
        if (status === "in_progress") updates.startedAt = new Date();
        if (status === "completed") updates.completedAt = new Date();
      }
      if (notes !== undefined) updates.notes = notes;
      if (assignedTeamMemberId !== undefined) updates.assignedTeamMemberId = assignedTeamMemberId;

      const stage = await storage.updateWorkflowStage(req.params.id, updates);
      if (!stage) {
        return res.status(404).json({ error: "Stage not found" });
      }

      if (status) {
        await storage.logActivity({
          bookingId: stage.bookingId,
          activityType: "stage_updated",
          description: `Stage "${stage.stageLabel}" marked as ${status}`,
          performedBy: req.session.adminName || "Admin",
          metadata: { stageKey: stage.stageKey, status },
        });
      }

      res.json(stage);
    } catch (error) {
      res.status(500).json({ error: "Failed to update stage" });
    }
  });

  app.patch("/api/workflow/roles/:id", isAuthenticated, async (req, res) => {
    try {
      const { teamMemberId, status, notes } = req.body;
      const updates: any = {};

      if (teamMemberId !== undefined) updates.teamMemberId = teamMemberId;
      if (status) updates.status = status;
      if (notes !== undefined) updates.notes = notes;

      const role = await storage.updateRoleAssignment(req.params.id, updates);
      if (!role) {
        return res.status(404).json({ error: "Role assignment not found" });
      }

      if (teamMemberId) {
        const member = await storage.getTeamMember(teamMemberId);
        await storage.logActivity({
          bookingId: role.bookingId,
          activityType: "role_assigned",
          description: `${member?.name || "Team member"} assigned as ${role.roleLabel}`,
          performedBy: req.session.adminName || "Admin",
          metadata: { roleKey: role.roleKey, teamMemberId },
        });
      }

      res.json(role);
    } catch (error) {
      res.status(500).json({ error: "Failed to update role assignment" });
    }
  });

  app.post("/api/bookings/:id/workflow/activity", isAuthenticated, async (req, res) => {
    try {
      const { description } = req.body;
      const activity = await storage.logActivity({
        bookingId: req.params.id,
        activityType: "note_added",
        description,
        performedBy: req.session.adminName || "Admin",
      });
      res.json(activity);
    } catch (error) {
      res.status(500).json({ error: "Failed to add activity" });
    }
  });

  app.post("/api/ratings", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const { bookingId, teamMemberId, clientEmail } = req.body;

      if (!bookingId || !teamMemberId || !clientEmail) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const token = crypto.randomUUID();
      const rating = await storage.createRating({
        bookingId,
        teamMemberId,
        clientEmail,
        rating: 0,
        ratingToken: token,
      });

      res.json(rating);
    } catch (error) {
      console.error("Create rating error:", error);
      res.status(500).json({ error: "Failed to create rating request" });
    }
  });

  app.get("/api/ratings/token/:token", async (req, res) => {
    try {
      const rating = await storage.getRatingByToken(req.params.token);

      if (!rating) {
        return res.status(404).json({ error: "Rating not found" });
      }

      const booking = await storage.getBooking(rating.bookingId);
      const teamMember = await storage.getTeamMember(rating.teamMemberId);

      res.json({
        ...rating,
        booking: booking ? {
          clientName: booking.clientName,
          serviceType: booking.serviceType,
          projectDate: booking.projectDate
        } : null,
        teamMember: teamMember ? {
          name: teamMember.name,
          role: teamMember.role
        } : null,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rating" });
    }
  });

  app.post("/api/ratings/submit/:token", async (req, res) => {
    try {
      const { rating, comment } = req.body;

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Rating must be between 1 and 5" });
      }

      const existing = await storage.getRatingByToken(req.params.token);

      if (!existing) {
        return res.status(404).json({ error: "Rating not found" });
      }

      if (existing.isSubmitted === 1) {
        return res.status(400).json({ error: "Rating already submitted" });
      }

      const updated = await storage.submitRating(existing.id, rating, comment || null);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to submit rating" });
    }
  });

  app.get("/api/team-members/:id/ratings", isAuthenticated, async (req, res) => {
    try {
      const ratings = await storage.getRatingsForTeamMember(req.params.id);
      const submittedRatings = ratings.filter(r => r.isSubmitted === 1);

      const avgRating = submittedRatings.length > 0
        ? submittedRatings.reduce((sum, r) => sum + r.rating, 0) / submittedRatings.length
        : 0;

      res.json({
        ratings: submittedRatings,
        averageRating: Math.round(avgRating * 10) / 10,
        totalRatings: submittedRatings.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ratings" });
    }
  });

  app.get("/api/bookings/:id/ratings", isAuthenticated, async (req, res) => {
    try {
      const ratings = await storage.getRatingsForBooking(req.params.id);
      res.json(ratings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch booking ratings" });
    }
  });

  app.post("/api/bookings/:id/tracking-token", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const token = crypto.randomUUID();
      const trackingToken = await storage.createTrackingToken({
        bookingId: req.params.id,
        token,
        clientEmail: booking.email,
      });

      res.json(trackingToken);
    } catch (error) {
      console.error("Create tracking token error:", error);
      res.status(500).json({ error: "Failed to create tracking token" });
    }
  });

  app.get("/api/bookings/:id/tracking-tokens", isAuthenticated, async (req, res) => {
    try {
      const tokens = await storage.getTrackingTokensForBooking(req.params.id);
      res.json(tokens);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tracking tokens" });
    }
  });

  app.get("/api/client/track/:token", async (req, res) => {
    try {
      const trackingToken = await storage.getTrackingTokenByToken(req.params.token);

      if (!trackingToken) {
        return res.status(404).json({ error: "Invalid tracking link" });
      }

      const booking = await storage.getBooking(trackingToken.bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const stages = await storage.getWorkflowStages(trackingToken.bookingId);
      const deliverables = await storage.getDeliverablesForBooking(trackingToken.bookingId);
      const payments = await storage.getPaymentsForBooking(trackingToken.bookingId);

      const hasCompletedPayment = payments.some(p => p.paymentStatus === "completed");

      res.json({
        booking: {
          id: booking.id,
          clientName: booking.clientName,
          serviceType: booking.serviceType,
          projectDate: booking.projectDate,
          status: booking.status,
          amount: booking.amount,
        },
        stages: stages.map(s => ({
          stageKey: s.stageKey,
          stageName: s.stageLabel,
          status: s.status,
          startedAt: s.startedAt,
          completedAt: s.completedAt,
        })),
        deliverables: deliverables.map(d => ({
          id: d.id,
          fileName: d.fileName,
          fileType: d.fileType,
          fileSize: d.fileSize,
          description: d.description,
          isLocked: d.isLocked === 1 && !hasCompletedPayment,
          fileUrl: (d.isLocked === 0 || hasCompletedPayment) ? d.fileUrl : null,
        })),
        paymentRequired: deliverables.length > 0 && !hasCompletedPayment,
        paymentCompleted: hasCompletedPayment,
      });
    } catch (error) {
      console.error("Fetch client tracking error:", error);
      res.status(500).json({ error: "Failed to fetch project status" });
    }
  });

  app.post("/api/bookings/:id/deliverables", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const { fileName, fileType, fileUrl, fileSize, description } = req.body;

      if (!fileName || !fileType || !fileUrl) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const deliverable = await storage.createDeliverable({
        bookingId: req.params.id,
        fileName,
        fileType,
        fileUrl,
        fileSize: fileSize || null,
        description: description || null,
        isLocked: 1,
      });

      res.json(deliverable);
    } catch (error) {
      console.error("Create deliverable error:", error);
      res.status(500).json({ error: "Failed to create deliverable" });
    }
  });

  app.get("/api/bookings/:id/deliverables", isAuthenticated, async (req, res) => {
    try {
      const deliverables = await storage.getDeliverablesForBooking(req.params.id);
      res.json(deliverables);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch deliverables" });
    }
  });

  app.delete("/api/deliverables/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      await storage.deleteDeliverable(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete deliverable" });
    }
  });

  app.post("/api/bookings/:id/unlock-deliverables", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      await storage.unlockDeliverablesForBooking(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to unlock deliverables" });
    }
  });

  app.get("/api/bookings/:id/raw-files", isAuthenticated, async (req, res) => {
    try {
      const files = await storage.getRawFilesForBooking(req.params.id);
      res.json(files);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch raw files" });
    }
  });

  app.post("/api/bookings/:id/raw-files", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const { fileName, fileType, thumbnailUrl, originalUrl, fileSize, duration, description } = req.body;

      if (!fileName || !fileType || !thumbnailUrl || !originalUrl) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const file = await storage.createRawFile({
        bookingId: req.params.id,
        fileName,
        fileType,
        thumbnailUrl,
        originalUrl,
        fileSize: fileSize || null,
        duration: duration || null,
        description: description || null,
        isSelected: 0,
        selectionStatus: "available",
      });

      res.json(file);
    } catch (error) {
      console.error("Create raw file error:", error);
      res.status(500).json({ error: "Failed to create raw file" });
    }
  });

  app.delete("/api/raw-files/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      await storage.deleteRawFile(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete raw file" });
    }
  });

  app.post("/api/bookings/:id/selection-link", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const token = crypto.randomUUID();
      const selection = await storage.createFileSelection({
        bookingId: req.params.id,
        clientEmail: booking.email,
        selectionToken: token,
        status: "pending",
        approvedBy: null,
        notes: null,
      });

      res.json({ ...selection, token });
    } catch (error) {
      console.error("Create selection link error:", error);
      res.status(500).json({ error: "Failed to create selection link" });
    }
  });

  app.get("/api/bookings/:id/file-selections", isAuthenticated, async (req, res) => {
    try {
      const selections = await storage.getFileSelectionsForBooking(req.params.id);
      res.json(selections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch file selections" });
    }
  });

  app.post("/api/file-selections/:id/approve", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const admin = req.user as any;
      const selection = await storage.approveFileSelection(req.params.id, admin?.name || "Admin");
      res.json(selection);
    } catch (error) {
      res.status(500).json({ error: "Failed to approve selection" });
    }
  });

  app.get("/api/select/:token", async (req, res) => {
    try {
      const selection = await storage.getFileSelectionByToken(req.params.token);
      if (!selection) {
        return res.status(404).json({ error: "Selection link not found or expired" });
      }

      const booking = await storage.getBooking(selection.bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const rawFiles = await storage.getRawFilesForBooking(selection.bookingId);

      const safeFiles = rawFiles.map(f => ({
        id: f.id,
        fileName: f.fileName,
        fileType: f.fileType,
        thumbnailUrl: f.thumbnailUrl,
        fileSize: f.fileSize,
        duration: f.duration,
        description: f.description,
        isSelected: f.isSelected,
        selectionStatus: f.selectionStatus,
      }));

      res.json({
        selection: {
          id: selection.id,
          status: selection.status,
          submittedAt: selection.submittedAt,
          notes: selection.notes,
        },
        booking: {
          id: booking.id,
          clientName: booking.clientName,
          serviceType: booking.serviceType,
          projectDate: booking.projectDate,
        },
        files: safeFiles,
      });
    } catch (error) {
      console.error("Get selection data error:", error);
      res.status(500).json({ error: "Failed to fetch selection data" });
    }
  });

  app.post("/api/select/:token/submit", async (req, res) => {
    try {
      const { selectedFileIds, notes } = req.body;

      const selection = await storage.getFileSelectionByToken(req.params.token);
      if (!selection) {
        return res.status(404).json({ error: "Selection link not found" });
      }

      if (selection.status !== "pending") {
        return res.status(400).json({ error: "Selection already submitted" });
      }

      if (!selectedFileIds || !Array.isArray(selectedFileIds) || selectedFileIds.length === 0) {
        return res.status(400).json({ error: "Please select at least one file" });
      }

      await storage.selectRawFiles(selectedFileIds);

      const updated = await storage.submitFileSelection(selection.id, notes || null);

      res.json({ success: true, selection: updated });
    } catch (error) {
      console.error("Submit selection error:", error);
      res.status(500).json({ error: "Failed to submit selection" });
    }
  });

  app.get("/api/bookings/:id/payments", isAuthenticated, async (req, res) => {
    try {
      const payments = await storage.getPaymentsForBooking(req.params.id);
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  app.post("/api/bookings/:id/payments", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const { amount, currency, paymentMethod, paymentStatus, transactionId } = req.body;

      if (!amount || !paymentMethod) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const payment = await storage.createPayment({
        bookingId: req.params.id,
        amount,
        currency: currency || "ZMW",
        paymentMethod,
        paymentStatus: paymentStatus || "pending",
        transactionId: transactionId || null,
      });

      if (paymentStatus === "completed") {
        await storage.unlockDeliverablesForBooking(req.params.id);
      }

      res.json(payment);
    } catch (error) {
      console.error("Create payment error:", error);
      res.status(500).json({ error: "Failed to create payment" });
    }
  });

  app.get("/api/time-slots", async (req, res) => {
    try {
      const slots = await storage.getAvailableTimeSlots();
      res.json(slots);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch time slots" });
    }
  });

  app.get("/api/time-slots/all", isAuthenticated, async (req, res) => {
    try {
      const slots = await storage.getAllTimeSlots();
      res.json(slots);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch time slots" });
    }
  });

  app.post("/api/time-slots", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const { date, startTime, endTime } = req.body;

      if (!date || !startTime || !endTime) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const slot = await storage.createTimeSlot({
        date: new Date(date),
        startTime,
        endTime,
        isAvailable: 1,
        bookedByBookingId: null,
      });

      res.json(slot);
    } catch (error) {
      console.error("Create time slot error:", error);
      res.status(500).json({ error: "Failed to create time slot" });
    }
  });

  app.delete("/api/time-slots/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      await storage.deleteTimeSlot(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete time slot" });
    }
  });

  app.get("/api/equipment", isAuthenticated, async (req, res) => {
    try {
      const items = await storage.getAllEquipment();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch equipment" });
    }
  });

  app.get("/api/equipment/:id", isAuthenticated, async (req, res) => {
    try {
      const item = await storage.getEquipment(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Equipment not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch equipment" });
    }
  });

  app.post("/api/equipment", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const { name, category, brand, model, serialNumber, purchaseDate, purchasePrice, condition, status, description, imageUrl } = req.body;

      if (!name || !category) {
        return res.status(400).json({ error: "Name and category are required" });
      }

      const item = await storage.createEquipment({
        name,
        category,
        brand: brand || null,
        model: model || null,
        serialNumber: serialNumber || null,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        purchasePrice: purchasePrice || null,
        condition: condition || "good",
        status: status || "available",
        description: description || null,
        imageUrl: imageUrl || null,
      });

      res.json(item);
    } catch (error) {
      console.error("Create equipment error:", error);
      res.status(500).json({ error: "Failed to create equipment" });
    }
  });

  app.put("/api/equipment/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const updates = req.body;
      if (updates.purchaseDate) {
        updates.purchaseDate = new Date(updates.purchaseDate);
      }
      const item = await storage.updateEquipment(req.params.id, updates);
      if (!item) {
        return res.status(404).json({ error: "Equipment not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to update equipment" });
    }
  });

  app.delete("/api/equipment/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      await storage.deleteEquipment(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete equipment" });
    }
  });

  app.get("/api/equipment-checkouts", isAuthenticated, async (req, res) => {
    try {
      const checkouts = await storage.getAllCheckouts();
      res.json(checkouts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch checkouts" });
    }
  });

  app.get("/api/equipment-checkouts/active", isAuthenticated, async (req, res) => {
    try {
      const checkouts = await storage.getActiveCheckouts();
      res.json(checkouts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active checkouts" });
    }
  });

  app.get("/api/equipment/:id/checkouts", isAuthenticated, async (req, res) => {
    try {
      const checkouts = await storage.getCheckoutsForEquipment(req.params.id);
      res.json(checkouts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch equipment checkouts" });
    }
  });

  app.post("/api/equipment-checkouts", isAuthenticated, async (req, res) => {
    try {
      const { equipmentId, teamMemberId, bookingId, expectedReturnAt, checkoutNotes, conditionOnCheckout } = req.body;

      if (!equipmentId || !teamMemberId) {
        return res.status(400).json({ error: "Equipment ID and team member ID are required" });
      }

      const equipment = await storage.getEquipment(equipmentId);
      if (!equipment) {
        return res.status(404).json({ error: "Equipment not found" });
      }
      if (equipment.status === "checked_out") {
        return res.status(400).json({ error: "Equipment is already checked out" });
      }

      const checkout = await storage.createCheckout({
        equipmentId,
        teamMemberId,
        bookingId: bookingId || null,
        checkedOutAt: new Date(),
        expectedReturnAt: expectedReturnAt ? new Date(expectedReturnAt) : null,
        returnedAt: null,
        checkoutNotes: checkoutNotes || null,
        returnNotes: null,
        conditionOnCheckout: conditionOnCheckout || equipment.condition,
        conditionOnReturn: null,
        status: "checked_out",
      });

      res.json(checkout);
    } catch (error) {
      console.error("Create checkout error:", error);
      res.status(500).json({ error: "Failed to create checkout" });
    }
  });

  app.post("/api/equipment-checkouts/:id/return", isAuthenticated, async (req, res) => {
    try {
      const { returnNotes, conditionOnReturn } = req.body;

      if (!conditionOnReturn) {
        return res.status(400).json({ error: "Condition on return is required" });
      }

      const checkout = await storage.returnEquipment(req.params.id, returnNotes || null, conditionOnReturn);
      if (!checkout) {
        return res.status(404).json({ error: "Checkout not found" });
      }
      res.json(checkout);
    } catch (error) {
      res.status(500).json({ error: "Failed to return equipment" });
    }
  });

  app.get("/api/site-content", async (req, res) => {
    try {
      const content = await storage.getAllSiteContent();
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch site content" });
    }
  });

  app.get("/api/site-content/category/:category", async (req, res) => {
    try {
      const content = await storage.getSiteContentByCategory(req.params.category);
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch site content" });
    }
  });

  app.get("/api/site-content/:key", async (req, res) => {
    try {
      const content = await storage.getSiteContent(req.params.key);
      if (!content) {
        return res.status(404).json({ error: "Content not found" });
      }
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch site content" });
    }
  });

  app.post("/api/site-content", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const { sectionKey, contentType, content, label, category, sortOrder } = req.body;

      if (!sectionKey || !content || !label) {
        return res.status(400).json({ error: "Section key, content, and label are required" });
      }

      const newContent = await storage.createSiteContent({
        sectionKey,
        contentType: contentType || "text",
        content,
        label,
        category: category || "general",
        sortOrder: sortOrder || 0,
        updatedBy: req.session.adminName || null,
      });

      res.json(newContent);
    } catch (error) {
      console.error("Create site content error:", error);
      res.status(500).json({ error: "Failed to create site content" });
    }
  });

  app.put("/api/site-content/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const updates = { ...req.body, updatedBy: req.session.adminName || null };
      const content = await storage.updateSiteContent(req.params.id, updates);
      if (!content) {
        return res.status(404).json({ error: "Content not found" });
      }
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to update site content" });
    }
  });

  app.put("/api/site-content/upsert/:key", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const content = await storage.upsertSiteContent(req.params.key, {
        ...req.body,
        updatedBy: req.session.adminName || null,
      });
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to upsert site content" });
    }
  });

  app.delete("/api/site-content/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      await storage.deleteSiteContent(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete site content" });
    }
  });

  app.get("/api/testimonials", async (req, res) => {
    try {
      const testimonials = await storage.getPublishedTestimonials();
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch testimonials" });
    }
  });

  app.get("/api/testimonials/all", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const testimonials = await storage.getAllTestimonials();
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch testimonials" });
    }
  });

  app.get("/api/testimonials/:id", async (req, res) => {
    try {
      const testimonial = await storage.getTestimonial(req.params.id);
      if (!testimonial) {
        return res.status(404).json({ error: "Testimonial not found" });
      }
      res.json(testimonial);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch testimonial" });
    }
  });

  app.post("/api/testimonials", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const testimonial = await storage.createTestimonial(req.body);
      res.status(201).json(testimonial);
    } catch (error) {
      res.status(500).json({ error: "Failed to create testimonial" });
    }
  });

  app.put("/api/testimonials/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const testimonial = await storage.updateTestimonial(req.params.id, req.body);
      if (!testimonial) {
        return res.status(404).json({ error: "Testimonial not found" });
      }
      res.json(testimonial);
    } catch (error) {
      res.status(500).json({ error: "Failed to update testimonial" });
    }
  });

  app.delete("/api/testimonials/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      await storage.deleteTestimonial(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete testimonial" });
    }
  });

  app.get("/api/partners", async (req, res) => {
    try {
      const partners = await storage.getPublishedPartners();
      res.json(partners);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch partners" });
    }
  });

  app.get("/api/partners/all", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const partners = await storage.getAllPartners();
      res.json(partners);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch partners" });
    }
  });

  app.get("/api/partners/:id", async (req, res) => {
    try {
      const partner = await storage.getPartner(req.params.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      res.json(partner);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch partner" });
    }
  });

  app.post("/api/partners", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const partner = await storage.createPartner(req.body);
      res.status(201).json(partner);
    } catch (error) {
      res.status(500).json({ error: "Failed to create partner" });
    }
  });

  app.put("/api/partners/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      const partner = await storage.updatePartner(req.params.id, req.body);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      res.json(partner);
    } catch (error) {
      res.status(500).json({ error: "Failed to update partner" });
    }
  });

  app.delete("/api/partners/:id", isAuthenticated, requireRole("admin"), async (req, res) => {
    try {
      await storage.deletePartner(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete partner" });
    }
  });

  return httpServer;
}