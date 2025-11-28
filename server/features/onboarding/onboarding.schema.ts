import { z } from "zod";

// Schema for updating onboarding data
export const updateOnboardingDataSchema = z.object({
  useCase: z.string().min(1).max(100).optional(),
  companyName: z.string().min(1).max(255).optional(),
  teamSize: z.enum(["1", "2-10", "11-50", "51-200", "200+"]).optional(),
  notificationsEnabled: z.boolean().optional(),
});

// Schema for completing product tour
export const completeProductTourSchema = z.object({
  completed: z.boolean(),
});

export type UpdateOnboardingData = z.infer<typeof updateOnboardingDataSchema>;
export type CompleteProductTour = z.infer<typeof completeProductTourSchema>;
