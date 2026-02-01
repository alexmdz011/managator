import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool, db } from "./db";
import { storage } from "./storage";
import { units as unitsTable, maintenanceRequests as maintenanceRequestsTable } from "@shared/schema";
import { eq } from "drizzle-orm";
import { insertPropertySchema, insertUnitSchema, insertTenantSchema, insertMaintenanceRequestSchema, insertUserSchema, UserRole, insertAmenitySchema, insertParkingSpaceSchema, insertStorageUnitSchema, insertVendorSchema, insertAssetSchema, insertAssetMaintenanceHistorySchema, insertAnnouncementSchema, insertInspectionSchema, insertInspectionItemSchema, insertInspectionPhotoSchema, insertViolationSchema, insertComplaintSchema, insertApplicationFormSchema, insertApplicationFormFieldSchema, insertApplicationSchema, insertApplicationActivityLogSchema, insertNotificationSchema, insertManagerAvailabilitySchema, insertManagerBlackoutDateSchema, insertShowingSchema, insertLeaseSchema, insertLeaseChargeSchema, insertLeasePaymentSchema, insertTerminationSchema, insertTaskSchema, insertPaymentSchema, insertExpenseSchema, insertSystemSchema, AvailableModules } from "@shared/schema";
import crypto from "crypto";
import type { User } from "@shared/schema";
import { z } from "zod";
import { sendPasswordResetEmail, sendInviteEmail, sendWaitlistConfirmationEmail, sendWaitlistNotificationToAdmin, sendWelcomeEmail } from "./email";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import OpenAI from "openai";

declare module "express-session" {
  interface SessionData {
    userId?: number;
    userRole?: string;
  }
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
});

const adminCreateUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  role: z.enum(["manager", "owner", "vendor", "tenant", "superadmin"]),
});

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!req.session.userRole || !roles.includes(req.session.userRole)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };
}

