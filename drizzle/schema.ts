import { mysqlEnum, mysqlTable, text, timestamp, varchar, int, real } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  lastSignedIn: timestamp("lastSignedIn").defaultNow(),
  credits: real("credits").default(0).notNull(),
  role: varchar("role", { length: 50 }).default("user").notNull(),
  status: varchar("status", { length: 50 }).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Invoices table
export const invoices = mysqlTable("invoices", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: varchar("userId", { length: 64 }).notNull(),
  template: varchar("template", { length: 64 }).default("classic"),
  invoiceTitle: varchar("invoiceTitle", { length: 255 }).default("INVOICE"),
  logo: text("logo"),
  logoSize: varchar("logoSize", { length: 16 }).default("medium"),
  titleSize: varchar("titleSize", { length: 16 }).default("large"),
  printMargin: varchar("printMargin", { length: 16 }).default("1"),
  companyName: varchar("companyName", { length: 255 }),
  companyAddress: text("companyAddress"),
  date: varchar("date", { length: 32 }),
  dueDate: varchar("dueDate", { length: 32 }),
  invoiceNo: varchar("invoiceNo", { length: 64 }),
  version: varchar("version", { length: 64 }),
  products: text("products"),
  saleTerm: varchar("saleTerm", { length: 255 }),
  beneficiary: varchar("beneficiary", { length: 255 }),
  account: varchar("account", { length: 255 }),
  swift: varchar("swift", { length: 64 }),
  beneficiaryAddress: text("beneficiaryAddress"),
  bank: varchar("bank", { length: 255 }),
  bankAddress: text("bankAddress"),
  notes: text("notes"),
  onBehalfOf: varchar("onBehalfOf", { length: 255 }),
  stamp: text("stamp"),
  signatureName: varchar("signatureName", { length: 255 }),
  signature: text("signature"),
  billToFontSize: varchar("billToFontSize", { length: 16 }).default("text-sm"),
  invoiceDetailsFontSize: varchar("invoiceDetailsFontSize", { length: 16 }).default("text-sm"),
  productsFontSize: varchar("productsFontSize", { length: 16 }).default("text-sm"),
  paymentDetailsFontSize: varchar("paymentDetailsFontSize", { length: 16 }).default("text-sm"),
  vat: varchar("vat", { length: 10 }),
  serviceCharges: varchar("serviceCharges", { length: 20 }),
  markup: varchar("markup", { length: 10 }),
  currency: varchar("currency", { length: 10 }).default("USD"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = typeof invoices.$inferInsert;

// Wallet transactions for credit top-ups and usage
export const transactions = mysqlTable("transactions", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: varchar("userId", { length: 64 }).notNull(),
  type: mysqlEnum("type", ["topup", "usage"]).notNull(),
  amount: varchar("amount", { length: 16 }).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

// Top-up requests that require admin approval
export const topupRequests = mysqlTable("topupRequests", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: varchar("userId", { length: 64 }).notNull(),
  amount: varchar("amount", { length: 16 }).notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow(),
  processedAt: timestamp("processedAt"),
  processedBy: varchar("processedBy", { length: 64 }),
});

export type TopupRequest = typeof topupRequests.$inferSelect;
export type InsertTopupRequest = typeof topupRequests.$inferInsert;

// Support tickets
export const supportTickets = mysqlTable("supportTickets", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: varchar("userId", { length: 64 }).notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["open", "in_progress", "resolved", "closed"]).default("open").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high"]).default("medium").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = typeof supportTickets.$inferInsert;

// Support ticket replies
export const supportReplies = mysqlTable("supportReplies", {
  id: varchar("id", { length: 64 }).primaryKey(),
  ticketId: varchar("ticketId", { length: 64 }).notNull(),
  userId: varchar("userId", { length: 64 }).notNull(),
  message: text("message").notNull(),
  isAdmin: varchar("isAdmin", { length: 5 }).default("false").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
});

export type SupportReply = typeof supportReplies.$inferSelect;
export type InsertSupportReply = typeof supportReplies.$inferInsert;

// App settings
export const appSettings = mysqlTable("appSettings", {
  id: varchar("id", { length: 64 }).primaryKey().default("default"),
  appName: varchar("appName", { length: 255 }).default("Invoice Generator").notNull(),
  appLogo: text("appLogo"),
  primaryColor: varchar("primaryColor", { length: 7 }).default("#000000"),
  secondaryColor: varchar("secondaryColor", { length: 7 }).default("#666666"),
  accentColor: varchar("accentColor", { length: 7 }).default("#333333"),
  invoiceCost: real("invoiceCost").default(2),
  supportEmail: varchar("supportEmail", { length: 320 }).default("support@example.com"),
  responseTime: varchar("responseTime", { length: 100 }).default("24-48 hours"),
  usdtWalletAddress: varchar("usdtWalletAddress", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export type AppSettings = typeof appSettings.$inferSelect;
export type InsertAppSettings = typeof appSettings.$inferInsert;

// Beneficiaries table
export const beneficiaries = mysqlTable("beneficiaries", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: varchar("userId", { length: 64 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // 'beneficiary' or 'billto'
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address"),
  account: varchar("account", { length: 255 }),
  swift: varchar("swift", { length: 100 }),
  bank: varchar("bank", { length: 255 }),
  bankAddress: text("bankAddress"),
  createdAt: timestamp("createdAt").defaultNow(),
});

export type Beneficiary = typeof beneficiaries.$inferSelect;
export type InsertBeneficiary = typeof beneficiaries.$inferInsert;
