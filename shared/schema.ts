import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, real } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const properties = pgTable("properties", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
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
  yearBuilt: text("year_built"),
  units: integer("units").default(0),
  notes: text("notes"),
  rentDueDay: text("rent_due_day").default("1st"),
  lateFeeRule: text("late_fee_rule"),
  allowOnlinePayments: boolean("allow_online_payments").default(false),
  allowMaintenanceRequests: boolean("allow_maintenance_requests").default(false),
  image: text("image"),
  occupancy: integer("occupancy").default(0),
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  occupancy: true,
});

export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof properties.$inferSelect;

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
  featuredImage: text("featured_image"),
  images: text("images").array(),
});

export const insertUnitSchema = createInsertSchema(units).omit({
  id: true,
});

export type InsertUnit = z.infer<typeof insertUnitSchema>;
export type Unit = typeof units.$inferSelect;

export const tenants = pgTable("tenants", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  email: text("email").notNull(),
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

export const maintenanceRequests = pgTable("maintenance_requests", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  requestId: text("request_id").notNull().unique(),
  title: text("title").notNull(),
  property: text("property").notNull(),
  unit: text("unit").notNull(),
  priority: text("priority").notNull().default("Medium"),
  status: text("status").notNull().default("Pending"),
  requestedBy: text("requested_by").notNull(),
  date: text("date").notNull(),
});

export const insertMaintenanceRequestSchema = createInsertSchema(maintenanceRequests).omit({
  id: true,
});

export type InsertMaintenanceRequest = z.infer<typeof insertMaintenanceRequestSchema>;
export type MaintenanceRequest = typeof maintenanceRequests.$inferSelect;

// Relations
export const propertiesRelations = relations(properties, ({ many }) => ({
  units: many(units),
}));

export const unitsRelations = relations(units, ({ one }) => ({
  property: one(properties, {
    fields: [units.propertyId],
    references: [properties.id],
  }),
}));