// Helper function to seed a system with sample data for trial accounts
async function seedSystemWithSampleData(systemId: number, storage: any) {
  try {
    // Create sample properties
    const property1 = await storage.createProperty({
      name: "Sample Apartments",
      address: "123 Demo Street",
      city: "San Francisco",
      state: "CA",
      zip: "94102",
      country: "USA",
      units: 8,
      occupancy: 75,
      status: "Active",
      type: "Apartment Building",
      yearBuilt: "2015",
      manager: "Property Manager",
      internalCode: "DEMO-001",
      rentDueDay: "1st",
      allowOnlinePayments: true,
      allowMaintenanceRequests: true
    });

    const property2 = await storage.createProperty({
      name: "Demo Townhomes",
      address: "456 Sample Ave",
      city: "San Francisco",
      state: "CA",
      zip: "94103",
      country: "USA",
      units: 4,
      occupancy: 50,
      status: "Active",
      type: "Townhouse",
      yearBuilt: "2018",
      manager: "Property Manager",
      internalCode: "DEMO-002",
      rentDueDay: "5th",
      allowOnlinePayments: true,
      allowMaintenanceRequests: true
    });

    // Create sample units for property 1
    const unit1 = await storage.createUnit({
      propertyId: property1.id,
      number: "101",
      type: "1 Bedroom",
      sqft: 750,
      rent: 200000, // $2000 in cents
      status: "Occupied",
      floor: "1",
      rentDueDay: "1st"
    });

    const unit2 = await storage.createUnit({
      propertyId: property1.id,
      number: "102",
      type: "2 Bedroom",
      sqft: 1100,
      rent: 280000, // $2800 in cents
      status: "Vacant",
      floor: "1",
      rentDueDay: "1st"
    });

    const unit3 = await storage.createUnit({
      propertyId: property1.id,
      number: "201",
      type: "Studio",
      sqft: 500,
      rent: 150000, // $1500 in cents
      status: "Occupied",
      floor: "2",
      rentDueDay: "1st"
    });

    // Create sample units for property 2
    await storage.createUnit({
      propertyId: property2.id,
      number: "A",
      type: "3 Bedroom",
      sqft: 1800,
      rent: 350000, // $3500 in cents
      status: "Vacant",
      floor: "1",
      rentDueDay: "5th"
    });

    await storage.createUnit({
      propertyId: property2.id,
      number: "B",
      type: "3 Bedroom",
      sqft: 1800,
      rent: 350000,
      status: "Occupied",
      floor: "1",
      rentDueDay: "5th"
    });

    // Create sample tenants
    await storage.createTenant({
      name: "John Doe",
      email: "john.doe@example.com",
      phone: "555-1234",
      property: property1.name,
      propertyId: property1.id,
      unit: unit1.number,
      unitId: unit1.id,
      leaseStart: "2024-01-01",
      leaseEnd: "2024-12-31",
      status: "Active",
      balance: 0
    });

    await storage.createTenant({
      name: "Jane Smith",
      email: "jane.smith@example.com",
      phone: "555-5678",
      property: property1.name,
      propertyId: property1.id,
      unit: unit3.number,
      unitId: unit3.id,
      leaseStart: "2024-03-01",
      leaseEnd: "2025-02-28",
      status: "Active",
      balance: 150000 // $1500 balance due
    });

    // Create sample maintenance request
    await storage.createMaintenanceRequest({
      requestId: `MR-${Date.now()}`,
      title: "Leaky faucet in kitchen",
      description: "The kitchen faucet has been dripping for the past week.",
      property: property1.name,
      unit: unit1.number,
      propertyId: property1.id,
      unitId: unit1.id,
      priority: "Medium",
      status: "New",
      requestedBy: "John Doe",
      date: new Date().toISOString().split('T')[0]
    });

    // Create sample vendor
    await storage.createVendor({
      companyName: "ABC Plumbing",
      contactName: "Bob Builder",
      email: "bob@abcplumbing.com",
      phone: "555-9999",
      address: "789 Trade St, San Francisco, CA",
      serviceTypes: ["Plumbing"],
      hourlyRate: 7500, // $75/hr in cents
      isInternal: false,
      status: "Active"
    });

    console.log(`Sample data seeded for system ${systemId}`);
  } catch (error) {
    console.error(`Failed to seed sample data for system ${systemId}:`, error);
    // Don't throw - sample data seeding is optional
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  const PgSession = connectPgSimple(session);
  
  const isProduction = process.env.NODE_ENV === "production";
  
  if (isProduction) {
    app.set("trust proxy", 1);
  }
  
  app.use(
    session({
      store: new PgSession({
        pool: pool,
        tableName: 'session',
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || "property-management-secret-key",
      resave: false,
      saveUninitialized: false,
      proxy: isProduction,
      cookie: {
        secure: isProduction,
        httpOnly: true,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 24 * 60 * 60 * 1000,
      },
    })
  );

  // Register Object Storage routes
  registerObjectStorageRoutes(app);

  // Auth Routes - Public registration removed; users must be created by admins

  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      const rememberMe = req.body.rememberMe === true;
      
      const user = await storage.getUserByEmail(data.email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValid = await storage.validatePassword(user, data.password);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session.userId = user.id;
      req.session.userRole = user.role;

      if (rememberMe) {
        req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
      }

      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        mustChangePassword: user.mustChangePassword ?? false,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // ============ GLOBAL SEARCH ============
  app.get("/api/search", requireAuth, async (req, res) => {
    try {
      const query = (req.query.q as string || "").toLowerCase().trim();
      if (query.length < 2) {
        return res.json({ results: [] });
      }
      
      const role = req.session.userRole;
      const userId = req.session.userId;

      // Get user's system properties for scoping
      let systemPropertyIds: number[] = [];
      let userSystemId: number | null = null;
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          userSystemId = systemUsers[0].systemId;
          const allProperties = await storage.getProperties();
          systemPropertyIds = allProperties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
        }
      }

      const results: any[] = [];

      // Tenants - filter by systemId for non-superadmins
      let tenants = await storage.getTenants();
      if (role !== "superadmin" && userSystemId) {
        tenants = tenants.filter(t => t.systemId === userSystemId);
      } else if (role !== "superadmin" && !userSystemId) {
        tenants = [];
      }
      tenants.filter(t => 
        t.name?.toLowerCase().includes(query) ||
        t.email?.toLowerCase().includes(query)
      ).slice(0, 3).forEach(t => {
        results.push({
          id: t.id,
          type: "tenant",
          title: t.name,
          subtitle: t.email,
          href: `/manager/tenants/${t.id}`
        });
      });

      // Properties - filter by systemId for non-superadmins
      let properties = await storage.getProperties();
      if (role !== "superadmin" && userSystemId) {
        properties = properties.filter(p => p.systemId === userSystemId);
      } else if (role !== "superadmin" && !userSystemId) {
        properties = [];
      }
      properties.filter(p => 
        p.name?.toLowerCase().includes(query) ||
        p.address?.toLowerCase().includes(query)
      ).slice(0, 3).forEach(p => {
        results.push({
          id: p.id,
          type: "property",
          title: p.name,
          subtitle: p.address,
          href: `/manager/properties`
        });
      });

      // Units - filter by property in user's system
      let units = await storage.getUnits();
      if (role !== "superadmin" && systemPropertyIds.length > 0) {
        units = units.filter(u => systemPropertyIds.includes(u.propertyId));
      } else if (role !== "superadmin" && systemPropertyIds.length === 0) {
        units = [];
      }
      units.filter(u => 
        u.number?.toLowerCase().includes(query) ||
        u.tenant?.toLowerCase().includes(query)
      ).slice(0, 3).forEach(u => {
        results.push({
          id: u.id,
          type: "unit",
          title: `Unit ${u.number}`,
          subtitle: u.tenant || "Vacant",
          href: `/manager/units`
        });
      });

      // Leases - filter by property in user's system
      let leases = await storage.getLeases();
      if (role !== "superadmin" && systemPropertyIds.length > 0) {
        leases = leases.filter(l => systemPropertyIds.includes(l.propertyId));
      } else if (role !== "superadmin" && systemPropertyIds.length === 0) {
        leases = [];
      }
      leases.filter(l => 
        l.tenantName?.toLowerCase().includes(query) ||
        l.tenantEmail?.toLowerCase().includes(query)
      ).slice(0, 3).forEach(l => {
        results.push({
          id: l.id,
          type: "lease",
          title: l.tenantName,
          subtitle: l.status,
          href: `/manager/leases`
        });
      });

      // Maintenance - filter by property in user's system
      let maintenanceRequests = await storage.getMaintenanceRequests();
      if (role !== "superadmin" && systemPropertyIds.length > 0) {
        maintenanceRequests = maintenanceRequests.filter(m => m.propertyId && systemPropertyIds.includes(m.propertyId));
      } else if (role !== "superadmin" && systemPropertyIds.length === 0) {
        maintenanceRequests = [];
      }
      maintenanceRequests.filter(m => 
        m.title?.toLowerCase().includes(query) ||
        m.description?.toLowerCase().includes(query)
      ).slice(0, 3).forEach(m => {
        results.push({
          id: m.id,
          type: "maintenance",
          title: m.title,
          subtitle: m.status,
          href: `/manager/maintenance`
        });
      });

      res.json({ results: results.slice(0, 10) });
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Search failed" });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    const session = req.session as any;
    let impersonation = null;
    
    if (session.impersonating && session.impersonatorId) {
      const impersonator = await storage.getUser(session.impersonatorId);
      if (impersonator) {
        impersonation = {
          isImpersonating: true,
          impersonatorId: session.impersonatorId,
          impersonatorName: `${impersonator.firstName} ${impersonator.lastName}`,
          impersonatorEmail: impersonator.email
        };
      }
    }

    // Get user's system and enabled modules
    let enabledModules: string[] = [];
    let activeSystemId: number | null = null;
    let activeSystemName: string | null = null;
    let organizationName: string | null = null;
    let trialEndsAt: Date | null = null;
    let planType: string | null = null;
    const systemUsers = await storage.getSystemUsersByUser(user.id);
    if (systemUsers.length > 0) {
      activeSystemId = systemUsers[0].systemId;
      const systemModules = await storage.getSystemModules(activeSystemId);
      enabledModules = systemModules
        .filter(m => m.enabled)
        .map(m => m.moduleName);
      
      // Get system details for organization name and trial info
      const activeSystem = await storage.getSystem(activeSystemId);
      if (activeSystem) {
        activeSystemName = activeSystem.name;
        organizationName = activeSystem.organizationName || activeSystem.name;
        trialEndsAt = activeSystem.trialEndsAt;
        planType = activeSystem.planType;
      }
    }

    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      mustChangePassword: user.mustChangePassword ?? false,
      activeSystemId,
      activeSystemName,
      organizationName,
      impersonation,
      enabledModules,
      trialEndsAt,
      planType
    });
  });

  // Forgot Password - Step 1: Request reset code
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || typeof email !== "string") {
        return res.status(400).json({ error: "Email is required" });
      }

      const user = await storage.getUserByEmail(email);
      if (user) {
        // Invalidate any existing reset tokens
        await storage.invalidatePasswordResetTokens(user.id);

        // Generate a 6-digit code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Create token that expires in 15 minutes
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
        
        await storage.createPasswordResetToken({
          userId: user.id,
          code,
          expiresAt,
          used: false,
        });

        // Send email with reset code via SendGrid
        const emailSent = await sendPasswordResetEmail(email, code);
        if (!emailSent) {
          console.log(`[PASSWORD RESET] Fallback - Code for ${email}: ${code}`);
        }
      }

      // Always return the same response to prevent email enumeration
      res.json({ message: "If an account exists, a reset code has been sent" });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ error: "Failed to process request" });
    }
  });

  // Forgot Password - Step 2: Verify code (using email instead of userId)
  app.post("/api/auth/verify-reset-code", async (req, res) => {
    try {
      const { email, code } = req.body;
      if (!email || !code) {
        return res.status(400).json({ error: "Email and code are required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(400).json({ error: "Invalid or expired code" });
      }

      const token = await storage.getValidPasswordResetToken(user.id, code);
      if (!token) {
        return res.status(400).json({ error: "Invalid or expired code" });
      }

      res.json({ valid: true });
    } catch (error) {
      console.error("Verify reset code error:", error);
      res.status(500).json({ error: "Failed to verify code" });
    }
  });

  // Forgot Password - Step 3: Reset password (using email instead of userId)
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { email, code, newPassword } = req.body;
      if (!email || !code || !newPassword) {
        return res.status(400).json({ error: "Email, code, and new password are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(400).json({ error: "Invalid or expired code" });
      }

      const token = await storage.getValidPasswordResetToken(user.id, code);
      if (!token) {
        return res.status(400).json({ error: "Invalid or expired code" });
      }

      // Update password
      await storage.updateUser(user.id, { password: newPassword });

      // Mark token as used
      await storage.markPasswordResetTokenUsed(token.id);

      res.json({ message: "Password reset successfully" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  });

  // Force change password (for users with mustChangePassword flag)
  app.post("/api/auth/force-change-password", requireAuth, async (req, res) => {
    try {
      const { newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }

      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Update password and clear mustChangePassword flag
      await storage.updateUser(user.id, { 
        password: newPassword,
        mustChangePassword: false,
      });

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Force change password error:", error);
      res.status(500).json({ error: "Failed to change password" });
    }
  });

  // Public: Free Trial signup (alias for waitlist)
  app.post("/api/trial", async (req, res) => {
    try {
      const { fullName, companyOrWebsite, email, phone, numberOfUnits } = req.body;
      
      if (!fullName || !companyOrWebsite || !email || !phone || !numberOfUnits) {
        return res.status(400).json({ error: "All fields are required" });
      }

      // Check if email already exists
      const existing = await storage.getWaitlistEntryByEmail(email);
      if (existing) {
        return res.status(400).json({ error: "This email is already registered for a trial" });
      }

      // Create trial entry (stored in waitlist table)
      const entry = await storage.createWaitlistEntry({
        fullName,
        companyOrWebsite,
        email,
        phone,
        numberOfUnits: parseInt(numberOfUnits, 10),
      });

      // Send confirmation email to user
      await sendWaitlistConfirmationEmail({
        fullName,
        email,
        companyOrWebsite,
        phone,
        numberOfUnits: parseInt(numberOfUnits, 10),
      });

      // Send notification to admins
      await sendWaitlistNotificationToAdmin({
        fullName,
        email,
        companyOrWebsite,
        phone,
        numberOfUnits: parseInt(numberOfUnits, 10),
      });

      res.status(201).json({ message: "Trial signup successful", id: entry.id });
    } catch (error) {
      console.error("Trial signup error:", error);
      res.status(500).json({ error: "Failed to start trial" });
    }
  });

  // Public: Early Access Waitlist signup (legacy)
  app.post("/api/waitlist", async (req, res) => {
    try {
      const { fullName, companyOrWebsite, email, phone, numberOfUnits } = req.body;
      
      if (!fullName || !companyOrWebsite || !email || !phone || !numberOfUnits) {
        return res.status(400).json({ error: "All fields are required" });
      }

      // Check if email already exists
      const existing = await storage.getWaitlistEntryByEmail(email);
      if (existing) {
        return res.status(400).json({ error: "This email is already on the waitlist" });
      }

      // Create waitlist entry
      const entry = await storage.createWaitlistEntry({
        fullName,
        companyOrWebsite,
        email,
        phone,
        numberOfUnits: parseInt(numberOfUnits, 10),
      });

      // Send confirmation email to user
      await sendWaitlistConfirmationEmail({
        fullName,
        email,
        companyOrWebsite,
        phone,
        numberOfUnits: parseInt(numberOfUnits, 10),
      });

      // Send notification to admins
      await sendWaitlistNotificationToAdmin({
        fullName,
        email,
        companyOrWebsite,
        phone,
        numberOfUnits: parseInt(numberOfUnits, 10),
      });

      res.status(201).json({ message: "Successfully added to waitlist", id: entry.id });
    } catch (error) {
      console.error("Waitlist signup error:", error);
      res.status(500).json({ error: "Failed to join waitlist" });
    }
  });

  // Admin-only: Create user with specific role
  app.post("/api/admin/users", requireRole("superadmin"), async (req, res) => {
    try {
      const data = adminCreateUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const user = await storage.createUser({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || null,
        role: data.role,
        status: "active",
        avatarUrl: null,
      });

      res.status(201).json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  // AI Chat endpoint
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  app.post("/api/ai/chat", requireAuth, async (req, res) => {
    try {
      const { messages } = req.body;
      const userId = req.session.userId!;
      const userRole = req.session.userRole;
      
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array required" });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ error: "OpenAI API key not configured" });
      }

      // Fetch user's data context (comprehensive but summarized)
      let dataContext = "";
      try {
        const user = await storage.getUser(userId);
        const userName = user ? `${user.firstName} ${user.lastName}` : "User";
        
        if (userRole === "manager" || userRole === "superadmin") {
          let [properties, units, tenants, leases, maintenanceRequests, vendors, amenities, parkingSpaces, assets, documents, announcements, complaints, violations, inspections, tasks, payments, expenses] = await Promise.all([
            storage.getProperties(),
            storage.getUnits(),
            storage.getTenants(),
            storage.getLeases(),
            storage.getMaintenanceRequests(),
            storage.getVendors(),
            storage.getAmenities(),
            storage.getParkingSpaces(),
            storage.getAssets(),
            storage.getDocuments(),
            storage.getAnnouncements(),
            storage.getComplaints(),
            storage.getViolations(),
            storage.getInspections(),
            storage.getTasks(),
            storage.getPayments(),
            storage.getExpenses(),
          ]);
          
          // Apply system filtering for managers (non-superadmins)
          if (userRole !== "superadmin") {
            const systemUsers = await storage.getSystemUsersByUser(userId);
            if (systemUsers.length > 0) {
              const userSystemId = systemUsers[0].systemId;
              properties = properties.filter((p: any) => p.systemId === userSystemId);
              const systemPropertyIds = properties.map((p: any) => p.id);
              
              units = units.filter((u: any) => systemPropertyIds.includes(u.propertyId));
              tenants = tenants.filter((t: any) => t.systemId === userSystemId);
              leases = leases.filter((l: any) => systemPropertyIds.includes(l.propertyId));
              maintenanceRequests = maintenanceRequests.filter((m: any) => m.propertyId && systemPropertyIds.includes(m.propertyId));
              vendors = vendors.filter((v: any) => v.systemId === userSystemId);
              amenities = amenities.filter((a: any) => systemPropertyIds.includes(a.propertyId));
              parkingSpaces = parkingSpaces.filter((p: any) => systemPropertyIds.includes(p.propertyId));
              assets = assets.filter((a: any) => systemPropertyIds.includes(a.propertyId));
              documents = documents.filter((d: any) => d.propertyId && systemPropertyIds.includes(d.propertyId));
              announcements = announcements.filter((a: any) => 
                (a.targetType === 'all' && (a as any).systemId === userSystemId) || 
                (a.targetType === 'property' && a.targetId && systemPropertyIds.includes(a.targetId))
              );
              complaints = complaints.filter((c: any) => systemPropertyIds.includes(c.propertyId));
              violations = violations.filter((v: any) => systemPropertyIds.includes(v.propertyId));
              inspections = inspections.filter((i: any) => systemPropertyIds.includes(i.propertyId));
              tasks = tasks.filter((t: any) => t.propertyId && systemPropertyIds.includes(t.propertyId));
              payments = payments.filter((p: any) => p.propertyId && systemPropertyIds.includes(p.propertyId));
              expenses = expenses.filter((e: any) => e.propertyId && systemPropertyIds.includes(e.propertyId));
            } else {
              // User has no system assigned - empty all data
              properties = [];
              units = [];
              tenants = [];
              leases = [];
              maintenanceRequests = [];
              vendors = [];
              amenities = [];
              parkingSpaces = [];
              assets = [];
              documents = [];
              announcements = [];
              complaints = [];
              violations = [];
              inspections = [];
              tasks = [];
              payments = [];
              expenses = [];
            }
          }
          
          const activeLeases = leases.filter((l: any) => l.status === "Active").length;
          const pendingMaintenance = maintenanceRequests.filter((m: any) => m.status === "New" || m.status === "Assigned").length;
          const occupiedUnits = units.filter((u: any) => u.status === "Occupied").length;
          const activeVendors = vendors.filter((v: any) => v.status === "Active").length;
          const openComplaints = complaints.filter((c: any) => c.status !== "Resolved").length;
          const openViolations = violations.filter((v: any) => v.status === "Open").length;
          const pendingTasks = tasks.filter((t: any) => t.status !== "Completed").length;
          
          dataContext = `
CURRENT USER: ${userName} (${userRole})

=== PORTFOLIO SUMMARY ===
- Properties: ${properties.length} total
- Units: ${units.length} total (${occupiedUnits} occupied, ${units.length - occupiedUnits} vacant)
- Tenants: ${tenants.length} total
- Active Leases: ${activeLeases}
- Pending Maintenance: ${pendingMaintenance} requests
- Active Vendors: ${activeVendors}
- Amenities: ${amenities.length}
- Parking Spaces: ${parkingSpaces.length}
- Assets: ${assets.length}
- Documents: ${documents.length}
- Open Complaints: ${openComplaints}
- Open Violations: ${openViolations}
- Pending Tasks: ${pendingTasks}

=== PROPERTIES ===
${properties.map((p: any) => `- ${p.name} (ID:${p.id}): ${p.address}, ${p.city}, ${p.state} ${p.zip} - ${p.units || 0} units, Status: ${p.status}`).join("\n")}

=== UNITS ===
${units.slice(0, 20).map((u: any) => `- Unit ${u.number} (ID:${u.id}): Property ID ${u.propertyId}, ${u.status}, ${u.sqft || 'N/A'} sqft, Rent: $${u.rent || 'N/A'}/mo`).join("\n")}
${units.length > 20 ? `... and ${units.length - 20} more units` : ""}

=== TENANTS ===
${tenants.slice(0, 15).map((t: any) => `- ${t.name} (ID:${t.id}): ${t.email}, ${t.property} - ${t.unit}, Lease: ${t.leaseStart} to ${t.leaseEnd}, Status: ${t.status}, Balance: $${t.balance || 0}`).join("\n")}
${tenants.length > 15 ? `... and ${tenants.length - 15} more tenants` : ""}

=== ACTIVE LEASES ===
${leases.filter((l: any) => l.status === "Active").slice(0, 10).map((l: any) => `- Lease ID:${l.id}: Unit ID ${l.unitId}, Tenant ID ${l.tenantId}, ${l.startDate} to ${l.endDate}, Rent: $${l.rentAmount}/mo`).join("\n")}
${leases.length > 10 ? `... and more leases` : ""}

=== MAINTENANCE REQUESTS ===
${maintenanceRequests.slice(0, 10).map((m: any) => `- ${m.title} (ID:${m.id}): ${m.status}, ${m.priority} priority, Property ID ${m.propertyId}${m.vendorId ? `, Vendor ID ${m.vendorId}` : ""}`).join("\n")}
${maintenanceRequests.length > 10 ? `... and ${maintenanceRequests.length - 10} more requests` : ""}

=== VENDORS ===
${vendors.map((v: any) => `- ${v.companyName} (ID:${v.id}): ${v.contactName || 'N/A'}, ${v.email}, Services: ${v.serviceTypes?.join(", ") || 'N/A'}, Rate: $${v.hourlyRate || 'N/A'}/hr, Status: ${v.status}`).join("\n")}

=== AMENITIES ===
${amenities.map((a: any) => `- ${a.name} (ID:${a.id}): ${a.location || 'N/A'}, Hours: ${a.openHours || 'N/A'}, Booking Required: ${a.requiresBooking ? 'Yes' : 'No'}, Status: ${a.isActive ? 'Active' : 'Inactive'}`).join("\n")}

=== PARKING SPACES ===
${parkingSpaces.slice(0, 15).map((p: any) => `- ${p.label} (ID:${p.id}): Property ID ${p.propertyId}, Type: ${p.type}, EV Charger: ${p.hasEvCharger ? 'Yes' : 'No'}, Status: ${p.status}`).join("\n")}
${parkingSpaces.length > 15 ? `... and ${parkingSpaces.length - 15} more spaces` : ""}

=== ASSETS ===
${assets.slice(0, 10).map((a: any) => `- ${a.name} (ID:${a.id}): ${a.category}, Property ID ${a.propertyId}, Condition: ${a.condition}, Status: ${a.status}`).join("\n")}
${assets.length > 10 ? `... and ${assets.length - 10} more assets` : ""}

=== RECENT ANNOUNCEMENTS ===
${announcements.slice(0, 5).map((a: any) => `- ${a.title} (ID:${a.id}): Target: ${a.targetType}, Status: ${a.status}`).join("\n")}

=== COMPLAINTS ===
${complaints.slice(0, 5).map((c: any) => `- ${c.category} (ID:${c.id}): ${c.priority} priority, Status: ${c.status}`).join("\n")}
${complaints.length > 5 ? `... and ${complaints.length - 5} more complaints` : ""}

=== VIOLATIONS ===
${violations.slice(0, 5).map((v: any) => `- ${v.title} (ID:${v.id}): Property ID ${v.propertyId}, Status: ${v.status}`).join("\n")}
${violations.length > 5 ? `... and ${violations.length - 5} more violations` : ""}

=== TASKS ===
${tasks.filter((t: any) => t.status !== "Completed").slice(0, 10).map((t: any) => `- ${t.title} (ID:${t.id}): ${t.priority} priority, Due: ${t.dueDate || 'N/A'}, Status: ${t.status}`).join("\n")}

=== FINANCIAL SUMMARY ===
- Total Payments Received: ${payments.length} payments
- Total Expenses Recorded: ${expenses.length} expenses`;

        } else if (userRole === "tenant") {
          // Get user's system for scoping - fail closed if no system assigned
          const systemUsers = await storage.getSystemUsersByUser(userId);
          if (systemUsers.length === 0) {
            dataContext = `CURRENT USER: ${userName} (Tenant)\nNo system access configured. Please contact your administrator.`;
          } else {
            const userSystemId = systemUsers[0].systemId;
            const allProperties = await storage.getProperties();
            const systemPropertyIds = allProperties.filter((p: any) => p.systemId === userSystemId).map((p: any) => p.id);
            
            let allTenants = await storage.getTenants();
            allTenants = allTenants.filter((t: any) => t.systemId === userSystemId);
            const tenant = allTenants.find((t: any) => t.userId === userId);
            
            let allMaintenance = await storage.getMaintenanceRequests();
            allMaintenance = allMaintenance.filter((m: any) => m.propertyId && systemPropertyIds.includes(m.propertyId));
            const myMaintenance = tenant ? allMaintenance.filter((m: any) => m.tenantId === tenant.id || (m.unitId && tenant.unit)) : [];
            
            let myAnnouncements = await storage.getAnnouncements();
            myAnnouncements = myAnnouncements.filter((a: any) => 
              (a.targetType === 'all' && (a as any).systemId === userSystemId) || 
              (a.targetType === 'property' && a.targetId && systemPropertyIds.includes(a.targetId))
            );
            const activeAnnouncements = myAnnouncements.filter((a: any) => a.status === "Active");
          
            dataContext = `
CURRENT USER: ${userName} (Tenant)
Note: You can only see your own information. Other users' data is not accessible.

YOUR INFORMATION:
${tenant ? `- Name: ${tenant.name}
- Property: ${tenant.property}
- Unit: ${tenant.unit}
- Lease Period: ${tenant.leaseStart} to ${tenant.leaseEnd}
- Status: ${tenant.status}
- Current Balance: $${tenant.balance || 0}` : "Tenant profile not found"}

YOUR MAINTENANCE REQUESTS:
${myMaintenance.slice(0, 5).map((m: any) => `- ${m.title}: ${m.status}, ${m.priority} priority`).join("\n") || "No maintenance requests"}

ANNOUNCEMENTS FOR YOU:
${activeAnnouncements.slice(0, 5).map((a: any) => `- ${a.title}`).join("\n") || "No announcements"}`;
          }

        } else if (userRole === "vendor") {
          // Get user's system for scoping - fail closed if no system assigned
          const systemUsers = await storage.getSystemUsersByUser(userId);
          if (systemUsers.length === 0) {
            dataContext = `CURRENT USER: ${userName} (Vendor)\nNo system access configured. Please contact your administrator.`;
          } else {
            const userSystemId = systemUsers[0].systemId;
            const allProperties = await storage.getProperties();
            const systemPropertyIds = allProperties.filter((p: any) => p.systemId === userSystemId).map((p: any) => p.id);
          
            let allVendors = await storage.getVendors();
            allVendors = allVendors.filter((v: any) => v.systemId === userSystemId);
            const vendor = allVendors.find((v: any) => v.userId === userId);
            
            let allMaintenance = await storage.getMaintenanceRequests();
            allMaintenance = allMaintenance.filter((m: any) => m.propertyId && systemPropertyIds.includes(m.propertyId));
            const assignedToMe = vendor ? allMaintenance.filter((m: any) => m.vendorId === vendor.id) : [];
            
            dataContext = `
CURRENT USER: ${userName} (Vendor)
Note: You can only see work orders assigned to you. Other data is not accessible.

YOUR COMPANY INFO:
${vendor ? `- Company: ${vendor.companyName}
- Contact: ${vendor.contactName}
- Services: ${vendor.serviceTypes?.join(", ") || 'N/A'}
- Hourly Rate: $${vendor.hourlyRate || 'N/A'}
- Status: ${vendor.status}` : "Vendor profile not found"}

YOUR ASSIGNED WORK ORDERS (${assignedToMe.length} total):
${assignedToMe.map((m: any) => `- ${m.title} (ID:${m.id}): ${m.status}, ${m.priority} priority`).join("\n") || "No work orders assigned"}`;
          }

        } else if (userRole === "owner") {
          // Get user's system for scoping - fail closed if no system assigned
          const systemUsers = await storage.getSystemUsersByUser(userId);
          if (systemUsers.length === 0) {
            dataContext = `CURRENT USER: ${userName} (Property Owner)\nNo system access configured. Please contact your administrator.`;
          } else {
            const userSystemId = systemUsers[0].systemId;
            
            let allProperties = await storage.getProperties();
            allProperties = allProperties.filter((p: any) => p.systemId === userSystemId);
            const myProperties = allProperties.filter((p: any) => p.ownerId === userId);
            const propertyIds = myProperties.map((p: any) => p.id);
            
            let allUnits = await storage.getUnits();
            allUnits = allUnits.filter((u: any) => propertyIds.includes(u.propertyId));
            const myUnits = allUnits;
            
            let allMaintenance = await storage.getMaintenanceRequests();
            allMaintenance = allMaintenance.filter((m: any) => m.propertyId && propertyIds.includes(m.propertyId));
            const myMaintenance = allMaintenance;
            
            let allPayments = await storage.getPayments();
            allPayments = allPayments.filter((p: any) => p.propertyId && propertyIds.includes(p.propertyId));
            const myPayments = allPayments;
            
            let allExpenses = await storage.getExpenses();
            allExpenses = allExpenses.filter((e: any) => e.propertyId && propertyIds.includes(e.propertyId));
            const myExpenses = allExpenses;
            
            dataContext = `
CURRENT USER: ${userName} (Property Owner)
Note: You can only see data for properties you own. Other properties are not accessible.

YOUR PROPERTIES (${myProperties.length} total):
${myProperties.map((p: any) => `- ${p.name}: ${p.address}, ${p.city}, ${p.state} - ${p.units || 0} units, Status: ${p.status}`).join("\n") || "No properties assigned"}

YOUR UNITS SUMMARY:
- Total Units: ${myUnits.length}
- Occupied: ${myUnits.filter((u: any) => u.status === "Occupied").length}
- Vacant: ${myUnits.filter((u: any) => u.status === "Vacant").length}

MAINTENANCE ON YOUR PROPERTIES (${myMaintenance.length} total):
${myMaintenance.slice(0, 10).map((m: any) => `- ${m.title}: ${m.status}, ${m.priority} priority`).join("\n") || "No maintenance requests"}

FINANCIAL SUMMARY:
- Payments received: ${myPayments.length}
- Expenses recorded: ${myExpenses.length}`;
          }
        }
      } catch (err) {
        console.error("Error fetching data context:", err);
      }

      const systemPrompt = `You are Managator AI, a secure property management assistant.

PRIVACY & SECURITY RULES (STRICTLY ENFORCED):
1. You can ONLY discuss data belonging to the current user shown below.
2. This chat is session-only - you have NO memory between sessions.
3. NEVER share, reference, or acknowledge data from other users or sessions.
4. If asked about other users' data, politely decline and explain you can only access their own data.
5. Do not store, log, or remember any data after this session ends.
6. Treat all property and tenant data as confidential.

YOUR CAPABILITIES:
- Analyzing property performance and financials
- Drafting lease agreements, notices, and communications
- Scheduling and tracking maintenance requests
- Managing tenant communications
- Providing insights on expenses and revenue

${dataContext}

Be concise, professional, and helpful. Reference the actual data above when answering questions. Always verify critical information with the user.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map((m: { role: string; content: string }) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          })),
        ],
        max_tokens: 1000,
      });

      const response = completion.choices[0]?.message?.content || "I apologize, I couldn't generate a response.";
      
      res.json({ response });
    } catch (error: any) {
      console.error("AI chat error:", error);
      if (error?.status === 401) {
        return res.status(500).json({ error: "Invalid OpenAI API key" });
      }
      res.status(500).json({ error: "Failed to get AI response" });
    }
  });

  // AI-assisted Application Form Field Generation
  app.post("/api/application-forms/ai-suggest", requireAuth, async (req, res) => {
    try {
      const { propertyType, formPurpose, existingFields } = req.body;

      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ error: "OpenAI API key not configured" });
      }

      const systemPrompt = `You are an expert property manager helping create rental application forms. Generate a list of form fields that would be appropriate for a rental application.

Based on the context provided, suggest relevant form fields for collecting applicant information.

IMPORTANT: Respond ONLY with a valid JSON array of field objects. Each field object must have these exact properties:
- label: string (the field label)
- fieldType: string (one of: text, email, phone, number, date, dropdown, checkbox, file)
- isRequired: boolean
- options: string[] (only for dropdown type, empty array for others)

Example response format:
[
  {"label": "Full Name", "fieldType": "text", "isRequired": true, "options": []},
  {"label": "Email Address", "fieldType": "email", "isRequired": true, "options": []},
  {"label": "Employment Status", "fieldType": "dropdown", "isRequired": true, "options": ["Employed", "Self-Employed", "Unemployed", "Student", "Retired"]}
]

Generate 6-10 relevant fields. Do NOT include any text before or after the JSON array.`;

      const userPrompt = `Generate application form fields for:
Property Type: ${propertyType || 'Rental Property'}
Form Purpose: ${formPurpose || 'General Rental Application'}
${existingFields?.length ? `Existing fields to avoid duplicating: ${existingFields.join(', ')}` : ''}

Create a comprehensive set of fields suitable for screening rental applicants.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 1000,
        temperature: 0.7,
      });

      const responseText = completion.choices[0]?.message?.content || "[]";
      
      try {
        const fields = JSON.parse(responseText);
        res.json({ fields });
      } catch (parseError) {
        console.error("Failed to parse AI response:", responseText);
        res.status(500).json({ error: "Failed to parse AI response" });
      }
    } catch (error: any) {
      console.error("AI form generation error:", error);
      if (error?.status === 401) {
        return res.status(500).json({ error: "Invalid OpenAI API key" });
      }
      res.status(500).json({ error: "Failed to generate form fields" });
    }
  });

  // AI Application Triaging
  app.post("/api/applications/:id/ai-triage", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const application = await storage.getApplication(id);
      
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ error: "OpenAI API key not configured" });
      }

      const property = await storage.getProperty(application.propertyId);
      const unit = application.unitId ? await storage.getUnit(application.unitId) : null;
      
      let responses: any = {};
      try {
        responses = JSON.parse(application.responses);
      } catch {}

      const systemPrompt = `You are an AI assistant helping property managers evaluate rental applications. Analyze the application data provided and respond with a JSON object containing:

1. "score": A number from 1-100 representing the overall application quality
2. "category": One of: "Highly Qualified", "Qualified", "Needs Review", "Not Qualified"
3. "flags": An array of strings listing any concerns or issues found (e.g., "Income below 3x rent", "Missing employment verification", "Gap in rental history")
4. "recommendation": One of: "Approve", "Request More Info", "Schedule Interview", "Decline"
5. "summary": A brief 2-3 sentence explanation of your assessment

Scoring Guidelines:
- 80-100: Highly Qualified - Excellent income, rental history, and references
- 60-79: Qualified - Meets requirements with minor concerns
- 40-59: Needs Review - Has issues requiring attention
- Below 40: Not Qualified - Significant red flags

IMPORTANT: Respond ONLY with a valid JSON object. No text before or after.`;

      const applicationData = `
Application Details:
- Applicant Name: ${application.applicantName}
- Email: ${application.applicantEmail}
- Phone: ${application.applicantPhone || 'Not provided'}
- Property: ${property?.name || 'Unknown'}
- Unit: ${unit?.number || 'Not specified'}
- Submitted: ${application.submittedAt}

Form Responses:
${Object.entries(responses).map(([key, value]) => `- ${key}: ${value}`).join('\n')}
`;

      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Please analyze this rental application:\n${applicationData}` },
        ],
        max_tokens: 500,
        temperature: 0.3,
      });

      const responseText = completion.choices[0]?.message?.content || "{}";
      
      let analysis;
      try {
        analysis = JSON.parse(responseText);
      } catch {
        console.error("Failed to parse AI triage response:", responseText);
        return res.status(500).json({ error: "Failed to parse AI analysis" });
      }

      const { score, category, flags, recommendation, summary } = analysis;

      await storage.updateApplication(id, {
        aiScore: score,
        aiCategory: category,
        aiFlags: flags || [],
        aiRecommendation: recommendation,
        aiAnalyzedAt: new Date(),
      });

      await storage.createApplicationActivityLog({
        applicationId: id,
        action: "AI Analysis Completed",
        notes: `Score: ${score}/100, Category: ${category}, Recommendation: ${recommendation}`,
        performedById: req.session.userId,
      });

      res.json({
        score,
        category,
        flags: flags || [],
        recommendation,
        summary,
        analyzedAt: new Date(),
      });
    } catch (error: any) {
      console.error("AI triaging error:", error);
      if (error?.status === 401) {
        return res.status(500).json({ error: "Invalid OpenAI API key" });
      }
      res.status(500).json({ error: "Failed to analyze application" });
    }
  });

  // AI Chat Sessions CRUD
  app.get("/api/ai/sessions", requireAuth, async (req, res) => {
    try {
      const sessions = await storage.getAiChatSessions(req.session.userId!);
      res.json(sessions);
    } catch (error) {
      console.error("Error getting chat sessions:", error);
      res.status(500).json({ error: "Failed to get chat sessions" });
    }
  });

  app.get("/api/ai/sessions/:id", requireAuth, async (req, res) => {
    try {
      const session = await storage.getAiChatSession(parseInt(req.params.id));
      if (!session || session.userId !== req.session.userId) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Error getting chat session:", error);
      res.status(500).json({ error: "Failed to get chat session" });
    }
  });

  app.post("/api/ai/sessions", requireAuth, async (req, res) => {
    try {
      const { title, messages } = req.body;
      const session = await storage.createAiChatSession({
        userId: req.session.userId!,
        title: title || "New Chat",
        messages: messages || "[]",
      });
      res.json(session);
    } catch (error) {
      console.error("Error creating chat session:", error);
      res.status(500).json({ error: "Failed to create chat session" });
    }
  });

  app.put("/api/ai/sessions/:id", requireAuth, async (req, res) => {
    try {
      const session = await storage.getAiChatSession(parseInt(req.params.id));
      if (!session || session.userId !== req.session.userId) {
        return res.status(404).json({ error: "Session not found" });
      }
      const { title, messages } = req.body;
      const updated = await storage.updateAiChatSession(parseInt(req.params.id), {
        title,
        messages,
      });
      res.json(updated);
    } catch (error) {
      console.error("Error updating chat session:", error);
      res.status(500).json({ error: "Failed to update chat session" });
    }
  });

  app.delete("/api/ai/sessions/:id", requireAuth, async (req, res) => {
    try {
      const session = await storage.getAiChatSession(parseInt(req.params.id));
      if (!session || session.userId !== req.session.userId) {
        return res.status(404).json({ error: "Session not found" });
      }
      await storage.deleteAiChatSession(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting chat session:", error);
      res.status(500).json({ error: "Failed to delete chat session" });
    }
  });

  // Properties (Manager/SuperAdmin can manage, Owner can view their own)
  app.get("/api/properties", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let properties = await storage.getProperties();
      
      // Get user's system for multi-tenant filtering
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          properties = properties.filter(p => p.systemId === userSystemId);
        } else {
          properties = [];
        }
      }
      
      // Additional scope by role: owners only see their properties
      if (role === "owner" && userId) {
        properties = properties.filter(p => p.ownerId === userId);
      } else if (role === "tenant" || role === "vendor") {
        // Tenants and vendors have limited property access
        properties = [];
      }
      
      res.json(properties);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch properties" });
    }
  });

  app.get("/api/properties/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      const property = await storage.getProperty(id);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }
      
      // Check authorization
      if (role === "owner" && property.ownerId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }
      if (role === "tenant" || role === "vendor") {
        return res.status(403).json({ error: "Forbidden" });
      }
      
      res.json(property);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch property" });
    }
  });

  app.post("/api/properties", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertPropertySchema.parse(req.body);
      
      // Automatically set systemId from user's system
      let systemId = req.body.systemId;
      if (!systemId && req.session.userId && req.session.userRole !== "superadmin") {
        const systemUsers = await storage.getSystemUsersByUser(req.session.userId);
        if (systemUsers.length > 0) {
          systemId = systemUsers[0].systemId;
        }
      }
      
      const property = await storage.createProperty({ ...validatedData, systemId });
      res.status(201).json(property);
    } catch (error) {
      res.status(400).json({ error: "Invalid property data" });
    }
  });

  app.patch("/api/properties/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const property = await storage.updateProperty(id, req.body);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      res.status(500).json({ error: "Failed to update property" });
    }
  });

  app.delete("/api/properties/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteProperty(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete property" });
    }
  });

  // Units
  app.get("/api/units", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      let units = await storage.getUnits();
      
      // Scope by role
      if (role === "tenant" || role === "vendor") {
        units = [];
      } else if (role === "owner" && userId) {
        // Owners only see units from their properties
        const properties = await storage.getProperties();
        const ownedPropertyIds = properties
          .filter(p => p.ownerId === userId)
          .map(p => p.id);
        units = units.filter(u => ownedPropertyIds.includes(u.propertyId));
      } else if (role !== "superadmin" && userId) {
        // Managers only see units from properties in their system
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          units = units.filter(u => systemPropertyIds.includes(u.propertyId));
        } else {
          units = [];
        }
      }
      
      res.json(units);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch units" });
    }
  });

  app.get("/api/units/:id", requireRole("manager", "superadmin", "owner"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      const unit = await storage.getUnit(id);
      if (!unit) {
        return res.status(404).json({ error: "Unit not found" });
      }
      
      // Owners can only access units from their properties
      if (role === "owner" && userId) {
        const property = await storage.getProperty(unit.propertyId);
        if (!property || property.ownerId !== userId) {
          return res.status(403).json({ error: "Forbidden" });
        }
      }
      
      res.json(unit);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch unit" });
    }
  });

  app.post("/api/units", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertUnitSchema.parse(req.body);
      const unit = await storage.createUnit(validatedData);
      res.status(201).json(unit);
    } catch (error) {
      res.status(400).json({ error: "Invalid unit data" });
    }
  });

  app.patch("/api/units/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const unit = await storage.updateUnit(id, req.body);
      if (!unit) {
        return res.status(404).json({ error: "Unit not found" });
      }
      res.json(unit);
    } catch (error) {
      res.status(500).json({ error: "Failed to update unit" });
    }
  });

  app.delete("/api/units/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteUnit(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete unit" });
    }
  });

  // Tenants
  app.get("/api/tenants", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      let tenants = await storage.getTenants();
      
      // Filter by user's system for multi-tenant isolation
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          tenants = tenants.filter(t => t.systemId === userSystemId);
        } else {
          tenants = [];
        }
      }
      
      res.json(tenants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tenants" });
    }
  });

  app.get("/api/tenants/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const tenant = await storage.getTenant(id);
      if (!tenant) {
        return res.status(404).json({ error: "Tenant not found" });
      }
      res.json(tenant);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tenant" });
    }
  });

  app.get("/api/tenants/:id/profile", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const tenant = await storage.getTenant(id);
      if (!tenant) {
        return res.status(404).json({ error: "Tenant not found" });
      }

      // Get related data
      const maintenanceRequests = await db.select().from(maintenanceRequestsTable).where(eq(maintenanceRequestsTable.requestedById, tenant.userId || 0));
      const complaints = await storage.getComplaintsByTenant(id);
      const violations = await storage.getViolations();
      const tenantViolations = violations.filter(v => v.tenantId === id);
      const payments = await storage.getPayments();
      const tenantPayments = payments.filter(p => p.tenantId === id);

      // Find propertyId and unitId by name
      const properties = await storage.getProperties();
      const property = properties.find(p => p.name === tenant.property);
      const propertyId = property?.id || null;

      const units = await storage.getUnits();
      const unit = units.find(u => u.unitNumber === tenant.unit && u.propertyId === propertyId);
      const unitId = unit?.id || null;

      // Find active lease for this tenant
      const leases = await storage.getLeases();
      const lease = leases.find(l => l.tenantId === id && l.status === 'Active');
      const leaseId = lease?.id || null;

      res.json({
        ...tenant,
        propertyId,
        unitId,
        leaseId,
        maintenanceCount: maintenanceRequests.length,
        complaintCount: complaints.length,
        violationCount: tenantViolations.length,
        paymentCount: tenantPayments.length
      });
    } catch (error) {
      console.error("Failed to fetch tenant profile:", error);
      res.status(500).json({ error: "Failed to fetch tenant profile" });
    }
  });

  app.post("/api/tenants", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertTenantSchema.parse(req.body);
      
      // Automatically set systemId from user's system
      let systemId = req.body.systemId;
      if (!systemId && req.session.userId && req.session.userRole !== "superadmin") {
        const systemUsers = await storage.getSystemUsersByUser(req.session.userId);
        if (systemUsers.length > 0) {
          systemId = systemUsers[0].systemId;
        }
      }
      
      const tenant = await storage.createTenant({ ...validatedData, systemId });
      res.status(201).json(tenant);
    } catch (error) {
      res.status(400).json({ error: "Invalid tenant data" });
    }
  });

  app.patch("/api/tenants/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const tenant = await storage.updateTenant(id, req.body);
      if (!tenant) {
        return res.status(404).json({ error: "Tenant not found" });
      }
      res.json(tenant);
    } catch (error) {
      res.status(500).json({ error: "Failed to update tenant" });
    }
  });

  app.delete("/api/tenants/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteTenant(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete tenant" });
    }
  });

  // Prospects
  app.get("/api/prospects", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      let prospects = await storage.getProspects();
      
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          prospects = prospects.filter(p => p.systemId === userSystemId);
        }
      }
      
      res.json(prospects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch prospects" });
    }
  });

  app.get("/api/prospects/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const prospect = await storage.getProspect(id);
      if (!prospect) {
        return res.status(404).json({ error: "Prospect not found" });
      }
      res.json(prospect);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch prospect" });
    }
  });

  app.post("/api/prospects", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const userId = req.session.userId;
      let systemId = req.body.systemId;
      
      if (!systemId && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          systemId = systemUsers[0].systemId;
        }
      }
      
      const prospect = await storage.createProspect({ ...req.body, systemId });
      res.status(201).json(prospect);
    } catch (error) {
      res.status(500).json({ error: "Failed to create prospect" });
    }
  });

  app.patch("/api/prospects/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const prospect = await storage.updateProspect(id, req.body);
      if (!prospect) {
        return res.status(404).json({ error: "Prospect not found" });
      }
      res.json(prospect);
    } catch (error) {
      res.status(500).json({ error: "Failed to update prospect" });
    }
  });

  app.delete("/api/prospects/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteProspect(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete prospect" });
    }
  });

  // Tenant Portal - Get current tenant's data
  app.get("/api/tenant-portal/my-info", requireRole("tenant"), async (req, res) => {
    try {
      const userId = req.user!.id;
      const tenant = await storage.getTenantByUserId(userId);
      if (!tenant) {
        return res.status(404).json({ error: "Tenant profile not found" });
      }
      res.json(tenant);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tenant info" });
    }
  });

  app.get("/api/tenant-portal/my-unit", requireRole("tenant"), async (req, res) => {
    try {
      const userId = req.user!.id;
      const tenant = await storage.getTenantByUserId(userId);
      if (!tenant) {
        return res.json(null);
      }
      const units = await storage.getUnitsByTenant(tenant.id);
      res.json(units.length > 0 ? units[0] : null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch unit info" });
    }
  });

  app.get("/api/tenant-portal/my-maintenance", requireRole("tenant"), async (req, res) => {
    try {
      const userId = req.user!.id;
      const requests = await db.select().from(maintenanceRequestsTable).where(eq(maintenanceRequestsTable.requestedById, userId));
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch maintenance requests" });
    }
  });

  // Tenant portal - get my payments
  app.get("/api/tenant-portal/my-payments", requireRole("tenant"), async (req, res) => {
    try {
      const userId = req.user!.id;
      const tenant = await storage.getTenantByUserId(userId);
      if (!tenant) {
        return res.json([]);
      }
      const payments = await storage.getPaymentsByTenant(tenant.id);
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  // Tenant portal - get announcements for my property
  app.get("/api/tenant-portal/my-announcements", requireRole("tenant"), async (req, res) => {
    try {
      const userId = req.user!.id;
      const tenant = await storage.getTenantByUserId(userId);
      if (!tenant) {
        return res.json([]);
      }
      // Get announcements for tenant's property or all tenants
      const allAnnouncements = await storage.getAnnouncements();
      const activeAnnouncements = allAnnouncements.filter(a => {
        // Only show active announcements
        if (a.status !== 'active') return false;
        // Check if announcement is for all tenants or tenant's specific property
        if (a.targetType === 'all') return true;
        // For property-specific announcements, check if tenant's property matches
        return false; // TODO: add property matching when tenant has property info
      });
      res.json(activeAnnouncements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  // Tenant portal - create maintenance request
  app.post("/api/tenant-portal/maintenance", requireRole("tenant"), async (req, res) => {
    try {
      const userId = req.user!.id;
      const tenant = await storage.getTenantByUserId(userId);
      if (!tenant) {
        return res.status(400).json({ error: "Tenant profile not found" });
      }
      
      const units = await storage.getUnitsByTenant(tenant.id);
      const unit = units.length > 0 ? units[0] : null;
      
      const { title, description, priority } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Title is required" });
      }

      const request = await storage.createMaintenanceRequest({
        requestId: `MR-${Date.now()}`,
        title,
        description: description || null,
        property: 'Property', // Will be resolved
        unit: unit?.number || 'N/A',
        propertyId: unit?.propertyId || 1,
        unitId: unit?.id || null,
        priority: priority || 'Medium',
        status: 'New',
        requestedBy: `${tenant.name}`,
        requestedById: userId,
        date: new Date().toISOString().split('T')[0]
      });
      
      res.json(request);
    } catch (error) {
      console.error("Failed to create maintenance request:", error);
      res.status(500).json({ error: "Failed to create maintenance request" });
    }
  });

  // Vendor Portal - Get current vendor's data
  app.get("/api/vendor-portal/my-info", requireRole("vendor"), async (req, res) => {
    try {
      const userId = req.user!.id;
      const vendor = await storage.getVendorByUserId(userId);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor profile not found" });
      }
      res.json(vendor);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vendor info" });
    }
  });

  app.get("/api/vendor-portal/my-work-orders", requireRole("vendor"), async (req, res) => {
    try {
      const userId = req.user!.id;
      const vendor = await storage.getVendorByUserId(userId);
      if (!vendor) {
        return res.json([]);
      }
      const workOrders = await storage.getMaintenanceRequestsByVendor(vendor.id);
      res.json(workOrders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch work orders" });
    }
  });

  // Vendors
  app.get("/api/vendors", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      let vendors = await storage.getVendors();
      
      // Filter by user's system for multi-tenant isolation
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          vendors = vendors.filter(v => v.systemId === userSystemId);
        } else {
          vendors = [];
        }
      }
      
      res.json(vendors);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vendors" });
    }
  });

  app.get("/api/vendors/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const vendor = await storage.getVendor(id);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor not found" });
      }
      res.json(vendor);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vendor" });
    }
  });

  app.post("/api/vendors", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertVendorSchema.parse(req.body);
      
      // Automatically set systemId from user's system
      let systemId = req.body.systemId;
      if (!systemId && req.session.userId && req.session.userRole !== "superadmin") {
        const systemUsers = await storage.getSystemUsersByUser(req.session.userId);
        if (systemUsers.length > 0) {
          systemId = systemUsers[0].systemId;
        }
      }
      
      const vendor = await storage.createVendor({ ...validatedData, systemId });
      res.status(201).json(vendor);
    } catch (error) {
      res.status(400).json({ error: "Invalid vendor data" });
    }
  });

  app.patch("/api/vendors/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const vendor = await storage.updateVendor(id, req.body);
      if (!vendor) {
        return res.status(404).json({ error: "Vendor not found" });
      }
      res.json(vendor);
    } catch (error) {
      res.status(500).json({ error: "Failed to update vendor" });
    }
  });

  app.delete("/api/vendors/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteVendor(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete vendor" });
    }
  });

  // Maintenance Requests - role-based access (tenant, vendor, manager, superadmin only)
  app.get("/api/maintenance", requireRole("tenant", "vendor", "manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let requests = await storage.getMaintenanceRequests();
      
      // Scope by role
      if (role === "vendor") {
        // Vendors only see requests assigned to them
        requests = requests.filter(r => r.assignedVendorId === userId);
      } else if (role === "tenant") {
        // Tenants only see their own requests
        requests = requests.filter(r => r.tenantId === userId);
      } else if (role !== "superadmin" && userId) {
        // Managers only see requests for properties in their system
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          requests = requests.filter(r => r.propertyId && systemPropertyIds.includes(r.propertyId));
        } else {
          requests = [];
        }
      }
      // Superadmins see all
      
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch maintenance requests" });
    }
  });

  app.get("/api/maintenance/:id", requireRole("tenant", "vendor", "manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      const request = await storage.getMaintenanceRequest(id);
      if (!request) {
        return res.status(404).json({ error: "Maintenance request not found" });
      }
      
      // Role-based authorization for detail view
      if (role === "vendor" && request.assignedVendorId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }
      if (role === "tenant" && request.tenantId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }
      // Managers and superadmins can see all
      // Owners are blocked by requireRole
      
      res.json(request);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch maintenance request" });
    }
  });

  // Only tenants and managers can create maintenance requests
  app.post("/api/maintenance", requireRole("tenant", "manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      const validatedData = insertMaintenanceRequestSchema.parse(req.body);
      
      // Build a new clean data object with server-enforced values
      const createData: any = {
        title: validatedData.title,
        property: validatedData.property,
        unit: validatedData.unit,
        description: validatedData.description,
        priority: validatedData.priority,
        status: validatedData.status,
        date: validatedData.date,
      };
      
      // Tenants can only create requests for themselves
      if (role === "tenant") {
        createData.tenantId = userId;
        // Tenants cannot assign vendors
      } else {
        // Managers/superadmins can set tenantId and assignedVendorId
        createData.tenantId = validatedData.tenantId;
        if (validatedData.assignedVendorId !== undefined) {
          createData.assignedVendorId = validatedData.assignedVendorId;
        }
      }
      
      const request = await storage.createMaintenanceRequest(createData);
      res.status(201).json(request);
    } catch (error) {
      res.status(400).json({ error: "Invalid maintenance request data" });
    }
  });

  app.patch("/api/maintenance/:id", requireRole("manager", "superadmin", "vendor"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      // Get existing request to verify authorization
      const existingRequest = await storage.getMaintenanceRequest(id);
      if (!existingRequest) {
        return res.status(404).json({ error: "Maintenance request not found" });
      }
      
      // Vendors can only update requests assigned to them
      if (role === "vendor" && existingRequest.assignedVendorId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }
      
      // Build update data with only allowed fields based on role
      const allowedFields: Record<string, any> = {};
      const inputData = req.body;
      
      // All roles can update these fields
      if (inputData.status !== undefined) allowedFields.status = inputData.status;
      if (inputData.priority !== undefined) allowedFields.priority = inputData.priority;
      if (inputData.description !== undefined) allowedFields.description = inputData.description;
      
      // Only managers/superadmins can update sensitive fields
      if (role === "manager" || role === "superadmin") {
        if (inputData.title !== undefined) allowedFields.title = inputData.title;
        if (inputData.tenantId !== undefined) allowedFields.tenantId = inputData.tenantId;
        if (inputData.assignedVendorId !== undefined) allowedFields.assignedVendorId = inputData.assignedVendorId;
        if (inputData.property !== undefined) allowedFields.property = inputData.property;
        if (inputData.unit !== undefined) allowedFields.unit = inputData.unit;
        if (inputData.date !== undefined) allowedFields.date = inputData.date;
      }
      
      const request = await storage.updateMaintenanceRequest(id, allowedFields);
      res.json(request);
    } catch (error) {
      res.status(500).json({ error: "Failed to update maintenance request" });
    }
  });

  app.delete("/api/maintenance/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteMaintenanceRequest(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete maintenance request" });
    }
  });

  // Amenities (Manager/SuperAdmin management, Tenant read access for their property)
  app.get("/api/amenities", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      const propertyId = req.query.propertyId ? parseInt(req.query.propertyId as string) : undefined;
      
      let amenities;
      if (propertyId) {
        amenities = await storage.getAmenitiesByProperty(propertyId);
      } else {
        amenities = await storage.getAmenities();
      }
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          amenities = amenities.filter(a => systemPropertyIds.includes(a.propertyId));
        } else {
          amenities = [];
        }
      }
      
      res.json(amenities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch amenities" });
    }
  });

  app.get("/api/amenities/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const amenity = await storage.getAmenity(id);
      if (!amenity) {
        return res.status(404).json({ error: "Amenity not found" });
      }
      res.json(amenity);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch amenity" });
    }
  });

  app.post("/api/amenities", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertAmenitySchema.parse(req.body);
      const amenity = await storage.createAmenity(validatedData);
      res.status(201).json(amenity);
    } catch (error) {
      res.status(400).json({ error: "Invalid amenity data" });
    }
  });

  app.patch("/api/amenities/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const amenity = await storage.updateAmenity(id, req.body);
      if (!amenity) {
        return res.status(404).json({ error: "Amenity not found" });
      }
      res.json(amenity);
    } catch (error) {
      res.status(500).json({ error: "Failed to update amenity" });
    }
  });

  app.delete("/api/amenities/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteAmenity(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete amenity" });
    }
  });

  // Parking Spaces (Manager/SuperAdmin management)
  app.get("/api/parking", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      const propertyId = req.query.propertyId ? parseInt(req.query.propertyId as string) : undefined;
      const status = req.query.status as string | undefined;
      
      let parkingSpaces;
      if (propertyId) {
        parkingSpaces = await storage.getParkingSpacesByProperty(propertyId);
      } else {
        parkingSpaces = await storage.getParkingSpaces();
      }
      
      // Filter by status if provided
      if (status) {
        parkingSpaces = parkingSpaces.filter(p => p.status === status);
      }
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          parkingSpaces = parkingSpaces.filter(p => systemPropertyIds.includes(p.propertyId));
        } else {
          parkingSpaces = [];
        }
      }
      
      res.json(parkingSpaces);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parking spaces" });
    }
  });

  app.get("/api/parking/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const parkingSpace = await storage.getParkingSpace(id);
      if (!parkingSpace) {
        return res.status(404).json({ error: "Parking space not found" });
      }
      res.json(parkingSpace);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parking space" });
    }
  });

  app.post("/api/parking", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertParkingSpaceSchema.parse(req.body);
      const parkingSpace = await storage.createParkingSpace(validatedData);
      res.status(201).json(parkingSpace);
    } catch (error) {
      res.status(400).json({ error: "Invalid parking space data" });
    }
  });

  app.patch("/api/parking/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const parkingSpace = await storage.updateParkingSpace(id, req.body);
      if (!parkingSpace) {
        return res.status(404).json({ error: "Parking space not found" });
      }
      res.json(parkingSpace);
    } catch (error) {
      res.status(500).json({ error: "Failed to update parking space" });
    }
  });

  app.delete("/api/parking/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteParkingSpace(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete parking space" });
    }
  });

  // Storage Units
  app.get("/api/storage", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      const propertyId = req.query.propertyId ? parseInt(req.query.propertyId as string) : undefined;
      const status = req.query.status as string | undefined;
      
      let storageUnits;
      if (propertyId) {
        storageUnits = await storage.getStorageUnitsByProperty(propertyId);
      } else {
        storageUnits = await storage.getStorageUnits();
      }
      
      if (status) {
        storageUnits = storageUnits.filter(s => s.status === status);
      }
      
      if (role !== "superadmin" && userId) {
        const user = await storage.getUser(userId);
        if (user?.systemId) {
          const properties = await storage.getProperties();
          const systemProperties = properties.filter(p => p.systemId === user.systemId);
          const systemPropertyIds = systemProperties.map(p => p.id);
          storageUnits = storageUnits.filter(s => systemPropertyIds.includes(s.propertyId));
        }
      }
      
      res.json(storageUnits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch storage units" });
    }
  });

  app.get("/api/storage/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const storageUnit = await storage.getStorageUnit(id);
      if (!storageUnit) {
        return res.status(404).json({ error: "Storage unit not found" });
      }
      res.json(storageUnit);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch storage unit" });
    }
  });

  app.post("/api/storage", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertStorageUnitSchema.parse(req.body);
      const storageUnit = await storage.createStorageUnit(validatedData);
      res.status(201).json(storageUnit);
    } catch (error) {
      res.status(400).json({ error: "Invalid storage unit data" });
    }
  });

  app.patch("/api/storage/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const storageUnit = await storage.updateStorageUnit(id, req.body);
      if (!storageUnit) {
        return res.status(404).json({ error: "Storage unit not found" });
      }
      res.json(storageUnit);
    } catch (error) {
      res.status(500).json({ error: "Failed to update storage unit" });
    }
  });

  app.delete("/api/storage/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteStorageUnit(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete storage unit" });
    }
  });

  // User management (SuperAdmin only)
  app.get("/api/users", requireRole("superadmin"), async (req, res) => {
    try {
      const role = req.query.role as string | undefined;
      if (role) {
        const users = await storage.getUsersByRole(role);
        res.json(users.map(u => ({ ...u, password: undefined })));
      } else {
        res.json([]);
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Assets (Manager/SuperAdmin management)
  app.get("/api/assets", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      const propertyId = req.query.propertyId ? parseInt(req.query.propertyId as string) : undefined;
      const unitId = req.query.unitId ? parseInt(req.query.unitId as string) : undefined;
      
      let assets;
      if (propertyId) {
        assets = await storage.getAssetsByProperty(propertyId);
      } else if (unitId) {
        assets = await storage.getAssetsByUnit(unitId);
      } else {
        assets = await storage.getAssets();
      }
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          assets = assets.filter(a => systemPropertyIds.includes(a.propertyId));
        } else {
          assets = [];
        }
      }
      
      res.json(assets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch assets" });
    }
  });

  app.get("/api/assets/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const asset = await storage.getAsset(id);
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" });
      }
      res.json(asset);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch asset" });
    }
  });

  app.post("/api/assets", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertAssetSchema.parse(req.body);
      const asset = await storage.createAsset(validatedData);
      res.status(201).json(asset);
    } catch (error) {
      res.status(400).json({ error: "Invalid asset data" });
    }
  });

  app.patch("/api/assets/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const asset = await storage.updateAsset(id, req.body);
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" });
      }
      res.json(asset);
    } catch (error) {
      res.status(500).json({ error: "Failed to update asset" });
    }
  });

  app.delete("/api/assets/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteAsset(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete asset" });
    }
  });

  // Asset Maintenance History
  app.get("/api/assets/:id/history", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const assetId = parseInt(req.params.id);
      const history = await storage.getAssetMaintenanceHistory(assetId);
      res.json(history);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch asset maintenance history" });
    }
  });

  app.post("/api/assets/:id/history", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const assetId = parseInt(req.params.id);
      const validatedData = insertAssetMaintenanceHistorySchema.parse({
        ...req.body,
        assetId,
      });
      const history = await storage.createAssetMaintenanceHistory(validatedData);
      res.status(201).json(history);
    } catch (error) {
      res.status(400).json({ error: "Invalid maintenance history data" });
    }
  });

  // Announcements
  app.get("/api/announcements", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let announcements = await storage.getAnnouncements();
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          announcements = announcements.filter(a => 
            a.targetType === 'all' || 
            (a.targetType === 'property' && a.targetId && systemPropertyIds.includes(a.targetId))
          );
        } else {
          announcements = [];
        }
      }
      
      res.json(announcements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  app.get("/api/announcements/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const announcement = await storage.getAnnouncement(id);
      if (!announcement) {
        return res.status(404).json({ error: "Announcement not found" });
      }
      res.json(announcement);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch announcement" });
    }
  });

  app.post("/api/announcements", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertAnnouncementSchema.parse(req.body);
      const announcement = await storage.createAnnouncement(validatedData);
      res.status(201).json(announcement);
    } catch (error) {
      res.status(400).json({ error: "Invalid announcement data" });
    }
  });

  app.patch("/api/announcements/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const announcement = await storage.updateAnnouncement(id, req.body);
      if (!announcement) {
        return res.status(404).json({ error: "Announcement not found" });
      }
      res.json(announcement);
    } catch (error) {
      res.status(500).json({ error: "Failed to update announcement" });
    }
  });

  app.delete("/api/announcements/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteAnnouncement(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete announcement" });
    }
  });

  // Inspections
  app.get("/api/inspections", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let inspections = await storage.getInspections();
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          inspections = inspections.filter(i => systemPropertyIds.includes(i.propertyId));
        } else {
          inspections = [];
        }
      }
      
      res.json(inspections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inspections" });
    }
  });

  app.get("/api/inspections/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const inspection = await storage.getInspection(id);
      if (!inspection) {
        return res.status(404).json({ error: "Inspection not found" });
      }
      res.json(inspection);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inspection" });
    }
  });

  app.post("/api/inspections", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertInspectionSchema.parse(req.body);
      const inspection = await storage.createInspection(validatedData);
      res.status(201).json(inspection);
    } catch (error) {
      res.status(400).json({ error: "Invalid inspection data" });
    }
  });

  app.patch("/api/inspections/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const inspection = await storage.updateInspection(id, req.body);
      if (!inspection) {
        return res.status(404).json({ error: "Inspection not found" });
      }
      res.json(inspection);
    } catch (error) {
      res.status(500).json({ error: "Failed to update inspection" });
    }
  });

  app.delete("/api/inspections/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteInspection(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete inspection" });
    }
  });

  // Inspection Items
  app.get("/api/inspections/:id/items", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const inspectionId = parseInt(req.params.id);
      const items = await storage.getInspectionItems(inspectionId);
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inspection items" });
    }
  });

  app.post("/api/inspections/:id/items", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const inspectionId = parseInt(req.params.id);
      const validatedData = insertInspectionItemSchema.parse({
        ...req.body,
        inspectionId,
      });
      const item = await storage.createInspectionItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid inspection item data" });
    }
  });

  app.patch("/api/inspection-items/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const item = await storage.updateInspectionItem(id, req.body);
      if (!item) {
        return res.status(404).json({ error: "Inspection item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to update inspection item" });
    }
  });

  app.delete("/api/inspection-items/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteInspectionItem(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete inspection item" });
    }
  });

  // Inspection Photos
  app.get("/api/inspections/:id/photos", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const inspectionId = parseInt(req.params.id);
      const photos = await storage.getInspectionPhotos(inspectionId);
      res.json(photos);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inspection photos" });
    }
  });

  app.post("/api/inspections/:id/photos", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const inspectionId = parseInt(req.params.id);
      const validatedData = insertInspectionPhotoSchema.parse({
        ...req.body,
        inspectionId,
      });
      const photo = await storage.createInspectionPhoto(validatedData);
      res.status(201).json(photo);
    } catch (error) {
      res.status(400).json({ error: "Invalid inspection photo data" });
    }
  });

  app.delete("/api/inspection-photos/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteInspectionPhoto(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete inspection photo" });
    }
  });

  // Violations
  app.get("/api/violations", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let violations = await storage.getViolations();
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          violations = violations.filter(v => systemPropertyIds.includes(v.propertyId));
        } else {
          violations = [];
        }
      }
      
      res.json(violations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch violations" });
    }
  });

  app.get("/api/violations/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const violation = await storage.getViolation(id);
      if (!violation) {
        return res.status(404).json({ error: "Violation not found" });
      }
      res.json(violation);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch violation" });
    }
  });

  app.post("/api/violations", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertViolationSchema.parse(req.body);
      const violation = await storage.createViolation(validatedData);
      res.status(201).json(violation);
    } catch (error) {
      res.status(400).json({ error: "Invalid violation data" });
    }
  });

  app.patch("/api/violations/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const violation = await storage.updateViolation(id, req.body);
      if (!violation) {
        return res.status(404).json({ error: "Violation not found" });
      }
      res.json(violation);
    } catch (error) {
      res.status(500).json({ error: "Failed to update violation" });
    }
  });

  app.delete("/api/violations/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteViolation(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete violation" });
    }
  });

  // Complaints
  app.get("/api/complaints", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let complaints = await storage.getComplaints();
      
      // Managers only see complaints for properties in their system
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          complaints = complaints.filter(c => systemPropertyIds.includes(c.propertyId));
        } else {
          complaints = [];
        }
      }
      
      res.json(complaints);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch complaints" });
    }
  });

  app.get("/api/complaints/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const complaint = await storage.getComplaint(id);
      if (!complaint) {
        return res.status(404).json({ error: "Complaint not found" });
      }
      res.json(complaint);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch complaint" });
    }
  });

  app.post("/api/complaints", requireRole("manager", "superadmin", "tenant"), async (req, res) => {
    try {
      const validatedData = insertComplaintSchema.parse(req.body);
      const complaint = await storage.createComplaint(validatedData);
      res.status(201).json(complaint);
    } catch (error) {
      res.status(400).json({ error: "Invalid complaint data" });
    }
  });

  app.patch("/api/complaints/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const complaint = await storage.updateComplaint(id, req.body);
      if (!complaint) {
        return res.status(404).json({ error: "Complaint not found" });
      }
      res.json(complaint);
    } catch (error) {
      res.status(500).json({ error: "Failed to update complaint" });
    }
  });

  app.delete("/api/complaints/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteComplaint(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete complaint" });
    }
  });

  // Application Forms
  app.get("/api/application-forms", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const forms = await storage.getApplicationForms();
      res.json(forms);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch application forms" });
    }
  });

  app.get("/api/application-forms/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const form = await storage.getApplicationForm(id);
      if (!form) {
        return res.status(404).json({ error: "Application form not found" });
      }
      const fields = await storage.getApplicationFormFields(id);
      res.json({ ...form, fields });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch application form" });
    }
  });

  app.post("/api/application-forms", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const shareToken = crypto.randomBytes(16).toString('hex');
      const formData = { ...req.body, shareToken, createdById: req.session.userId };
      const validatedData = insertApplicationFormSchema.parse(formData);
      const form = await storage.createApplicationForm(validatedData);
      res.status(201).json(form);
    } catch (error) {
      res.status(400).json({ error: "Invalid application form data" });
    }
  });

  app.patch("/api/application-forms/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const form = await storage.updateApplicationForm(id, req.body);
      if (!form) {
        return res.status(404).json({ error: "Application form not found" });
      }
      res.json(form);
    } catch (error) {
      res.status(500).json({ error: "Failed to update application form" });
    }
  });

  app.delete("/api/application-forms/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteApplicationForm(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete application form" });
    }
  });

  // Application Form Fields
  app.get("/api/application-forms/:formId/fields", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const formId = parseInt(req.params.formId);
      const fields = await storage.getApplicationFormFields(formId);
      res.json(fields);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch form fields" });
    }
  });

  app.post("/api/application-forms/:formId/fields", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const formId = parseInt(req.params.formId);
      const fieldData = { ...req.body, formId };
      const validatedData = insertApplicationFormFieldSchema.parse(fieldData);
      const field = await storage.createApplicationFormField(validatedData);
      res.status(201).json(field);
    } catch (error) {
      res.status(400).json({ error: "Invalid field data" });
    }
  });

  app.patch("/api/application-form-fields/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const field = await storage.updateApplicationFormField(id, req.body);
      if (!field) {
        return res.status(404).json({ error: "Field not found" });
      }
      res.json(field);
    } catch (error) {
      res.status(500).json({ error: "Failed to update field" });
    }
  });

  app.delete("/api/application-form-fields/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteApplicationFormField(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete field" });
    }
  });

  app.put("/api/application-forms/:formId/fields", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const formId = parseInt(req.params.formId);
      const fieldsData = req.body as Array<{ label: string; fieldType: string; isRequired: boolean; options?: string[]; sortOrder: number }>;
      
      await storage.deleteApplicationFormFieldsByFormId(formId);
      
      const createdFields = [];
      for (const fieldData of fieldsData) {
        const validatedData = insertApplicationFormFieldSchema.parse({ ...fieldData, formId });
        const field = await storage.createApplicationFormField(validatedData);
        createdFields.push(field);
      }
      
      res.json(createdFields);
    } catch (error) {
      res.status(400).json({ error: "Invalid fields data" });
    }
  });

  // Portal Settings
  app.get("/api/portal-settings", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const userId = req.session.userId;
      const systemUsers = await storage.getSystemUsersByUser(userId!);
      
      if (systemUsers.length === 0) {
        return res.status(404).json({ error: "No system found for user" });
      }
      
      const system = await storage.getSystem(systemUsers[0].systemId);
      if (!system) {
        return res.status(404).json({ error: "System not found" });
      }
      
      res.json({
        slug: system.slug,
        portalTitle: system.portalTitle,
        portalTagline: system.portalTagline,
        portalPrimaryColor: system.portalPrimaryColor,
        portalAccentColor: system.portalAccentColor,
        portalLogoUrl: system.portalLogoUrl,
      });
    } catch (error) {
      console.error("Error fetching portal settings:", error);
      res.status(500).json({ error: "Failed to fetch portal settings" });
    }
  });

  app.patch("/api/portal-settings", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const userId = req.session.userId;
      const systemUsers = await storage.getSystemUsersByUser(userId!);
      
      if (systemUsers.length === 0) {
        return res.status(404).json({ error: "No system found for user" });
      }
      
      const { portalTitle, portalTagline, portalPrimaryColor, portalAccentColor, portalLogoUrl } = req.body;
      
      const updated = await storage.updateSystem(systemUsers[0].systemId, {
        portalTitle,
        portalTagline,
        portalPrimaryColor,
        portalAccentColor,
        portalLogoUrl,
      });
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating portal settings:", error);
      res.status(500).json({ error: "Failed to update portal settings" });
    }
  });

  // Applications
  app.get("/api/applications", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let applications = await storage.getApplications();
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          applications = applications.filter(a => a.propertyId && systemPropertyIds.includes(a.propertyId));
        } else {
          applications = [];
        }
      }
      
      res.json(applications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.get("/api/applications/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const application = await storage.getApplication(id);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }
      const activityLog = await storage.getApplicationActivityLog(id);
      res.json({ ...application, activityLog });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch application" });
    }
  });

  app.patch("/api/applications/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const existingApplication = await storage.getApplication(id);
      if (!existingApplication) {
        return res.status(404).json({ error: "Application not found" });
      }
      
      const updateData = { ...req.body };
      if (req.body.status && req.body.status !== existingApplication.status) {
        updateData.reviewedById = req.session.userId;
        updateData.reviewedAt = new Date();
        
        await storage.createApplicationActivityLog({
          applicationId: id,
          action: "Status changed",
          previousStatus: existingApplication.status,
          newStatus: req.body.status,
          notes: req.body.statusNotes || null,
          performedById: req.session.userId
        });
      }
      
      const application = await storage.updateApplication(id, updateData);
      res.json(application);
    } catch (error) {
      res.status(500).json({ error: "Failed to update application" });
    }
  });

  app.delete("/api/applications/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteApplication(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete application" });
    }
  });

  app.post("/api/applications/:id/convert", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const application = await storage.getApplication(id);
      if (!application) {
        return res.status(404).json({ error: "Application not found" });
      }
      
      if (application.status !== "Approved") {
        return res.status(400).json({ error: "Only approved applications can be converted" });
      }
      
      const property = await storage.getProperty(application.propertyId);
      const unit = application.unitId ? await storage.getUnit(application.unitId) : null;
      
      const tenantData = {
        name: application.applicantName,
        email: application.applicantEmail,
        property: property?.name || "Unknown",
        unit: unit?.name || "Unknown",
        leaseStart: req.body.leaseStart || new Date().toISOString().split('T')[0],
        leaseEnd: req.body.leaseEnd || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: "Active"
      };
      
      const tenant = await storage.createTenant(tenantData);
      
      await storage.updateApplication(id, { convertedTenantId: tenant.id });
      
      await storage.createApplicationActivityLog({
        applicationId: id,
        action: "Converted to tenant",
        notes: `Created tenant record #${tenant.id}`,
        performedById: req.session.userId
      });
      
      res.json({ application, tenant });
    } catch (error) {
      res.status(500).json({ error: "Failed to convert application" });
    }
  });

  // Public Available Units Portal (No auth required)
  app.get("/api/public/:slug/units", async (req, res) => {
    try {
      const { slug } = req.params;
      const { type, search } = req.query;
      
      if (!slug) {
        return res.status(400).json({ error: "Organization slug is required" });
      }
      
      const system = await storage.getSystemBySlug(slug);
      if (!system) {
        return res.status(404).json({ error: "Organization not found" });
      }
      
      const parsedSystemId = system.id;
      
      const allProperties = await storage.getProperties();
      const systemProperties = allProperties.filter(p => p.systemId === parsedSystemId);
      const propertyIds = new Set(systemProperties.map(p => p.id));
      
      const allForms = await storage.getApplicationForms();
      const publishedForms = allForms.filter(f => 
        f.isPublished && 
        f.propertyId !== null && 
        propertyIds.has(f.propertyId)
      );
      
      if (publishedForms.length === 0) {
        return res.json({ units: [], forms: [] });
      }
      
      const allUnits = await storage.getUnits();
      const propertyIdsWithForms = new Set(publishedForms.map(f => f.propertyId));
      let availableUnits = allUnits.filter(u => 
        u.status === 'Vacant' && 
        propertyIds.has(u.propertyId) &&
        propertyIdsWithForms.has(u.propertyId)
      );
      
      if (type && type !== 'all') {
        availableUnits = availableUnits.filter(u => u.type === type);
      }
      
      if (search) {
        const searchLower = (search as string).toLowerCase();
        availableUnits = availableUnits.filter(u => 
          u.number.toLowerCase().includes(searchLower)
        );
      }
      
      const propertyMap = new Map(systemProperties.map(p => [p.id, p]));
      
      const unitsWithDetails = availableUnits.map(unit => ({
        ...unit,
        propertyName: propertyMap.get(unit.propertyId)?.name || 'Unknown Property',
        propertyAddress: propertyMap.get(unit.propertyId)?.address || '',
      }));
      
      const formsWithTokens = publishedForms.map(f => ({
        id: f.id,
        name: f.name,
        propertyId: f.propertyId,
        shareToken: f.shareToken,
      }));
      
      const systemUnits = allUnits.filter(u => propertyIds.has(u.propertyId));
      
      res.json({ 
        units: unitsWithDetails,
        forms: formsWithTokens,
        unitTypes: [...new Set(systemUnits.filter(u => u.type).map(u => u.type))],
        branding: {
          title: system.portalTitle || system.organizationName || system.name,
          tagline: system.portalTagline || 'Find your perfect home',
          primaryColor: system.portalPrimaryColor || null,
          accentColor: system.portalAccentColor || null,
          logoUrl: system.portalLogoUrl || null,
        }
      });
    } catch (error) {
      console.error("Error fetching available units:", error);
      res.status(500).json({ error: "Failed to fetch available units" });
    }
  });

  // Public Application Form (No auth required)
  app.get("/api/public/application-forms/:shareToken", async (req, res) => {
    try {
      const { shareToken } = req.params;
      const form = await storage.getApplicationFormByShareToken(shareToken);
      
      if (!form || !form.isPublished) {
        return res.status(404).json({ error: "Application form not found or not published" });
      }
      
      const fields = await storage.getApplicationFormFields(form.id);
      const property = form.propertyId ? await storage.getProperty(form.propertyId) : null;
      
      res.json({
        id: form.id,
        name: form.name,
        description: form.description,
        propertyId: form.propertyId,
        propertyName: property?.name || null,
        fields
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch application form" });
    }
  });

  app.post("/api/public/applications", async (req, res) => {
    try {
      const { shareToken, propertyId, unitId, applicantName, applicantEmail, applicantPhone, responses, files } = req.body;
      
      const form = await storage.getApplicationFormByShareToken(shareToken);
      if (!form || !form.isPublished) {
        return res.status(404).json({ error: "Application form not found or not published" });
      }
      
      const applicationData = {
        formId: form.id,
        propertyId: propertyId || form.propertyId,
        unitId: unitId || null,
        applicantName,
        applicantEmail,
        applicantPhone: applicantPhone || null,
        status: "New",
        responses: JSON.stringify(responses),
        files: files || null
      };
      
      const validatedData = insertApplicationSchema.parse(applicationData);
      const application = await storage.createApplication(validatedData);
      
      await storage.createApplicationActivityLog({
        applicationId: application.id,
        action: "Application submitted",
        newStatus: "New",
        notes: "Submitted via public application form"
      });
      
      res.status(201).json({ success: true, applicationId: application.id });
    } catch (error) {
      res.status(400).json({ error: "Invalid application data" });
    }
  });

  // Notifications Routes
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getNotifications(req.session.userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.get("/api/notifications/unread", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getUnreadNotifications(req.session.userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.markNotificationRead(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  app.post("/api/notifications/mark-all-read", requireAuth, async (req, res) => {
    try {
      await storage.markAllNotificationsRead(req.session.userId!);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to mark notifications as read" });
    }
  });

  app.delete("/api/notifications/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteNotification(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete notification" });
    }
  });

  // Manager Availability Routes
  app.get("/api/availability", requireAuth, async (req, res) => {
    try {
      const managerId = req.query.managerId ? parseInt(req.query.managerId as string) : req.session.userId!;
      const availability = await storage.getManagerAvailability(managerId);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch availability" });
    }
  });

  app.post("/api/availability", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertManagerAvailabilitySchema.parse({
        ...req.body,
        managerId: req.body.managerId || req.session.userId
      });
      const availability = await storage.createManagerAvailability(validatedData);
      res.status(201).json(availability);
    } catch (error) {
      res.status(400).json({ error: "Invalid availability data" });
    }
  });

  app.put("/api/availability", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const managerId = req.body.managerId || req.session.userId!;
      await storage.deleteManagerAvailabilityByManager(managerId);
      
      const schedules = req.body.schedules || [];
      const created = [];
      
      for (const schedule of schedules) {
        const validatedData = insertManagerAvailabilitySchema.parse({
          ...schedule,
          managerId
        });
        const availability = await storage.createManagerAvailability(validatedData);
        created.push(availability);
      }
      
      res.json(created);
    } catch (error) {
      res.status(400).json({ error: "Invalid availability data" });
    }
  });

  app.patch("/api/availability/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const availability = await storage.updateManagerAvailability(id, req.body);
      if (!availability) {
        return res.status(404).json({ error: "Availability not found" });
      }
      res.json(availability);
    } catch (error) {
      res.status(500).json({ error: "Failed to update availability" });
    }
  });

  app.delete("/api/availability/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteManagerAvailability(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete availability" });
    }
  });

  // Manager Blackout Dates Routes
  app.get("/api/blackout-dates", requireAuth, async (req, res) => {
    try {
      const managerId = req.query.managerId ? parseInt(req.query.managerId as string) : req.session.userId!;
      const blackoutDates = await storage.getManagerBlackoutDates(managerId);
      res.json(blackoutDates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blackout dates" });
    }
  });

  app.post("/api/blackout-dates", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertManagerBlackoutDateSchema.parse({
        ...req.body,
        managerId: req.body.managerId || req.session.userId
      });
      const blackoutDate = await storage.createManagerBlackoutDate(validatedData);
      res.status(201).json(blackoutDate);
    } catch (error) {
      res.status(400).json({ error: "Invalid blackout date data" });
    }
  });

  app.delete("/api/blackout-dates/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteManagerBlackoutDate(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete blackout date" });
    }
  });

  // Showings Routes
  app.get("/api/showings", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let showings;
      if (req.query.propertyId) {
        showings = await storage.getShowingsByProperty(parseInt(req.query.propertyId as string));
      } else if (req.query.managerId) {
        showings = await storage.getShowingsByManager(parseInt(req.query.managerId as string));
      } else if (req.query.date) {
        showings = await storage.getShowingsByDate(req.query.date as string);
      } else {
        showings = await storage.getShowings();
      }
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          showings = showings.filter(s => systemPropertyIds.includes(s.propertyId));
        } else {
          showings = [];
        }
      }
      
      res.json(showings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch showings" });
    }
  });

  app.get("/api/showings/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const showing = await storage.getShowing(id);
      if (!showing) {
        return res.status(404).json({ error: "Showing not found" });
      }
      res.json(showing);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch showing" });
    }
  });

  app.post("/api/showings", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertShowingSchema.parse(req.body);
      const showing = await storage.createShowing(validatedData);
      
      await storage.createNotification({
        userId: showing.managerId || null,
        type: "create",
        entityType: "showing",
        entityId: showing.id,
        title: "New Showing Scheduled",
        message: `A showing for ${showing.prospectName} has been scheduled.`,
        isRead: false
      });
      
      res.status(201).json(showing);
    } catch (error) {
      res.status(400).json({ error: "Invalid showing data" });
    }
  });

  app.patch("/api/showings/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const showing = await storage.updateShowing(id, req.body);
      if (!showing) {
        return res.status(404).json({ error: "Showing not found" });
      }
      res.json(showing);
    } catch (error) {
      res.status(500).json({ error: "Failed to update showing" });
    }
  });

  app.delete("/api/showings/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const showing = await storage.getShowing(id);
      if (showing) {
        await storage.createNotification({
          userId: showing.managerId || null,
          type: "delete",
          entityType: "showing",
          entityId: id,
          title: "Showing Cancelled",
          message: `The showing for ${showing.prospectName} has been cancelled.`,
          isRead: false
        });
      }
      await storage.deleteShowing(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete showing" });
    }
  });

  // Public Booking Routes (No auth required)
  app.get("/api/public/properties", async (req, res) => {
    try {
      const properties = await storage.getProperties();
      res.json(properties.filter(p => p.status === "Active"));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch properties" });
    }
  });

  app.get("/api/public/properties/:propertyId/units", async (req, res) => {
    try {
      const propertyId = parseInt(req.params.propertyId);
      const units = await storage.getUnitsByProperty(propertyId);
      res.json(units.filter(u => u.status === "Vacant" || u.status === "Available"));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch units" });
    }
  });

  app.get("/api/public/availability/:managerId", async (req, res) => {
    try {
      const managerId = parseInt(req.params.managerId);
      const availability = await storage.getManagerAvailability(managerId);
      const blackoutDates = await storage.getManagerBlackoutDates(managerId);
      const existingShowings = await storage.getShowingsByManager(managerId);
      
      res.json({ availability, blackoutDates, existingShowings });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch availability" });
    }
  });

  app.post("/api/public/showings", async (req, res) => {
    try {
      const { propertyId, unitId, managerId, showingType, scheduledDate, scheduledTime, prospectName, prospectEmail, prospectPhone, prospectNotes } = req.body;
      
      const showingData = {
        propertyId,
        unitId: unitId || null,
        managerId: managerId || null,
        showingType: showingType || "in-person",
        status: scheduledDate && scheduledTime ? "Scheduled" : "New",
        scheduledDate: scheduledDate || null,
        scheduledTime: scheduledTime || null,
        prospectName,
        prospectEmail,
        prospectPhone: prospectPhone || null,
        prospectNotes: prospectNotes || null,
        internalNotes: null
      };
      
      const validatedData = insertShowingSchema.parse(showingData);
      const showing = await storage.createShowing(validatedData);
      
      if (showing.managerId) {
        await storage.createNotification({
          userId: showing.managerId,
          type: "create",
          entityType: "showing",
          entityId: showing.id,
          title: "New Showing Booked",
          message: `${showing.prospectName} has booked a ${showing.showingType} showing for ${showing.scheduledDate} at ${showing.scheduledTime}.`,
          isRead: false
        });
      }
      
      res.status(201).json({ success: true, showingId: showing.id });
    } catch (error) {
      res.status(400).json({ error: "Invalid showing data" });
    }
  });

  // Get managers for public booking (returns managers for a property)
  app.get("/api/public/properties/:propertyId/managers", async (req, res) => {
    try {
      const propertyId = parseInt(req.params.propertyId);
      const property = await storage.getProperty(propertyId);
      
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }
      
      const managers = [];
      
      if (property.managerId) {
        const manager = await storage.getUser(property.managerId);
        if (manager) {
          managers.push({
            id: manager.id,
            firstName: manager.firstName,
            lastName: manager.lastName
          });
        }
      }
      
      if (managers.length === 0) {
        const allManagers = await storage.getUsersByRole("manager");
        for (const m of allManagers.slice(0, 3)) {
          managers.push({
            id: m.id,
            firstName: m.firstName,
            lastName: m.lastName
          });
        }
      }
      
      res.json(managers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch managers" });
    }
  });

  // ============ LEASES ============
  app.get("/api/leases", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let leasesList;
      if (req.query.propertyId) {
        leasesList = await storage.getLeasesByProperty(parseInt(req.query.propertyId as string));
      } else if (req.query.unitId) {
        leasesList = await storage.getLeasesByUnit(parseInt(req.query.unitId as string));
      } else if (req.query.status) {
        leasesList = await storage.getLeasesByStatus(req.query.status as string);
      } else {
        leasesList = await storage.getLeases();
      }
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          leasesList = leasesList.filter(l => systemPropertyIds.includes(l.propertyId));
        } else {
          leasesList = [];
        }
      }
      
      res.json(leasesList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leases" });
    }
  });

  app.get("/api/leases/:id", requireAuth, async (req, res) => {
    try {
      const lease = await storage.getLease(parseInt(req.params.id));
      if (!lease) {
        return res.status(404).json({ error: "Lease not found" });
      }
      res.json(lease);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lease" });
    }
  });

  app.post("/api/leases", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const { parkingIds, storageIds, ...leaseData } = req.body;
      const validatedData = insertLeaseSchema.parse({
        ...leaseData,
        createdById: req.session.userId
      });
      const lease = await storage.createLease(validatedData);
      
      if (parkingIds && Array.isArray(parkingIds)) {
        for (const parkingId of parkingIds) {
          await storage.createLeaseResource({
            leaseId: lease.id,
            resourceType: 'parking',
            resourceId: parkingId,
            monthlyAmount: 0
          });
          await storage.updateParkingSpace(parkingId, { status: 'assigned', assignedTenantId: lease.tenantId || null });
        }
      }
      
      if (storageIds && Array.isArray(storageIds)) {
        for (const storageId of storageIds) {
          const storageUnit = await storage.getStorageUnit(storageId);
          await storage.createLeaseResource({
            leaseId: lease.id,
            resourceType: 'storage',
            resourceId: storageId,
            monthlyAmount: storageUnit?.monthlyRate || 0
          });
          await storage.updateStorageUnit(storageId, { status: 'assigned', assignedTenantId: lease.tenantId || null });
        }
      }
      
      res.status(201).json(lease);
    } catch (error) {
      console.error("Lease creation error:", error);
      res.status(400).json({ error: "Invalid lease data" });
    }
  });

  app.patch("/api/leases/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const lease = await storage.updateLease(parseInt(req.params.id), req.body);
      if (!lease) {
        return res.status(404).json({ error: "Lease not found" });
      }
      res.json(lease);
    } catch (error) {
      res.status(400).json({ error: "Failed to update lease" });
    }
  });

  app.delete("/api/leases/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      await storage.deleteLease(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete lease" });
    }
  });

  // ============ LEASE AGREEMENTS ============
  app.get("/api/leases/:leaseId/agreements", requireAuth, async (req, res) => {
    try {
      const agreements = await storage.getLeaseAgreements(parseInt(req.params.leaseId));
      res.json(agreements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch agreements" });
    }
  });

  app.get("/api/lease-agreements/:id", requireAuth, async (req, res) => {
    try {
      const agreement = await storage.getLeaseAgreement(parseInt(req.params.id));
      if (!agreement) {
        return res.status(404).json({ error: "Agreement not found" });
      }
      res.json(agreement);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch agreement" });
    }
  });

  app.get("/api/lease-agreements/:id/pdf", requireAuth, async (req, res) => {
    try {
      const agreement = await storage.getLeaseAgreement(parseInt(req.params.id));
      if (!agreement) {
        return res.status(404).json({ error: "Agreement not found" });
      }

      const { generatePdfFromHtml } = await import("./agreementService");
      const pdfBuffer = await generatePdfFromHtml(agreement.htmlContent);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="lease-agreement-${agreement.id}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  });

  app.patch("/api/lease-agreements/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const agreementId = parseInt(req.params.id);
      const { htmlContent } = req.body;
      
      if (!htmlContent) {
        return res.status(400).json({ error: "HTML content is required" });
      }

      const updatedAgreement = await storage.updateLeaseAgreement(agreementId, {
        htmlContent: htmlContent
      });

      if (!updatedAgreement) {
        return res.status(404).json({ error: "Agreement not found" });
      }

      res.json(updatedAgreement);
    } catch (error) {
      console.error("Error updating agreement:", error);
      res.status(500).json({ error: "Failed to update agreement" });
    }
  });

  app.post("/api/leases/:leaseId/generate-agreement", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const leaseId = parseInt(req.params.leaseId);
      const lease = await storage.getLease(leaseId);
      if (!lease) {
        return res.status(404).json({ error: "Lease not found" });
      }

      const property = await storage.getProperty(lease.propertyId);
      const unit = await storage.getUnit(lease.unitId);
      if (!property || !unit) {
        return res.status(404).json({ error: "Property or unit not found" });
      }

      const { generateLeaseAgreement, getLeaseAgreementStyles } = await import("./agreementService");
      const result = await generateLeaseAgreement({ lease, property, unit });

      const existingAgreements = await storage.getLeaseAgreements(leaseId);
      const version = existingAgreements.length + 1;

      const agreement = await storage.createLeaseAgreement({
        leaseId,
        version,
        province: result.province,
        templateType: "standard",
        htmlContent: getLeaseAgreementStyles() + result.htmlContent,
        status: "Draft",
        aiModel: result.aiModel,
        createdById: req.session.userId!
      });

      await storage.updateLease(leaseId, {
        leaseAgreementStatus: "Draft"
      });

      res.status(201).json(agreement);
    } catch (error) {
      console.error("Error generating agreement:", error);
      res.status(500).json({ error: "Failed to generate agreement" });
    }
  });

  app.post("/api/lease-agreements/:id/send", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const agreementId = parseInt(req.params.id);
      const agreement = await storage.getLeaseAgreement(agreementId);
      if (!agreement) {
        return res.status(404).json({ error: "Agreement not found" });
      }

      const lease = await storage.getLease(agreement.leaseId);
      if (!lease) {
        return res.status(404).json({ error: "Lease not found" });
      }

      const property = await storage.getProperty(lease.propertyId);
      const propertyName = property?.name || "Your Property";

      const signToken = crypto.randomBytes(32).toString('hex');

      await storage.updateLeaseAgreement(agreementId, {
        signToken: signToken
      });

      const { sendLeaseAgreementEmail } = await import("./email");
      await sendLeaseAgreementEmail(
        lease.tenantEmail,
        lease.tenantName,
        propertyName,
        agreementId,
        signToken
      );

      const updatedAgreement = await storage.updateLeaseAgreement(agreementId, {
        status: "Sent",
        sentAt: new Date()
      });

      await storage.updateLease(agreement.leaseId, {
        leaseAgreementStatus: "Sent",
        leaseAgreementSentAt: new Date().toISOString()
      });

      res.json(updatedAgreement);
    } catch (error) {
      console.error("Error sending agreement:", error);
      res.status(500).json({ error: "Failed to send agreement" });
    }
  });

  app.post("/api/lease-agreements/:id/sign", requireAuth, async (req, res) => {
    try {
      const agreementId = parseInt(req.params.id);
      const { signedByName } = req.body;

      const agreement = await storage.getLeaseAgreement(agreementId);
      if (!agreement) {
        return res.status(404).json({ error: "Agreement not found" });
      }

      if (agreement.status !== "Sent" && agreement.status !== "Viewed") {
        return res.status(400).json({ error: "Agreement is not ready for signing" });
      }

      const clientIp = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";

      const updatedAgreement = await storage.updateLeaseAgreement(agreementId, {
        status: "Signed",
        signedAt: new Date(),
        signedByName: signedByName || "Tenant",
        signedByIp: String(clientIp)
      });

      await storage.updateLease(agreement.leaseId, {
        leaseAgreementStatus: "Signed",
        signedDate: new Date().toISOString()
      });

      res.json(updatedAgreement);
    } catch (error) {
      console.error("Error signing agreement:", error);
      res.status(500).json({ error: "Failed to sign agreement" });
    }
  });

  app.post("/api/lease-agreements/:id/view", requireAuth, async (req, res) => {
    try {
      const agreementId = parseInt(req.params.id);
      const agreement = await storage.getLeaseAgreement(agreementId);
      if (!agreement) {
        return res.status(404).json({ error: "Agreement not found" });
      }

      if (agreement.status === "Sent") {
        await storage.updateLeaseAgreement(agreementId, {
          status: "Viewed",
          viewedAt: new Date()
        });
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to mark as viewed" });
    }
  });

  app.get("/api/tenant/pending-agreements", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const agreements = await storage.getPendingAgreementsForTenant(user.email);
      res.json(agreements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending agreements" });
    }
  });

  // ============ PUBLIC LEASE SIGNING (token-based) ============
  app.get("/api/public/sign/:token", async (req, res) => {
    try {
      const { token } = req.params;
      
      const agreement = await storage.getLeaseAgreementByToken(token);
      if (!agreement) {
        return res.status(404).json({ error: "Agreement not found or link has expired" });
      }

      if (agreement.status === "Signed") {
        return res.status(400).json({ error: "This agreement has already been signed" });
      }

      const lease = await storage.getLease(agreement.leaseId);
      if (!lease) {
        return res.status(404).json({ error: "Lease not found" });
      }

      const property = await storage.getProperty(lease.propertyId);
      const unit = lease.unitId ? await storage.getUnit(lease.unitId) : null;

      if (agreement.status === "Sent") {
        await storage.updateLeaseAgreement(agreement.id, {
          status: "Viewed",
          viewedAt: new Date()
        });
      }

      res.json({
        agreement: {
          id: agreement.id,
          htmlContent: agreement.htmlContent,
          status: agreement.status,
          createdAt: agreement.createdAt
        },
        lease: {
          tenantName: lease.tenantName,
          tenantEmail: lease.tenantEmail,
          startDate: lease.startDate,
          endDate: lease.endDate,
          monthlyRent: lease.monthlyRent
        },
        property: property ? {
          name: property.name,
          address: property.address
        } : null,
        unit: unit ? {
          number: unit.number
        } : null
      });
    } catch (error) {
      console.error("Error fetching agreement by token:", error);
      res.status(500).json({ error: "Failed to fetch agreement" });
    }
  });

  app.post("/api/public/sign/:token", async (req, res) => {
    try {
      const { token } = req.params;
      const { signedByName, signatureData } = req.body;

      if (!signedByName) {
        return res.status(400).json({ error: "Name is required for signing" });
      }

      if (!signatureData) {
        return res.status(400).json({ error: "Signature is required for signing" });
      }

      const agreement = await storage.getLeaseAgreementByToken(token);
      if (!agreement) {
        return res.status(404).json({ error: "Agreement not found or link has expired" });
      }

      if (agreement.status === "Signed") {
        return res.status(400).json({ error: "This agreement has already been signed" });
      }

      const clientIp = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";

      const updatedAgreement = await storage.updateLeaseAgreement(agreement.id, {
        status: "Signed",
        signedAt: new Date(),
        signedByName: signedByName,
        signedByIp: String(Array.isArray(clientIp) ? clientIp[0] : clientIp),
        signatureData: signatureData,
        signToken: null
      });

      await storage.updateLease(agreement.leaseId, {
        leaseAgreementStatus: "Signed",
        signedDate: new Date().toISOString()
      });

      res.json({ success: true, message: "Agreement signed successfully" });
    } catch (error) {
      console.error("Error signing agreement:", error);
      res.status(500).json({ error: "Failed to sign agreement" });
    }
  });

  // ============ LEASE CHARGES ============
  app.get("/api/leases/:leaseId/charges", requireAuth, async (req, res) => {
    try {
      const charges = await storage.getLeaseCharges(parseInt(req.params.leaseId));
      res.json(charges);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lease charges" });
    }
  });

  app.post("/api/leases/:leaseId/charges", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertLeaseChargeSchema.parse({
        ...req.body,
        leaseId: parseInt(req.params.leaseId)
      });
      const charge = await storage.createLeaseCharge(validatedData);
      res.status(201).json(charge);
    } catch (error) {
      res.status(400).json({ error: "Invalid charge data" });
    }
  });

  app.patch("/api/lease-charges/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const charge = await storage.updateLeaseCharge(parseInt(req.params.id), req.body);
      if (!charge) {
        return res.status(404).json({ error: "Charge not found" });
      }
      res.json(charge);
    } catch (error) {
      res.status(400).json({ error: "Failed to update charge" });
    }
  });

  app.delete("/api/lease-charges/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      await storage.deleteLeaseCharge(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete charge" });
    }
  });

  // ============ LEASE PAYMENTS ============
  app.get("/api/leases/:leaseId/payments", requireAuth, async (req, res) => {
    try {
      const payments = await storage.getLeasePayments(parseInt(req.params.leaseId));
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  app.get("/api/lease-payments", requireAuth, async (req, res) => {
    try {
      const payments = await storage.getAllLeasePayments();
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  app.post("/api/leases/:leaseId/payments", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertLeasePaymentSchema.parse({
        ...req.body,
        leaseId: parseInt(req.params.leaseId)
      });
      const payment = await storage.createLeasePayment(validatedData);
      res.status(201).json(payment);
    } catch (error) {
      res.status(400).json({ error: "Invalid payment data" });
    }
  });

  app.patch("/api/lease-payments/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const payment = await storage.updateLeasePayment(parseInt(req.params.id), req.body);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(400).json({ error: "Failed to update payment" });
    }
  });

  app.delete("/api/lease-payments/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      await storage.deleteLeasePayment(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete payment" });
    }
  });

  // ============ TERMINATIONS ============
  app.get("/api/terminations", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let terminationsList;
      if (req.query.leaseId) {
        terminationsList = await storage.getTerminationsByLease(parseInt(req.query.leaseId as string));
      } else if (req.query.propertyId) {
        terminationsList = await storage.getTerminationsByProperty(parseInt(req.query.propertyId as string));
      } else if (req.query.status) {
        terminationsList = await storage.getTerminationsByStatus(req.query.status as string);
      } else {
        terminationsList = await storage.getTerminations();
      }
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          terminationsList = terminationsList.filter(t => systemPropertyIds.includes(t.propertyId));
        } else {
          terminationsList = [];
        }
      }
      
      res.json(terminationsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch terminations" });
    }
  });

  app.get("/api/terminations/:id", requireAuth, async (req, res) => {
    try {
      const termination = await storage.getTermination(parseInt(req.params.id));
      if (!termination) {
        return res.status(404).json({ error: "Termination not found" });
      }
      res.json(termination);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch termination" });
    }
  });

  app.post("/api/terminations", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertTerminationSchema.parse({
        ...req.body,
        createdById: req.session.userId
      });
      const termination = await storage.createTermination(validatedData);
      
      // Update lease status to Terminated if the termination is approved
      if (termination.status === "Completed") {
        await storage.updateLease(termination.leaseId, { status: "Terminated" });
      }
      
      res.status(201).json(termination);
    } catch (error) {
      res.status(400).json({ error: "Invalid termination data" });
    }
  });

  app.patch("/api/terminations/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const updateData = { ...req.body };
      
      // If approving, add approval info
      if (req.body.status === "Approved" && !req.body.approvedById) {
        updateData.approvedById = req.session.userId;
        updateData.approvedDate = new Date().toISOString().split('T')[0];
      }
      
      const termination = await storage.updateTermination(parseInt(req.params.id), updateData);
      if (!termination) {
        return res.status(404).json({ error: "Termination not found" });
      }
      
      // Update lease status if termination is completed
      if (termination.status === "Completed") {
        await storage.updateLease(termination.leaseId, { 
          status: "Terminated",
          moveOutDate: termination.effectiveDate
        });
      }
      
      res.json(termination);
    } catch (error) {
      res.status(400).json({ error: "Failed to update termination" });
    }
  });

  app.delete("/api/terminations/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      await storage.deleteTermination(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete termination" });
    }
  });

  // ========== TASKS ROUTES ==========
  app.get("/api/tasks", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let tasksList;
      if (req.query.propertyId) {
        tasksList = await storage.getTasksByProperty(parseInt(req.query.propertyId as string));
      } else if (req.query.assigneeId) {
        tasksList = await storage.getTasksByAssignee(parseInt(req.query.assigneeId as string));
      } else if (req.query.status) {
        tasksList = await storage.getTasksByStatus(req.query.status as string);
      } else {
        tasksList = await storage.getTasks();
      }
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          tasksList = tasksList.filter(t => t.propertyId && systemPropertyIds.includes(t.propertyId));
        } else {
          tasksList = [];
        }
      }
      
      res.json(tasksList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.get("/api/tasks/:id", requireAuth, async (req, res) => {
    try {
      const task = await storage.getTask(parseInt(req.params.id));
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertTaskSchema.parse({
        ...req.body,
        createdById: req.session.userId
      });
      const task = await storage.createTask(validatedData);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ error: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const updateData = { ...req.body };
      if (req.body.status === "Completed" && !req.body.completedDate) {
        updateData.completedDate = new Date().toISOString().split('T')[0];
      }
      const task = await storage.updateTask(parseInt(req.params.id), updateData);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      await storage.deleteTask(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // ========== PAYMENTS ROUTES ==========
  app.get("/api/payments", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let paymentsList;
      if (req.query.propertyId) {
        paymentsList = await storage.getPaymentsByProperty(parseInt(req.query.propertyId as string));
      } else if (req.query.tenantId) {
        paymentsList = await storage.getPaymentsByTenant(parseInt(req.query.tenantId as string));
      } else if (req.query.status) {
        paymentsList = await storage.getPaymentsByStatus(req.query.status as string);
      } else {
        paymentsList = await storage.getPayments();
      }
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          paymentsList = paymentsList.filter(p => p.propertyId && systemPropertyIds.includes(p.propertyId));
        } else {
          paymentsList = [];
        }
      }
      
      res.json(paymentsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  app.get("/api/payments/:id", requireAuth, async (req, res) => {
    try {
      const payment = await storage.getPayment(parseInt(req.params.id));
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payment" });
    }
  });

  app.post("/api/payments", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertPaymentSchema.parse({
        ...req.body,
        createdById: req.session.userId
      });
      const payment = await storage.createPayment(validatedData);
      res.status(201).json(payment);
    } catch (error) {
      res.status(400).json({ error: "Failed to create payment" });
    }
  });

  app.patch("/api/payments/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const updateData = { ...req.body };
      if (req.body.status === "Paid" && !req.body.paidDate) {
        updateData.paidDate = new Date().toISOString().split('T')[0];
        updateData.processedById = req.session.userId;
      }
      const payment = await storage.updatePayment(parseInt(req.params.id), updateData);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(400).json({ error: "Failed to update payment" });
    }
  });

  app.delete("/api/payments/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      await storage.deletePayment(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete payment" });
    }
  });

  // ========== EXPENSES ROUTES ==========
  app.get("/api/expenses", requireAuth, async (req, res) => {
    try {
      const role = req.session.userRole;
      const userId = req.session.userId;
      
      let expensesList;
      if (req.query.propertyId) {
        expensesList = await storage.getExpensesByProperty(parseInt(req.query.propertyId as string));
      } else if (req.query.vendorId) {
        expensesList = await storage.getExpensesByVendor(parseInt(req.query.vendorId as string));
      } else if (req.query.category) {
        expensesList = await storage.getExpensesByCategory(req.query.category as string);
      } else {
        expensesList = await storage.getExpenses();
      }
      
      // Filter by user's system for non-superadmins
      if (role !== "superadmin" && userId) {
        const systemUsers = await storage.getSystemUsersByUser(userId);
        if (systemUsers.length > 0) {
          const userSystemId = systemUsers[0].systemId;
          const properties = await storage.getProperties();
          const systemPropertyIds = properties
            .filter(p => p.systemId === userSystemId)
            .map(p => p.id);
          expensesList = expensesList.filter(e => e.propertyId && systemPropertyIds.includes(e.propertyId));
        } else {
          expensesList = [];
        }
      }
      
      res.json(expensesList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch expenses" });
    }
  });

  app.get("/api/expenses/:id", requireAuth, async (req, res) => {
    try {
      const expense = await storage.getExpense(parseInt(req.params.id));
      if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch expense" });
    }
  });

  app.post("/api/expenses", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const validatedData = insertExpenseSchema.parse({
        ...req.body,
        createdById: req.session.userId
      });
      const expense = await storage.createExpense(validatedData);
      res.status(201).json(expense);
    } catch (error) {
      res.status(400).json({ error: "Failed to create expense" });
    }
  });

  app.patch("/api/expenses/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const updateData = { ...req.body };
      if (req.body.paymentStatus === "Paid" && !req.body.approvedDate) {
        updateData.approvedById = req.session.userId;
        updateData.approvedDate = new Date().toISOString().split('T')[0];
      }
      const expense = await storage.updateExpense(parseInt(req.params.id), updateData);
      if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      res.status(400).json({ error: "Failed to update expense" });
    }
  });

  app.delete("/api/expenses/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      await storage.deleteExpense(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete expense" });
    }
  });

  // Documents (file uploads stored with metadata)
  app.get("/api/documents", requireAuth, async (req, res) => {
    try {
      const docs = await storage.getDocuments();
      const properties = await storage.getProperties();
      const users = await Promise.all(
        [...new Set(docs.map(d => d.uploadedById))].map(id => storage.getUser(id))
      );
      
      const enrichedDocs = docs.map(doc => {
        const property = properties.find(p => p.id === doc.propertyId);
        const user = users.find(u => u?.id === doc.uploadedById);
        return {
          ...doc,
          propertyName: property?.name || null,
          uploadedByName: user ? `${user.firstName} ${user.lastName}` : "Unknown",
        };
      });
      res.json(enrichedDocs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.post("/api/documents", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      const { name, type, category, size, propertyId, tenantId, unitId, assetId, parkingId, amenityId, vendorId, leaseId, url } = req.body;
      if (!name || !type || !size || !url) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      const doc = await storage.createDocument({
        name,
        type,
        category: category || "Other",
        size,
        propertyId: propertyId ? parseInt(propertyId) : null,
        tenantId: tenantId ? parseInt(tenantId) : null,
        unitId: unitId ? parseInt(unitId) : null,
        assetId: assetId ? parseInt(assetId) : null,
        parkingId: parkingId ? parseInt(parkingId) : null,
        amenityId: amenityId ? parseInt(amenityId) : null,
        vendorId: vendorId ? parseInt(vendorId) : null,
        leaseId: leaseId ? parseInt(leaseId) : null,
        url,
        uploadedById: req.session.userId!,
      });
      res.status(201).json(doc);
    } catch (error) {
      console.error("Document upload error:", error);
      res.status(500).json({ error: "Failed to create document" });
    }
  });

  app.delete("/api/documents/:id", requireRole("manager", "superadmin"), async (req, res) => {
    try {
      await storage.deleteDocument(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // ========== SUPERADMIN ROUTES ==========

  // Systems CRUD
  app.get("/api/superadmin/systems", requireRole("superadmin"), async (req, res) => {
    try {
      const systemsList = await storage.getSystems();
      res.json(systemsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch systems" });
    }
  });

  app.get("/api/superadmin/systems/:id", requireRole("superadmin"), async (req, res) => {
    try {
      const system = await storage.getSystem(parseInt(req.params.id));
      if (!system) {
        return res.status(404).json({ error: "System not found" });
      }
      res.json(system);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch system" });
    }
  });

  app.post("/api/superadmin/systems", requireRole("superadmin"), async (req, res) => {
    try {
      const { includeSampleData, ...systemData } = req.body;
      const validatedData = insertSystemSchema.parse({
        ...systemData,
        createdById: req.session.userId
      });
      const system = await storage.createSystem(validatedData);
      
      // Initialize all modules as enabled by default for new systems
      for (const moduleName of AvailableModules) {
        await storage.toggleSystemModule(system.id, moduleName, true);
      }
      
      // Sample data seeding is disabled - new systems should start empty
      // Demo data is only available in the designated demo system (ID 6)
      
      res.status(201).json(system);
    } catch (error) {
      console.error("Failed to create system:", error);
      res.status(400).json({ error: "Failed to create system" });
    }
  });

  app.patch("/api/superadmin/systems/:id", requireRole("superadmin"), async (req, res) => {
    try {
      const system = await storage.updateSystem(parseInt(req.params.id), req.body);
      if (!system) {
        return res.status(404).json({ error: "System not found" });
      }
      res.json(system);
    } catch (error) {
      res.status(400).json({ error: "Failed to update system" });
    }
  });

  app.delete("/api/superadmin/systems/:id", requireRole("superadmin"), async (req, res) => {
    try {
      await storage.deleteSystem(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete system" });
    }
  });

  // System Modules
  app.get("/api/superadmin/systems/:systemId/modules", requireRole("superadmin"), async (req, res) => {
    try {
      const modules = await storage.getSystemModules(parseInt(req.params.systemId));
      res.json(modules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch system modules" });
    }
  });

  app.post("/api/superadmin/systems/:systemId/modules/toggle", requireRole("superadmin"), async (req, res) => {
    try {
      const { moduleName, enabled } = req.body;
      const module = await storage.toggleSystemModule(
        parseInt(req.params.systemId),
        moduleName,
        enabled
      );
      res.json(module);
    } catch (error) {
      res.status(400).json({ error: "Failed to toggle module" });
    }
  });

  // Available modules list
  app.get("/api/superadmin/available-modules", requireRole("superadmin"), async (req, res) => {
    res.json(AvailableModules);
  });

  // Subscription Packages
  app.get("/api/superadmin/packages", requireRole("superadmin"), async (req, res) => {
    try {
      const packages = await storage.getSubscriptionPackages();
      res.json(packages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch subscription packages" });
    }
  });

  app.get("/api/superadmin/packages/:id", requireRole("superadmin"), async (req, res) => {
    try {
      const pkg = await storage.getSubscriptionPackage(parseInt(req.params.id));
      if (!pkg) {
        return res.status(404).json({ error: "Package not found" });
      }
      res.json(pkg);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch package" });
    }
  });

  app.post("/api/superadmin/packages", requireRole("superadmin"), async (req, res) => {
    try {
      const pkg = await storage.createSubscriptionPackage(req.body);
      res.status(201).json(pkg);
    } catch (error) {
      res.status(400).json({ error: "Failed to create package" });
    }
  });

  app.patch("/api/superadmin/packages/:id", requireRole("superadmin"), async (req, res) => {
    try {
      const pkg = await storage.updateSubscriptionPackage(parseInt(req.params.id), req.body);
      if (!pkg) {
        return res.status(404).json({ error: "Package not found" });
      }
      res.json(pkg);
    } catch (error) {
      res.status(400).json({ error: "Failed to update package" });
    }
  });

  app.delete("/api/superadmin/packages/:id", requireRole("superadmin"), async (req, res) => {
    try {
      await storage.deleteSubscriptionPackage(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete package" });
    }
  });

  // Waitlist Management (SuperAdmin)
  app.get("/api/superadmin/waitlist", requireRole("superadmin"), async (req, res) => {
    try {
      const entries = await storage.getWaitlistEntries();
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch waitlist entries" });
    }
  });

  app.patch("/api/superadmin/waitlist/:id", requireRole("superadmin"), async (req, res) => {
    try {
      const entry = await storage.updateWaitlistEntry(parseInt(req.params.id), req.body);
      if (!entry) {
        return res.status(404).json({ error: "Waitlist entry not found" });
      }
      res.json(entry);
    } catch (error) {
      res.status(400).json({ error: "Failed to update waitlist entry" });
    }
  });

  app.delete("/api/superadmin/waitlist/:id", requireRole("superadmin"), async (req, res) => {
    try {
      await storage.deleteWaitlistEntry(parseInt(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete waitlist entry" });
    }
  });

  // Create system from waitlist entry
  app.post("/api/superadmin/waitlist/:id/create-system", requireRole("superadmin"), async (req, res) => {
    try {
      const waitlistEntry = await storage.getWaitlistEntry(parseInt(req.params.id));
      if (!waitlistEntry) {
        return res.status(404).json({ error: "Waitlist entry not found" });
      }

      const { planType = "trial" } = req.body;
      
      // Create slug from company name
      const slug = waitlistEntry.companyOrWebsite
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .substring(0, 30);
      
      // Calculate trial end date (14 days from now)
      const trialEndsAt = planType === "trial" ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) : null;
      
      // Create the system with "- Trial" suffix for trial plans
      const systemName = planType === "trial" 
        ? `${waitlistEntry.companyOrWebsite} - Trial` 
        : waitlistEntry.companyOrWebsite;
      
      const system = await storage.createSystem({
        name: systemName,
        slug: slug + '-' + Date.now().toString(36),
        planType,
        status: "active",
        maxProperties: planType === "trial" ? 3 : 10,
        maxUnits: waitlistEntry.numberOfUnits,
        maxUsers: planType === "trial" ? 5 : 20,
        organizationName: waitlistEntry.companyOrWebsite,
        organizationEmail: waitlistEntry.email,
        organizationPhone: waitlistEntry.phone,
        trialEndsAt,
      });

      // Initialize all modules as enabled by default
      for (const moduleName of AvailableModules) {
        await storage.toggleSystemModule(system.id, moduleName, true);
      }

      // Parse full name into first and last name
      const nameParts = waitlistEntry.fullName.trim().split(/\s+/);
      const firstName = nameParts[0] || "Manager";
      const lastName = nameParts.slice(1).join(" ") || "";

      // Generate a secure temporary password
      const temporaryPassword = crypto.randomBytes(6).toString('base64').replace(/[+/=]/g, 'x').substring(0, 10) + "A1!";

      // Create the manager user with mustChangePassword flag
      const managerUser = await storage.createUser({
        email: waitlistEntry.email,
        password: temporaryPassword,
        firstName,
        lastName,
        phone: waitlistEntry.phone,
        role: "manager",
        status: "active",
        mustChangePassword: true,
      });

      // Link user to system
      await storage.createSystemUser({
        systemId: system.id,
        userId: managerUser.id,
        role: "manager",
      });

      // Send welcome email with temporary password
      const loginUrl = process.env.APP_BASE_URL ? `${process.env.APP_BASE_URL}/login` : "https://app.managator.com/login";
      await sendWelcomeEmail({
        toEmail: waitlistEntry.email,
        firstName,
        organizationName: waitlistEntry.companyOrWebsite,
        temporaryPassword,
        loginUrl,
      });

      // Update waitlist entry status to converted
      await storage.updateWaitlistEntry(waitlistEntry.id, {
        status: "converted",
        notes: `Converted to system ID: ${system.id} on ${new Date().toISOString()}`
      });

      res.status(201).json({ 
        system, 
        user: { id: managerUser.id, email: managerUser.email, firstName, lastName },
        message: "System created successfully from waitlist. Welcome email sent with login credentials." 
      });
    } catch (error) {
      console.error("Failed to create system from waitlist:", error);
      res.status(500).json({ error: "Failed to create system from waitlist" });
    }
  });

  // User Search and Management (for impersonation)
  app.get("/api/superadmin/users", requireRole("superadmin"), async (req, res) => {
    try {
      const { search } = req.query;
      let usersList;
      if (search && typeof search === 'string' && search.length > 0) {
        usersList = await storage.searchUsers(search);
      } else {
        usersList = await storage.getAllUsers();
      }
      
      // Get all systems and system_users for organization mapping
      const allSystems = await storage.getSystems();
      const systemsMap = new Map(allSystems.map(s => [s.id, s]));
      
      // Build user with organization info
      const usersWithOrg = await Promise.all(usersList.map(async ({ password, ...user }) => {
        const systemUsers = await storage.getSystemUsersByUser(user.id);
        const organizations = systemUsers
          .map(su => systemsMap.get(su.systemId))
          .filter(Boolean)
          .map(s => ({ id: s!.id, name: s!.name, organizationName: s!.organizationName }));
        
        return {
          ...user,
          organizations
        };
      }));
      
      res.json(usersWithOrg);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Impersonation routes
  app.post("/api/superadmin/impersonate", requireRole("superadmin"), async (req, res) => {
    try {
      const { targetUserId, reason } = req.body;
      
      if (!targetUserId || !reason) {
        return res.status(400).json({ error: "Target user ID and reason are required" });
      }
      
      const targetUser = await storage.getUser(targetUserId);
      if (!targetUser) {
        return res.status(404).json({ error: "Target user not found" });
      }
      
      // Prevent impersonating other superadmins
      if (targetUser.role === "superadmin") {
        return res.status(403).json({ error: "Cannot impersonate other superadmins" });
      }
      
      // Check if already impersonating someone
      const existingImpersonation = await storage.getActiveImpersonation(req.session.userId!);
      if (existingImpersonation) {
        return res.status(400).json({ error: "Already impersonating a user. Stop impersonation first." });
      }
      
      // Create impersonation log
      const impersonationLog = await storage.createImpersonationLog({
        superadminId: req.session.userId!,
        targetUserId,
        reason,
        ipAddress: req.ip || req.socket.remoteAddress || null
      });
      
      // Store original session info
      const originalUserId = req.session.userId;
      const originalUserRole = req.session.userRole;
      
      // Switch session to target user
      req.session.userId = targetUser.id;
      req.session.userRole = targetUser.role;
      (req.session as any).impersonating = true;
      (req.session as any).impersonatorId = originalUserId;
      (req.session as any).impersonatorRole = originalUserRole;
      (req.session as any).impersonationLogId = impersonationLog.id;
      
      res.json({
        success: true,
        message: `Now impersonating ${targetUser.firstName} ${targetUser.lastName}`,
        targetUser: {
          id: targetUser.id,
          email: targetUser.email,
          firstName: targetUser.firstName,
          lastName: targetUser.lastName,
          role: targetUser.role
        },
        impersonationLogId: impersonationLog.id
      });
    } catch (error) {
      console.error("Impersonation failed:", error);
      res.status(500).json({ error: "Failed to impersonate user" });
    }
  });

  app.post("/api/superadmin/stop-impersonation", requireAuth, async (req, res) => {
    try {
      const session = req.session as any;
      
      if (!session.impersonating) {
        return res.status(400).json({ error: "Not currently impersonating anyone" });
      }
      
      // End the impersonation log
      if (session.impersonationLogId) {
        await storage.endImpersonation(session.impersonationLogId);
      }
      
      // Restore original session
      req.session.userId = session.impersonatorId;
      req.session.userRole = session.impersonatorRole;
      delete session.impersonating;
      delete session.impersonatorId;
      delete session.impersonatorRole;
      delete session.impersonationLogId;
      
      res.json({ success: true, message: "Impersonation ended" });
    } catch (error) {
      console.error("Failed to stop impersonation:", error);
      res.status(500).json({ error: "Failed to stop impersonation" });
    }
  });

  // Check impersonation status
  app.get("/api/superadmin/impersonation-status", requireAuth, async (req, res) => {
    const session = req.session as any;
    res.json({
      isImpersonating: !!session.impersonating,
      impersonatorId: session.impersonatorId || null,
      impersonatorRole: session.impersonatorRole || null
    });
  });

  // Impersonation logs (audit trail)
  app.get("/api/superadmin/impersonation-logs", requireRole("superadmin"), async (req, res) => {
    try {
      const logs = await storage.getImpersonationLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch impersonation logs" });
    }
  });

  // SuperAdmin - User Management (Create users linked to systems)
  app.post("/api/superadmin/create-user", requireRole("superadmin"), async (req, res) => {
    try {
      const { systemId, email, firstName, lastName, role, password } = req.body;
      
      if (!systemId || !email || !firstName || !lastName || !role || !password) {
        return res.status(400).json({ error: "All fields are required" });
      }
      
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "User with this email already exists" });
      }
      
      const user = await storage.createUser({
        email,
        firstName,
        lastName,
        role,
        password
      });
      
      await storage.createSystemUser({
        systemId,
        userId: user.id,
        role
      });
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ success: true, user: userWithoutPassword });
    } catch (error) {
      console.error("Failed to create user:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.post("/api/superadmin/invite-user", requireRole("superadmin"), async (req, res) => {
    try {
      const { systemId, email, role, sendEmail } = req.body;
      
      if (!systemId || !email || !role) {
        return res.status(400).json({ error: "System ID, email, and role are required" });
      }
      
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "User with this email already exists" });
      }
      
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      
      const inviteToken = await storage.createInviteToken({
        systemId,
        email,
        role,
        token,
        expiresAt,
        createdById: req.session.userId!
      });
      
      // Get the base URL for the invite link
      const protocol = req.headers['x-forwarded-proto'] || 'https';
      const host = req.headers.host || 'localhost:5000';
      const fullInviteUrl = `${protocol}://${host}/invite/${token}`;
      
      let emailSent = false;
      
      if (sendEmail) {
        // Get system and inviter information for the email
        const system = await storage.getSystem(systemId);
        const inviter = await storage.getUser(req.session.userId!);
        
        const organizationName = system?.organizationName || system?.name || 'Your Organization';
        const inviterName = inviter ? `${inviter.firstName} ${inviter.lastName}` : undefined;
        
        emailSent = await sendInviteEmail({
          toEmail: email,
          inviteUrl: fullInviteUrl,
          organizationName,
          inviterName,
          role
        });
      }
      
      res.json({ 
        success: true, 
        inviteToken, 
        inviteUrl: `/invite/${token}`,
        fullInviteUrl,
        emailSent 
      });
    } catch (error) {
      console.error("Failed to create invite:", error);
      res.status(500).json({ error: "Failed to create invite" });
    }
  });

  app.get("/api/superadmin/system-users/:systemId", requireRole("superadmin"), async (req, res) => {
    try {
      const systemId = parseInt(req.params.systemId);
      const systemUsersList = await storage.getSystemUsers(systemId);
      
      const usersWithDetails = await Promise.all(
        systemUsersList.map(async (su) => {
          const user = await storage.getUser(su.userId);
          return {
            ...su,
            user: user ? { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role } : null
          };
        })
      );
      
      res.json(usersWithDetails);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch system users" });
    }
  });

  // Invite verification and acceptance (public endpoint)
  app.get("/api/invite/:token", async (req, res) => {
    try {
      const { token } = req.params;
      const inviteToken = await storage.getInviteToken(token);
      
      if (!inviteToken) {
        return res.status(404).json({ error: "Invalid invite token" });
      }
      
      if (inviteToken.usedAt) {
        return res.status(400).json({ error: "Invite token has already been used" });
      }
      
      if (new Date() > inviteToken.expiresAt) {
        return res.status(400).json({ error: "Invite token has expired" });
      }
      
      res.json({ 
        valid: true, 
        email: inviteToken.email, 
        role: inviteToken.role,
        systemId: inviteToken.systemId
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to verify invite token" });
    }
  });

  app.post("/api/invite/:token/accept", async (req, res) => {
    try {
      const { token } = req.params;
      const { firstName, lastName, password } = req.body;
      
      if (!firstName || !lastName || !password) {
        return res.status(400).json({ error: "First name, last name, and password are required" });
      }
      
      const inviteToken = await storage.getInviteToken(token);
      
      if (!inviteToken) {
        return res.status(404).json({ error: "Invalid invite token" });
      }
      
      if (inviteToken.usedAt) {
        return res.status(400).json({ error: "Invite token has already been used" });
      }
      
      if (new Date() > inviteToken.expiresAt) {
        return res.status(400).json({ error: "Invite token has expired" });
      }
      
      const user = await storage.createUser({
        email: inviteToken.email,
        firstName,
        lastName,
        role: inviteToken.role,
        password
      });
      
      await storage.createSystemUser({
        systemId: inviteToken.systemId,
        userId: user.id,
        role: inviteToken.role
      });
      
      await storage.useInviteToken(token);
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ success: true, user: userWithoutPassword });
    } catch (error) {
      console.error("Failed to accept invite:", error);
      res.status(500).json({ error: "Failed to accept invite" });
    }
  });

  // ============ MESSAGING API ============
  
  // Get user's conversations
  app.get("/api/messages/conversations", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const convos = await storage.getConversations(userId);
      
      const convosWithDetails = await Promise.all(
        convos.map(async (conv) => {
          const participants = await storage.getConversationParticipants(conv.id);
          const participantUsers = await Promise.all(
            participants.map(async (p) => {
              const user = await storage.getUser(p.userId);
              return user ? { id: user.id, firstName: user.firstName, lastName: user.lastName, role: user.role } : null;
            })
          );
          const msgs = await storage.getMessages(conv.id);
          const lastMessage = msgs.length > 0 ? msgs[msgs.length - 1] : null;
          const unreadCount = participants.find(p => p.userId === userId)?.lastReadAt
            ? msgs.filter(m => m.createdAt && m.createdAt > (participants.find(p => p.userId === userId)?.lastReadAt || new Date(0))).length
            : msgs.length;
          
          return {
            ...conv,
            participants: participantUsers.filter(Boolean),
            lastMessage,
            unreadCount
          };
        })
      );
      
      res.json(convosWithDetails);
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Get messages in a conversation
  app.get("/api/messages/conversations/:id", requireAuth, async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const userId = req.session.userId!;
      
      const isParticipant = await storage.isUserInConversation(conversationId, userId);
      if (!isParticipant) {
        return res.status(403).json({ error: "You are not a participant in this conversation" });
      }
      
      const conversation = await storage.getConversation(conversationId);
      const messages = await storage.getMessages(conversationId);
      const participants = await storage.getConversationParticipants(conversationId);
      
      const messagesWithSender = await Promise.all(
        messages.map(async (msg) => {
          const sender = await storage.getUser(msg.senderId);
          return {
            ...msg,
            sender: sender ? { id: sender.id, firstName: sender.firstName, lastName: sender.lastName, role: sender.role } : null
          };
        })
      );
      
      const participantUsers = await Promise.all(
        participants.map(async (p) => {
          const user = await storage.getUser(p.userId);
          return user ? { id: user.id, firstName: user.firstName, lastName: user.lastName, role: user.role } : null;
        })
      );
      
      await storage.updateLastRead(conversationId, userId);
      
      res.json({
        ...conversation,
        messages: messagesWithSender,
        participants: participantUsers.filter(Boolean)
      });
    } catch (error) {
      console.error("Failed to fetch conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  // Start a new conversation
  app.post("/api/messages/conversations", requireAuth, async (req, res) => {
    try {
      const { recipientId, subject, content, maintenanceRequestId } = req.body;
      const senderId = req.session.userId!;
      const senderUser = await storage.getUser(senderId);
      const recipientUser = await storage.getUser(recipientId);
      
      if (!recipientUser || !senderUser) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Access control for messaging
      const senderRole = senderUser.role;
      const recipientRole = recipientUser.role;
      
      // Tenants can only message managers
      if (senderRole === 'tenant' && recipientRole !== 'manager' && recipientRole !== 'superadmin') {
        return res.status(403).json({ error: "Tenants can only message managers" });
      }
      
      // Vendors can only message managers or tenants linked to their work orders
      if (senderRole === 'vendor') {
        if (recipientRole !== 'manager' && recipientRole !== 'superadmin') {
          if (recipientRole === 'tenant') {
            if (!maintenanceRequestId) {
              return res.status(403).json({ error: "Vendors must specify a maintenance request to message tenants" });
            }
            const maintenanceRequest = await storage.getMaintenanceRequest(maintenanceRequestId);
            if (!maintenanceRequest || maintenanceRequest.vendorId !== senderId) {
              return res.status(403).json({ error: "Vendor can only message tenants linked to their assigned work orders" });
            }
          } else {
            return res.status(403).json({ error: "Vendors can only message managers or tenants linked to their work orders" });
          }
        }
      }
      
      const conversation = await storage.createConversation({
        subject: subject || null,
        maintenanceRequestId: maintenanceRequestId || null
      });
      
      await storage.addConversationParticipant({ conversationId: conversation.id, userId: senderId });
      await storage.addConversationParticipant({ conversationId: conversation.id, userId: recipientId });
      
      if (content) {
        const message = await storage.createMessage({
          conversationId: conversation.id,
          senderId,
          content
        });
        
        // Queue email notification for recipient
        try {
          const prefs = await storage.getUserNotificationPreferences(recipientId);
          const frequency = prefs?.messageEmailFrequency || 'digest';
          
          if (frequency !== 'disabled') {
            await storage.createPendingMessageNotification({
              recipientId,
              messageId: message.id,
              conversationId: conversation.id,
              senderId
            });
          }
        } catch (notifError) {
          console.error("Failed to queue message notification:", notifError);
        }
      }
      
      res.json(conversation);
    } catch (error) {
      console.error("Failed to create conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  // Send a message
  app.post("/api/messages/conversations/:id/messages", requireAuth, async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const { content } = req.body;
      const senderId = req.session.userId!;
      
      if (!content) {
        return res.status(400).json({ error: "Message content is required" });
      }
      
      const isParticipant = await storage.isUserInConversation(conversationId, senderId);
      if (!isParticipant) {
        return res.status(403).json({ error: "You are not a participant in this conversation" });
      }
      
      const message = await storage.createMessage({
        conversationId,
        senderId,
        content
      });
      
      const sender = await storage.getUser(senderId);
      
      // Queue email notifications for other participants
      try {
        const participants = await storage.getConversationParticipants(conversationId);
        for (const participant of participants) {
          if (participant.userId !== senderId) {
            // Check recipient's notification preferences
            const prefs = await storage.getUserNotificationPreferences(participant.userId);
            const frequency = prefs?.messageEmailFrequency || 'digest';
            
            if (frequency !== 'disabled') {
              await storage.createPendingMessageNotification({
                recipientId: participant.userId,
                messageId: message.id,
                conversationId,
                senderId
              });
            }
          }
        }
      } catch (notifError) {
        console.error("Failed to queue message notifications:", notifError);
        // Don't fail the message send if notification queueing fails
      }
      
      res.json({
        ...message,
        sender: sender ? { id: sender.id, firstName: sender.firstName, lastName: sender.lastName, role: sender.role } : null
      });
    } catch (error) {
      console.error("Failed to send message:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // User Notification Preferences
  app.get("/api/notification-preferences", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      let prefs = await storage.getUserNotificationPreferences(userId);
      
      // Return defaults if no preferences exist
      if (!prefs) {
        prefs = {
          id: 0,
          userId,
          messageEmailFrequency: 'digest',
          digestIntervalMinutes: 30,
          maintenanceEmails: true,
          paymentEmails: true,
          announcementEmails: true,
          leaseEmails: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
      
      res.json(prefs);
    } catch (error) {
      console.error("Failed to get notification preferences:", error);
      res.status(500).json({ error: "Failed to get notification preferences" });
    }
  });

  app.put("/api/notification-preferences", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const { messageEmailFrequency, digestIntervalMinutes, maintenanceEmails, paymentEmails, announcementEmails, leaseEmails } = req.body;
      
      const prefs = await storage.createOrUpdateUserNotificationPreferences(userId, {
        messageEmailFrequency,
        digestIntervalMinutes,
        maintenanceEmails,
        paymentEmails,
        announcementEmails,
        leaseEmails
      });
      
      res.json(prefs);
    } catch (error) {
      console.error("Failed to update notification preferences:", error);
      res.status(500).json({ error: "Failed to update notification preferences" });
    }
  });

  // Get messageable users based on role
  // Rules:
  // - Managers/superadmins can message any vendor or tenant (not other managers)
  // - Tenants can only message their property manager
  // - Vendors can only message managers and tenants assigned to their maintenance requests
  app.get("/api/messages/available-recipients", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      let recipients: Array<{ id: number; email: string; firstName: string; lastName: string; role: string }> = [];
      
      if (user.role === 'manager' || user.role === 'superadmin') {
        // Managers can message tenants, vendors, and other managers within their system
        const allUsers = await storage.getAllUsers();
        recipients = allUsers
          .filter(u => {
            if (u.id === userId) return false;
            if (!(u.role === 'tenant' || u.role === 'vendor' || u.role === 'manager')) return false;
            // For non-superadmins, only show users from the same system
            if (user.role === 'manager' && user.systemId && u.systemId !== user.systemId) return false;
            return true;
          })
          .map(({ password, ...u }) => u);
      } else if (user.role === 'tenant') {
        // Tenants can only message the manager of their property
        const tenant = await storage.getTenantByUserId(userId);
        if (tenant && tenant.property) {
          // Find property by name to get managerId
          const properties = await storage.getProperties();
          const property = properties.find(p => p.name === tenant.property);
          
          if (property?.managerId) {
            const manager = await storage.getUser(property.managerId);
            if (manager) {
              const { password, ...managerWithoutPassword } = manager;
              recipients = [managerWithoutPassword];
            }
          }
        }
        // No fallback - if tenant has no assigned property/manager, they can't message anyone
      } else if (user.role === 'vendor') {
        // Vendors can message managers and tenants from their assigned maintenance requests
        const managers = await storage.getUsersByRole('manager');
        
        // Get vendor record for this user
        const vendors = await storage.getVendors();
        const vendor = vendors.find(v => v.userId === userId);
        
        let assignedTenantUserIds: number[] = [];
        if (vendor) {
          // Get maintenance requests assigned to this vendor
          const maintenanceRequests = await storage.getMaintenanceRequests();
          const assignedRequests = maintenanceRequests.filter(m => m.assignedVendorId === vendor.id);
          
          // Get the requestedById (user who submitted the request - should be a tenant)
          assignedTenantUserIds = assignedRequests
            .map(m => m.requestedById)
            .filter((id): id is number => id != null);
        }
        
        // Get unique tenant users from assigned requests
        const allUsers = await storage.getAllUsers();
        const assignedTenants = allUsers.filter(u => 
          u.role === 'tenant' && assignedTenantUserIds.includes(u.id)
        );
        
        recipients = [...managers, ...assignedTenants].map(({ password, ...u }) => u);
      }
      
      // Remove duplicates by id
      const uniqueRecipients = recipients.filter((r, index, self) => 
        index === self.findIndex(t => t.id === r.id)
      );
      
      res.json(uniqueRecipients);
    } catch (error) {
      console.error("Failed to fetch available recipients:", error);
      res.status(500).json({ error: "Failed to fetch available recipients" });
    }
  });

  return httpServer;
}
