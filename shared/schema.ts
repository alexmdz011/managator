import { sql } from "drizzle-orm";
import { pgTable, text, integer, boolean, timestamp, primaryKey } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User Roles Enum
export const UserRole = {
  SUPERADMIN: "superadmin",
  MANAGER: "manager",
  OWNER: "owner",
  VENDOR: "vendor",
  TENANT: "tenant",
} as const;

export type UserRoleType = typeof UserRole[keyof typeof UserRole];

// Users table
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  role: text("role").notNull().default("tenant"),
  status: text("status").notNull().default("active"),
  avatarUrl: text("avatar_url"),
  mustChangePassword: boolean("must_change_password").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Properties table
export const properties = pgTable("properties", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  systemId: integer("system_id"),
  name: text("name").notNull(),
  type: text("type").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip").notNull(),
  country: text("country").notNull(),
  status: text("status").notNull().default("Active"),
  internalCode: text("internal_code"),
  manager: text("manager"),
  managerId: integer("manager_id").references(() => users.id),
  ownerId: integer("owner_id").references(() => users.id),
  yearBuilt: text("year_built"),
  units: integer("units").default(0),
  notes: text("notes"),
  rentDueDay: text("rent_due_day").default("1st"),
  lateFeeRule: text("late_fee_rule"),
  allowOnlinePayments: boolean("allow_online_payments").default(false),
  allowMaintenanceRequests: boolean("allow_maintenance_requests").default(false),
  featuredImage: text("featured_image"),
  images: text("images").array(),
  occupancy: integer("occupancy").default(0),
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  occupancy: true,
});

export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof properties.$inferSelect;

// Units table
export const units = pgTable("units", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  number: text("number").notNull(),
  status: text("status").notNull().default("Vacant"),
  type: text("type"),
  sqft: integer("sqft"),
  floor: text("floor"),
  notes: text("notes"),
  rent: integer("rent"),
  rentDueDay: text("rent_due_day").default("1st"),
  tenant: text("tenant"),
  tenantId: integer("tenant_id").references(() => users.id),
  featuredImage: text("featured_image"),
  images: text("images").array(),
});

export const insertUnitSchema = createInsertSchema(units).omit({
  id: true,
});

export type InsertUnit = z.infer<typeof insertUnitSchema>;
export type Unit = typeof units.$inferSelect;

// Tenants table (for tenant profiles/lease info)
export const tenants = pgTable("tenants", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  systemId: integer("system_id"),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  property: text("property").notNull(),
  unit: text("unit").notNull(),
  leaseStart: text("lease_start").notNull(),
  leaseEnd: text("lease_end").notNull(),
  status: text("status").notNull().default("Active"),
  balance: integer("balance").default(0),
});

export const insertTenantSchema = createInsertSchema(tenants).omit({
  id: true,
});

export type InsertTenant = z.infer<typeof insertTenantSchema>;
export type Tenant = typeof tenants.$inferSelect;

// Prospects table - potential tenants who have applied or shown interest
export const prospects = pgTable("prospects", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  systemId: integer("system_id"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  propertyId: integer("property_id").references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  source: text("source").default("Manual"), // Manual, Website, Referral, Walk-in
  status: text("status").notNull().default("New"), // New, Contacted, Showing Scheduled, Application Submitted, Approved, Rejected
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProspectSchema = createInsertSchema(prospects).omit({
  id: true,
  createdAt: true,
});

export type InsertProspect = z.infer<typeof insertProspectSchema>;
export type Prospect = typeof prospects.$inferSelect;

// Vendors table
export const vendors = pgTable("vendors", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  systemId: integer("system_id"),
  userId: integer("user_id").references(() => users.id),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name"),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  serviceTypes: text("service_types").array(),
  hourlyRate: integer("hourly_rate"),
  isInternal: boolean("is_internal").default(false),
  status: text("status").notNull().default("Active"),
  notes: text("notes"),
});

export const insertVendorSchema = createInsertSchema(vendors).omit({
  id: true,
});

export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendors.$inferSelect;

// Maintenance Requests table
export const maintenanceRequests = pgTable("maintenance_requests", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  requestId: text("request_id").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  property: text("property").notNull(),
  propertyId: integer("property_id").references(() => properties.id),
  unit: text("unit").notNull(),
  unitId: integer("unit_id").references(() => units.id),
  priority: text("priority").notNull().default("Medium"),
  status: text("status").notNull().default("New"),
  requestedBy: text("requested_by").notNull(),
  requestedById: integer("requested_by_id").references(() => users.id),
  assignedVendorId: integer("assigned_vendor_id").references(() => vendors.id),
  scheduledDate: text("scheduled_date"),
  assignmentNotes: text("assignment_notes"),
  date: text("date").notNull(),
  completedDate: text("completed_date"),
  cost: integer("cost"),
});

export const insertMaintenanceRequestSchema = createInsertSchema(maintenanceRequests).omit({
  id: true,
});

export type InsertMaintenanceRequest = z.infer<typeof insertMaintenanceRequestSchema>;
export type MaintenanceRequest = typeof maintenanceRequests.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  managedProperties: many(properties, { relationName: "managedProperties" }),
  ownedProperties: many(properties, { relationName: "ownedProperties" }),
}));

export const propertiesRelations = relations(properties, ({ one, many }) => ({
  manager: one(users, {
    fields: [properties.managerId],
    references: [users.id],
    relationName: "managedProperties",
  }),
  owner: one(users, {
    fields: [properties.ownerId],
    references: [users.id],
    relationName: "ownedProperties",
  }),
  units: many(units),
}));

export const unitsRelations = relations(units, ({ one }) => ({
  property: one(properties, {
    fields: [units.propertyId],
    references: [properties.id],
  }),
  tenantUser: one(users, {
    fields: [units.tenantId],
    references: [users.id],
  }),
}));

export const vendorsRelations = relations(vendors, ({ one, many }) => ({
  user: one(users, {
    fields: [vendors.userId],
    references: [users.id],
  }),
  maintenanceRequests: many(maintenanceRequests),
}));

