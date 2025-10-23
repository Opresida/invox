import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, invoices, InsertInvoice, Invoice, transactions, Transaction, InsertTransaction, topupRequests, TopupRequest, InsertTopupRequest, supportTickets, SupportTicket, InsertSupportTicket, supportReplies, SupportReply, InsertSupportReply, appSettings, AppSettings, InsertAppSettings, beneficiaries, Beneficiary, InsertBeneficiary } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.id) {
    throw new Error("User ID is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      id: user.id,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role === undefined) {
      if (user.id === ENV.ownerId) {
        user.role = 'admin';
        values.role = 'admin';
        updateSet.role = 'admin';
      }
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUser(id: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Invoice queries
export async function createInvoice(invoice: InsertInvoice): Promise<Invoice> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  await db.insert(invoices).values(invoice);
  const result = await db.select().from(invoices).where(eq(invoices.id, invoice.id!)).limit(1);
  return result[0];
}

export async function updateInvoice(id: string, userId: string, data: Partial<InsertInvoice>): Promise<Invoice | null> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  await db.update(invoices)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(invoices.id, id));
  
  const result = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getUserInvoices(userId: string): Promise<Invoice[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  
  return await db.select().from(invoices).where(eq(invoices.userId, userId));
}

export async function getInvoice(id: string, userId: string): Promise<Invoice | null> {
  const db = await getDb();
  if (!db) {
    return null;
  }
  
  const result = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
  if (result.length === 0) return null;
  
  // Verify ownership
  if (result[0].userId !== userId) return null;
  
  return result[0];
}

export async function deleteInvoice(id: string, userId: string): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    return false;
  }
  
  // First verify ownership
  const invoice = await getInvoice(id, userId);
  if (!invoice) return false;
  
  await db.delete(invoices).where(eq(invoices.id, id));
  return true;
}

// Wallet management
export async function getUserCredits(userId: string): Promise<number> {
  const user = await getUser(userId);
  if (!user) return 0;
  return user.credits || 0;
}

export async function addCredits(userId: string, amount: number, description: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  const user = await getUser(userId);
  if (!user) {
    throw new Error("User not found");
  }
  
  const currentCredits = user.credits || 0;
  const newCredits = currentCredits + amount;
  
  await db.update(users).set({ credits: newCredits }).where(eq(users.id, userId));
  
  // Record transaction
  await db.insert(transactions).values({
    id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    userId,
    type: "topup",
    amount: amount.toString(),
    description,
  });
}

export async function deductCredits(userId: string, amount: number, description: string): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  const user = await getUser(userId);
  if (!user) {
    return false;
  }
  
  const currentCredits = user.credits || 0;
  if (currentCredits < amount) {
    return false; // Insufficient credits
  }
  
  const newCredits = currentCredits - amount;
  await db.update(users).set({ credits: newCredits }).where(eq(users.id, userId));
  
  // Record transaction
  await db.insert(transactions).values({
    id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    userId,
    type: "usage",
    amount: amount.toString(),
    description,
  });
  
  return true;
}

export async function getUserTransactions(userId: string): Promise<Transaction[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  
  return await db.select().from(transactions).where(eq(transactions.userId, userId));
}


// Top-up request functions
export async function createTopupRequest(userId: string, amount: number, notes?: string): Promise<string> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  const requestId = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  await db.insert(topupRequests).values({
    id: requestId,
    userId,
    amount: amount.toString(),
    status: "pending",
    notes: notes || null,
  });
  
  return requestId;
}

export async function getUserTopupRequests(userId: string): Promise<TopupRequest[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  
  return await db.select().from(topupRequests).where(eq(topupRequests.userId, userId));
}

export async function getAllTopupRequests(): Promise<TopupRequest[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  
  return await db.select().from(topupRequests);
}

