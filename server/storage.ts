import { 
  users, properties, units, tenants, prospects, maintenanceRequests, vendors, passwordResetTokens, amenities, parkingSpaces, storageUnits, leaseResources, assets, assetMaintenanceHistory, announcements, inspections, inspectionItems, inspectionPhotos, violations, complaints, applicationForms, applicationFormFields, applications, applicationActivityLog, notifications, managerAvailability, managerBlackoutDates, showings, leases, leaseAgreements, leaseCharges, leasePayments, terminations, tasks, payments, expenses, systems, systemModules, impersonationLogs, systemUsers, inviteTokens, conversations, conversationParticipants, messages, subscriptionPackages, waitlist, documents, aiChatSessions,
  type User, type InsertUser,
  type Property, type InsertProperty,
  type Unit, type InsertUnit,
  type Tenant, type InsertTenant,
  type Prospect, type InsertProspect,
  type MaintenanceRequest, type InsertMaintenanceRequest,
  type Vendor, type InsertVendor,
  type PasswordResetToken, type InsertPasswordResetToken,
  type Amenity, type InsertAmenity,
  type ParkingSpace, type InsertParkingSpace,
  type StorageUnit, type InsertStorageUnit,
  type LeaseResource, type InsertLeaseResource,
  type Asset, type InsertAsset,
  type AssetMaintenanceHistory, type InsertAssetMaintenanceHistory,
  type Announcement, type InsertAnnouncement,
  type Inspection, type InsertInspection,
  type InspectionItem, type InsertInspectionItem,
  type InspectionPhoto, type InsertInspectionPhoto,
  type Violation, type InsertViolation,
  type Complaint, type InsertComplaint,
  type ApplicationForm, type InsertApplicationForm,
  type ApplicationFormField, type InsertApplicationFormField,
  type Application, type InsertApplication,
  type ApplicationActivityLog, type InsertApplicationActivityLog,
  type Notification, type InsertNotification,
  type ManagerAvailability, type InsertManagerAvailability,
  type ManagerBlackoutDate, type InsertManagerBlackoutDate,
  type Showing, type InsertShowing,
  type Lease, type InsertLease,
  type LeaseAgreement, type InsertLeaseAgreement,
  type LeaseCharge, type InsertLeaseCharge,
  type LeasePayment, type InsertLeasePayment,
  type Termination, type InsertTermination,
  type Task, type InsertTask,
  type Payment, type InsertPayment,
  type Expense, type InsertExpense,
  type System, type InsertSystem,
  type SystemModule, type InsertSystemModule,
  type ImpersonationLog, type InsertImpersonationLog,
  type SystemUser, type InsertSystemUser,
  type InviteToken, type InsertInviteToken,
  type Conversation, type InsertConversation,
  type ConversationParticipant, type InsertConversationParticipant,
  type Message, type InsertMessage,
  type SubscriptionPackage, type InsertSubscriptionPackage,
  type Waitlist, type InsertWaitlist,
  type Document, type InsertDocument,
  type AiChatSession, type InsertAiChatSession,
  type UserNotificationPreferences, type InsertUserNotificationPreferences,
  type PendingMessageNotification, type InsertPendingMessageNotification,
  userNotificationPreferences,
  pendingMessageNotifications
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gt, or, ilike, isNull, inArray } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;
  validatePassword(user: User, password: string): Promise<boolean>;

  // Properties
  getProperties(): Promise<Property[]>;
  getProperty(id: number): Promise<Property | undefined>;
  getPropertiesByManager(managerId: number): Promise<Property[]>;
  getPropertiesByOwner(ownerId: number): Promise<Property[]>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: number, property: Partial<InsertProperty>): Promise<Property | undefined>;
  deleteProperty(id: number): Promise<void>;

  // Units
  getUnits(): Promise<Unit[]>;
  getUnit(id: number): Promise<Unit | undefined>;
  getUnitsByProperty(propertyId: number): Promise<Unit[]>;
  getUnitsByTenant(tenantId: number): Promise<Unit[]>;
  createUnit(unit: InsertUnit): Promise<Unit>;
  updateUnit(id: number, unit: Partial<InsertUnit>): Promise<Unit | undefined>;
  deleteUnit(id: number): Promise<void>;

  // Tenants
  getTenants(): Promise<Tenant[]>;
  getTenant(id: number): Promise<Tenant | undefined>;
  getTenantByUserId(userId: number): Promise<Tenant | undefined>;
  createTenant(tenant: InsertTenant): Promise<Tenant>;
  updateTenant(id: number, tenant: Partial<InsertTenant>): Promise<Tenant | undefined>;
  deleteTenant(id: number): Promise<void>;

  // Prospects
  getProspects(): Promise<Prospect[]>;
  getProspect(id: number): Promise<Prospect | undefined>;
  createProspect(prospect: InsertProspect): Promise<Prospect>;
  updateProspect(id: number, prospect: Partial<InsertProspect>): Promise<Prospect | undefined>;
  deleteProspect(id: number): Promise<void>;

  // Vendors
  getVendors(): Promise<Vendor[]>;
  getVendor(id: number): Promise<Vendor | undefined>;
  getVendorByUserId(userId: number): Promise<Vendor | undefined>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  updateVendor(id: number, vendor: Partial<InsertVendor>): Promise<Vendor | undefined>;
  deleteVendor(id: number): Promise<void>;

  // Maintenance Requests
  getMaintenanceRequests(): Promise<MaintenanceRequest[]>;
  getMaintenanceRequest(id: number): Promise<MaintenanceRequest | undefined>;
  getMaintenanceRequestsByVendor(vendorId: number): Promise<MaintenanceRequest[]>;
  getMaintenanceRequestsByProperty(propertyId: number): Promise<MaintenanceRequest[]>;
  createMaintenanceRequest(request: InsertMaintenanceRequest): Promise<MaintenanceRequest>;
  updateMaintenanceRequest(id: number, request: Partial<InsertMaintenanceRequest>): Promise<MaintenanceRequest | undefined>;
  deleteMaintenanceRequest(id: number): Promise<void>;

  // Password Reset Tokens
  createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getValidPasswordResetToken(userId: number, code: string): Promise<PasswordResetToken | undefined>;
  markPasswordResetTokenUsed(id: number): Promise<void>;
  invalidatePasswordResetTokens(userId: number): Promise<void>;

  // Amenities
  getAmenities(): Promise<Amenity[]>;
  getAmenity(id: number): Promise<Amenity | undefined>;
  getAmenitiesByProperty(propertyId: number): Promise<Amenity[]>;
  createAmenity(amenity: InsertAmenity): Promise<Amenity>;
  updateAmenity(id: number, amenity: Partial<InsertAmenity>): Promise<Amenity | undefined>;
  deleteAmenity(id: number): Promise<void>;

  // Parking Spaces
  getParkingSpaces(): Promise<ParkingSpace[]>;
  getParkingSpace(id: number): Promise<ParkingSpace | undefined>;
  getParkingSpacesByProperty(propertyId: number): Promise<ParkingSpace[]>;
  createParkingSpace(parkingSpace: InsertParkingSpace): Promise<ParkingSpace>;
  updateParkingSpace(id: number, parkingSpace: Partial<InsertParkingSpace>): Promise<ParkingSpace | undefined>;
  deleteParkingSpace(id: number): Promise<void>;

  // Storage Units
  getStorageUnits(): Promise<StorageUnit[]>;
  getStorageUnit(id: number): Promise<StorageUnit | undefined>;
  getStorageUnitsByProperty(propertyId: number): Promise<StorageUnit[]>;
  createStorageUnit(storageUnit: InsertStorageUnit): Promise<StorageUnit>;
  updateStorageUnit(id: number, storageUnit: Partial<InsertStorageUnit>): Promise<StorageUnit | undefined>;
  deleteStorageUnit(id: number): Promise<void>;

  // Lease Resources
  getLeaseResources(leaseId: number): Promise<LeaseResource[]>;
  createLeaseResource(leaseResource: InsertLeaseResource): Promise<LeaseResource>;
  deleteLeaseResource(id: number): Promise<void>;
  deleteLeaseResourcesByLease(leaseId: number): Promise<void>;

  // Assets
  getAssets(): Promise<Asset[]>;
  getAsset(id: number): Promise<Asset | undefined>;
  getAssetsByProperty(propertyId: number): Promise<Asset[]>;
  getAssetsByUnit(unitId: number): Promise<Asset[]>;
  createAsset(asset: InsertAsset): Promise<Asset>;
  updateAsset(id: number, asset: Partial<InsertAsset>): Promise<Asset | undefined>;
  deleteAsset(id: number): Promise<void>;

  // Asset Maintenance History
  getAssetMaintenanceHistory(assetId: number): Promise<AssetMaintenanceHistory[]>;
  createAssetMaintenanceHistory(history: InsertAssetMaintenanceHistory): Promise<AssetMaintenanceHistory>;
  deleteAssetMaintenanceHistory(id: number): Promise<void>;

  // Announcements
  getAnnouncements(): Promise<Announcement[]>;
  getAnnouncement(id: number): Promise<Announcement | undefined>;
  getAnnouncementsByProperty(propertyId: number): Promise<Announcement[]>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  updateAnnouncement(id: number, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined>;
  deleteAnnouncement(id: number): Promise<void>;

  // Inspections
  getInspections(): Promise<Inspection[]>;
  getInspection(id: number): Promise<Inspection | undefined>;
  getInspectionsByProperty(propertyId: number): Promise<Inspection[]>;
  getInspectionsByUnit(unitId: number): Promise<Inspection[]>;
  createInspection(inspection: InsertInspection): Promise<Inspection>;
  updateInspection(id: number, inspection: Partial<InsertInspection>): Promise<Inspection | undefined>;
  deleteInspection(id: number): Promise<void>;

  // Inspection Items
  getInspectionItems(inspectionId: number): Promise<InspectionItem[]>;
  createInspectionItem(item: InsertInspectionItem): Promise<InspectionItem>;
  updateInspectionItem(id: number, item: Partial<InsertInspectionItem>): Promise<InspectionItem | undefined>;
  deleteInspectionItem(id: number): Promise<void>;

  // Inspection Photos
  getInspectionPhotos(inspectionId: number): Promise<InspectionPhoto[]>;
  createInspectionPhoto(photo: InsertInspectionPhoto): Promise<InspectionPhoto>;
  deleteInspectionPhoto(id: number): Promise<void>;

  // Violations
  getViolations(): Promise<Violation[]>;
  getViolation(id: number): Promise<Violation | undefined>;
  getViolationsByProperty(propertyId: number): Promise<Violation[]>;
  createViolation(violation: InsertViolation): Promise<Violation>;
  updateViolation(id: number, violation: Partial<InsertViolation>): Promise<Violation | undefined>;
  deleteViolation(id: number): Promise<void>;

  // Complaints
  getComplaints(): Promise<Complaint[]>;
  getComplaint(id: number): Promise<Complaint | undefined>;
  getComplaintsByProperty(propertyId: number): Promise<Complaint[]>;
  getComplaintsByTenant(tenantId: number): Promise<Complaint[]>;
  createComplaint(complaint: InsertComplaint): Promise<Complaint>;
  updateComplaint(id: number, complaint: Partial<InsertComplaint>): Promise<Complaint | undefined>;
  deleteComplaint(id: number): Promise<void>;

  // Application Forms
  getApplicationForms(): Promise<ApplicationForm[]>;
  getApplicationForm(id: number): Promise<ApplicationForm | undefined>;
  getApplicationFormByShareToken(shareToken: string): Promise<ApplicationForm | undefined>;
  createApplicationForm(form: InsertApplicationForm): Promise<ApplicationForm>;
  updateApplicationForm(id: number, form: Partial<InsertApplicationForm>): Promise<ApplicationForm | undefined>;
  deleteApplicationForm(id: number): Promise<void>;

  // Application Form Fields
  getApplicationFormFields(formId: number): Promise<ApplicationFormField[]>;
  createApplicationFormField(field: InsertApplicationFormField): Promise<ApplicationFormField>;
  updateApplicationFormField(id: number, field: Partial<InsertApplicationFormField>): Promise<ApplicationFormField | undefined>;
  deleteApplicationFormField(id: number): Promise<void>;
  deleteApplicationFormFieldsByFormId(formId: number): Promise<void>;

  // Applications
  getApplications(): Promise<Application[]>;
  getApplication(id: number): Promise<Application | undefined>;
  getApplicationsByProperty(propertyId: number): Promise<Application[]>;
  getApplicationsByForm(formId: number): Promise<Application[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: number, application: Partial<InsertApplication> & { aiScore?: number; aiCategory?: string; aiFlags?: string[]; aiRecommendation?: string; aiAnalyzedAt?: Date }): Promise<Application | undefined>;
  deleteApplication(id: number): Promise<void>;

  // Application Activity Log
  getApplicationActivityLog(applicationId: number): Promise<ApplicationActivityLog[]>;
  createApplicationActivityLog(log: InsertApplicationActivityLog): Promise<ApplicationActivityLog>;

  // Notifications
  getNotifications(userId?: number): Promise<Notification[]>;
  getUnreadNotifications(userId?: number): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: number): Promise<void>;
  markAllNotificationsRead(userId: number): Promise<void>;
  deleteNotification(id: number): Promise<void>;

  // Manager Availability
  getManagerAvailability(managerId: number): Promise<ManagerAvailability[]>;
  createManagerAvailability(availability: InsertManagerAvailability): Promise<ManagerAvailability>;
  updateManagerAvailability(id: number, availability: Partial<InsertManagerAvailability>): Promise<ManagerAvailability | undefined>;
  deleteManagerAvailability(id: number): Promise<void>;
  deleteManagerAvailabilityByManager(managerId: number): Promise<void>;

  // Manager Blackout Dates
  getManagerBlackoutDates(managerId: number): Promise<ManagerBlackoutDate[]>;
  createManagerBlackoutDate(blackoutDate: InsertManagerBlackoutDate): Promise<ManagerBlackoutDate>;
  deleteManagerBlackoutDate(id: number): Promise<void>;

  // Showings
  getShowings(): Promise<Showing[]>;
  getShowing(id: number): Promise<Showing | undefined>;
  getShowingsByProperty(propertyId: number): Promise<Showing[]>;
  getShowingsByManager(managerId: number): Promise<Showing[]>;
  getShowingsByDate(date: string): Promise<Showing[]>;
  createShowing(showing: InsertShowing): Promise<Showing>;
  updateShowing(id: number, showing: Partial<InsertShowing>): Promise<Showing | undefined>;
  deleteShowing(id: number): Promise<void>;

  // Leases
  getLeases(): Promise<Lease[]>;
  getLease(id: number): Promise<Lease | undefined>;
  getLeasesByProperty(propertyId: number): Promise<Lease[]>;
  getLeasesByUnit(unitId: number): Promise<Lease[]>;
  getLeasesByStatus(status: string): Promise<Lease[]>;
  createLease(lease: InsertLease): Promise<Lease>;
  updateLease(id: number, lease: Partial<InsertLease>): Promise<Lease | undefined>;
  deleteLease(id: number): Promise<void>;

  // Lease Agreements
  getLeaseAgreements(leaseId: number): Promise<LeaseAgreement[]>;
  getLeaseAgreement(id: number): Promise<LeaseAgreement | undefined>;
  getLeaseAgreementByToken(token: string): Promise<LeaseAgreement | undefined>;
  createLeaseAgreement(agreement: InsertLeaseAgreement): Promise<LeaseAgreement>;
  updateLeaseAgreement(id: number, agreement: Partial<InsertLeaseAgreement>): Promise<LeaseAgreement | undefined>;
  getPendingAgreementsForTenant(tenantEmail: string): Promise<LeaseAgreement[]>;

  // Lease Charges
  getLeaseCharges(leaseId: number): Promise<LeaseCharge[]>;
  createLeaseCharge(charge: InsertLeaseCharge): Promise<LeaseCharge>;
  updateLeaseCharge(id: number, charge: Partial<InsertLeaseCharge>): Promise<LeaseCharge | undefined>;
  deleteLeaseCharge(id: number): Promise<void>;

  // Lease Payments
  getLeasePayments(leaseId: number): Promise<LeasePayment[]>;
  getAllLeasePayments(): Promise<LeasePayment[]>;
  createLeasePayment(payment: InsertLeasePayment): Promise<LeasePayment>;
  updateLeasePayment(id: number, payment: Partial<InsertLeasePayment>): Promise<LeasePayment | undefined>;
  deleteLeasePayment(id: number): Promise<void>;

  // Terminations
  getTerminations(): Promise<Termination[]>;
  getTermination(id: number): Promise<Termination | undefined>;
  getTerminationsByLease(leaseId: number): Promise<Termination[]>;
  getTerminationsByProperty(propertyId: number): Promise<Termination[]>;
  getTerminationsByStatus(status: string): Promise<Termination[]>;
  createTermination(termination: InsertTermination): Promise<Termination>;
  updateTermination(id: number, termination: Partial<InsertTermination>): Promise<Termination | undefined>;
  deleteTermination(id: number): Promise<void>;

  // Tasks
  getTasks(): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  getTasksByProperty(propertyId: number): Promise<Task[]>;
  getTasksByAssignee(userId: number): Promise<Task[]>;
  getTasksByStatus(status: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<void>;

  // Payments
  getPayments(): Promise<Payment[]>;
  getPayment(id: number): Promise<Payment | undefined>;
  getPaymentsByProperty(propertyId: number): Promise<Payment[]>;
  getPaymentsByTenant(tenantId: number): Promise<Payment[]>;
  getPaymentsByStatus(status: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: number, payment: Partial<InsertPayment>): Promise<Payment | undefined>;
  deletePayment(id: number): Promise<void>;

  // Expenses
  getExpenses(): Promise<Expense[]>;
  getExpense(id: number): Promise<Expense | undefined>;
  getExpensesByProperty(propertyId: number): Promise<Expense[]>;
  getExpensesByVendor(vendorId: number): Promise<Expense[]>;
  getExpensesByCategory(category: string): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: number, expense: Partial<InsertExpense>): Promise<Expense | undefined>;
  deleteExpense(id: number): Promise<void>;

  // Systems (SuperAdmin)
  getSystems(): Promise<System[]>;
  getSystem(id: number): Promise<System | undefined>;
  getSystemBySlug(slug: string): Promise<System | undefined>;
  createSystem(system: InsertSystem): Promise<System>;
  updateSystem(id: number, system: Partial<InsertSystem>): Promise<System | undefined>;
  deleteSystem(id: number): Promise<void>;

  // System Modules
  getSystemModules(systemId: number): Promise<SystemModule[]>;
  getSystemModule(id: number): Promise<SystemModule | undefined>;
  createSystemModule(module: InsertSystemModule): Promise<SystemModule>;
  updateSystemModule(id: number, module: Partial<InsertSystemModule>): Promise<SystemModule | undefined>;
  deleteSystemModule(id: number): Promise<void>;
  toggleSystemModule(systemId: number, moduleName: string, enabled: boolean): Promise<SystemModule | undefined>;

  // Subscription Packages
  getSubscriptionPackages(): Promise<SubscriptionPackage[]>;
  getSubscriptionPackage(id: number): Promise<SubscriptionPackage | undefined>;
  createSubscriptionPackage(pkg: InsertSubscriptionPackage): Promise<SubscriptionPackage>;
  updateSubscriptionPackage(id: number, pkg: Partial<InsertSubscriptionPackage>): Promise<SubscriptionPackage | undefined>;
  deleteSubscriptionPackage(id: number): Promise<void>;

  // Impersonation Logs
  getImpersonationLogs(): Promise<ImpersonationLog[]>;
  getImpersonationLog(id: number): Promise<ImpersonationLog | undefined>;
  getActiveImpersonation(superadminId: number): Promise<ImpersonationLog | undefined>;
  createImpersonationLog(log: InsertImpersonationLog): Promise<ImpersonationLog>;
  endImpersonation(id: number): Promise<ImpersonationLog | undefined>;

  // User search (for impersonation)
  searchUsers(query: string): Promise<User[]>;
  getAllUsers(): Promise<User[]>;

  // System Users (linking users to systems)
  getSystemUsers(systemId: number): Promise<SystemUser[]>;
  getSystemUsersByUser(userId: number): Promise<SystemUser[]>;
  createSystemUser(systemUser: InsertSystemUser): Promise<SystemUser>;
  deleteSystemUser(id: number): Promise<void>;

  // Invite Tokens
  getInviteToken(token: string): Promise<InviteToken | undefined>;
  getInviteTokensBySystem(systemId: number): Promise<InviteToken[]>;
  createInviteToken(inviteToken: InsertInviteToken): Promise<InviteToken>;
  useInviteToken(token: string): Promise<InviteToken | undefined>;

  // Messaging - Conversations
  getConversations(userId: number): Promise<Conversation[]>;
  getConversation(id: number): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(id: number, conversation: Partial<InsertConversation>): Promise<Conversation | undefined>;

  // Conversation Participants
  getConversationParticipants(conversationId: number): Promise<ConversationParticipant[]>;
  addConversationParticipant(participant: InsertConversationParticipant): Promise<ConversationParticipant>;
  removeConversationParticipant(conversationId: number, userId: number): Promise<void>;
  updateLastRead(conversationId: number, userId: number): Promise<void>;
  isUserInConversation(conversationId: number, userId: number): Promise<boolean>;

  // Messages
  getMessages(conversationId: number): Promise<Message[]>;
  getMessage(id: number): Promise<Message | undefined>;
  createMessage(message: InsertMessage): Promise<Message>;

  // Waitlist
  getWaitlistEntries(): Promise<Waitlist[]>;
  getWaitlistEntry(id: number): Promise<Waitlist | undefined>;
  getWaitlistEntryByEmail(email: string): Promise<Waitlist | undefined>;
  createWaitlistEntry(entry: InsertWaitlist): Promise<Waitlist>;
  updateWaitlistEntry(id: number, entry: Partial<InsertWaitlist & { status?: string; notes?: string }>): Promise<Waitlist | undefined>;
  deleteWaitlistEntry(id: number): Promise<void>;

  // Documents
  getDocuments(): Promise<Document[]>;
  getDocument(id: number): Promise<Document | undefined>;
  getDocumentsByProperty(propertyId: number): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: number): Promise<void>;

  // AI Chat Sessions
  getAiChatSessions(userId: number): Promise<AiChatSession[]>;
  getAiChatSession(id: number): Promise<AiChatSession | undefined>;
  createAiChatSession(session: InsertAiChatSession): Promise<AiChatSession>;
  updateAiChatSession(id: number, updates: Partial<InsertAiChatSession>): Promise<AiChatSession | undefined>;
  deleteAiChatSession(id: number): Promise<void>;

  // User Notification Preferences
  getUserNotificationPreferences(userId: number): Promise<UserNotificationPreferences | undefined>;
  createOrUpdateUserNotificationPreferences(userId: number, prefs: Partial<InsertUserNotificationPreferences>): Promise<UserNotificationPreferences>;

  // Pending Message Notifications
  createPendingMessageNotification(notification: InsertPendingMessageNotification): Promise<PendingMessageNotification>;
  getPendingMessageNotifications(recipientId: number): Promise<PendingMessageNotification[]>;
  getUnsentPendingNotifications(): Promise<PendingMessageNotification[]>;
  markNotificationsSent(ids: number[]): Promise<void>;
}

