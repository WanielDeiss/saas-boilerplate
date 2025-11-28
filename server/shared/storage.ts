// Reference: blueprint:javascript_database
// Reference: blueprint:javascript_log_in_with_replit
import {
  users, subscriptions, usage, appSettings, themeHistory, invitations,
  verificationTokens, passwordResetTokens,
  agentSessions, agentMessages, tokenUsage,
  type User, type InsertUser, type UpdateUser, type UpsertUser,
  type Subscription, type InsertSubscription,
  type Usage, type InsertUsage,
  type UserWithSubscription,
  type AppSetting, type InsertAppSetting,
  type ThemeHistoryEntry, type InsertThemeHistory,
  type Invitation, type InsertInvitation,
  type VerificationToken, type InsertVerificationToken,
  type PasswordResetToken, type InsertPasswordResetToken,
  type AgentSession, type InsertAgentSession,
  type AgentMessage, type InsertAgentMessage,
  type TokenUsage, type InsertTokenUsage,
} from "@shared/schema";
import { db } from "../db";
import { eq, and, sql, desc, asc, or, like, count, gte, lt } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserWithSubscription(id: string): Promise<UserWithSubscription | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: UpdateUser): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  
  // Subscription operations
  getSubscriptionByUserId(userId: string): Promise<Subscription | undefined>;
  getSubscriptionByStripeCustomerId(customerId: string): Promise<Subscription | undefined>;
  getSubscriptionByStripeSubscriptionId(subscriptionId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: string, data: Partial<InsertSubscription>): Promise<Subscription | undefined>;
  deleteSubscription(id: string): Promise<boolean>;
  
  // Usage operations
  getUsage(userId: string, metric: string, period: string): Promise<Usage | undefined>;
  incrementUsage(userId: string, metric: string, period: string, amount: number): Promise<Usage>;
  getUserUsageByPeriod(userId: string, period: string): Promise<Usage[]>;

  // Admin operations
  getAdminStats(): Promise<AdminStats>;
  listUsersAdmin(params: ListUsersParams): Promise<PaginatedResult<UserWithSubscription>>;
  listSubscriptionsAdmin(params: ListSubscriptionsParams): Promise<PaginatedResult<SubscriptionWithUser>>;
  getUsageAnalytics(): Promise<UsageAnalytics>;

  // App settings operations
  getAppSetting(key: string): Promise<AppSetting | undefined>;
  saveAppSetting(key: string, value: any, updatedBy: string): Promise<AppSetting>;

  // Theme history operations
  saveThemeHistory(themeData: any, createdBy: string): Promise<ThemeHistoryEntry>;
  getThemeHistory(limit?: number): Promise<ThemeHistoryEntry[]>;
  getThemeHistoryEntry(id: string): Promise<ThemeHistoryEntry | undefined>;

  // Invitation operations
  createInvitation(data: InsertInvitation): Promise<Invitation>;
  getInvitationByToken(token: string): Promise<Invitation | undefined>;
  getInvitationByEmail(email: string): Promise<Invitation | undefined>;
  getInvitationById(id: string): Promise<Invitation | undefined>;
  updateInvitationStatus(id: string, status: string, userId?: string): Promise<Invitation | undefined>;
  deleteInvitation(id: string): Promise<boolean>;
  listInvitationsByCreator(creatorId: string): Promise<Invitation[]>;
  listPendingInvitations(): Promise<Invitation[]>;

  // Email verification token operations
  createVerificationToken(data: InsertVerificationToken): Promise<VerificationToken>;
  getVerificationToken(token: string): Promise<VerificationToken | undefined>;
  deleteVerificationToken(token: string): Promise<boolean>;
  deleteVerificationTokensByUserId(userId: string): Promise<boolean>;
  // Atomic token replacement (delete old + create new in transaction)
  replaceVerificationToken(userId: string, data: Omit<InsertVerificationToken, 'userId'>): Promise<VerificationToken>;

  // Password reset token operations
  createPasswordResetToken(data: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  deletePasswordResetToken(token: string): Promise<boolean>;
  deletePasswordResetTokensByUserId(userId: string): Promise<boolean>;
  // Atomic token replacement (delete old + create new in transaction)
  replacePasswordResetToken(userId: string, data: Omit<InsertPasswordResetToken, 'userId'>): Promise<PasswordResetToken>;

  // OAuth user operations
  getUserByExternalId(externalId: string, provider: string): Promise<User | null>;
  upsertOAuthUser(data: {
    externalId: string;
    authProvider: string;
    email: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  }): Promise<User>;

  // Agent Session methods
  createAgentSession(data: InsertAgentSession): Promise<AgentSession>;
  getAgentSession(id: string): Promise<AgentSession | null>;
  getUserAgentSessions(userId: string): Promise<AgentSession[]>;
  updateAgentSession(id: string, data: Partial<AgentSession>): Promise<AgentSession | null>;
  deleteAgentSession(id: string): Promise<boolean>;

  // Agent Message methods
  addAgentMessage(data: InsertAgentMessage): Promise<AgentMessage>;
  getSessionMessages(sessionId: string): Promise<AgentMessage[]>;

  // Token Usage methods
  recordTokenUsage(data: InsertTokenUsage): Promise<TokenUsage>;
  getUserTokenUsage(userId: string, period?: string): Promise<TokenUsage[]>;
  getSessionTokenUsage(sessionId: string): Promise<TokenUsage[]>;

  // Onboarding operations
  getOnboardingStatus(userId: string): Promise<OnboardingStatus | undefined>;
  updateOnboardingData(userId: string, data: UpdateOnboardingData): Promise<User | undefined>;
  completeOnboarding(userId: string): Promise<User | undefined>;
  skipOnboarding(userId: string): Promise<User | undefined>;
  restartOnboarding(userId: string): Promise<User | undefined>;
}

