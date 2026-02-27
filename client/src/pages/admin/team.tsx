import { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Mail, Phone, MoreHorizontal, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function AdminTeam() {
  const queryClient = useQueryClient();
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [newMember, setNewMember] = useState({
    name: "",
    role: "",
    email: "",
    phone: "",
    avatarInitials: "",
    status: "active",
    activeProjects: 0,
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['team'],
    queryFn: async () => {
      const response = await fetch('/api/team');
      if (!response.ok) throw new Error('Failed to fetch team');
      return response.json();
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: async (member: typeof newMember) => {
      const response = await fetch('/api/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(member),
      });
      if (!response.ok) throw new Error('Failed to add team member');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team'] });
      setIsAddingMember(false);
      setNewMember({
        name: "",
        role: "",
        email: "",
        phone: "",
        avatarInitials: "",
        status: "active",
        activeProjects: 0,
      });
    },
  });

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    // Auto-generate initials if not provided
    const initials = newMember.avatarInitials || newMember.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    
    addMemberMutation.mutate({
      ...newMember,
      avatarInitials: initials,
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">Team Management</h1>
            <p className="text-muted-foreground">Manage your crew, assign roles, and track availability.</p>
          </div>
          <Dialog open={isAddingMember} onOpenChange={setIsAddingMember}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-member">
                <Plus className="mr-2 h-4 w-4" /> Add Member
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10">
              <DialogHeader>
                <DialogTitle>Add Team Member</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddMember} className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    required
                    data-testid="input-member-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Input
                    value={newMember.role}
                    onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                    placeholder="e.g., Lead Cinematographer"
                    required
                    data-testid="input-member-role"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={newMember.email}
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    required
                    data-testid="input-member-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    value={newMember.phone}
                    onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                    required
                    data-testid="input-member-phone"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full bg-primary text-black hover:bg-primary/90"
                  disabled={addMemberMutation.isPending}
                  data-testid="button-save-member"
                >
                  {addMemberMutation.isPending ? "Adding..." : "Add Team Member"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teamMembers.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No team members yet. Click "Add Member" to get started.
            </div>
          ) : (
            teamMembers.map((member: any) => (
              <Card key={member.id} className="bg-card/50 border-white/10 group hover:border-primary/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <Badge variant="outline" className={`
                    ${member.status === 'active' ? 'text-green-400 border-green-400/30' : 
                      member.status === 'busy' ? 'text-yellow-400 border-yellow-400/30' : 
                      'text-red-400 border-red-400/30'}
                  `}>
                    {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white">
                    <MoreHorizontal size={16} />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center text-center mb-6">
                    <Avatar className="h-20 w-20 mb-4 border-2 border-white/10">
                      <AvatarFallback className="bg-primary/20 text-primary text-xl font-bold">
                        {member.avatarInitials}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="text-xl font-bold">{member.name}</h3>
                    <p className="text-sm text-primary">{member.role}</p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-white/10">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Mail className="mr-3 h-4 w-4" />
                      {member.email}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Phone className="mr-3 h-4 w-4" />
                      {member.phone}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Active Projects</span>
                    <span className="font-bold text-white bg-white/10 px-2 py-1 rounded">{member.activeProjects}</span>
                  </div>
                  
                  <TeamMemberRating memberId={member.id} />
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

function TeamMemberRating({ memberId }: { memberId: string }) {
  const { data } = useQuery({
    queryKey: ['team-ratings', memberId],
    queryFn: async () => {
      const res = await fetch(`/api/team-members/${memberId}/ratings`);
      if (!res.ok) return { averageRating: 0, totalRatings: 0 };
      return res.json();
    },
  });

  if (!data || data.totalRatings === 0) {
    return (
      <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center text-sm">
        <span className="text-muted-foreground">Rating</span>
        <span className="text-muted-foreground text-xs">No ratings yet</span>
      </div>
    );
  }

  return (
    <div className="mt-4 pt-4 border-t border-white/10">
      <div className="flex justify-between items-center text-sm">
        <span className="text-muted-foreground">Rating</span>
        <div className="flex items-center gap-1">
          <div className="flex" data-testid={`rating-stars-${memberId}`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  star <= Math.round(data.averageRating)
                    ? "fill-primary text-primary"
                    : "text-gray-600"
                }`}
              />
            ))}
          </div>
          <span className="text-white font-medium ml-1">{data.averageRating}</span>
          <span className="text-muted-foreground">({data.totalRatings})</span>
        </div>
      </div>
    </div>
  );
}