export const maintenanceRequestsRelations = relations(maintenanceRequests, ({ one }) => ({
  property: one(properties, {
    fields: [maintenanceRequests.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [maintenanceRequests.unitId],
    references: [units.id],
  }),
  requestedByUser: one(users, {
    fields: [maintenanceRequests.requestedById],
    references: [users.id],
  }),
  assignedVendor: one(vendors, {
    fields: [maintenanceRequests.assignedVendorId],
    references: [vendors.id],
  }),
}));

// Password Reset Tokens table
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id),
  code: text("code").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  used: boolean("used").default(false),
});

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
});

export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

// Amenities table
export const amenities = pgTable("amenities", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  name: text("name").notNull(),
  requiresBooking: boolean("requires_booking").default(false),
  isPaid: boolean("is_paid").default(false),
  location: text("location"),
  openHours: text("open_hours"),
  rules: text("rules"),
  notes: text("notes"),
  status: text("status").notNull().default("active"),
  showInTenantPortal: boolean("show_in_tenant_portal").default(true),
});

export const insertAmenitySchema = createInsertSchema(amenities).omit({
  id: true,
});

export type InsertAmenity = z.infer<typeof insertAmenitySchema>;
export type Amenity = typeof amenities.$inferSelect;

// Parking Spaces table
export const parkingSpaces = pgTable("parking_spaces", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  label: text("label").notNull(),
  type: text("type"),
  hasEvCharger: boolean("has_ev_charger").default(false),
  status: text("status").notNull().default("available"),
  assignedTenantId: integer("assigned_tenant_id").references(() => users.id),
  notes: text("notes"),
});

export const insertParkingSpaceSchema = createInsertSchema(parkingSpaces).omit({
  id: true,
});

export type InsertParkingSpace = z.infer<typeof insertParkingSpaceSchema>;
export type ParkingSpace = typeof parkingSpaces.$inferSelect;

// Storage Units table
export const storageUnits = pgTable("storage_units", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  label: text("label").notNull(),
  size: text("size").notNull().default("medium"), // small, medium, large
  monthlyRate: integer("monthly_rate").default(0), // stored in cents
  status: text("status").notNull().default("available"), // available, assigned, inactive
  assignedTenantId: integer("assigned_tenant_id").references(() => users.id),
  notes: text("notes"),
});

export const insertStorageUnitSchema = createInsertSchema(storageUnits).omit({
  id: true,
});

export type InsertStorageUnit = z.infer<typeof insertStorageUnitSchema>;
export type StorageUnit = typeof storageUnits.$inferSelect;

// Lease Resources table (links parking/storage to leases)
export const leaseResources = pgTable("lease_resources", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  leaseId: integer("lease_id").notNull().references(() => leases.id, { onDelete: "cascade" }),
  resourceType: text("resource_type").notNull(), // 'parking' or 'storage'
  resourceId: integer("resource_id").notNull(), // parking_space.id or storage_unit.id
  monthlyAmount: integer("monthly_amount").default(0), // stored in cents
});

export const insertLeaseResourceSchema = createInsertSchema(leaseResources).omit({
  id: true,
});

export type InsertLeaseResource = z.infer<typeof insertLeaseResourceSchema>;
export type LeaseResource = typeof leaseResources.$inferSelect;

// Amenities relations
export const amenitiesRelations = relations(amenities, ({ one }) => ({
  property: one(properties, {
    fields: [amenities.propertyId],
    references: [properties.id],
  }),
}));

// Parking spaces relations
export const parkingSpacesRelations = relations(parkingSpaces, ({ one }) => ({
  property: one(properties, {
    fields: [parkingSpaces.propertyId],
    references: [properties.id],
  }),
  assignedTenant: one(users, {
    fields: [parkingSpaces.assignedTenantId],
    references: [users.id],
  }),
}));

// Storage units relations
export const storageUnitsRelations = relations(storageUnits, ({ one }) => ({
  property: one(properties, {
    fields: [storageUnits.propertyId],
    references: [properties.id],
  }),
  assignedTenant: one(users, {
    fields: [storageUnits.assignedTenantId],
    references: [users.id],
  }),
}));

// Lease resources relations
export const leaseResourcesRelations = relations(leaseResources, ({ one }) => ({
  lease: one(leases, {
    fields: [leaseResources.leaseId],
    references: [leases.id],
  }),
}));

// Assets table
export const assets = pgTable("assets", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  category: text("category"),
  serialNumber: text("serial_number"),
  model: text("model"),
  manufacturer: text("manufacturer"),
  condition: text("condition").default("Good"),
  status: text("status").notNull().default("Active"),
  purchaseDate: text("purchase_date"),
  purchaseCost: integer("purchase_cost"),
  warrantyExpiry: text("warranty_expiry"),
  notes: text("notes"),
});

export const insertAssetSchema = createInsertSchema(assets).omit({
  id: true,
});

export type InsertAsset = z.infer<typeof insertAssetSchema>;
export type Asset = typeof assets.$inferSelect;

// Asset Maintenance History table
export const assetMaintenanceHistory = pgTable("asset_maintenance_history", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  assetId: integer("asset_id").notNull().references(() => assets.id),
  maintenanceRequestId: integer("maintenance_request_id").references(() => maintenanceRequests.id),
  performedByVendorId: integer("performed_by_vendor_id").references(() => vendors.id),
  description: text("description").notNull(),
  cost: integer("cost"),
  date: text("date").notNull(),
  notes: text("notes"),
});

export const insertAssetMaintenanceHistorySchema = createInsertSchema(assetMaintenanceHistory).omit({
  id: true,
});

export type InsertAssetMaintenanceHistory = z.infer<typeof insertAssetMaintenanceHistorySchema>;
export type AssetMaintenanceHistory = typeof assetMaintenanceHistory.$inferSelect;