// Admin types
export interface AdminStats {
  totalUsers: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  totalRevenue: number;
  usersThisMonth: number;
  subscriptionsThisMonth: number;
}

export interface ListUsersParams {
  page: number;
  limit: number;
  search?: string;
  role?: 'user' | 'admin';
  sortBy?: 'createdAt' | 'email' | 'firstName' | 'lastName';
  sortOrder?: 'asc' | 'desc';
}

export interface ListSubscriptionsParams {
  page: number;
  limit: number;
  tier?: 'free' | 'pro' | 'ultra';
  status?: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing';
  sortBy?: 'createdAt' | 'tier' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SubscriptionWithUser extends Subscription {
  user: User;
}

export interface UsageAnalytics {
  totalUsage: number;
  usageByMetric: { metric: string; total: number }[];
  topUsers: { userId: string; userName: string; total: number }[];
}

// Onboarding types
export interface OnboardingStatus {
  completed: boolean;
  skipped: boolean;
  productTourCompleted: boolean;
  useCase?: string | null;
  companyName?: string | null;
  teamSize?: string | null;
  notificationsEnabled: boolean;
}

export interface UpdateOnboardingData {
  useCase?: string;
  companyName?: string;
  teamSize?: string;
  notificationsEnabled?: boolean;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Check if this is the first user (make them admin)
    const [existingUserCount] = await db
      .select({ count: count() })
      .from(users);

    const isFirstUser = Number(existingUserCount?.count || 0) === 0;

