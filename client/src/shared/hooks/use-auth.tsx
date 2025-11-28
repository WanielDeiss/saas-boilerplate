// Reference: blueprint:javascript_log_in_with_replit
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/shared/lib/queryClient";
import type { UserWithSubscription } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading } = useQuery<UserWithSubscription>({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
