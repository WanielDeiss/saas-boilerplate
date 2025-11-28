import { Router } from "express";
import { authenticate } from "../../shared/middleware/auth";
import { validate } from "../../shared/middleware/validate";
import * as handlers from "./onboarding.handlers";
import * as schemas from "./onboarding.schema";

export const onboardingRouter = Router();

// Get onboarding status
onboardingRouter.get("/status", authenticate, handlers.getOnboardingStatus);

// Update onboarding data (during initial setup)
onboardingRouter.post(
  "/data",
  authenticate,
  validate(schemas.updateOnboardingDataSchema),
  handlers.updateOnboardingData
);

// Complete onboarding
onboardingRouter.post("/complete", authenticate, handlers.completeOnboarding);

// Skip onboarding
onboardingRouter.post("/skip", authenticate, handlers.skipOnboarding);

// Restart onboarding (from Settings)
onboardingRouter.post("/restart", authenticate, handlers.restartOnboarding);

// Complete product tour
onboardingRouter.post(
  "/tour/complete",
  authenticate,
  validate(schemas.completeProductTourSchema),
  handlers.completeProductTour
);