export async function approveTopupRequest(requestId: string, adminId: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  const request = await db.select().from(topupRequests).where(eq(topupRequests.id, requestId)).limit(1);
  
  if (!request || request.length === 0) {
    throw new Error("Request not found");
  }
  
  const req = request[0];
  
  if (req.status !== "pending") {
    throw new Error("Request already processed");
  }
  
  // Add credits to user
  await addCredits(req.userId, parseInt(req.amount), `Top-up request approved (${requestId})`);
  
  // Update request status
  await db.update(topupRequests)
    .set({ 
      status: "approved", 
      processedAt: new Date(),
      processedBy: adminId 
    })
    .where(eq(topupRequests.id, requestId));
}

export async function rejectTopupRequest(requestId: string, adminId: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  await db.update(topupRequests)
    .set({ 
      status: "rejected", 
      processedAt: new Date(),
      processedBy: adminId 
    })
    .where(eq(topupRequests.id, requestId));
}



// Support Tickets
export async function createSupportTicket(data: InsertSupportTicket): Promise<SupportTicket> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(supportTickets).values(data);
  const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, data.id));
  return ticket;
}

export async function getUserSupportTickets(userId: string): Promise<SupportTicket[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(supportTickets).where(eq(supportTickets.userId, userId));
}

export async function getAllSupportTickets(): Promise<SupportTicket[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(supportTickets);
}

export async function getSupportTicket(ticketId: string): Promise<SupportTicket | null> {
  const db = await getDb();
  if (!db) return null;
  
  const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, ticketId));
  return ticket || null;
}

export async function updateSupportTicketStatus(ticketId: string, status: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  await db.update(supportTickets).set({ status: status as any, updatedAt: new Date() }).where(eq(supportTickets.id, ticketId));
  return true;
}

export async function createSupportReply(data: InsertSupportReply): Promise<SupportReply> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(supportReplies).values(data);
  const [reply] = await db.select().from(supportReplies).where(eq(supportReplies.id, data.id));
  
  // Update ticket's updatedAt timestamp
  await db.update(supportTickets).set({ updatedAt: new Date() }).where(eq(supportTickets.id, data.ticketId));
  
  return reply;
}

export async function getTicketReplies(ticketId: string): Promise<SupportReply[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(supportReplies).where(eq(supportReplies.ticketId, ticketId));
}



// App Settings
export async function getAppSettings(): Promise<AppSettings | null> {
  const db = await getDb();
  if (!db) return null;
  
  const [settings] = await db.select().from(appSettings).where(eq(appSettings.id, "default"));
  
  // If no settings exist, create default
  if (!settings) {
    await db.insert(appSettings).values({
      id: "default",
      appName: "Invoice Generator",
      appLogo: "",
      primaryColor: "#0f172a",
      secondaryColor: "#64748b",
      accentColor: "#1e293b",
      invoiceCost: 2,
    });
    const [newSettings] = await db.select().from(appSettings).where(eq(appSettings.id, "default"));
    return newSettings;
  }
  
  return settings;
}

export async function updateAppSettings(data: Partial<AppSettings>, userId: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  await db.update(appSettings)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(appSettings.id, "default"));
  
  return true;
}



// Beneficiaries
export async function createBeneficiary(data: Omit<InsertBeneficiary, 'id'>): Promise<string> {
  const db = await getDb();
  if (!db) return "";
  
  const id = crypto.randomUUID();
  await db.insert(beneficiaries).values({ ...data, id });
  return id;
}

export async function getUserBeneficiaries(userId: string, type?: string): Promise<Beneficiary[]> {
  const db = await getDb();
  if (!db) return [];
  
  if (type) {
    const results = await db.select().from(beneficiaries).where(eq(beneficiaries.userId, userId));
    return results.filter(b => b.type === type);
  }
  return await db.select().from(beneficiaries).where(eq(beneficiaries.userId, userId));
}

export async function updateBeneficiary(id: string, data: Partial<Beneficiary>): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  await db.update(beneficiaries).set(data).where(eq(beneficiaries.id, id));
  return true;
}

export async function deleteBeneficiary(id: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  await db.delete(beneficiaries).where(eq(beneficiaries.id, id));
  return true;
}

// User Management (Admin)
export async function getAllUsers(): Promise<any[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(users);
}

export async function updateUserProfile(userId: string, data: Partial<InsertUser>): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  await db.update(users).set(data).where(eq(users.id, userId));
  return true;
}