const SALT_ROUNDS = 10;

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, SALT_ROUNDS);
    const [user] = await db
      .insert(users)
      .values({ ...insertUser, password: hashedPassword })
      .returning();
    return user;
  }

  async updateUser(id: number, updateData: Partial<InsertUser>): Promise<User | undefined> {
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, SALT_ROUNDS);
    }
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return await bcrypt.compare(password, user.password);
  }

  // Properties
  async getProperties(): Promise<Property[]> {
    return await db.select().from(properties);
  }

  async getProperty(id: number): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.id, id));
    return property || undefined;
  }

  async getPropertiesByManager(managerId: number): Promise<Property[]> {
    return await db.select().from(properties).where(eq(properties.managerId, managerId));
  }

  async getPropertiesByOwner(ownerId: number): Promise<Property[]> {
    return await db.select().from(properties).where(eq(properties.ownerId, ownerId));
  }

  async createProperty(insertProperty: InsertProperty): Promise<Property> {
    const [property] = await db
      .insert(properties)
      .values(insertProperty)
      .returning();
    return property;
  }

  async updateProperty(id: number, updateData: Partial<InsertProperty>): Promise<Property | undefined> {
    const [property] = await db
      .update(properties)
      .set(updateData)
      .where(eq(properties.id, id))
      .returning();
    return property || undefined;
  }

  async deleteProperty(id: number): Promise<void> {
    await db.delete(properties).where(eq(properties.id, id));
  }

  // Units
  async getUnits(): Promise<Unit[]> {
    return await db.select().from(units);
  }

  async getUnit(id: number): Promise<Unit | undefined> {
    const [unit] = await db.select().from(units).where(eq(units.id, id));
    return unit || undefined;
  }

  async getUnitsByProperty(propertyId: number): Promise<Unit[]> {
    return await db.select().from(units).where(eq(units.propertyId, propertyId));
  }

  async getUnitsByTenant(tenantId: number): Promise<Unit[]> {
    return await db.select().from(units).where(eq(units.tenantId, tenantId));
  }

  async createUnit(insertUnit: InsertUnit): Promise<Unit> {
    const [unit] = await db
      .insert(units)
      .values(insertUnit)
      .returning();
    return unit;
  }

  async updateUnit(id: number, updateData: Partial<InsertUnit>): Promise<Unit | undefined> {
    const [unit] = await db
      .update(units)
      .set(updateData)
      .where(eq(units.id, id))
      .returning();
    return unit || undefined;
  }

  async deleteUnit(id: number): Promise<void> {
    await db.delete(units).where(eq(units.id, id));
  }

  // Tenants
  async getTenants(): Promise<Tenant[]> {
    return await db.select().from(tenants);
  }

  async getTenant(id: number): Promise<Tenant | undefined> {
    const [tenant] = await db.select().from(tenants).where(eq(tenants.id, id));
    return tenant || undefined;
  }

  async getTenantByUserId(userId: number): Promise<Tenant | undefined> {
    const [tenant] = await db.select().from(tenants).where(eq(tenants.userId, userId));
    return tenant || undefined;
  }

  async createTenant(insertTenant: InsertTenant): Promise<Tenant> {
    const [tenant] = await db
      .insert(tenants)
      .values(insertTenant)
      .returning();
    return tenant;
  }

  async updateTenant(id: number, updateData: Partial<InsertTenant>): Promise<Tenant | undefined> {
    const [tenant] = await db
      .update(tenants)
      .set(updateData)
      .where(eq(tenants.id, id))
      .returning();
    return tenant || undefined;
  }

  async deleteTenant(id: number): Promise<void> {
    await db.delete(tenants).where(eq(tenants.id, id));
  }

  // Prospects
  async getProspects(): Promise<Prospect[]> {
    return db.select().from(prospects).orderBy(desc(prospects.createdAt));
  }

  async getProspect(id: number): Promise<Prospect | undefined> {
    const [prospect] = await db.select().from(prospects).where(eq(prospects.id, id));
    return prospect;
  }

  async createProspect(insertProspect: InsertProspect): Promise<Prospect> {
    const [prospect] = await db.insert(prospects).values(insertProspect).returning();
    return prospect;
  }

  async updateProspect(id: number, updates: Partial<InsertProspect>): Promise<Prospect | undefined> {
    const [prospect] = await db.update(prospects).set(updates).where(eq(prospects.id, id)).returning();
    return prospect;
  }

  async deleteProspect(id: number): Promise<void> {
    await db.delete(prospects).where(eq(prospects.id, id));
  }

  // Vendors
  async getVendors(): Promise<Vendor[]> {
    return await db.select().from(vendors);
  }

  async getVendor(id: number): Promise<Vendor | undefined> {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.id, id));
    return vendor || undefined;
  }

  async getVendorByUserId(userId: number): Promise<Vendor | undefined> {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.userId, userId));
    return vendor || undefined;
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const [vendor] = await db
      .insert(vendors)
      .values(insertVendor)
      .returning();
    return vendor;
  }

  async updateVendor(id: number, updateData: Partial<InsertVendor>): Promise<Vendor | undefined> {
    const [vendor] = await db
      .update(vendors)
      .set(updateData)
      .where(eq(vendors.id, id))
      .returning();
    return vendor || undefined;
  }

  async deleteVendor(id: number): Promise<void> {
    await db.delete(vendors).where(eq(vendors.id, id));
  }

  // Maintenance Requests
  async getMaintenanceRequests(): Promise<MaintenanceRequest[]> {
    return await db.select().from(maintenanceRequests);
  }

  async getMaintenanceRequest(id: number): Promise<MaintenanceRequest | undefined> {
    const [request] = await db.select().from(maintenanceRequests).where(eq(maintenanceRequests.id, id));
    return request || undefined;
  }

  async getMaintenanceRequestsByVendor(vendorId: number): Promise<MaintenanceRequest[]> {
    return await db.select().from(maintenanceRequests).where(eq(maintenanceRequests.assignedVendorId, vendorId));
  }

  async getMaintenanceRequestsByProperty(propertyId: number): Promise<MaintenanceRequest[]> {
    return await db.select().from(maintenanceRequests).where(eq(maintenanceRequests.propertyId, propertyId));
  }

  async createMaintenanceRequest(insertRequest: InsertMaintenanceRequest): Promise<MaintenanceRequest> {
    const [request] = await db
      .insert(maintenanceRequests)
      .values(insertRequest)
      .returning();
    return request;
  }

  async updateMaintenanceRequest(id: number, updateData: Partial<InsertMaintenanceRequest>): Promise<MaintenanceRequest | undefined> {
    const [request] = await db
      .update(maintenanceRequests)
      .set(updateData)
      .where(eq(maintenanceRequests.id, id))
      .returning();
    return request || undefined;
  }

  async deleteMaintenanceRequest(id: number): Promise<void> {
    await db.delete(maintenanceRequests).where(eq(maintenanceRequests.id, id));
  }

  // Password Reset Tokens
  async createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const [result] = await db
      .insert(passwordResetTokens)
      .values(token)
      .returning();
    return result;
  }

  async getValidPasswordResetToken(userId: number, code: string): Promise<PasswordResetToken | undefined> {
    const [token] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.userId, userId),
          eq(passwordResetTokens.code, code),
          eq(passwordResetTokens.used, false),
          gt(passwordResetTokens.expiresAt, new Date())
        )
      );
    return token || undefined;
  }

  async markPasswordResetTokenUsed(id: number): Promise<void> {
    await db
      .update(passwordResetTokens)
      .set({ used: true })
      .where(eq(passwordResetTokens.id, id));
  }

  async invalidatePasswordResetTokens(userId: number): Promise<void> {
    await db
      .update(passwordResetTokens)
      .set({ used: true })
      .where(eq(passwordResetTokens.userId, userId));
  }

  // Amenities
  async getAmenities(): Promise<Amenity[]> {
    return await db.select().from(amenities);
  }

  async getAmenity(id: number): Promise<Amenity | undefined> {
    const [amenity] = await db.select().from(amenities).where(eq(amenities.id, id));
    return amenity || undefined;
  }

  async getAmenitiesByProperty(propertyId: number): Promise<Amenity[]> {
    return await db.select().from(amenities).where(eq(amenities.propertyId, propertyId));
  }

  async createAmenity(insertAmenity: InsertAmenity): Promise<Amenity> {
    const [amenity] = await db
      .insert(amenities)
      .values(insertAmenity)
      .returning();
    return amenity;
  }

  async updateAmenity(id: number, updateData: Partial<InsertAmenity>): Promise<Amenity | undefined> {
    const [amenity] = await db
      .update(amenities)
      .set(updateData)
      .where(eq(amenities.id, id))
      .returning();
    return amenity || undefined;
  }

  async deleteAmenity(id: number): Promise<void> {
    await db.delete(amenities).where(eq(amenities.id, id));
  }

  // Parking Spaces
  async getParkingSpaces(): Promise<ParkingSpace[]> {
    return await db.select().from(parkingSpaces);
  }

  async getParkingSpace(id: number): Promise<ParkingSpace | undefined> {
    const [parkingSpace] = await db.select().from(parkingSpaces).where(eq(parkingSpaces.id, id));
    return parkingSpace || undefined;
  }

  async getParkingSpacesByProperty(propertyId: number): Promise<ParkingSpace[]> {
    return await db.select().from(parkingSpaces).where(eq(parkingSpaces.propertyId, propertyId));
  }

  async createParkingSpace(insertParkingSpace: InsertParkingSpace): Promise<ParkingSpace> {
    const [parkingSpace] = await db
      .insert(parkingSpaces)
      .values(insertParkingSpace)
      .returning();
    return parkingSpace;
  }

  async updateParkingSpace(id: number, updateData: Partial<InsertParkingSpace>): Promise<ParkingSpace | undefined> {
    const [parkingSpace] = await db
      .update(parkingSpaces)
      .set(updateData)
      .where(eq(parkingSpaces.id, id))
      .returning();
    return parkingSpace || undefined;
  }

  async deleteParkingSpace(id: number): Promise<void> {
    await db.delete(parkingSpaces).where(eq(parkingSpaces.id, id));
  }

  // Storage Units
  async getStorageUnits(): Promise<StorageUnit[]> {
    return await db.select().from(storageUnits);
  }

  async getStorageUnit(id: number): Promise<StorageUnit | undefined> {
    const [storageUnit] = await db.select().from(storageUnits).where(eq(storageUnits.id, id));
    return storageUnit || undefined;
  }

  async getStorageUnitsByProperty(propertyId: number): Promise<StorageUnit[]> {
    return await db.select().from(storageUnits).where(eq(storageUnits.propertyId, propertyId));
  }

  async createStorageUnit(insertStorageUnit: InsertStorageUnit): Promise<StorageUnit> {
    const [storageUnit] = await db
      .insert(storageUnits)
      .values(insertStorageUnit)
      .returning();
    return storageUnit;
  }

  async updateStorageUnit(id: number, updateData: Partial<InsertStorageUnit>): Promise<StorageUnit | undefined> {
    const [storageUnit] = await db
      .update(storageUnits)
      .set(updateData)
      .where(eq(storageUnits.id, id))
      .returning();
    return storageUnit || undefined;
  }

  async deleteStorageUnit(id: number): Promise<void> {
    await db.delete(storageUnits).where(eq(storageUnits.id, id));
  }

  // Lease Resources
  async getLeaseResources(leaseId: number): Promise<LeaseResource[]> {
    return await db.select().from(leaseResources).where(eq(leaseResources.leaseId, leaseId));
  }

  async createLeaseResource(insertLeaseResource: InsertLeaseResource): Promise<LeaseResource> {
    const [leaseResource] = await db
      .insert(leaseResources)
      .values(insertLeaseResource)
      .returning();
    return leaseResource;
  }

  async deleteLeaseResource(id: number): Promise<void> {
    await db.delete(leaseResources).where(eq(leaseResources.id, id));
  }

  async deleteLeaseResourcesByLease(leaseId: number): Promise<void> {
    await db.delete(leaseResources).where(eq(leaseResources.leaseId, leaseId));
  }

  // Assets
  async getAssets(): Promise<Asset[]> {
    return await db.select().from(assets);
  }

  async getAsset(id: number): Promise<Asset | undefined> {
    const [asset] = await db.select().from(assets).where(eq(assets.id, id));
    return asset || undefined;
  }

  async getAssetsByProperty(propertyId: number): Promise<Asset[]> {
    return await db.select().from(assets).where(eq(assets.propertyId, propertyId));
  }

  async getAssetsByUnit(unitId: number): Promise<Asset[]> {
    return await db.select().from(assets).where(eq(assets.unitId, unitId));
  }

  async createAsset(insertAsset: InsertAsset): Promise<Asset> {
    const [asset] = await db
      .insert(assets)
      .values(insertAsset)
      .returning();
    return asset;
  }

  async updateAsset(id: number, updateData: Partial<InsertAsset>): Promise<Asset | undefined> {
    const [asset] = await db
      .update(assets)
      .set(updateData)
      .where(eq(assets.id, id))
      .returning();
    return asset || undefined;
  }

  async deleteAsset(id: number): Promise<void> {
    await db.delete(assetMaintenanceHistory).where(eq(assetMaintenanceHistory.assetId, id));
    await db.delete(assets).where(eq(assets.id, id));
  }

  // Asset Maintenance History
  async getAssetMaintenanceHistory(assetId: number): Promise<AssetMaintenanceHistory[]> {
    return await db.select().from(assetMaintenanceHistory).where(eq(assetMaintenanceHistory.assetId, assetId));
  }

  async createAssetMaintenanceHistory(history: InsertAssetMaintenanceHistory): Promise<AssetMaintenanceHistory> {
    const [result] = await db
      .insert(assetMaintenanceHistory)
      .values(history)
      .returning();
    return result;
  }

  async deleteAssetMaintenanceHistory(id: number): Promise<void> {
    await db.delete(assetMaintenanceHistory).where(eq(assetMaintenanceHistory.id, id));
  }

  // Announcements
  async getAnnouncements(): Promise<Announcement[]> {
    return await db.select().from(announcements);
  }

  async getAnnouncement(id: number): Promise<Announcement | undefined> {
    const [announcement] = await db.select().from(announcements).where(eq(announcements.id, id));
    return announcement || undefined;
  }

  async getAnnouncementsByProperty(propertyId: number): Promise<Announcement[]> {
    return await db.select().from(announcements).where(eq(announcements.propertyId, propertyId));
  }

  async createAnnouncement(insertAnnouncement: InsertAnnouncement): Promise<Announcement> {
    const [announcement] = await db
      .insert(announcements)
      .values(insertAnnouncement)
      .returning();
    return announcement;
  }

  async updateAnnouncement(id: number, updateData: Partial<InsertAnnouncement>): Promise<Announcement | undefined> {
    const [announcement] = await db
      .update(announcements)
      .set(updateData)
      .where(eq(announcements.id, id))
      .returning();
    return announcement || undefined;
  }

  async deleteAnnouncement(id: number): Promise<void> {
    await db.delete(announcements).where(eq(announcements.id, id));
  }

  // Inspections
  async getInspections(): Promise<Inspection[]> {
    return await db.select().from(inspections);
  }

  async getInspection(id: number): Promise<Inspection | undefined> {
    const [inspection] = await db.select().from(inspections).where(eq(inspections.id, id));
    return inspection || undefined;
  }

  async getInspectionsByProperty(propertyId: number): Promise<Inspection[]> {
    return await db.select().from(inspections).where(eq(inspections.propertyId, propertyId));
  }

  async getInspectionsByUnit(unitId: number): Promise<Inspection[]> {
    return await db.select().from(inspections).where(eq(inspections.unitId, unitId));
  }

  async createInspection(insertInspection: InsertInspection): Promise<Inspection> {
    const [inspection] = await db
      .insert(inspections)
      .values(insertInspection)
      .returning();
    return inspection;
  }

  async updateInspection(id: number, updateData: Partial<InsertInspection>): Promise<Inspection | undefined> {
    const [inspection] = await db
      .update(inspections)
      .set(updateData)
      .where(eq(inspections.id, id))
      .returning();
    return inspection || undefined;
  }

  async deleteInspection(id: number): Promise<void> {
    await db.delete(inspectionPhotos).where(eq(inspectionPhotos.inspectionId, id));
    await db.delete(inspectionItems).where(eq(inspectionItems.inspectionId, id));
    await db.delete(inspections).where(eq(inspections.id, id));
  }

  // Inspection Items
  async getInspectionItems(inspectionId: number): Promise<InspectionItem[]> {
    return await db.select().from(inspectionItems).where(eq(inspectionItems.inspectionId, inspectionId));
  }

  async createInspectionItem(item: InsertInspectionItem): Promise<InspectionItem> {
    const [result] = await db
      .insert(inspectionItems)
      .values(item)
      .returning();
    return result;
  }

  async updateInspectionItem(id: number, updateData: Partial<InsertInspectionItem>): Promise<InspectionItem | undefined> {
    const [item] = await db
      .update(inspectionItems)
      .set(updateData)
      .where(eq(inspectionItems.id, id))
      .returning();
    return item || undefined;
  }

  async deleteInspectionItem(id: number): Promise<void> {
    await db.delete(inspectionPhotos).where(eq(inspectionPhotos.itemId, id));
    await db.delete(inspectionItems).where(eq(inspectionItems.id, id));
  }

  // Inspection Photos
  async getInspectionPhotos(inspectionId: number): Promise<InspectionPhoto[]> {
    return await db.select().from(inspectionPhotos).where(eq(inspectionPhotos.inspectionId, inspectionId));
  }

  async createInspectionPhoto(photo: InsertInspectionPhoto): Promise<InspectionPhoto> {
    const [result] = await db
      .insert(inspectionPhotos)
      .values(photo)
      .returning();
    return result;
  }

  async deleteInspectionPhoto(id: number): Promise<void> {
    await db.delete(inspectionPhotos).where(eq(inspectionPhotos.id, id));
  }

  // Violations
  async getViolations(): Promise<Violation[]> {
    return await db.select().from(violations);
  }

  async getViolation(id: number): Promise<Violation | undefined> {
    const [violation] = await db.select().from(violations).where(eq(violations.id, id));
    return violation || undefined;
  }

  async getViolationsByProperty(propertyId: number): Promise<Violation[]> {
    return await db.select().from(violations).where(eq(violations.propertyId, propertyId));
  }

  async createViolation(insertViolation: InsertViolation): Promise<Violation> {
    const [violation] = await db
      .insert(violations)
      .values(insertViolation)
      .returning();
    return violation;
  }

  async updateViolation(id: number, updateData: Partial<InsertViolation>): Promise<Violation | undefined> {
    const [violation] = await db
      .update(violations)
      .set(updateData)
      .where(eq(violations.id, id))
      .returning();
    return violation || undefined;
  }

  async deleteViolation(id: number): Promise<void> {
    await db.delete(violations).where(eq(violations.id, id));
  }

  // Complaints
  async getComplaints(): Promise<Complaint[]> {
    return await db.select().from(complaints);
  }

  async getComplaint(id: number): Promise<Complaint | undefined> {
    const [complaint] = await db.select().from(complaints).where(eq(complaints.id, id));
    return complaint || undefined;
  }

  async getComplaintsByProperty(propertyId: number): Promise<Complaint[]> {
    return await db.select().from(complaints).where(eq(complaints.propertyId, propertyId));
  }

  async getComplaintsByTenant(tenantId: number): Promise<Complaint[]> {
    return await db.select().from(complaints).where(eq(complaints.tenantId, tenantId));
  }

  async createComplaint(insertComplaint: InsertComplaint): Promise<Complaint> {
    const [complaint] = await db
      .insert(complaints)
      .values(insertComplaint)
      .returning();
    return complaint;
  }

  async updateComplaint(id: number, updateData: Partial<InsertComplaint>): Promise<Complaint | undefined> {
    const [complaint] = await db
      .update(complaints)
      .set(updateData)
      .where(eq(complaints.id, id))
      .returning();
    return complaint || undefined;
  }

  async deleteComplaint(id: number): Promise<void> {
    await db.delete(complaints).where(eq(complaints.id, id));
  }

  // Application Forms
  async getApplicationForms(): Promise<ApplicationForm[]> {
    return await db.select().from(applicationForms);
  }

  async getApplicationForm(id: number): Promise<ApplicationForm | undefined> {
    const [form] = await db.select().from(applicationForms).where(eq(applicationForms.id, id));
    return form || undefined;
  }

  async getApplicationFormByShareToken(shareToken: string): Promise<ApplicationForm | undefined> {
    const [form] = await db.select().from(applicationForms).where(eq(applicationForms.shareToken, shareToken));
    return form || undefined;
  }

  async createApplicationForm(insertForm: InsertApplicationForm): Promise<ApplicationForm> {
    const [form] = await db
      .insert(applicationForms)
      .values(insertForm)
      .returning();
    return form;
  }

  async updateApplicationForm(id: number, updateData: Partial<InsertApplicationForm>): Promise<ApplicationForm | undefined> {
    const [form] = await db
      .update(applicationForms)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(applicationForms.id, id))
      .returning();
    return form || undefined;
  }

  async deleteApplicationForm(id: number): Promise<void> {
    await db.delete(applicationForms).where(eq(applicationForms.id, id));
  }

  // Application Form Fields
  async getApplicationFormFields(formId: number): Promise<ApplicationFormField[]> {
    return await db.select().from(applicationFormFields).where(eq(applicationFormFields.formId, formId));
  }

  async createApplicationFormField(insertField: InsertApplicationFormField): Promise<ApplicationFormField> {
    const [field] = await db
      .insert(applicationFormFields)
      .values(insertField)
      .returning();
    return field;
  }

  async updateApplicationFormField(id: number, updateData: Partial<InsertApplicationFormField>): Promise<ApplicationFormField | undefined> {
    const [field] = await db
      .update(applicationFormFields)
      .set(updateData)
      .where(eq(applicationFormFields.id, id))
      .returning();
    return field || undefined;
  }

  async deleteApplicationFormField(id: number): Promise<void> {
    await db.delete(applicationFormFields).where(eq(applicationFormFields.id, id));
  }

  async deleteApplicationFormFieldsByFormId(formId: number): Promise<void> {
    await db.delete(applicationFormFields).where(eq(applicationFormFields.formId, formId));
  }

  // Applications
  async getApplications(): Promise<Application[]> {
    return await db.select().from(applications);
  }

  async getApplication(id: number): Promise<Application | undefined> {
    const [application] = await db.select().from(applications).where(eq(applications.id, id));
    return application || undefined;
  }

  async getApplicationsByProperty(propertyId: number): Promise<Application[]> {
    return await db.select().from(applications).where(eq(applications.propertyId, propertyId));
  }

  async getApplicationsByForm(formId: number): Promise<Application[]> {
    return await db.select().from(applications).where(eq(applications.formId, formId));
  }

  async createApplication(insertApplication: InsertApplication): Promise<Application> {
    const [application] = await db
      .insert(applications)
      .values(insertApplication)
      .returning();
    return application;
  }

  async updateApplication(id: number, updateData: Partial<InsertApplication> & { aiScore?: number; aiCategory?: string; aiFlags?: string[]; aiRecommendation?: string; aiAnalyzedAt?: Date }): Promise<Application | undefined> {
    const [application] = await db
      .update(applications)
      .set(updateData)
      .where(eq(applications.id, id))
      .returning();
    return application || undefined;
  }

  async deleteApplication(id: number): Promise<void> {
    await db.delete(applications).where(eq(applications.id, id));
  }

  // Application Activity Log
  async getApplicationActivityLog(applicationId: number): Promise<ApplicationActivityLog[]> {
    return await db.select().from(applicationActivityLog).where(eq(applicationActivityLog.applicationId, applicationId));
  }

  async createApplicationActivityLog(insertLog: InsertApplicationActivityLog): Promise<ApplicationActivityLog> {
    const [log] = await db
      .insert(applicationActivityLog)
      .values(insertLog)
      .returning();
    return log;
  }

  // Notifications
  async getNotifications(userId?: number): Promise<Notification[]> {
    if (userId) {
      return await db.select().from(notifications).where(eq(notifications.userId, userId));
    }
    return await db.select().from(notifications);
  }

  async getUnreadNotifications(userId?: number): Promise<Notification[]> {
    if (userId) {
      return await db.select().from(notifications).where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    }
    return await db.select().from(notifications).where(eq(notifications.isRead, false));
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values(insertNotification)
      .returning();
    return notification;
  }

  async markNotificationRead(id: number): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
  }

  async markAllNotificationsRead(userId: number): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
  }

  async deleteNotification(id: number): Promise<void> {
    await db.delete(notifications).where(eq(notifications.id, id));
  }

  // Manager Availability
  async getManagerAvailability(managerId: number): Promise<ManagerAvailability[]> {
    return await db.select().from(managerAvailability).where(eq(managerAvailability.managerId, managerId));
  }

  async createManagerAvailability(insertAvailability: InsertManagerAvailability): Promise<ManagerAvailability> {
    const [availability] = await db
      .insert(managerAvailability)
      .values(insertAvailability)
      .returning();
    return availability;
  }

  async updateManagerAvailability(id: number, updateData: Partial<InsertManagerAvailability>): Promise<ManagerAvailability | undefined> {
    const [availability] = await db
      .update(managerAvailability)
      .set(updateData)
      .where(eq(managerAvailability.id, id))
      .returning();
    return availability || undefined;
  }

  async deleteManagerAvailability(id: number): Promise<void> {
    await db.delete(managerAvailability).where(eq(managerAvailability.id, id));
  }

  async deleteManagerAvailabilityByManager(managerId: number): Promise<void> {
    await db.delete(managerAvailability).where(eq(managerAvailability.managerId, managerId));
  }

  // Manager Blackout Dates
  async getManagerBlackoutDates(managerId: number): Promise<ManagerBlackoutDate[]> {
    return await db.select().from(managerBlackoutDates).where(eq(managerBlackoutDates.managerId, managerId));
  }

  async createManagerBlackoutDate(insertBlackoutDate: InsertManagerBlackoutDate): Promise<ManagerBlackoutDate> {
    const [blackoutDate] = await db
      .insert(managerBlackoutDates)
      .values(insertBlackoutDate)
      .returning();
    return blackoutDate;
  }

  async deleteManagerBlackoutDate(id: number): Promise<void> {
    await db.delete(managerBlackoutDates).where(eq(managerBlackoutDates.id, id));
  }

  // Showings
  async getShowings(): Promise<Showing[]> {
    return await db.select().from(showings);
  }

  async getShowing(id: number): Promise<Showing | undefined> {
    const [showing] = await db.select().from(showings).where(eq(showings.id, id));
    return showing || undefined;
  }

  async getShowingsByProperty(propertyId: number): Promise<Showing[]> {
    return await db.select().from(showings).where(eq(showings.propertyId, propertyId));
  }

  async getShowingsByManager(managerId: number): Promise<Showing[]> {
    return await db.select().from(showings).where(eq(showings.managerId, managerId));
  }

  async getShowingsByDate(date: string): Promise<Showing[]> {
    return await db.select().from(showings).where(eq(showings.scheduledDate, date));
  }

  async createShowing(insertShowing: InsertShowing): Promise<Showing> {
    const [showing] = await db
      .insert(showings)
      .values(insertShowing)
      .returning();
    return showing;
  }

  async updateShowing(id: number, updateData: Partial<InsertShowing>): Promise<Showing | undefined> {
    const [showing] = await db
      .update(showings)
      .set(updateData)
      .where(eq(showings.id, id))
      .returning();
    return showing || undefined;
  }

  async deleteShowing(id: number): Promise<void> {
    await db.delete(showings).where(eq(showings.id, id));
  }

  // Leases
  async getLeases(): Promise<Lease[]> {
    return await db.select().from(leases);
  }

  async getLease(id: number): Promise<Lease | undefined> {
    const [lease] = await db.select().from(leases).where(eq(leases.id, id));
    return lease || undefined;
  }

  async getLeasesByProperty(propertyId: number): Promise<Lease[]> {
    return await db.select().from(leases).where(eq(leases.propertyId, propertyId));
  }

  async getLeasesByUnit(unitId: number): Promise<Lease[]> {
    return await db.select().from(leases).where(eq(leases.unitId, unitId));
  }

  async getLeasesByStatus(status: string): Promise<Lease[]> {
    return await db.select().from(leases).where(eq(leases.status, status));
  }

  async createLease(insertLease: InsertLease): Promise<Lease> {
    const [lease] = await db
      .insert(leases)
      .values(insertLease)
      .returning();
    return lease;
  }

  async updateLease(id: number, updateData: Partial<InsertLease>): Promise<Lease | undefined> {
    const [lease] = await db
      .update(leases)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(leases.id, id))
      .returning();
    return lease || undefined;
  }

  async deleteLease(id: number): Promise<void> {
    await db.delete(leases).where(eq(leases.id, id));
  }

  // Lease Agreements
  async getLeaseAgreements(leaseId: number): Promise<LeaseAgreement[]> {
    return await db.select().from(leaseAgreements).where(eq(leaseAgreements.leaseId, leaseId));
  }

  async getLeaseAgreement(id: number): Promise<LeaseAgreement | undefined> {
    const [agreement] = await db.select().from(leaseAgreements).where(eq(leaseAgreements.id, id));
    return agreement;
  }

  async getLeaseAgreementByToken(token: string): Promise<LeaseAgreement | undefined> {
    const [agreement] = await db.select().from(leaseAgreements).where(eq(leaseAgreements.signToken, token));
    return agreement;
  }

  async createLeaseAgreement(insertAgreement: InsertLeaseAgreement): Promise<LeaseAgreement> {
    const [agreement] = await db
      .insert(leaseAgreements)
      .values(insertAgreement)
      .returning();
    return agreement;
  }

  async updateLeaseAgreement(id: number, updates: Partial<InsertLeaseAgreement>): Promise<LeaseAgreement | undefined> {
    const [agreement] = await db
      .update(leaseAgreements)
      .set(updates)
      .where(eq(leaseAgreements.id, id))
      .returning();
    return agreement;
  }

  async getPendingAgreementsForTenant(tenantEmail: string): Promise<LeaseAgreement[]> {
    const result = await db
      .select()
      .from(leaseAgreements)
      .innerJoin(leases, eq(leaseAgreements.leaseId, leases.id))
      .where(eq(leases.tenantEmail, tenantEmail));
    return result.filter(r => r.lease_agreements.status === 'Sent').map(r => r.lease_agreements);
  }

  // Lease Charges
  async getLeaseCharges(leaseId: number): Promise<LeaseCharge[]> {
    return await db.select().from(leaseCharges).where(eq(leaseCharges.leaseId, leaseId));
  }

  async createLeaseCharge(insertCharge: InsertLeaseCharge): Promise<LeaseCharge> {
    const [charge] = await db
      .insert(leaseCharges)
      .values(insertCharge)
      .returning();
    return charge;
  }

  async updateLeaseCharge(id: number, updateData: Partial<InsertLeaseCharge>): Promise<LeaseCharge | undefined> {
    const [charge] = await db
      .update(leaseCharges)
      .set(updateData)
      .where(eq(leaseCharges.id, id))
      .returning();
    return charge || undefined;
  }

  async deleteLeaseCharge(id: number): Promise<void> {
    await db.delete(leaseCharges).where(eq(leaseCharges.id, id));
  }

  // Lease Payments
  async getLeasePayments(leaseId: number): Promise<LeasePayment[]> {
    return await db.select().from(leasePayments).where(eq(leasePayments.leaseId, leaseId));
  }

  async getAllLeasePayments(): Promise<LeasePayment[]> {
    return await db.select().from(leasePayments);
  }

  async createLeasePayment(insertPayment: InsertLeasePayment): Promise<LeasePayment> {
    const [payment] = await db
      .insert(leasePayments)
      .values(insertPayment)
      .returning();
    return payment;
  }

  async updateLeasePayment(id: number, updateData: Partial<InsertLeasePayment>): Promise<LeasePayment | undefined> {
    const [payment] = await db
      .update(leasePayments)
      .set(updateData)
      .where(eq(leasePayments.id, id))
      .returning();
    return payment || undefined;
  }

  async deleteLeasePayment(id: number): Promise<void> {
    await db.delete(leasePayments).where(eq(leasePayments.id, id));
  }

  // Terminations
  async getTerminations(): Promise<Termination[]> {
    return await db.select().from(terminations);
  }

  async getTermination(id: number): Promise<Termination | undefined> {
    const [termination] = await db.select().from(terminations).where(eq(terminations.id, id));
    return termination || undefined;
  }

  async getTerminationsByLease(leaseId: number): Promise<Termination[]> {
    return await db.select().from(terminations).where(eq(terminations.leaseId, leaseId));
  }

  async getTerminationsByProperty(propertyId: number): Promise<Termination[]> {
    return await db.select().from(terminations).where(eq(terminations.propertyId, propertyId));
  }

  async getTerminationsByStatus(status: string): Promise<Termination[]> {
    return await db.select().from(terminations).where(eq(terminations.status, status));
  }

  async createTermination(insertTermination: InsertTermination): Promise<Termination> {
    const [termination] = await db
      .insert(terminations)
      .values(insertTermination)
      .returning();
    return termination;
  }

  async updateTermination(id: number, updateData: Partial<InsertTermination>): Promise<Termination | undefined> {
    const [termination] = await db
      .update(terminations)
      .set(updateData)
      .where(eq(terminations.id, id))
      .returning();
    return termination || undefined;
  }

  async deleteTermination(id: number): Promise<void> {
    await db.delete(terminations).where(eq(terminations.id, id));
  }

  // Tasks
  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks);
  }

  async getTask(id: number): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task || undefined;
  }

  async getTasksByProperty(propertyId: number): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.propertyId, propertyId));
  }

  async getTasksByAssignee(userId: number): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.assignedToId, userId));
  }

  async getTasksByStatus(status: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.status, status));
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db
      .insert(tasks)
      .values(insertTask)
      .returning();
    return task;
  }

  async updateTask(id: number, updateData: Partial<InsertTask>): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set(updateData)
      .where(eq(tasks.id, id))
      .returning();
    return task || undefined;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  // Payments
  async getPayments(): Promise<Payment[]> {
    return await db.select().from(payments);
  }

  async getPayment(id: number): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    return payment || undefined;
  }

  async getPaymentsByProperty(propertyId: number): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.propertyId, propertyId));
  }

  async getPaymentsByTenant(tenantId: number): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.tenantId, tenantId));
  }

  async getPaymentsByStatus(status: string): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.status, status));
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const [payment] = await db
      .insert(payments)
      .values(insertPayment)
      .returning();
    return payment;
  }

  async updatePayment(id: number, updateData: Partial<InsertPayment>): Promise<Payment | undefined> {
    const [payment] = await db
      .update(payments)
      .set(updateData)
      .where(eq(payments.id, id))
      .returning();
    return payment || undefined;
  }

  async deletePayment(id: number): Promise<void> {
    await db.delete(payments).where(eq(payments.id, id));
  }

  // Expenses
  async getExpenses(): Promise<Expense[]> {
    return await db.select().from(expenses);
  }

  async getExpense(id: number): Promise<Expense | undefined> {
    const [expense] = await db.select().from(expenses).where(eq(expenses.id, id));
    return expense || undefined;
  }

  async getExpensesByProperty(propertyId: number): Promise<Expense[]> {
    return await db.select().from(expenses).where(eq(expenses.propertyId, propertyId));
  }

  async getExpensesByVendor(vendorId: number): Promise<Expense[]> {
    return await db.select().from(expenses).where(eq(expenses.vendorId, vendorId));
  }

  async getExpensesByCategory(category: string): Promise<Expense[]> {
    return await db.select().from(expenses).where(eq(expenses.category, category));
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const [expense] = await db
      .insert(expenses)
      .values(insertExpense)
      .returning();
    return expense;
  }

  async updateExpense(id: number, updateData: Partial<InsertExpense>): Promise<Expense | undefined> {
    const [expense] = await db
      .update(expenses)
      .set(updateData)
      .where(eq(expenses.id, id))
      .returning();
    return expense || undefined;
  }

  async deleteExpense(id: number): Promise<void> {
    await db.delete(expenses).where(eq(expenses.id, id));
  }

  // Systems (SuperAdmin)
  async getSystems(): Promise<System[]> {
    return await db.select().from(systems);
  }

  async getSystem(id: number): Promise<System | undefined> {
    const [system] = await db.select().from(systems).where(eq(systems.id, id));
    return system || undefined;
  }

  async getSystemBySlug(slug: string): Promise<System | undefined> {
    const [system] = await db.select().from(systems).where(eq(systems.slug, slug));
    return system || undefined;
  }

  async createSystem(insertSystem: InsertSystem): Promise<System> {
    const [system] = await db
      .insert(systems)
      .values(insertSystem)
      .returning();
    return system;
  }

  async updateSystem(id: number, updateData: Partial<InsertSystem>): Promise<System | undefined> {
    const [system] = await db
      .update(systems)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(systems.id, id))
      .returning();
    return system || undefined;
  }

  async deleteSystem(id: number): Promise<void> {
    await db.delete(systemModules).where(eq(systemModules.systemId, id));
    await db.delete(systems).where(eq(systems.id, id));
  }

  // System Modules
  async getSystemModules(systemId: number): Promise<SystemModule[]> {
    return await db.select().from(systemModules).where(eq(systemModules.systemId, systemId));
  }

  async getSystemModule(id: number): Promise<SystemModule | undefined> {
    const [module] = await db.select().from(systemModules).where(eq(systemModules.id, id));
    return module || undefined;
  }

  async createSystemModule(insertModule: InsertSystemModule): Promise<SystemModule> {
    const [module] = await db
      .insert(systemModules)
      .values(insertModule)
      .returning();
    return module;
  }

  async updateSystemModule(id: number, updateData: Partial<InsertSystemModule>): Promise<SystemModule | undefined> {
    const [module] = await db
      .update(systemModules)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(systemModules.id, id))
      .returning();
    return module || undefined;
  }

  async deleteSystemModule(id: number): Promise<void> {
    await db.delete(systemModules).where(eq(systemModules.id, id));
  }

  async toggleSystemModule(systemId: number, moduleName: string, enabled: boolean): Promise<SystemModule | undefined> {
    const [existing] = await db.select().from(systemModules)
      .where(and(eq(systemModules.systemId, systemId), eq(systemModules.moduleName, moduleName)));
    
    if (existing) {
      const [updated] = await db
        .update(systemModules)
        .set({ enabled, updatedAt: new Date() })
        .where(eq(systemModules.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(systemModules)
        .values({ systemId, moduleName, enabled })
        .returning();
      return created;
    }
  }

  // Subscription Packages
  async getSubscriptionPackages(): Promise<SubscriptionPackage[]> {
    return await db.select().from(subscriptionPackages);
  }

  async getSubscriptionPackage(id: number): Promise<SubscriptionPackage | undefined> {
    const [pkg] = await db.select().from(subscriptionPackages).where(eq(subscriptionPackages.id, id));
    return pkg || undefined;
  }

  async createSubscriptionPackage(insertPkg: InsertSubscriptionPackage): Promise<SubscriptionPackage> {
    const [pkg] = await db.insert(subscriptionPackages).values(insertPkg).returning();
    return pkg;
  }

  async updateSubscriptionPackage(id: number, updateData: Partial<InsertSubscriptionPackage>): Promise<SubscriptionPackage | undefined> {
    const [pkg] = await db
      .update(subscriptionPackages)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(subscriptionPackages.id, id))
      .returning();
    return pkg || undefined;
  }

  async deleteSubscriptionPackage(id: number): Promise<void> {
    await db.delete(subscriptionPackages).where(eq(subscriptionPackages.id, id));
  }

  // Impersonation Logs
  async getImpersonationLogs(): Promise<ImpersonationLog[]> {
    return await db.select().from(impersonationLogs);
  }

  async getImpersonationLog(id: number): Promise<ImpersonationLog | undefined> {
    const [log] = await db.select().from(impersonationLogs).where(eq(impersonationLogs.id, id));
    return log || undefined;
  }

  async getActiveImpersonation(superadminId: number): Promise<ImpersonationLog | undefined> {
    const [log] = await db.select().from(impersonationLogs)
      .where(and(eq(impersonationLogs.superadminId, superadminId), isNull(impersonationLogs.endedAt)));
    return log || undefined;
  }

  async createImpersonationLog(insertLog: InsertImpersonationLog): Promise<ImpersonationLog> {
    const [log] = await db
      .insert(impersonationLogs)
      .values(insertLog)
      .returning();
    return log;
  }

  async endImpersonation(id: number): Promise<ImpersonationLog | undefined> {
    const [log] = await db
      .update(impersonationLogs)
      .set({ endedAt: new Date() })
      .where(eq(impersonationLogs.id, id))
      .returning();
    return log || undefined;
  }

  // User search (for impersonation)
  async searchUsers(query: string): Promise<User[]> {
    const searchPattern = `%${query}%`;
    return await db.select().from(users)
      .where(or(
        ilike(users.email, searchPattern),
        ilike(users.firstName, searchPattern),
        ilike(users.lastName, searchPattern)
      ));
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  // System Users (linking users to systems)
  async getSystemUsers(systemId: number): Promise<SystemUser[]> {
    return await db.select().from(systemUsers).where(eq(systemUsers.systemId, systemId));
  }

  async getSystemUsersByUser(userId: number): Promise<SystemUser[]> {
    return await db.select().from(systemUsers).where(eq(systemUsers.userId, userId));
  }

  async createSystemUser(systemUser: InsertSystemUser): Promise<SystemUser> {
    const [created] = await db.insert(systemUsers).values(systemUser).returning();
    return created;
  }

  async deleteSystemUser(id: number): Promise<void> {
    await db.delete(systemUsers).where(eq(systemUsers.id, id));
  }

  // Invite Tokens
  async getInviteToken(token: string): Promise<InviteToken | undefined> {
    const [inviteToken] = await db.select().from(inviteTokens).where(eq(inviteTokens.token, token));
    return inviteToken || undefined;
  }

  async getInviteTokensBySystem(systemId: number): Promise<InviteToken[]> {
    return await db.select().from(inviteTokens).where(eq(inviteTokens.systemId, systemId));
  }

  async createInviteToken(inviteToken: InsertInviteToken): Promise<InviteToken> {
    const [created] = await db.insert(inviteTokens).values(inviteToken).returning();
    return created;
  }

  async useInviteToken(token: string): Promise<InviteToken | undefined> {
    const [updated] = await db
      .update(inviteTokens)
      .set({ usedAt: new Date() })
      .where(eq(inviteTokens.token, token))
      .returning();
    return updated || undefined;
  }

  // Messaging - Conversations
  async getConversations(userId: number): Promise<Conversation[]> {
    const participantConversations = await db.select({ conversationId: conversationParticipants.conversationId })
      .from(conversationParticipants)
      .where(eq(conversationParticipants.userId, userId));
    
    if (participantConversations.length === 0) return [];
    
    const conversationIds = participantConversations.map(p => p.conversationId);
    const result: Conversation[] = [];
    
    for (const id of conversationIds) {
      const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
      if (conv) result.push(conv);
    }
    
    return result;
  }

  async getConversation(id: number): Promise<Conversation | undefined> {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation || undefined;
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [created] = await db.insert(conversations).values(conversation).returning();
    return created;
  }

  async updateConversation(id: number, conversationData: Partial<InsertConversation>): Promise<Conversation | undefined> {
    const [updated] = await db
      .update(conversations)
      .set({ ...conversationData, updatedAt: new Date() })
      .where(eq(conversations.id, id))
      .returning();
    return updated || undefined;
  }

  // Conversation Participants
  async getConversationParticipants(conversationId: number): Promise<ConversationParticipant[]> {
    return await db.select().from(conversationParticipants)
      .where(eq(conversationParticipants.conversationId, conversationId));
  }

  async addConversationParticipant(participant: InsertConversationParticipant): Promise<ConversationParticipant> {
    const [created] = await db.insert(conversationParticipants).values(participant).returning();
    return created;
  }

  async removeConversationParticipant(conversationId: number, userId: number): Promise<void> {
    await db.delete(conversationParticipants)
      .where(and(
        eq(conversationParticipants.conversationId, conversationId),
        eq(conversationParticipants.userId, userId)
      ));
  }

  async updateLastRead(conversationId: number, userId: number): Promise<void> {
    await db.update(conversationParticipants)
      .set({ lastReadAt: new Date() })
      .where(and(
        eq(conversationParticipants.conversationId, conversationId),
        eq(conversationParticipants.userId, userId)
      ));
  }

  async isUserInConversation(conversationId: number, userId: number): Promise<boolean> {
    const [participant] = await db.select().from(conversationParticipants)
      .where(and(
        eq(conversationParticipants.conversationId, conversationId),
        eq(conversationParticipants.userId, userId)
      ));
    return !!participant;
  }

  // Messages
  async getMessages(conversationId: number): Promise<Message[]> {
    return await db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async getMessage(id: number): Promise<Message | undefined> {
    const [message] = await db.select().from(messages).where(eq(messages.id, id));
    return message || undefined;
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    await db.update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, message.conversationId));
    return created;
  }

  // Waitlist
  async getWaitlistEntries(): Promise<Waitlist[]> {
    return await db.select().from(waitlist).orderBy(waitlist.createdAt);
  }

  async getWaitlistEntry(id: number): Promise<Waitlist | undefined> {
    const [entry] = await db.select().from(waitlist).where(eq(waitlist.id, id));
    return entry || undefined;
  }

  async getWaitlistEntryByEmail(email: string): Promise<Waitlist | undefined> {
    const [entry] = await db.select().from(waitlist).where(eq(waitlist.email, email));
    return entry || undefined;
  }

  async createWaitlistEntry(entry: InsertWaitlist): Promise<Waitlist> {
    const [created] = await db.insert(waitlist).values(entry).returning();
    return created;
  }

  async updateWaitlistEntry(id: number, entry: Partial<InsertWaitlist & { status?: string; notes?: string }>): Promise<Waitlist | undefined> {
    const [updated] = await db.update(waitlist).set(entry).where(eq(waitlist.id, id)).returning();
    return updated || undefined;
  }

  async deleteWaitlistEntry(id: number): Promise<void> {
    await db.delete(waitlist).where(eq(waitlist.id, id));
  }

  // Documents
  async getDocuments(): Promise<Document[]> {
    return await db.select().from(documents).orderBy(documents.createdAt);
  }

  async getDocument(id: number): Promise<Document | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    return doc || undefined;
  }

  async getDocumentsByProperty(propertyId: number): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.propertyId, propertyId));
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    const [created] = await db.insert(documents).values(document).returning();
    return created;
  }

  async deleteDocument(id: number): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  // AI Chat Sessions
  async getAiChatSessions(userId: number): Promise<AiChatSession[]> {
    return await db.select().from(aiChatSessions)
      .where(eq(aiChatSessions.userId, userId))
      .orderBy(aiChatSessions.updatedAt);
  }

  async getAiChatSession(id: number): Promise<AiChatSession | undefined> {
    const [session] = await db.select().from(aiChatSessions).where(eq(aiChatSessions.id, id));
    return session || undefined;
  }

  async createAiChatSession(session: InsertAiChatSession): Promise<AiChatSession> {
    const [created] = await db.insert(aiChatSessions).values(session).returning();
    return created;
  }

  async updateAiChatSession(id: number, updates: Partial<InsertAiChatSession>): Promise<AiChatSession | undefined> {
    const [updated] = await db.update(aiChatSessions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(aiChatSessions.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAiChatSession(id: number): Promise<void> {
    await db.delete(aiChatSessions).where(eq(aiChatSessions.id, id));
  }

  // User Notification Preferences
  async getUserNotificationPreferences(userId: number): Promise<UserNotificationPreferences | undefined> {
    const [prefs] = await db.select().from(userNotificationPreferences).where(eq(userNotificationPreferences.userId, userId));
    return prefs || undefined;
  }

  async createOrUpdateUserNotificationPreferences(userId: number, prefs: Partial<InsertUserNotificationPreferences>): Promise<UserNotificationPreferences> {
    const existing = await this.getUserNotificationPreferences(userId);
    if (existing) {
      const [updated] = await db.update(userNotificationPreferences)
        .set({ ...prefs, updatedAt: new Date() })
        .where(eq(userNotificationPreferences.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(userNotificationPreferences)
        .values({ userId, ...prefs })
        .returning();
      return created;
    }
  }

  // Pending Message Notifications
  async createPendingMessageNotification(notification: InsertPendingMessageNotification): Promise<PendingMessageNotification> {
    const [created] = await db.insert(pendingMessageNotifications).values(notification).returning();
    return created;
  }

  async getPendingMessageNotifications(recipientId: number): Promise<PendingMessageNotification[]> {
    return await db.select().from(pendingMessageNotifications)
      .where(and(
        eq(pendingMessageNotifications.recipientId, recipientId),
        eq(pendingMessageNotifications.sent, false)
      ))
      .orderBy(pendingMessageNotifications.createdAt);
  }

  async getUnsentPendingNotifications(): Promise<PendingMessageNotification[]> {
    return await db.select().from(pendingMessageNotifications)
      .where(eq(pendingMessageNotifications.sent, false))
      .orderBy(pendingMessageNotifications.createdAt);
  }

  async markNotificationsSent(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    await db.update(pendingMessageNotifications)
      .set({ sent: true, sentAt: new Date() })
      .where(inArray(pendingMessageNotifications.id, ids));
  }
}

export const storage = new DatabaseStorage();
