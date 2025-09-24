import { useQuery } from "@tanstack/react-query";
import type { User } from "@/types";

export function useAuth() {
  // Check if auth is disabled via environment variable
  const authDisabled = import.meta.env.VITE_AUTH_DISABLED === 'true';

  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: !authDisabled, // Don't make the query if auth is disabled
  });

  // If auth is disabled, return default values
  if (authDisabled) {
    return {
      user: {
        id: "local",
        email: "local@example.com",
        firstName: "Local",
        lastName: "User",
        profileImageUrl: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      isLoading: false,
      isAuthenticated: true,
    };
  }

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
