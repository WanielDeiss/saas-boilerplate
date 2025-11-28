import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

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

export function useOnboardingStatus() {
  return useQuery<OnboardingStatus>({
    queryKey: ["/api/onboarding/status"],
    retry: false,
  });
}

export function useUpdateOnboardingData() {
  const queryClient = useQueryClient();

  return useMutation<OnboardingStatus, Error, UpdateOnboardingData>({
    mutationFn: async (data) => {
      const response = await fetch("/api/onboarding/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to update onboarding data");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });
}

export function useCompleteOnboarding() {
  const queryClient = useQueryClient();

  return useMutation<OnboardingStatus, Error>({
    mutationFn: async () => {
      const response = await fetch("/api/onboarding/complete", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to complete onboarding");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });
}

export function useSkipOnboarding() {
  const queryClient = useQueryClient();

  return useMutation<OnboardingStatus, Error>({
    mutationFn: async () => {
      const response = await fetch("/api/onboarding/skip", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to skip onboarding");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });
}

export function useRestartOnboarding() {
  const queryClient = useQueryClient();

  return useMutation<OnboardingStatus, Error>({
    mutationFn: async () => {
      const response = await fetch("/api/onboarding/restart", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to restart onboarding");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });
}

export function useCompleteProductTour() {
  const queryClient = useQueryClient();

  return useMutation<OnboardingStatus, Error>({
    mutationFn: async () => {
      const response = await fetch("/api/onboarding/tour/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: true }),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to complete product tour");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });
}
