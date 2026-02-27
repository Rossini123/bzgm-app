import { useQuery, useQueryClient } from "@tanstack/react-query";

interface AdminUser {
  id: string;
  name: string;
  role: string;
  teamMemberId: string | null;
  isAuthenticated: boolean;
}

export function useAuth() {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery<AdminUser>({
    queryKey: ["admin-auth"],
    queryFn: async () => {
      const response = await fetch("/api/admin/me", {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to check auth status");
      }
      return response.json();
    },
    retry: false,
    staleTime: 60000,
  });

  const logout = async () => {
    await fetch("/api/admin/logout", {
      method: "POST",
      credentials: "include",
    });
    queryClient.invalidateQueries({ queryKey: ["admin-auth"] });
  };

  const isAdmin = data?.role === "admin";

  return {
    user: data?.isAuthenticated ? { 
      id: data.id, 
      name: data.name, 
      role: data.role,
      teamMemberId: data.teamMemberId
    } : null,
    isLoading,
    isAuthenticated: data?.isAuthenticated || false,
    isAdmin,
    role: data?.role || null,
    error,
    logout,
  };
}
