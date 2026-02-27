import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Users, Shield, Camera, Video, Paintbrush, Scissors, User } from "lucide-react";
import { format } from "date-fns";
import type { TeamMember } from "@shared/schema";

interface AdminUser {
  id: string;
  username: string;
  name: string;
  role: string;
  teamMemberId: string | null;
  createdAt: string;
}

const roleIcons: Record<string, React.ReactNode> = {
  admin: <Shield size={16} />,
  photographer: <Camera size={16} />,
  videographer: <Video size={16} />,
  editor: <Scissors size={16} />,
  makeup_artist: <Paintbrush size={16} />,
  assistant: <User size={16} />,
};

const roleColors: Record<string, string> = {
  admin: "bg-red-500/20 text-red-400",
  photographer: "bg-blue-500/20 text-blue-400",
  videographer: "bg-purple-500/20 text-purple-400",
  editor: "bg-green-500/20 text-green-400",
  makeup_artist: "bg-pink-500/20 text-pink-400",
  assistant: "bg-orange-500/20 text-orange-400",
};

export default function AdminUsers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    name: "",
    role: "",
    teamMemberId: "",
  });

  const { data: users = [], isLoading } = useQuery<AdminUser[]>({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const response = await fetch("/api/admin/users", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch users");
      return response.json();
    },
  });

  const { data: teamMembers = [] } = useQuery<TeamMember[]>({
    queryKey: ["team"],
    queryFn: async () => {
      const response = await fetch("/api/team", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch team");
      return response.json();
    },
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          teamMemberId: data.teamMemberId || null,
        }),
        credentials: "include",
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to create user");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setIsOpen(false);
      setFormData({ username: "", password: "", name: "", role: "", teamMemberId: "" });
      toast({ title: "User created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const formatRole = (role: string) => {
    return role.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  };

  const getTeamMemberName = (teamMemberId: string | null) => {
    if (!teamMemberId) return "N/A";
    const member = teamMembers.find(m => m.id === teamMemberId);
    return member?.name || "Unknown";
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">User Management</h1>
            <p className="text-muted-foreground">Manage login accounts for your team members.</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-user">
                <Plus size={16} className="mr-2" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10">
              <DialogHeader>
                <DialogTitle>Create New User Account</DialogTitle>
              </DialogHeader>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  createUserMutation.mutate(formData);
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label>Username</Label>
                  <Input
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="Enter username"
                    className="bg-white/5 border-white/10"
                    required
                    data-testid="input-username"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Password</Label>
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter password"
                    className="bg-white/5 border-white/10"
                    required
                    data-testid="input-password"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Display Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter display name"
                    className="bg-white/5 border-white/10"
                    required
                    data-testid="input-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) => setFormData({ ...formData, role: value })}
                  >
                    <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin (Full Access)</SelectItem>
                      <SelectItem value="photographer">Photographer</SelectItem>
                      <SelectItem value="videographer">Videographer</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                      <SelectItem value="makeup_artist">Makeup Artist</SelectItem>
                      <SelectItem value="assistant">Assistant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {formData.role && formData.role !== "admin" && (
                  <div className="space-y-2">
                    <Label>Link to Team Member</Label>
                    <Select
                      value={formData.teamMemberId}
                      onValueChange={(value) => setFormData({ ...formData, teamMemberId: value })}
                    >
                      <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-team-member">
                        <SelectValue placeholder="Select team member (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        {teamMembers.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.name} ({member.role})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Link this account to a team member profile to filter their assignments.
                    </p>
                  </div>
                )}
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={createUserMutation.isPending}
                  data-testid="button-submit"
                >
                  {createUserMutation.isPending ? "Creating..." : "Create User"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="bg-card/50 border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users size={20} />
              User Accounts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>No user accounts yet.</p>
              </div>
            ) : (
              <div className="rounded-md border border-white/10 overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-white/5">
                    <tr>
                      <th className="px-6 py-4 font-medium">Username</th>
                      <th className="px-6 py-4 font-medium">Name</th>
                      <th className="px-6 py-4 font-medium">Role</th>
                      <th className="px-6 py-4 font-medium">Team Member</th>
                      <th className="px-6 py-4 font-medium">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-white/5 transition-colors" data-testid={`row-user-${user.id}`}>
                        <td className="px-6 py-4 font-mono">{user.username}</td>
                        <td className="px-6 py-4">{user.name}</td>
                        <td className="px-6 py-4">
                          <Badge className={`${roleColors[user.role] || roleColors.assistant} flex items-center gap-1 w-fit`}>
                            {roleIcons[user.role]}
                            {formatRole(user.role)}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {getTeamMemberName(user.teamMemberId)}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {format(new Date(user.createdAt), "MMM d, yyyy")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