    if (isFirstUser) {
      console.log('[Storage] First user detected - assigning admin role');
    }

    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        role: isFirstUser ? 'admin' : 'user', // First user becomes admin
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
          // Don't override role on update
        },
      })
      .returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserWithSubscription(id: string): Promise<UserWithSubscription | undefined> {
    const [result] = await db
      .select()
      .from(users)
      .leftJoin(subscriptions, eq(users.id, subscriptions.userId))
      .where(eq(users.id, id));

    if (!result) return undefined;

    return {
      ...result.users,
      subscription: result.subscriptions || null,
    };
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Check if this is the first user (make them admin and auto-verify)
    const [existingUserCount] = await db
      .select({ count: count() })
      .from(users);

    const isFirstUser = Number(existingUserCount?.count || 0) === 0;

    if (isFirstUser) {
      console.log('[Storage] First user detected - assigning admin role and auto-verifying email');
    }

    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        role: isFirstUser ? 'admin' : 'user', // First user becomes admin
        emailVerified: isFirstUser ? true : insertUser.emailVerified, // First user auto-verified
      })
      .returning();
    return user;
  }

  async updateUser(id: string, data: UpdateUser): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: sql`now()` })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Subscription operations
  async getSubscriptionByUserId(userId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));
    return subscription || undefined;
  }

  async getSubscriptionByStripeCustomerId(customerId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.stripeCustomerId, customerId));
    return subscription || undefined;
  }

  async getSubscriptionByStripeSubscriptionId(subscriptionId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.stripeSubscriptionId, subscriptionId));
    return subscription || undefined;
  }

  async createSubscription(insertSubscription: InsertSubscription): Promise<Subscription> {
    const [subscription] = await db
      .insert(subscriptions)
      .values(insertSubscription)
      .returning();
    return subscription;
  }

  async updateSubscription(id: string, data: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    const [subscription] = await db
      .update(subscriptions)
      .set({ ...data, updatedAt: sql`now()` })
      .where(eq(subscriptions.id, id))
      .returning();
    return subscription || undefined;
  }

  async deleteSubscription(id: string): Promise<boolean> {
    const result = await db.delete(subscriptions).where(eq(subscriptions.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Usage operations
  async getUsage(userId: string, metric: string, period: string): Promise<Usage | undefined> {
    const [usageRecord] = await db
      .select()
      .from(usage)
      .where(
        and(
          eq(usage.userId, userId),
          eq(usage.metric, metric),
          eq(usage.period, period)
        )
      );
    return usageRecord || undefined;
  }

  async incrementUsage(userId: string, metric: string, period: string, amount: number = 1): Promise<Usage> {
    const existing = await this.getUsage(userId, metric, period);

    if (existing) {
      const [updated] = await db
        .update(usage)
        .set({ value: existing.value + amount })
        .where(eq(usage.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(usage)
        .values({
          userId,
          metric,
          value: amount,
          period,
        })
        .returning();
      return created;
    }
  }

  async getUserUsageByPeriod(userId: string, period: string): Promise<Usage[]> {
    return await db
      .select()
      .from(usage)
      .where(
        and(
          eq(usage.userId, userId),
          eq(usage.period, period)
        )
      );
  }

  // Admin operations
  async getAdminStats(): Promise<AdminStats> {
    // Get total users
    const [totalUsersResult] = await db
      .select({ count: count() })
      .from(users);
    const totalUsers = totalUsersResult?.count || 0;

    // Get total subscriptions
    const [totalSubscriptionsResult] = await db
      .select({ count: count() })
      .from(subscriptions);
    const totalSubscriptions = totalSubscriptionsResult?.count || 0;

    // Get active subscriptions
    const [activeSubscriptionsResult] = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(eq(subscriptions.status, 'active'));
    const activeSubscriptions = activeSubscriptionsResult?.count || 0;

    // Calculate total revenue (simplified - in real app use Stripe data)
    const totalRevenue = 0; // TODO: Calculate from Stripe data

    // Get users this month
    const firstDayOfMonth = new Date();
    firstDayOfMonth.setDate(1);
    firstDayOfMonth.setHours(0, 0, 0, 0);

    const [usersThisMonthResult] = await db
      .select({ count: count() })
      .from(users)
      .where(sql`${users.createdAt} >= ${firstDayOfMonth.toISOString()}`);
    const usersThisMonth = usersThisMonthResult?.count || 0;

    // Get subscriptions this month
    const [subscriptionsThisMonthResult] = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(sql`${subscriptions.createdAt} >= ${firstDayOfMonth.toISOString()}`);
    const subscriptionsThisMonth = subscriptionsThisMonthResult?.count || 0;

    return {
      totalUsers: Number(totalUsers),
      totalSubscriptions: Number(totalSubscriptions),
      activeSubscriptions: Number(activeSubscriptions),
      totalRevenue,
      usersThisMonth: Number(usersThisMonth),
      subscriptionsThisMonth: Number(subscriptionsThisMonth),
    };
  }

  async listUsersAdmin(params: ListUsersParams): Promise<PaginatedResult<UserWithSubscription>> {
    const { page, limit, search, role, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [];
    if (search) {
      conditions.push(
        or(
          like(users.email, `%${search}%`),
          like(users.firstName, `%${search}%`),
          like(users.lastName, `%${search}%`)
        )
      );
    }
    if (role) {
      conditions.push(eq(users.role, role));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count
    const [totalResult] = await db
      .select({ count: count() })
      .from(users)
      .where(whereClause);
    const total = Number(totalResult?.count || 0);

    // Get paginated users with subscriptions
    const sortColumnMap = {
      createdAt: users.createdAt,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
    } as const;
    const sortColumn = sortColumnMap[sortBy as keyof typeof sortColumnMap] || users.createdAt;
    const orderByClause = sortOrder === 'asc' ? asc(sortColumn) : desc(sortColumn);

    const results = await db
      .select()
      .from(users)
      .leftJoin(subscriptions, eq(users.id, subscriptions.userId))
      .where(whereClause)
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);

    const items: UserWithSubscription[] = results.map((result) => ({
      ...result.users,
      subscription: result.subscriptions || null,
    }));

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async listSubscriptionsAdmin(params: ListSubscriptionsParams): Promise<PaginatedResult<SubscriptionWithUser>> {
    const { page, limit, tier, status, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [];
    if (tier) {
      conditions.push(eq(subscriptions.tier, tier));
    }
    if (status) {
      conditions.push(eq(subscriptions.status, status));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count
    const [totalResult] = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(whereClause);
    const total = Number(totalResult?.count || 0);

    // Get paginated subscriptions with users
    const sortColumnMap = {
      createdAt: subscriptions.createdAt,
      tier: subscriptions.tier,
      status: subscriptions.status,
    } as const;
    const sortColumn = sortColumnMap[sortBy as keyof typeof sortColumnMap] || subscriptions.createdAt;
    const orderByClause = sortOrder === 'asc' ? asc(sortColumn) : desc(sortColumn);

    const results = await db
      .select()
      .from(subscriptions)
      .innerJoin(users, eq(subscriptions.userId, users.id))
      .where(whereClause)
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);

    const items: SubscriptionWithUser[] = results.map((result) => ({
      ...result.subscriptions,
      user: result.users,
    }));

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getUsageAnalytics(): Promise<UsageAnalytics> {
    // Get total usage
    const [totalUsageResult] = await db
      .select({ total: sql<number>`SUM(${usage.value})` })
      .from(usage);
    const totalUsage = Number(totalUsageResult?.total || 0);

    // Get usage by metric
    const usageByMetricResults = await db
      .select({
        metric: usage.metric,
        total: sql<number>`SUM(${usage.value})`,
      })
      .from(usage)
      .groupBy(usage.metric);

    const usageByMetric = usageByMetricResults.map((row) => ({
      metric: row.metric,
      total: Number(row.total || 0),
    }));

    // Get top users by usage
    const topUsersResults = await db
      .select({
        userId: usage.userId,
        firstName: users.firstName,
        lastName: users.lastName,
        total: sql<number>`SUM(${usage.value})`,
      })
      .from(usage)
      .innerJoin(users, eq(usage.userId, users.id))
      .groupBy(usage.userId, users.firstName, users.lastName)
      .orderBy(desc(sql`SUM(${usage.value})`))
      .limit(10);

    const topUsers = topUsersResults.map((row) => ({
      userId: row.userId,
      userName: `${row.firstName || ''} ${row.lastName || ''}`.trim() || 'Unknown',
      total: Number(row.total || 0),
    }));

    return {
      totalUsage,
      usageByMetric,
      topUsers,
    };
  }

  // App settings operations
  async getAppSetting(key: string): Promise<AppSetting | undefined> {
    const [setting] = await db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, key));
    return setting || undefined;
  }

  async saveAppSetting(key: string, value: any, updatedBy: string): Promise<AppSetting> {
    const existing = await this.getAppSetting(key);

    if (existing) {
      const [updated] = await db
        .update(appSettings)
        .set({
          value,
          updatedBy,
          updatedAt: sql`now()`,
        })
        .where(eq(appSettings.key, key))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(appSettings)
        .values({
          key,
          value,
          updatedBy,
        })
        .returning();
      return created;
    }
  }

  // Theme history operations
  async saveThemeHistory(themeData: any, createdBy: string): Promise<ThemeHistoryEntry> {
    // Mark all existing themes as inactive
    await db
      .update(themeHistory)
      .set({ isActive: false })
      .where(eq(themeHistory.isActive, true));

    // Insert new theme history entry as active
    const [entry] = await db
      .insert(themeHistory)
      .values({
        themeData,
        createdBy,
        isActive: true,
      })
      .returning();
    return entry;
  }

  async getThemeHistory(limit: number = 20): Promise<ThemeHistoryEntry[]> {
    return await db
      .select()
      .from(themeHistory)
      .orderBy(desc(themeHistory.createdAt))
      .limit(limit);
  }

  async getThemeHistoryEntry(id: string): Promise<ThemeHistoryEntry | undefined> {
    const [entry] = await db
      .select()
      .from(themeHistory)
      .where(eq(themeHistory.id, id));
    return entry || undefined;
  }

  // Invitation operations
  async createInvitation(data: InsertInvitation): Promise<Invitation> {
    const [invitation] = await db
      .insert(invitations)
      .values(data)
      .returning();
    return invitation;
  }

  async getInvitationByToken(token: string): Promise<Invitation | undefined> {
    const [invitation] = await db
      .select()
      .from(invitations)
      .where(eq(invitations.token, token));
    return invitation || undefined;
  }

  async getInvitationByEmail(email: string): Promise<Invitation | undefined> {
    const [invitation] = await db
      .select()
      .from(invitations)
      .where(and(
        eq(invitations.email, email),
        eq(invitations.status, 'pending')
      ))
      .orderBy(desc(invitations.createdAt));
    return invitation || undefined;
  }

  async getInvitationById(id: string): Promise<Invitation | undefined> {
    const [invitation] = await db
      .select()
      .from(invitations)
      .where(eq(invitations.id, id));
    return invitation || undefined;
  }

  async updateInvitationStatus(
    id: string,
    status: string,
    userId?: string
  ): Promise<Invitation | undefined> {
    const updateData: any = {
      status,
      updatedAt: sql`now()`,
    };
    if (userId) {
      updateData.userId = userId;
    }

    const [updated] = await db
      .update(invitations)
      .set(updateData)
      .where(eq(invitations.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteInvitation(id: string): Promise<boolean> {
    const result = await db
      .delete(invitations)
      .where(eq(invitations.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async listInvitationsByCreator(creatorId: string): Promise<Invitation[]> {
    return await db
      .select()
      .from(invitations)
      .where(eq(invitations.createdBy, creatorId))
      .orderBy(desc(invitations.createdAt));
  }

  async listPendingInvitations(): Promise<Invitation[]> {
    return await db
      .select()
      .from(invitations)
      .where(eq(invitations.status, 'pending'))
      .orderBy(desc(invitations.createdAt));
  }

  // Email verification token operations
  async createVerificationToken(data: InsertVerificationToken): Promise<VerificationToken> {
    const [token] = await db
      .insert(verificationTokens)
      .values(data)
      .returning();
    return token;
  }

  async getVerificationToken(token: string): Promise<VerificationToken | undefined> {
    const [verificationToken] = await db
      .select()
      .from(verificationTokens)
      .where(eq(verificationTokens.token, token));
    return verificationToken || undefined;
  }

  async deleteVerificationToken(token: string): Promise<boolean> {
    const result = await db
      .delete(verificationTokens)
      .where(eq(verificationTokens.token, token))
      .returning();
    return result.length > 0;
  }

  async deleteVerificationTokensByUserId(userId: string): Promise<boolean> {
    const result = await db
      .delete(verificationTokens)
      .where(eq(verificationTokens.userId, userId))
      .returning();
    return result.length > 0;
  }

  // Atomic verification token replacement
  async replaceVerificationToken(
    userId: string,
    data: Omit<InsertVerificationToken, 'userId'>
  ): Promise<VerificationToken> {
    // Use transaction to ensure atomicity
    const result = await db.transaction(async (tx) => {
      // Delete old tokens
      await tx
        .delete(verificationTokens)
        .where(eq(verificationTokens.userId, userId));

      // Create new token
      const [token] = await tx
        .insert(verificationTokens)
        .values({ ...data, userId })
        .returning();

      return token;
    });

    return result;
  }

  // Password reset token operations
  async createPasswordResetToken(data: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const [token] = await db
      .insert(passwordResetTokens)
      .values(data)
      .returning();
    return token;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const [resetToken] = await db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token));
    return resetToken || undefined;
  }

  async deletePasswordResetToken(token: string): Promise<boolean> {
    const result = await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token))
      .returning();
    return result.length > 0;
  }

  async deletePasswordResetTokensByUserId(userId: string): Promise<boolean> {
    const result = await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.userId, userId))
      .returning();
    return result.length > 0;
  }

  // Atomic password reset token replacement
  async replacePasswordResetToken(
    userId: string,
    data: Omit<InsertPasswordResetToken, 'userId'>
  ): Promise<PasswordResetToken> {
    // Use transaction to ensure atomicity
    const result = await db.transaction(async (tx) => {
      // Delete old tokens
      await tx
        .delete(passwordResetTokens)
        .where(eq(passwordResetTokens.userId, userId));

      // Create new token
      const [token] = await tx
        .insert(passwordResetTokens)
        .values({ ...data, userId })
        .returning();

      return token;
    });

    return result;
  }

  // OAuth user operations
  async getUserByExternalId(externalId: string, provider: string): Promise<User | null> {
    const [user] = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.externalId, externalId),
          eq(users.authProvider, provider)
        )
      )
      .limit(1);
    return user || null;
  }

  async upsertOAuthUser(data: {
    externalId: string;
    authProvider: string;
    email: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  }): Promise<User> {
    // Try to find existing user by externalId
    let user = await this.getUserByExternalId(data.externalId, data.authProvider);

    if (user) {
      // Update existing user
      const [updated] = await db
        .update(users)
        .set({
          email: data.email,
          firstName: data.firstName || user.firstName,
          lastName: data.lastName || user.lastName,
          profileImageUrl: data.profileImageUrl || user.profileImageUrl,
          emailVerified: true, // OAuth emails are pre-verified
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id))
        .returning();
      return updated;
    }

    // Check if user exists with same email (link accounts)
    const [existingByEmail] = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existingByEmail) {
      // Link OAuth to existing account
      const [updated] = await db
        .update(users)
        .set({
          externalId: data.externalId,
          authProvider: data.authProvider,
          firstName: data.firstName || existingByEmail.firstName,
          lastName: data.lastName || existingByEmail.lastName,
          profileImageUrl: data.profileImageUrl || existingByEmail.profileImageUrl,
          emailVerified: true,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingByEmail.id))
        .returning();
      return updated;
    }

    // Create new user
    const [newUser] = await db
      .insert(users)
      .values({
        email: data.email,
        externalId: data.externalId,
        authProvider: data.authProvider,
        firstName: data.firstName || null,
        lastName: data.lastName || null,
        profileImageUrl: data.profileImageUrl || null,
        emailVerified: true,
        locale: 'en',
        role: 'user',
      })
      .returning();

    // Create free subscription
    await this.createSubscription({
      userId: newUser.id,
      tier: 'free',
      status: 'active',
    });

    return newUser;
  }

  // Agent Session methods
  async createAgentSession(data: InsertAgentSession): Promise<AgentSession> {
    const [session] = await db.insert(agentSessions).values(data).returning();
    return session;
  }

  async getAgentSession(id: string): Promise<AgentSession | null> {
    const [session] = await db
      .select()
      .from(agentSessions)
      .where(eq(agentSessions.id, id))
      .limit(1);
    return session || null;
  }

  async getUserAgentSessions(userId: string): Promise<AgentSession[]> {
    return db
      .select()
      .from(agentSessions)
      .where(eq(agentSessions.userId, userId))
      .orderBy(desc(agentSessions.updatedAt));
  }

  async updateAgentSession(
    id: string,
    data: Partial<AgentSession>
  ): Promise<AgentSession | null> {
    const [updated] = await db
      .update(agentSessions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(agentSessions.id, id))
      .returning();
    return updated || null;
  }

  async deleteAgentSession(id: string): Promise<boolean> {
    const result = await db.delete(agentSessions).where(eq(agentSessions.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Agent Message methods
  async addAgentMessage(data: InsertAgentMessage): Promise<AgentMessage> {
    const [message] = await db.insert(agentMessages).values(data).returning();
    return message;
  }

  async getSessionMessages(sessionId: string): Promise<AgentMessage[]> {
    return db
      .select()
      .from(agentMessages)
      .where(eq(agentMessages.sessionId, sessionId))
      .orderBy(agentMessages.createdAt);
  }

  // Token Usage methods
  async recordTokenUsage(data: InsertTokenUsage): Promise<TokenUsage> {
    const [usage] = await db.insert(tokenUsage).values(data).returning();
    return usage;
  }

  async getUserTokenUsage(userId: string, period?: string): Promise<TokenUsage[]> {
    if (period) {
      // Filter by period (e.g., "2025-11" for November 2025)
      const startDate = new Date(`${period}-01`);
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 1);

      return db
        .select()
        .from(tokenUsage)
        .where(
          and(
            eq(tokenUsage.userId, userId),
            gte(tokenUsage.createdAt, startDate),
            lt(tokenUsage.createdAt, endDate)
          )
        )
        .orderBy(desc(tokenUsage.createdAt));
    }

    return db
      .select()
      .from(tokenUsage)
      .where(eq(tokenUsage.userId, userId))
      .orderBy(desc(tokenUsage.createdAt));
  }

  async getSessionTokenUsage(sessionId: string): Promise<TokenUsage[]> {
    return db
      .select()
      .from(tokenUsage)
      .where(eq(tokenUsage.sessionId, sessionId))
      .orderBy(tokenUsage.createdAt);
  }

  // Onboarding operations
  async getOnboardingStatus(userId: string): Promise<OnboardingStatus | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;

    return {
      completed: user.onboardingCompleted,
      skipped: user.onboardingSkipped,
      productTourCompleted: user.productTourCompleted,
      useCase: user.useCase,
      companyName: user.companyName,
      teamSize: user.teamSize,
      notificationsEnabled: user.notificationsEnabled,
    };
  }

  async updateOnboardingData(userId: string, data: UpdateOnboardingData): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        ...data,
        updatedAt: sql`now()`,
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  async completeOnboarding(userId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        onboardingCompleted: true,
        updatedAt: sql`now()`,
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  async skipOnboarding(userId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        onboardingSkipped: true,
        updatedAt: sql`now()`,
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  async restartOnboarding(userId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        onboardingCompleted: false,
        onboardingSkipped: false,
        productTourCompleted: false,
        updatedAt: sql`now()`,
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }
}

export const storage = new DatabaseStorage();
