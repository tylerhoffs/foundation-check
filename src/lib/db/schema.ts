import {
  pgTable,
  serial,
  text,
  boolean,
  timestamp,
  date,
  integer,
  uniqueIndex,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const bookingStatus = pgEnum("booking_status", [
  "confirmed",
  "cancelled",
  "completed",
]);

export const inspectors = pgTable(
  "inspectors",
  {
    id: serial("id").primaryKey(),
    clerkUserId: text("clerk_user_id").notNull().unique(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("inspectors_active_idx").on(t.active)],
);

// Inspectors are available by default for every weekday 9–16 CT.
// A row in `availability` records an explicit OVERRIDE (off OR on).
// available=false means the inspector has opted out of that hour.
// available=true rows are only needed for hours outside the 9–16 default
// (not used in v1 but schema-safe for future expansion).
export const availability = pgTable(
  "availability",
  {
    id: serial("id").primaryKey(),
    inspectorId: integer("inspector_id")
      .notNull()
      .references(() => inspectors.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    hour: integer("hour").notNull(), // 0–23, local CT hour
    available: boolean("available").notNull(),
  },
  (t) => [
    uniqueIndex("availability_inspector_date_hour_idx").on(
      t.inspectorId,
      t.date,
      t.hour,
    ),
  ],
);

export const blackoutDates = pgTable("blackout_dates", {
  id: serial("id").primaryKey(),
  date: date("date", { mode: "string" }).notNull().unique(),
  reason: text("reason"),
  createdBy: text("created_by").notNull(), // clerkUserId of admin
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    publicToken: text("public_token").notNull().unique(),
    slotStart: timestamp("slot_start", { withTimezone: true }).notNull(),
    inspectorId: integer("inspector_id")
      .notNull()
      .references(() => inspectors.id, { onDelete: "restrict" }),
    status: bookingStatus("status").notNull().default("confirmed"),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone").notNull(),
    addressLine1: text("address_line1").notNull(),
    city: text("city").notNull(),
    state: text("state").notNull(),
    zip: text("zip").notNull(),
    lat: text("lat"),
    lng: text("lng"),
    placeId: text("place_id"),
    notes: text("notes"),
    stripeInvoiceId: text("stripe_invoice_id"),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("bookings_inspector_slot_confirmed_idx")
      .on(t.inspectorId, t.slotStart)
      .where(sql`status = 'confirmed'`),
    index("bookings_slot_start_idx").on(t.slotStart),
    index("bookings_status_idx").on(t.status),
  ],
);

export const inspectorsRelations = relations(inspectors, ({ many }) => ({
  bookings: many(bookings),
  availability: many(availability),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  inspector: one(inspectors, {
    fields: [bookings.inspectorId],
    references: [inspectors.id],
  }),
}));

export type Inspector = typeof inspectors.$inferSelect;
export type NewInspector = typeof inspectors.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type Availability = typeof availability.$inferSelect;
export type BlackoutDate = typeof blackoutDates.$inferSelect;