// Assets relations
export const assetsRelations = relations(assets, ({ one, many }) => ({
  property: one(properties, {
    fields: [assets.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [assets.unitId],
    references: [units.id],
  }),
  maintenanceHistory: many(assetMaintenanceHistory),
}));

// Asset maintenance history relations
export const assetMaintenanceHistoryRelations = relations(assetMaintenanceHistory, ({ one }) => ({
  asset: one(assets, {
    fields: [assetMaintenanceHistory.assetId],
    references: [assets.id],
  }),
  maintenanceRequest: one(maintenanceRequests, {
    fields: [assetMaintenanceHistory.maintenanceRequestId],
    references: [maintenanceRequests.id],
  }),
  performedByVendor: one(vendors, {
    fields: [assetMaintenanceHistory.performedByVendorId],
    references: [vendors.id],
  }),
}));

// Announcements table
export const announcements = pgTable("announcements", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  targetType: text("target_type").notNull().default("all"), // all, property, floor
  propertyId: integer("property_id").references(() => properties.id),
  floor: text("floor"), // specific floor targeting
  startDate: text("start_date").notNull(),
  startTime: text("start_time").notNull(),
  endDate: text("end_date"),
  endTime: text("end_time"),
  isRecurring: boolean("is_recurring").default(false),
  recurrenceDays: text("recurrence_days").array(), // ["monday", "wednesday", "friday"]
  status: text("status").notNull().default("draft"), // draft, active, archived
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  systemId: integer("system_id").references(() => systems.id),
});

export const insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
  createdAt: true,
});

export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type Announcement = typeof announcements.$inferSelect;

// Announcements relations
export const announcementsRelations = relations(announcements, ({ one }) => ({
  property: one(properties, {
    fields: [announcements.propertyId],
    references: [properties.id],
  }),
  createdBy: one(users, {
    fields: [announcements.createdById],
    references: [users.id],
  }),
}));

// Inspections table
export const inspections = pgTable("inspections", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  type: text("type").notNull(), // Move-in, Routine, Move-out, custom types
  date: text("date").notNull(),
  time: text("time"),
  status: text("status").notNull().default("Scheduled"), // Scheduled, In progress, Completed
  assignedToId: integer("assigned_to_id").references(() => users.id),
  overallNotes: text("overall_notes"),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertInspectionSchema = createInsertSchema(inspections).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export type InsertInspection = z.infer<typeof insertInspectionSchema>;
export type Inspection = typeof inspections.$inferSelect;

// Inspection Items (checklist)
export const inspectionItems = pgTable("inspection_items", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  inspectionId: integer("inspection_id").notNull().references(() => inspections.id),
  area: text("area").notNull(), // Kitchen, Bath, Living, Bedroom, Entry, Balcony
  status: text("status").notNull().default("Pending"), // Pending, OK, Needs Attention
  notes: text("notes"),
});

export const insertInspectionItemSchema = createInsertSchema(inspectionItems).omit({
  id: true,
});

export type InsertInspectionItem = z.infer<typeof insertInspectionItemSchema>;
export type InspectionItem = typeof inspectionItems.$inferSelect;

