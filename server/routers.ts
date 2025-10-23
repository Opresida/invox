import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  wallet: router({
    getBalance: protectedProcedure.query(async ({ ctx }) => {
      const credits = await db.getUserCredits(ctx.user.id);
      return { credits };
    }),
    
    createTopupRequest: protectedProcedure
      .input(z.object({ amount: z.number().positive(), notes: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        const requestId = await db.createTopupRequest(ctx.user.id, input.amount, input.notes);
        return { success: true, requestId };
      }),
    
    getTopupRequests: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserTopupRequests(ctx.user.id);
    }),
    
    deductCredits: protectedProcedure
      .input(z.object({ amount: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const credits = await db.getUserCredits(ctx.user.id);
        if (credits < input.amount) {
          throw new Error("Insufficient credits");
        }
        await db.deductCredits(ctx.user.id, input.amount, "Invoice download");
        return { success: true };
      }),
    
    getTransactions: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserTransactions(ctx.user.id);
    }),
  }),

  invoices: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserInvoices(ctx.user.id);
    }),
    
    get: protectedProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        return await db.getInvoice(input.id, ctx.user.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        id: z.string(),
        template: z.string().optional(),
        invoiceTitle: z.string().optional(),
        logo: z.string().optional(),
        logoSize: z.string().optional(),
        titleSize: z.string().optional(),
        printMargin: z.string().optional(),
        companyName: z.string().optional(),
        companyAddress: z.string().optional(),
        date: z.string().optional(),
        dueDate: z.string().optional(),
        invoiceNo: z.string().optional(),
        version: z.string().optional(),
        products: z.string().optional(),
        saleTerm: z.string().optional(),
        beneficiary: z.string().optional(),
        account: z.string().optional(),
        swift: z.string().optional(),
        beneficiaryAddress: z.string().optional(),
        bank: z.string().optional(),
        bankAddress: z.string().optional(),
        notes: z.string().optional(),
        onBehalfOf: z.string().optional(),
        stamp: z.string().optional(),
        signatureName: z.string().optional(),
        signature: z.string().optional(),
        billToFontSize: z.string().optional(),
        invoiceDetailsFontSize: z.string().optional(),
        productsFontSize: z.string().optional(),
        paymentDetailsFontSize: z.string().optional(),
        vat: z.string().optional(),
        serviceCharges: z.string().optional(),
        markup: z.string().optional(),
        currency: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Creating/saving draft is free - no credit deduction
        // Credits are only deducted when downloading PDF
        const invoice = await db.createInvoice({
          ...input,
          userId: ctx.user.id,
        });
        
        return invoice;
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.string(),
        template: z.string().optional(),
        invoiceTitle: z.string().optional(),
        logo: z.string().optional(),
        logoSize: z.string().optional(),
        titleSize: z.string().optional(),
        printMargin: z.string().optional(),
        companyName: z.string().optional(),
        companyAddress: z.string().optional(),
        date: z.string().optional(),
        dueDate: z.string().optional(),
        invoiceNo: z.string().optional(),
        version: z.string().optional(),
        products: z.string().optional(),
        saleTerm: z.string().optional(),
        beneficiary: z.string().optional(),
        account: z.string().optional(),
        swift: z.string().optional(),
        beneficiaryAddress: z.string().optional(),
        bank: z.string().optional(),
        bankAddress: z.string().optional(),
        notes: z.string().optional(),
        onBehalfOf: z.string().optional(),
        stamp: z.string().optional(),
        signatureName: z.string().optional(),
        signature: z.string().optional(),
        billToFontSize: z.string().optional(),
        invoiceDetailsFontSize: z.string().optional(),
        productsFontSize: z.string().optional(),
        paymentDetailsFontSize: z.string().optional(),
        vatPercentage: z.string().optional(),
        serviceCharges: z.string().optional(),
        markupPercentage: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return await db.updateInvoice(id, ctx.user.id, data);
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        return await db.deleteInvoice(input.id, ctx.user.id);
      }),
  }),

  admin: router({
    getAllTopupRequests: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }
      return await db.getAllTopupRequests();
    }),
    
    approveTopupRequest: protectedProcedure
      .input(z.object({ requestId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        await db.approveTopupRequest(input.requestId, ctx.user.id);
        return { success: true };
      }),
    
    rejectTopupRequest: protectedProcedure
      .input(z.object({ requestId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        await db.rejectTopupRequest(input.requestId, ctx.user.id);
        return { success: true };
      }),
    
    getAllSupportTickets: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }
      return await db.getAllSupportTickets();
    }),
    
    updateTicketStatus: protectedProcedure
      .input(z.object({ ticketId: z.string(), status: z.string() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        await db.updateSupportTicketStatus(input.ticketId, input.status);
        return { success: true };
      }),
    
    getAppSettings: publicProcedure.query(async () => {
      // Public endpoint - all users need to see invoice cost
      return await db.getAppSettings();
    }),
    
    updateAppSettings: protectedProcedure
      .input(z.object({
        appName: z.string().optional(),
        appLogo: z.string().optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
        accentColor: z.string().optional(),
        invoiceCost: z.number().optional(),
        supportEmail: z.string().optional(),
        responseTime: z.string().optional(),
        usdtWalletAddress: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        await db.updateAppSettings(input, ctx.user.id);
        return { success: true };
      }),
    
    getAllUsers: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }
      return await db.getAllUsers();
    }),
    
    updateUser: protectedProcedure
      .input(z.object({
        userId: z.string(),
        name: z.string().optional(),
        email: z.string().optional(),
        role: z.string().optional(),
        status: z.string().optional(),
        credits: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        const { userId, ...data } = input;
        await db.updateUserProfile(userId, data);
        return { success: true };
      }),
  }),
  
  beneficiaries: router({
    create: protectedProcedure
      .input(z.object({
        type: z.string(),
        name: z.string(),
        address: z.string().optional(),
        account: z.string().optional(),
        swift: z.string().optional(),
        bank: z.string().optional(),
        bankAddress: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createBeneficiary({ ...input, userId: ctx.user.id });
        return { id };
      }),
    
    getAll: protectedProcedure
      .input(z.object({ type: z.string().optional() }).optional())
      .query(async ({ ctx, input }) => {
        return await db.getUserBeneficiaries(ctx.user.id, input?.type);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.string(),
        name: z.string().optional(),
        address: z.string().optional(),
        account: z.string().optional(),
        swift: z.string().optional(),
        bank: z.string().optional(),
        bankAddress: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateBeneficiary(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteBeneficiary(input.id);
        return { success: true };
      }),
  }),
  
  support: router({
    createTicket: protectedProcedure
      .input(z.object({
        id: z.string(),
        subject: z.string(),
        message: z.string(),
        priority: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createSupportTicket({
          ...input,
          userId: ctx.user.id,
          priority: input.priority as any || "medium",
        });
      }),
    
    getMyTickets: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserSupportTickets(ctx.user.id);
    }),
    
    getTicket: protectedProcedure
      .input(z.object({ ticketId: z.string() }))
      .query(async ({ ctx, input }) => {
        return await db.getSupportTicket(input.ticketId);
      }),
    
    getReplies: protectedProcedure
      .input(z.object({ ticketId: z.string() }))
      .query(async ({ ctx, input }) => {
        return await db.getTicketReplies(input.ticketId);
      }),
    
    addReply: protectedProcedure
      .input(z.object({
        id: z.string(),
        ticketId: z.string(),
        message: z.string(),
        isAdmin: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createSupportReply({
          ...input,
          userId: ctx.user.id,
          isAdmin: ctx.user.role === "admin" ? "true" : "false",
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
