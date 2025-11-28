import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, pgEnum, integer, boolean, uuid, jsonb, index, real } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const roleEnum = pgEnum("role", ["user", "admin"]);
export const subscriptionTierEnum = pgEnum("subscription_tier", ["free", "pro", "ultra"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["active", "canceled", "past_due", "unpaid", "trialing"]);
export const billingIntervalEnum = pgEnum("billing_interval", ["monthly", "yearly"]);
export const localeEnum = pgEnum("locale", ["en", "de"]);
export const invitationStatusEnum = pgEnum("invitation_status", ["pending", "accepted", "expired"]);

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  password: text("password"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  locale: localeEnum("locale").notNull().default("en"),
  role: roleEnum("role").notNull().default("user"),
  emailVerified: boolean("email_verified").notNull().default(false),
  authProvider: text("auth_provider").default("email"), // 'email' | 'google' | 'apple' | 'replit' | 'github'
  externalId: text("external_id"), // External provider user ID (Supabase auth.users.id)
  // Onboarding fields
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  onboardingSkipped: boolean("onboarding_skipped").notNull().default(false),
  useCase: text("use_case"), // User's primary use case (e.g., "developer", "business", "personal")
  companyName: varchar("company_name"),
  teamSize: varchar("team_size"), // e.g., "1-10", "11-50", "51-200", "200+"
  notificationsEnabled: boolean("notifications_enabled").notNull().default(true),
  productTourCompleted: boolean("product_tour_completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Subscriptions table
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  stripeCustomerId: text("stripe_customer_id").unique(),
  stripeSubscriptionId: text("stripe_subscription_id").unique(),
  stripePriceId: text("stripe_price_id"),
  tier: subscriptionTierEnum("tier").notNull().default("free"),
  status: subscriptionStatusEnum("status").notNull().default("active"),
  billingInterval: billingIntervalEnum("billing_interval"), // monthly/yearly (null for free tier)
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  // Scheduled changes (for downgrades and billing interval changes at period end)
  scheduledTier: subscriptionTierEnum("scheduled_tier"),
  scheduledBillingInterval: billingIntervalEnum("scheduled_billing_interval"),
  scheduledChangeDate: timestamp("scheduled_change_date"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Usage tracking table
export const usage = pgTable("usage", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  metric: text("metric").notNull(), // e.g., "api_calls", "storage_gb"
  value: integer("value").notNull().default(0),
  period: text("period").notNull(), // e.g., "2025-10" for monthly tracking
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// App Settings table (for global app configuration like theme)
export const appSettings = pgTable("app_settings", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").unique().notNull(), // e.g., "theme", "theme_user_mode_toggle"
  value: jsonb("value").notNull(), // JSON configuration
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
  updatedBy: varchar("updated_by").references(() => users.id), // Admin who updated it
});

// Theme History table (stores previous theme configurations)
export const themeHistory = pgTable("theme_history", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  themeData: jsonb("theme_data").notNull(), // Complete theme configuration
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  createdBy: varchar("created_by").references(() => users.id), // Admin who created it
  isActive: boolean("is_active").notNull().default(false), // Currently applied theme
});

// Invitations table (for admin-invited users)
export const invitations = pgTable("invitations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull(),
  token: varchar("token").unique().notNull(),
  role: roleEnum("role").notNull().default("user"),
  status: invitationStatusEnum("status").notNull().default("pending"),
  expiresAt: timestamp("expires_at").notNull(),
  createdBy: varchar("created_by").notNull().references(() => users.id), // Admin who sent invitation
  userId: varchar("user_id").references(() => users.id), // NULL until invitation is accepted
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Email verification tokens (for email/password auth)
export const verificationTokens = pgTable("verification_tokens", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token").unique().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Password reset tokens (for password recovery)
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token").unique().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Agent Sessions table
export const agentSessions = pgTable("agent_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull().default("New Chat"),
  provider: varchar("provider").notNull().default("openai"), // openai, anthropic, google
  model: varchar("model").notNull().default("gpt-4o-mini"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Agent Messages table
export const agentMessages = pgTable("agent_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id")
    .notNull()
    .references(() => agentSessions.id, { onDelete: "cascade" }),
  role: varchar("role").notNull(), // user, assistant, system
  content: text("content").notNull(),
  tokenCount: integer("token_count"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Token Usage table (per message/session)
export const tokenUsage = pgTable("token_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  sessionId: varchar("session_id")
    .references(() => agentSessions.id, { onDelete: "cascade" }),
  provider: varchar("provider").notNull(),
  model: varchar("model").notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  cost: real("cost").notNull().default(0), // Cost in USD
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  subscription: one(subscriptions, {
    fields: [users.id],
    references: [subscriptions.userId],
  }),
  usageRecords: many(usage),
  createdInvitations: many(invitations, {
    relationName: "invitationsCreatedBy",
  }),
  acceptedInvitation: one(invitations, {
    relationName: "invitationAcceptedBy",
    fields: [users.id],
    references: [invitations.userId],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
}));

export const usageRelations = relations(usage, ({ one }) => ({
  user: one(users, {
    fields: [usage.userId],
    references: [users.id],
  }),
}));

export const invitationsRelations = relations(invitations, ({ one }) => ({
  creator: one(users, {
    relationName: "invitationsCreatedBy",
    fields: [invitations.createdBy],
    references: [users.id],
  }),
  acceptedByUser: one(users, {
    relationName: "invitationAcceptedBy",
    fields: [invitations.userId],
    references: [users.id],
  }),
}));

// Agent relations
export const agentSessionsRelations = relations(agentSessions, ({ one, many }) => ({
  user: one(users, {
    fields: [agentSessions.userId],
    references: [users.id],
  }),
  messages: many(agentMessages),
  tokenUsage: many(tokenUsage),
}));

export const agentMessagesRelations = relations(agentMessages, ({ one }) => ({
  session: one(agentSessions, {
    fields: [agentMessages.sessionId],
    references: [agentSessions.id],
  }),
}));

export const tokenUsageRelations = relations(tokenUsage, ({ one }) => ({
  user: one(users, {
    fields: [tokenUsage.userId],
    references: [users.id],
  }),
  session: one(agentSessions, {
    fields: [tokenUsage.sessionId],
    references: [agentSessions.id],
  }),
}));

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users, {
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  locale: z.enum(["en", "de"]).optional(),
  role: z.enum(["user", "admin"]).optional(),
  emailVerified: z.boolean().optional(),
  onboardingCompleted: z.boolean().optional(),
  onboardingSkipped: z.boolean().optional(),
  useCase: z.string().optional(),
  companyName: z.string().optional(),
  teamSize: z.string().optional(),
  notificationsEnabled: z.boolean().optional(),
  productTourCompleted: z.boolean().optional(),
}).omit({
  createdAt: true,
  updatedAt: true,
});

// UpsertUser schema for Replit Auth
export const upsertUserSchema = z.object({
  id: z.string(),
  email: z.string().email().nullable().optional(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  profileImageUrl: z.string().url().nullable().optional(),
});

export const selectUserSchema = createSelectSchema(users);

export const updateUserSchema = insertUserSchema.partial().omit({
  email: true,
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectSubscriptionSchema = createSelectSchema(subscriptions);

export const insertUsageSchema = createInsertSchema(usage).omit({
  id: true,
  createdAt: true,
});

export const selectUsageSchema = createSelectSchema(usage);

export const insertAppSettingSchema = createInsertSchema(appSettings).omit({
  id: true,
  updatedAt: true,
});

export const selectAppSettingSchema = createSelectSchema(appSettings);

export const insertThemeHistorySchema = createInsertSchema(themeHistory).omit({
  id: true,
  createdAt: true,
});

export const selectThemeHistorySchema = createSelectSchema(themeHistory);

export const insertInvitationSchema = createInsertSchema(invitations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectInvitationSchema = createSelectSchema(invitations);

export const insertVerificationTokenSchema = createInsertSchema(verificationTokens).omit({
  id: true,
  createdAt: true,
});

export const selectVerificationTokenSchema = createSelectSchema(verificationTokens);

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
});

export const selectPasswordResetTokenSchema = createSelectSchema(passwordResetTokens);

// Agent schemas
export const insertAgentSessionSchema = createInsertSchema(agentSessions);
export const selectAgentSessionSchema = createSelectSchema(agentSessions);
export const insertAgentMessageSchema = createInsertSchema(agentMessages);
export const selectAgentMessageSchema = createSelectSchema(agentMessages);
export const insertTokenUsageSchema = createInsertSchema(tokenUsage);
export const selectTokenUsageSchema = createSelectSchema(tokenUsage);

// TypeScript types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type UpdateUser = z.infer<typeof updateUserSchema>;

export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptions.$inferSelect;

export type InsertUsage = z.infer<typeof insertUsageSchema>;
export type Usage = typeof usage.$inferSelect;

export type InsertAppSetting = z.infer<typeof insertAppSettingSchema>;
export type AppSetting = typeof appSettings.$inferSelect;

export type InsertThemeHistory = z.infer<typeof insertThemeHistorySchema>;
export type ThemeHistoryEntry = typeof themeHistory.$inferSelect;

export type InsertInvitation = z.infer<typeof insertInvitationSchema>;
export type Invitation = typeof invitations.$inferSelect;

export type InsertVerificationToken = z.infer<typeof insertVerificationTokenSchema>;
export type VerificationToken = typeof verificationTokens.$inferSelect;

export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

// Agent types
export type AgentSession = z.infer<typeof selectAgentSessionSchema>;
export type InsertAgentSession = z.infer<typeof insertAgentSessionSchema>;
export type AgentMessage = z.infer<typeof selectAgentMessageSchema>;
export type InsertAgentMessage = z.infer<typeof insertAgentMessageSchema>;
export type TokenUsage = z.infer<typeof selectTokenUsageSchema>;
export type InsertTokenUsage = z.infer<typeof insertTokenUsageSchema>;

// User with subscription (for joined queries)
export type UserWithSubscription = User & {
  subscription: Subscription | null;
};