// Inspection Photos
export const inspectionPhotos = pgTable("inspection_photos", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  inspectionId: integer("inspection_id").notNull().references(() => inspections.id),
  itemId: integer("item_id").references(() => inspectionItems.id),
  url: text("url").notNull(),
  caption: text("caption"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertInspectionPhotoSchema = createInsertSchema(inspectionPhotos).omit({
  id: true,
  createdAt: true,
});

export type InsertInspectionPhoto = z.infer<typeof insertInspectionPhotoSchema>;
export type InspectionPhoto = typeof inspectionPhotos.$inferSelect;

// Inspections relations
export const inspectionsRelations = relations(inspections, ({ one, many }) => ({
  property: one(properties, {
    fields: [inspections.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [inspections.unitId],
    references: [units.id],
  }),
  assignedTo: one(users, {
    fields: [inspections.assignedToId],
    references: [users.id],
  }),
  createdBy: one(users, {
    fields: [inspections.createdById],
    references: [users.id],
  }),
  items: many(inspectionItems),
  photos: many(inspectionPhotos),
}));

export const inspectionItemsRelations = relations(inspectionItems, ({ one, many }) => ({
  inspection: one(inspections, {
    fields: [inspectionItems.inspectionId],
    references: [inspections.id],
  }),
  photos: many(inspectionPhotos),
}));

export const inspectionPhotosRelations = relations(inspectionPhotos, ({ one }) => ({
  inspection: one(inspections, {
    fields: [inspectionPhotos.inspectionId],
    references: [inspections.id],
  }),
  item: one(inspectionItems, {
    fields: [inspectionPhotos.itemId],
    references: [inspectionItems.id],
  }),
}));

// Violations table
export const violations = pgTable("violations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  tenantId: integer("tenant_id").references(() => tenants.id),
  title: text("title").notNull(),
  description: text("description"),
  dateIssued: text("date_issued").notNull(),
  status: text("status").notNull().default("Open"), // Open, Resolved
  attachments: text("attachments").array(),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertViolationSchema = createInsertSchema(violations).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
});

export type InsertViolation = z.infer<typeof insertViolationSchema>;
export type Violation = typeof violations.$inferSelect;

export const violationsRelations = relations(violations, ({ one }) => ({
  property: one(properties, {
    fields: [violations.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [violations.unitId],
    references: [units.id],
  }),
  tenant: one(tenants, {
    fields: [violations.tenantId],
    references: [tenants.id],
  }),
  createdBy: one(users, {
    fields: [violations.createdById],
    references: [users.id],
  }),
}));

// Complaints table
export const complaints = pgTable("complaints", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  category: text("category").notNull(), // Noise, Neighbor, Maintenance, Billing, Other
  description: text("description").notNull(),
  priority: text("priority").notNull().default("Normal"), // Low, Normal, High
  status: text("status").notNull().default("New"), // New, In Progress, Resolved
  internalNotes: text("internal_notes"),
  attachments: text("attachments").array(),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertComplaintSchema = createInsertSchema(complaints).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
});

export type InsertComplaint = z.infer<typeof insertComplaintSchema>;
export type Complaint = typeof complaints.$inferSelect;

export const complaintsRelations = relations(complaints, ({ one }) => ({
  tenant: one(tenants, {
    fields: [complaints.tenantId],
    references: [tenants.id],
  }),
  property: one(properties, {
    fields: [complaints.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [complaints.unitId],
    references: [units.id],
  }),
  createdBy: one(users, {
    fields: [complaints.createdById],
    references: [users.id],
  }),
}));

// Application Forms table
export const applicationForms = pgTable("application_forms", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  description: text("description"),
  propertyId: integer("property_id").references(() => properties.id),
  isPublished: boolean("is_published").notNull().default(false),
  shareToken: text("share_token").notNull(),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertApplicationFormSchema = createInsertSchema(applicationForms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertApplicationForm = z.infer<typeof insertApplicationFormSchema>;
export type ApplicationForm = typeof applicationForms.$inferSelect;

// Application Form Fields table
export const applicationFormFields = pgTable("application_form_fields", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  formId: integer("form_id").notNull().references(() => applicationForms.id, { onDelete: 'cascade' }),
  label: text("label").notNull(),
  fieldType: text("field_type").notNull(),
  isRequired: boolean("is_required").notNull().default(false),
  options: text("options").array(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertApplicationFormFieldSchema = createInsertSchema(applicationFormFields).omit({
  id: true,
});

export type InsertApplicationFormField = z.infer<typeof insertApplicationFormFieldSchema>;
export type ApplicationFormField = typeof applicationFormFields.$inferSelect;

// Applications table
export const applications = pgTable("applications", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  formId: integer("form_id").notNull().references(() => applicationForms.id),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  applicantName: text("applicant_name").notNull(),
  applicantEmail: text("applicant_email").notNull(),
  applicantPhone: text("applicant_phone"),
  status: text("status").notNull().default("New"),
  responses: text("responses").notNull(),
  files: text("files").array(),
  convertedTenantId: integer("converted_tenant_id").references(() => tenants.id),
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedById: integer("reviewed_by_id").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  aiScore: integer("ai_score"),
  aiCategory: text("ai_category"),
  aiFlags: text("ai_flags").array(),
  aiRecommendation: text("ai_recommendation"),
  aiAnalyzedAt: timestamp("ai_analyzed_at"),
});

export const insertApplicationSchema = createInsertSchema(applications).omit({
  id: true,
  submittedAt: true,
  reviewedAt: true,
  aiScore: true,
  aiCategory: true,
  aiFlags: true,
  aiRecommendation: true,
  aiAnalyzedAt: true,
});

export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applications.$inferSelect;

// Application Activity Log table
export const applicationActivityLog = pgTable("application_activity_log", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  applicationId: integer("application_id").notNull().references(() => applications.id, { onDelete: 'cascade' }),
  action: text("action").notNull(),
  previousStatus: text("previous_status"),
  newStatus: text("new_status"),
  notes: text("notes"),
  performedById: integer("performed_by_id").references(() => users.id),
  performedAt: timestamp("performed_at").defaultNow(),
});

export const insertApplicationActivityLogSchema = createInsertSchema(applicationActivityLog).omit({
  id: true,
  performedAt: true,
});

export type InsertApplicationActivityLog = z.infer<typeof insertApplicationActivityLogSchema>;
export type ApplicationActivityLog = typeof applicationActivityLog.$inferSelect;

// Relations
export const applicationFormsRelations = relations(applicationForms, ({ one, many }) => ({
  property: one(properties, {
    fields: [applicationForms.propertyId],
    references: [properties.id],
  }),
  createdBy: one(users, {
    fields: [applicationForms.createdById],
    references: [users.id],
  }),
  fields: many(applicationFormFields),
  applications: many(applications),
}));

export const applicationFormFieldsRelations = relations(applicationFormFields, ({ one }) => ({
  form: one(applicationForms, {
    fields: [applicationFormFields.formId],
    references: [applicationForms.id],
  }),
}));

export const applicationsRelations = relations(applications, ({ one, many }) => ({
  form: one(applicationForms, {
    fields: [applications.formId],
    references: [applicationForms.id],
  }),
  property: one(properties, {
    fields: [applications.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [applications.unitId],
    references: [units.id],
  }),
  convertedTenant: one(tenants, {
    fields: [applications.convertedTenantId],
    references: [tenants.id],
  }),
  reviewedBy: one(users, {
    fields: [applications.reviewedById],
    references: [users.id],
  }),
  activityLog: many(applicationActivityLog),
}));

export const applicationActivityLogRelations = relations(applicationActivityLog, ({ one }) => ({
  application: one(applications, {
    fields: [applicationActivityLog.applicationId],
    references: [applications.id],
  }),
  performedBy: one(users, {
    fields: [applicationActivityLog.performedById],
    references: [users.id],
  }),
}));

// Notifications table
export const notifications = pgTable("notifications", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").references(() => users.id),
  type: text("type").notNull(), // 'create', 'update', 'delete'
  entityType: text("entity_type").notNull(), // 'property', 'unit', 'tenant', 'maintenance', etc.
  entityId: integer("entity_id"),
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Manager Availability table (weekly schedule)
export const managerAvailability = pgTable("manager_availability", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  managerId: integer("manager_id").notNull().references(() => users.id),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Sunday, 1=Monday, etc.
  startTime: text("start_time").notNull(), // HH:MM format
  endTime: text("end_time").notNull(), // HH:MM format
  isActive: boolean("is_active").notNull().default(true),
});

export const insertManagerAvailabilitySchema = createInsertSchema(managerAvailability).omit({
  id: true,
});

export type InsertManagerAvailability = z.infer<typeof insertManagerAvailabilitySchema>;
export type ManagerAvailability = typeof managerAvailability.$inferSelect;

// Manager Blackout Dates table
export const managerBlackoutDates = pgTable("manager_blackout_dates", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  managerId: integer("manager_id").notNull().references(() => users.id),
  date: text("date").notNull(), // YYYY-MM-DD format
  reason: text("reason"),
});

export const insertManagerBlackoutDateSchema = createInsertSchema(managerBlackoutDates).omit({
  id: true,
});

export type InsertManagerBlackoutDate = z.infer<typeof insertManagerBlackoutDateSchema>;
export type ManagerBlackoutDate = typeof managerBlackoutDates.$inferSelect;

// Showings table
export const showings = pgTable("showings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  managerId: integer("manager_id").references(() => users.id),
  prospectId: integer("prospect_id").references(() => prospects.id),
  showingType: text("showing_type").notNull().default("in-person"), // 'in-person' or 'virtual'
  status: text("status").notNull().default("New"), // 'New', 'Scheduled', 'Completed', 'No-Show', 'Cancelled'
  scheduledDate: text("scheduled_date"), // YYYY-MM-DD format
  scheduledTime: text("scheduled_time"), // HH:MM format
  prospectName: text("prospect_name").notNull(),
  prospectEmail: text("prospect_email").notNull(),
  prospectPhone: text("prospect_phone"),
  prospectNotes: text("prospect_notes"),
  internalNotes: text("internal_notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertShowingSchema = createInsertSchema(showings).omit({
  id: true,
  createdAt: true,
});

export type InsertShowing = z.infer<typeof insertShowingSchema>;
export type Showing = typeof showings.$inferSelect;

// Showings relations
export const showingsRelations = relations(showings, ({ one }) => ({
  property: one(properties, {
    fields: [showings.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [showings.unitId],
    references: [units.id],
  }),
  manager: one(users, {
    fields: [showings.managerId],
    references: [users.id],
  }),
  prospect: one(prospects, {
    fields: [showings.prospectId],
    references: [prospects.id],
  }),
}));

export const managerAvailabilityRelations = relations(managerAvailability, ({ one }) => ({
  manager: one(users, {
    fields: [managerAvailability.managerId],
    references: [users.id],
  }),
}));

export const managerBlackoutDatesRelations = relations(managerBlackoutDates, ({ one }) => ({
  manager: one(users, {
    fields: [managerBlackoutDates.managerId],
    references: [users.id],
  }),
}));

// Leases table
export const leases = pgTable("leases", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  unitId: integer("unit_id").notNull().references(() => units.id),
  tenantId: integer("tenant_id").references(() => tenants.id),
  tenantName: text("tenant_name").notNull(),
  tenantEmail: text("tenant_email").notNull(),
  tenantPhone: text("tenant_phone"),
  leaseType: text("lease_type").notNull().default("Fixed"), // Fixed, Month-to-Month
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  monthlyRent: integer("monthly_rent").notNull(),
  recommendedRent: integer("recommended_rent"),
  securityDeposit: integer("security_deposit").default(0),
  rentDueDay: integer("rent_due_day").default(1),
  lateFee: integer("late_fee").default(0),
  lateFeeGracePeriod: integer("late_fee_grace_period").default(5),
  preferredPaymentMethod: text("preferred_payment_method"), // ACH, Credit Card, Check, Cash
  enforcePaymentMethod: boolean("enforce_payment_method").default(false),
  status: text("status").notNull().default("Active"), // Draft, Pending, Active, Expired, Terminated
  autoRenew: boolean("auto_renew").default(false),
  autoRenewConfirmStatus: text("auto_renew_confirm_status"), // Pending, Confirmed, Declined
  autoRenewNotifiedAt: text("auto_renew_notified_at"),
  renewalTermMonths: integer("renewal_term_months").default(12),
  notes: text("notes"),
  signedDate: text("signed_date"),
  moveInDate: text("move_in_date"),
  moveOutDate: text("move_out_date"),
  documents: text("documents").array(),
  leaseAgreementUrl: text("lease_agreement_url"),
  leaseAgreementStatus: text("lease_agreement_status"), // Draft, Sent, Viewed, Signed
  leaseAgreementSentAt: text("lease_agreement_sent_at"),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertLeaseSchema = createInsertSchema(leases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertLease = z.infer<typeof insertLeaseSchema>;
export type Lease = typeof leases.$inferSelect;

// Lease Agreements (generated documents for signing)
export const leaseAgreements = pgTable("lease_agreements", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  leaseId: integer("lease_id").notNull().references(() => leases.id),
  version: integer("version").notNull().default(1),
  province: text("province"), // Province/state for template selection
  templateType: text("template_type").default("standard"), // standard, custom
  htmlContent: text("html_content"), // Generated HTML content
  storageKey: text("storage_key"), // Object storage key for PDF
  status: text("status").notNull().default("Draft"), // Draft, Sent, Viewed, Signed, Expired
  signToken: text("sign_token"), // Unique token for secure public signing access
  sentAt: timestamp("sent_at"),
  viewedAt: timestamp("viewed_at"),
  signedAt: timestamp("signed_at"),
  signedByName: text("signed_by_name"),
  signedByIp: text("signed_by_ip"),
  signatureData: text("signature_data"),
  expiresAt: timestamp("expires_at"),
  aiModel: text("ai_model"), // AI model used for generation
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLeaseAgreementSchema = createInsertSchema(leaseAgreements).omit({
  id: true,
  createdAt: true,
});

export type InsertLeaseAgreement = z.infer<typeof insertLeaseAgreementSchema>;
export type LeaseAgreement = typeof leaseAgreements.$inferSelect;

// Lease Charges (recurring and one-time charges)
export const leaseCharges = pgTable("lease_charges", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  leaseId: integer("lease_id").notNull().references(() => leases.id),
  name: text("name").notNull(),
  amount: integer("amount").notNull(),
  type: text("type").notNull().default("recurring"), // recurring, one-time
  frequency: text("frequency").default("monthly"), // monthly, quarterly, annually (for recurring)
  startDate: text("start_date"),
  endDate: text("end_date"),
  isActive: boolean("is_active").default(true),
});

export const insertLeaseChargeSchema = createInsertSchema(leaseCharges).omit({
  id: true,
});

export type InsertLeaseCharge = z.infer<typeof insertLeaseChargeSchema>;
export type LeaseCharge = typeof leaseCharges.$inferSelect;

// Lease Payments
export const leasePayments = pgTable("lease_payments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  leaseId: integer("lease_id").notNull().references(() => leases.id),
  amount: integer("amount").notNull(),
  dueDate: text("due_date").notNull(),
  paidDate: text("paid_date"),
  paidAmount: integer("paid_amount").default(0),
  status: text("status").notNull().default("Due"), // Due, Partial, Paid, Late, Waived
  paymentMethod: text("payment_method"), // Cash, Check, ACH, Credit Card, etc.
  transactionId: text("transaction_id"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLeasePaymentSchema = createInsertSchema(leasePayments).omit({
  id: true,
  createdAt: true,
});

export type InsertLeasePayment = z.infer<typeof insertLeasePaymentSchema>;
export type LeasePayment = typeof leasePayments.$inferSelect;

// Terminations table
export const terminations = pgTable("terminations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  leaseId: integer("lease_id").notNull().references(() => leases.id),
  propertyId: integer("property_id").notNull().references(() => properties.id),
  unitId: integer("unit_id").notNull().references(() => units.id),
  tenantName: text("tenant_name").notNull(),
  requestType: text("request_type").notNull().default("Tenant"), // Tenant, Landlord, Mutual
  requestDate: text("request_date").notNull(),
  effectiveDate: text("effective_date").notNull(),
  reason: text("reason").notNull(), // End of Lease, Job Relocation, Purchase Home, Non-Payment, Lease Violation, Other
  reasonDetails: text("reason_details"),
  status: text("status").notNull().default("Pending"), // Pending, Approved, Denied, Completed, Cancelled
  forwardingAddress: text("forwarding_address"),
  moveOutInspectionDate: text("move_out_inspection_date"),
  moveOutInspectionNotes: text("move_out_inspection_notes"),
  securityDepositRefund: integer("security_deposit_refund"),
  deductions: text("deductions"), // JSON string for deduction items
  finalSettlementAmount: integer("final_settlement_amount"),
  settlementDate: text("settlement_date"),
  approvedById: integer("approved_by_id").references(() => users.id),
  approvedDate: text("approved_date"),
  notes: text("notes"),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTerminationSchema = createInsertSchema(terminations).omit({
  id: true,
  createdAt: true,
});

export type InsertTermination = z.infer<typeof insertTerminationSchema>;
export type Termination = typeof terminations.$inferSelect;

// Leases relations
export const leasesRelations = relations(leases, ({ one, many }) => ({
  property: one(properties, {
    fields: [leases.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [leases.unitId],
    references: [units.id],
  }),
  tenant: one(tenants, {
    fields: [leases.tenantId],
    references: [tenants.id],
  }),
  createdBy: one(users, {
    fields: [leases.createdById],
    references: [users.id],
  }),
  charges: many(leaseCharges),
  payments: many(leasePayments),
  terminations: many(terminations),
}));

export const leaseChargesRelations = relations(leaseCharges, ({ one }) => ({
  lease: one(leases, {
    fields: [leaseCharges.leaseId],
    references: [leases.id],
  }),
}));

export const leasePaymentsRelations = relations(leasePayments, ({ one }) => ({
  lease: one(leases, {
    fields: [leasePayments.leaseId],
    references: [leases.id],
  }),
}));

export const terminationsRelations = relations(terminations, ({ one }) => ({
  lease: one(leases, {
    fields: [terminations.leaseId],
    references: [leases.id],
  }),
  property: one(properties, {
    fields: [terminations.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [terminations.unitId],
    references: [units.id],
  }),
  approvedBy: one(users, {
    fields: [terminations.approvedById],
    references: [users.id],
  }),
  createdBy: one(users, {
    fields: [terminations.createdById],
    references: [users.id],
  }),
}));

// Tasks table
export const tasks = pgTable("tasks", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  description: text("description"),
  propertyId: integer("property_id").references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  category: text("category").notNull().default("General"), // General, Maintenance, Leasing, Accounting, Compliance, Other
  priority: text("priority").notNull().default("Medium"), // Low, Medium, High, Urgent
  status: text("status").notNull().default("Open"), // Open, In Progress, Completed, Cancelled, On Hold
  dueDate: text("due_date"),
  completedDate: text("completed_date"),
  assignedToId: integer("assigned_to_id").references(() => users.id),
  assignedToType: text("assigned_to_type"), // user, vendor
  vendorId: integer("vendor_id").references(() => vendors.id),
  relatedMaintenanceId: integer("related_maintenance_id").references(() => maintenanceRequests.id),
  estimatedHours: integer("estimated_hours"),
  actualHours: integer("actual_hours"),
  tags: text("tags").array(),
  attachments: text("attachments").array(),
  notes: text("notes"),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

// Payments table (general payment tracking)
export const payments = pgTable("payments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  type: text("type").notNull().default("Rent"), // Rent, Deposit, Fee, Utility, Other, Refund
  propertyId: integer("property_id").references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  tenantId: integer("tenant_id").references(() => tenants.id),
  leaseId: integer("lease_id").references(() => leases.id),
  amount: integer("amount").notNull(),
  paidAmount: integer("paid_amount").default(0),
  dueDate: text("due_date").notNull(),
  paidDate: text("paid_date"),
  status: text("status").notNull().default("Pending"), // Pending, Partial, Paid, Late, Overdue, Cancelled, Refunded
  paymentMethod: text("payment_method"), // Cash, Check, ACH, Credit Card, Wire, Zelle, Other
  referenceNumber: text("reference_number"),
  description: text("description"),
  category: text("category"), // Rent, Security Deposit, Pet Deposit, Late Fee, Application Fee, Move-in Fee, Utility, etc.
  lateFee: integer("late_fee").default(0),
  lateFeeApplied: boolean("late_fee_applied").default(false),
  recurringPaymentId: integer("recurring_payment_id"),
  invoiceNumber: text("invoice_number"),
  notes: text("notes"),
  processedById: integer("processed_by_id").references(() => users.id),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Expenses table
export const expenses = pgTable("expenses", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  description: text("description"),
  propertyId: integer("property_id").references(() => properties.id),
  unitId: integer("unit_id").references(() => units.id),
  category: text("category").notNull().default("General"), // Maintenance, Repair, Utility, Insurance, Tax, Management, Marketing, Legal, Supplies, Other
  subcategory: text("subcategory"),
  vendorId: integer("vendor_id").references(() => vendors.id),
  amount: integer("amount").notNull(),
  date: text("date").notNull(),
  paymentMethod: text("payment_method"), // Cash, Check, ACH, Credit Card, Wire, Other
  paymentStatus: text("payment_status").notNull().default("Pending"), // Pending, Paid, Scheduled, Cancelled
  referenceNumber: text("reference_number"),
  invoiceNumber: text("invoice_number"),
  receiptUrl: text("receipt_url"),
  attachments: text("attachments").array(),
  isTaxDeductible: boolean("is_tax_deductible").default(true),
  taxCategory: text("tax_category"), // Repairs, Maintenance, Professional Services, Utilities, Insurance, etc.
  isRecurring: boolean("is_recurring").default(false),
  recurringFrequency: text("recurring_frequency"), // Monthly, Quarterly, Annually
  relatedMaintenanceId: integer("related_maintenance_id").references(() => maintenanceRequests.id),
  approvedById: integer("approved_by_id").references(() => users.id),
  approvedDate: text("approved_date"),
  notes: text("notes"),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expenses.$inferSelect;

// Tasks relations
export const tasksRelations = relations(tasks, ({ one }) => ({
  property: one(properties, {
    fields: [tasks.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [tasks.unitId],
    references: [units.id],
  }),
  assignedTo: one(users, {
    fields: [tasks.assignedToId],
    references: [users.id],
  }),
  vendor: one(vendors, {
    fields: [tasks.vendorId],
    references: [vendors.id],
  }),
  relatedMaintenance: one(maintenanceRequests, {
    fields: [tasks.relatedMaintenanceId],
    references: [maintenanceRequests.id],
  }),
  createdBy: one(users, {
    fields: [tasks.createdById],
    references: [users.id],
  }),
}));

// Payments relations
export const paymentsRelations = relations(payments, ({ one }) => ({
  property: one(properties, {
    fields: [payments.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [payments.unitId],
    references: [units.id],
  }),
  tenant: one(tenants, {
    fields: [payments.tenantId],
    references: [tenants.id],
  }),
  lease: one(leases, {
    fields: [payments.leaseId],
    references: [leases.id],
  }),
  processedBy: one(users, {
    fields: [payments.processedById],
    references: [users.id],
  }),
  createdBy: one(users, {
    fields: [payments.createdById],
    references: [users.id],
  }),
}));

// Expenses relations
export const expensesRelations = relations(expenses, ({ one }) => ({
  property: one(properties, {
    fields: [expenses.propertyId],
    references: [properties.id],
  }),
  unit: one(units, {
    fields: [expenses.unitId],
    references: [units.id],
  }),
  vendor: one(vendors, {
    fields: [expenses.vendorId],
    references: [vendors.id],
  }),
  relatedMaintenance: one(maintenanceRequests, {
    fields: [expenses.relatedMaintenanceId],
    references: [maintenanceRequests.id],
  }),
  approvedBy: one(users, {
    fields: [expenses.approvedById],
    references: [users.id],
  }),
  createdBy: one(users, {
    fields: [expenses.createdById],
    references: [users.id],
  }),
}));

// ============================================
// SUPERADMIN SYSTEM MANAGEMENT
// ============================================

// Available modules constant
export const AvailableModules = [
  "properties",
  "units",
  "tenants",
  "prospects",
  "leases",
  "maintenance",
  "vendors",
  "amenities",
  "parking",
  "assets",
  "inspections",
  "violations",
  "complaints",
  "announcements",
  "showings",
  "applications",
  "terminations",
  "tasks",
  "payments",
  "expenses",
] as const;

export type ModuleName = typeof AvailableModules[number];

// Systems table (multi-tenant organizations)
export const systems = pgTable("systems", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  planType: text("plan_type").notNull().default("trial"), // 'trial' or 'standard'
  status: text("status").notNull().default("active"), // 'active', 'suspended', 'cancelled'
  maxProperties: integer("max_properties").default(5),
  maxUnits: integer("max_units").default(50),
  maxUsers: integer("max_users").default(10),
  defaultTheme: text("default_theme").default("system"), // 'light', 'dark', 'system'
  organizationName: text("organization_name"),
  organizationAddress: text("organization_address"),
  organizationPhone: text("organization_phone"),
  organizationEmail: text("organization_email"),
  packageId: integer("package_id"),
  trialEndsAt: timestamp("trial_ends_at"),
  portalTitle: text("portal_title"),
  portalTagline: text("portal_tagline"),
  portalPrimaryColor: text("portal_primary_color"),
  portalAccentColor: text("portal_accent_color"),
  portalLogoUrl: text("portal_logo_url"),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSystemSchema = createInsertSchema(systems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSystem = z.infer<typeof insertSystemSchema>;
export type System = typeof systems.$inferSelect;

// System Modules table (which modules are enabled per system)
export const systemModules = pgTable("system_modules", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  systemId: integer("system_id").notNull().references(() => systems.id),
  moduleName: text("module_name").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSystemModuleSchema = createInsertSchema(systemModules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSystemModule = z.infer<typeof insertSystemModuleSchema>;
export type SystemModule = typeof systemModules.$inferSelect;

// Subscription Packages table
export const subscriptionPackages = pgTable("subscription_packages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  description: text("description"),
  maxUnits: integer("max_units").notNull().default(10),
  enabledModules: text("enabled_modules").array().notNull().default([]),
  monthlyPrice: integer("monthly_price").notNull().default(0),
  yearlyPrice: integer("yearly_price").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSubscriptionPackageSchema = createInsertSchema(subscriptionPackages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSubscriptionPackage = z.infer<typeof insertSubscriptionPackageSchema>;
export type SubscriptionPackage = typeof subscriptionPackages.$inferSelect;

// Impersonation Logs table (audit trail for superadmin impersonation)
export const impersonationLogs = pgTable("impersonation_logs", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  superadminId: integer("superadmin_id").notNull().references(() => users.id),
  targetUserId: integer("target_user_id").notNull().references(() => users.id),
  reason: text("reason").notNull(),
  startedAt: timestamp("started_at").defaultNow(),
  endedAt: timestamp("ended_at"),
  ipAddress: text("ip_address"),
});

export const insertImpersonationLogSchema = createInsertSchema(impersonationLogs).omit({
  id: true,
  startedAt: true,
  endedAt: true,
});

export type InsertImpersonationLog = z.infer<typeof insertImpersonationLogSchema>;
export type ImpersonationLog = typeof impersonationLogs.$inferSelect;

// Systems relations
export const systemsRelations = relations(systems, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [systems.createdById],
    references: [users.id],
  }),
  modules: many(systemModules),
}));

// System Modules relations
export const systemModulesRelations = relations(systemModules, ({ one }) => ({
  system: one(systems, {
    fields: [systemModules.systemId],
    references: [systems.id],
  }),
}));

// Impersonation Logs relations
export const impersonationLogsRelations = relations(impersonationLogs, ({ one }) => ({
  superadmin: one(users, {
    fields: [impersonationLogs.superadminId],
    references: [users.id],
  }),
  targetUser: one(users, {
    fields: [impersonationLogs.targetUserId],
    references: [users.id],
  }),
}));

// System Users (linking users to systems)
export const systemUsers = pgTable("system_users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  systemId: integer("system_id").notNull().references(() => systems.id),
  userId: integer("user_id").notNull().references(() => users.id),
  role: text("role").notNull(), // manager, owner, vendor, tenant
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSystemUserSchema = createInsertSchema(systemUsers).omit({
  id: true,
  createdAt: true,
});

export type InsertSystemUser = z.infer<typeof insertSystemUserSchema>;
export type SystemUser = typeof systemUsers.$inferSelect;

// Invite Tokens for inviting users
export const inviteTokens = pgTable("invite_tokens", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  systemId: integer("system_id").notNull().references(() => systems.id),
  email: text("email").notNull(),
  role: text("role").notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdById: integer("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertInviteTokenSchema = createInsertSchema(inviteTokens).omit({
  id: true,
  createdAt: true,
  usedAt: true,
});

export type InsertInviteToken = z.infer<typeof insertInviteTokenSchema>;
export type InviteToken = typeof inviteTokens.$inferSelect;

// Messaging - Conversations
export const conversations = pgTable("conversations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  subject: text("subject"),
  maintenanceRequestId: integer("maintenance_request_id").references(() => maintenanceRequests.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

// Messaging - Conversation Participants
export const conversationParticipants = pgTable("conversation_participants", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id),
  userId: integer("user_id").notNull().references(() => users.id),
  lastReadAt: timestamp("last_read_at"),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const insertConversationParticipantSchema = createInsertSchema(conversationParticipants).omit({
  id: true,
  joinedAt: true,
});

export type InsertConversationParticipant = z.infer<typeof insertConversationParticipantSchema>;
export type ConversationParticipant = typeof conversationParticipants.$inferSelect;

// Messaging - Messages
export const messages = pgTable("messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id),
  senderId: integer("sender_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Messaging Relations
export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  maintenanceRequest: one(maintenanceRequests, {
    fields: [conversations.maintenanceRequestId],
    references: [maintenanceRequests.id],
  }),
  participants: many(conversationParticipants),
  messages: many(messages),
}));

export const conversationParticipantsRelations = relations(conversationParticipants, ({ one }) => ({
  conversation: one(conversations, {
    fields: [conversationParticipants.conversationId],
    references: [conversations.id],
  }),
  user: one(users, {
    fields: [conversationParticipants.userId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

export const systemUsersRelations = relations(systemUsers, ({ one }) => ({
  system: one(systems, {
    fields: [systemUsers.systemId],
    references: [systems.id],
  }),
  user: one(users, {
    fields: [systemUsers.userId],
    references: [users.id],
  }),
}));

export const inviteTokensRelations = relations(inviteTokens, ({ one }) => ({
  system: one(systems, {
    fields: [inviteTokens.systemId],
    references: [systems.id],
  }),
  createdBy: one(users, {
    fields: [inviteTokens.createdById],
    references: [users.id],
  }),
}));

// Documents - File storage for property management
export const documents = pgTable("documents", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  category: text("category").notNull().default("Other"),
  size: integer("size").notNull(),
  propertyId: integer("property_id").references(() => properties.id),
  tenantId: integer("tenant_id").references(() => tenants.id),
  unitId: integer("unit_id").references(() => units.id),
  assetId: integer("asset_id").references(() => assets.id),
  parkingId: integer("parking_id").references(() => parkingSpaces.id),
  amenityId: integer("amenity_id").references(() => amenities.id),
  vendorId: integer("vendor_id").references(() => vendors.id),
  leaseId: integer("lease_id").references(() => leases.id),
  url: text("url").notNull(),
  uploadedById: integer("uploaded_by_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
});

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

export const documentsRelations = relations(documents, ({ one }) => ({
  property: one(properties, {
    fields: [documents.propertyId],
    references: [properties.id],
  }),
  uploadedBy: one(users, {
    fields: [documents.uploadedById],
    references: [users.id],
  }),
}));

// Waitlist - Early Access Signups
export const waitlist = pgTable("waitlist", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  fullName: text("full_name").notNull(),
  companyOrWebsite: text("company_or_website").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  numberOfUnits: integer("number_of_units").notNull(),
  status: text("status").notNull().default("pending"), // pending, contacted, converted, rejected
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWaitlistSchema = createInsertSchema(waitlist).omit({
  id: true,
  status: true,
  notes: true,
  createdAt: true,
});

export type InsertWaitlist = z.infer<typeof insertWaitlistSchema>;
export type Waitlist = typeof waitlist.$inferSelect;

// AI Chat Sessions - Persistent chat history
export const aiChatSessions = pgTable("ai_chat_sessions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull().default("New Chat"),
  messages: text("messages").notNull().default("[]"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAiChatSessionSchema = createInsertSchema(aiChatSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAiChatSession = z.infer<typeof insertAiChatSessionSchema>;
export type AiChatSession = typeof aiChatSessions.$inferSelect;

// User Notification Preferences
export const userNotificationPreferences = pgTable("user_notification_preferences", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id).unique(),
  messageEmailFrequency: text("message_email_frequency").notNull().default("digest"), // "immediately", "digest", "daily", "never"
  digestIntervalMinutes: integer("digest_interval_minutes").notNull().default(30), // for "digest" option
  maintenanceEmails: boolean("maintenance_emails").notNull().default(true),
  paymentEmails: boolean("payment_emails").notNull().default(true),
  announcementEmails: boolean("announcement_emails").notNull().default(true),
  leaseEmails: boolean("lease_emails").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserNotificationPreferencesSchema = createInsertSchema(userNotificationPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserNotificationPreferences = z.infer<typeof insertUserNotificationPreferencesSchema>;
export type UserNotificationPreferences = typeof userNotificationPreferences.$inferSelect;

// Pending Message Email Notifications (for batching)
export const pendingMessageNotifications = pgTable("pending_message_notifications", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  recipientId: integer("recipient_id").notNull().references(() => users.id),
  messageId: integer("message_id").notNull().references(() => messages.id),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id),
  senderId: integer("sender_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  sent: boolean("sent").notNull().default(false),
  sentAt: timestamp("sent_at"),
});

export const insertPendingMessageNotificationSchema = createInsertSchema(pendingMessageNotifications).omit({
  id: true,
  createdAt: true,
  sent: true,
  sentAt: true,
});

export type InsertPendingMessageNotification = z.infer<typeof insertPendingMessageNotificationSchema>;
export type PendingMessageNotification = typeof pendingMessageNotifications.$inferSelect;
