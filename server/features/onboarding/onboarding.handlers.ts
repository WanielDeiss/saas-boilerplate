import type { Response } from "express";
import type { AuthRequest } from "../../shared/middleware/auth";
import { storage } from "../../shared/storage";
import { NotFoundError } from "../../shared/lib/errors";

// Get onboarding status
export async function getOnboardingStatus(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  const status = await storage.getOnboardingStatus(userId);
  if (!status) {
    throw new NotFoundError("User not found");
  }

  res.json(status);
}

// Update onboarding data (for initial setup)
export async function updateOnboardingData(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const data = req.body;

  const user = await storage.updateOnboardingData(userId, data);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const status = await storage.getOnboardingStatus(userId);
  res.json(status);
}

// Complete onboarding
export async function completeOnboarding(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  const user = await storage.completeOnboarding(userId);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const status = await storage.getOnboardingStatus(userId);
  res.json(status);
}

// Skip onboarding
export async function skipOnboarding(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  const user = await storage.skipOnboarding(userId);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const status = await storage.getOnboardingStatus(userId);
  res.json(status);
}

// Restart onboarding (from Settings page)
export async function restartOnboarding(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  const user = await storage.restartOnboarding(userId);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const status = await storage.getOnboardingStatus(userId);
  res.json(status);
}

// Complete product tour
export async function completeProductTour(req: AuthRequest, res: Response) {
  const userId = req.userId!;

  const user = await storage.updateUser(userId, {
    productTourCompleted: true,
  });

  if (!user) {
    throw new NotFoundError("User not found");
  }

  const status = await storage.getOnboardingStatus(userId);
  res.json(status);
}
