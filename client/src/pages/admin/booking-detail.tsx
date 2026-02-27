import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  CheckCircle2, 
  Circle, 
  Clock, 
  PlayCircle,
  User,
  Calendar,
  Mail,
  Phone,
  Package,
  Plus,
  MessageSquare,
  Link2,
  FileVideo,
  FileImage,
  FileText,
  Trash2,
  Copy,
  ExternalLink
} from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import type { Booking, TeamMember, WorkflowStage, BookingRoleAssignment, WorkflowActivityLog, ClientTrackingToken, Deliverable, RawFile, FileSelection } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface WorkflowData {
  stages: WorkflowStage[];
  roles: BookingRoleAssignment[];
  activityLog: WorkflowActivityLog[];
}

export default function BookingDetail() {
  const [, params] = useRoute("/admin/bookings/:id");
  const bookingId = params?.id;
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [newNote, setNewNote] = useState("");
  const [isAddDeliverableOpen, setIsAddDeliverableOpen] = useState(false);
  const [isAddRawFileOpen, setIsAddRawFileOpen] = useState(false);
  const [newDeliverable, setNewDeliverable] = useState({
    fileName: "",
    fileType: "video",
    fileUrl: "",
    fileSize: "",
    description: "",
  });
  const [newRawFile, setNewRawFile] = useState({
    fileName: "",
    fileType: "video",
    thumbnailUrl: "",
    originalUrl: "",
    fileSize: "",
    duration: "",
    description: "",
  });

  const { data: booking, isLoading: bookingLoading } = useQuery<Booking>({
    queryKey: [`/api/bookings/${bookingId}`],
    enabled: !!bookingId,
  });

  const { data: workflow, isLoading: workflowLoading } = useQuery<WorkflowData>({
    queryKey: [`/api/bookings/${bookingId}/workflow`],
    enabled: !!bookingId,
  });

  const { data: teamMembers } = useQuery<TeamMember[]>({
    queryKey: ["/api/team"],
  });

  const { data: trackingTokens = [] } = useQuery<ClientTrackingToken[]>({
    queryKey: [`/api/bookings/${bookingId}/tracking-tokens`],
    enabled: !!bookingId,
  });

  const { data: deliverables = [] } = useQuery<Deliverable[]>({
    queryKey: [`/api/bookings/${bookingId}/deliverables`],
    enabled: !!bookingId,
  });

  const { data: rawFiles = [] } = useQuery<RawFile[]>({
    queryKey: [`/api/bookings/${bookingId}/raw-files`],
    enabled: !!bookingId,
  });

  const { data: fileSelections = [] } = useQuery<FileSelection[]>({
    queryKey: [`/api/bookings/${bookingId}/file-selections`],
    enabled: !!bookingId,
  });

  const initWorkflowMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/bookings/${bookingId}/workflow/initialize`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to initialize workflow");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/workflow`] });
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: async ({ stageId, updates }: { stageId: string; updates: any }) => {
      const res = await fetch(`/api/workflow/stages/${stageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update stage");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/workflow`] });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ roleId, updates }: { roleId: string; updates: any }) => {
      const res = await fetch(`/api/workflow/roles/${roleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update role");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/workflow`] });
    },
  });

  const addNoteMutation = useMutation({
    mutationFn: async (description: string) => {
      const res = await fetch(`/api/bookings/${bookingId}/workflow/activity`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add note");
      return res.json();
    },
    onSuccess: () => {
      setNewNote("");
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/workflow`] });
    },
  });

  const createTrackingTokenMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/bookings/${bookingId}/tracking-token`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create tracking link");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/tracking-tokens`] });
      const url = `${window.location.origin}/track/${data.token}`;
      navigator.clipboard.writeText(url).catch(() => {});
      toast({ title: "Tracking link created and copied to clipboard!" });
    },
    onError: () => {
      toast({ title: "Failed to create tracking link", variant: "destructive" });
    },
  });

  const addDeliverableMutation = useMutation({
    mutationFn: async (deliverable: typeof newDeliverable) => {
      const res = await fetch(`/api/bookings/${bookingId}/deliverables`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deliverable),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add deliverable");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/deliverables`] });
      setIsAddDeliverableOpen(false);
      setNewDeliverable({ fileName: "", fileType: "video", fileUrl: "", fileSize: "", description: "" });
      toast({ title: "Deliverable added successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to add deliverable", variant: "destructive" });
    },
  });

  const deleteDeliverableMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/deliverables/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete deliverable");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/deliverables`] });
      toast({ title: "Deliverable removed" });
    },
    onError: () => {
      toast({ title: "Failed to remove deliverable", variant: "destructive" });
    },
  });

  const addRawFileMutation = useMutation({
    mutationFn: async (file: typeof newRawFile) => {
      const res = await fetch(`/api/bookings/${bookingId}/raw-files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(file),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add raw file");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/raw-files`] });
      setIsAddRawFileOpen(false);
      setNewRawFile({ fileName: "", fileType: "video", thumbnailUrl: "", originalUrl: "", fileSize: "", duration: "", description: "" });
      toast({ title: "Raw file added for client selection!" });
    },
    onError: () => {
      toast({ title: "Failed to add raw file", variant: "destructive" });
    },
  });

  const deleteRawFileMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/raw-files/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete raw file");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/raw-files`] });
      toast({ title: "Raw file removed" });
    },
    onError: () => {
      toast({ title: "Failed to remove raw file", variant: "destructive" });
    },
  });

  const createSelectionLinkMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/bookings/${bookingId}/selection-link`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create selection link");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/file-selections`] });
      const url = `${window.location.origin}/select/${data.selectionToken}`;
      navigator.clipboard.writeText(url).catch(() => {});
      toast({ title: "Selection link created and copied!" });
    },
    onError: () => {
      toast({ title: "Failed to create selection link", variant: "destructive" });
    },
  });

  const approveSelectionMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/file-selections/${id}/approve`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to approve selection");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/file-selections`] });
      queryClient.invalidateQueries({ queryKey: [`/api/bookings/${bookingId}/raw-files`] });
      toast({ title: "Selection approved! Files ready for editing." });
    },
    onError: () => {
      toast({ title: "Failed to approve selection", variant: "destructive" });
    },
  });

  const copySelectionLink = async (token: string) => {
    const url = `${window.location.origin}/select/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Selection link copied!" });
    } catch {
      toast({ title: "Could not copy to clipboard", variant: "destructive" });
    }
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case "video": return <FileVideo className="w-5 h-5 text-blue-400" />;
      case "photo": return <FileImage className="w-5 h-5 text-green-400" />;
      default: return <FileText className="w-5 h-5 text-gray-400" />;
    }
  };

  const copyTrackingLink = async (token: string) => {
    const url = `${window.location.origin}/track/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Tracking link copied to clipboard!" });
    } catch {
      toast({ title: "Could not copy to clipboard", variant: "destructive" });
    }
  };

  const getStageIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="text-green-500" size={24} />;
      case "in_progress":
        return <PlayCircle className="text-primary" size={24} />;
      default:
        return <Circle className="text-muted-foreground" size={24} />;
    }
  };

  const getNextStatus = (currentStatus: string) => {
    if (currentStatus === "pending") return "in_progress";
    if (currentStatus === "in_progress") return "completed";
    return null;
  };

  if (bookingLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  if (!booking) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Booking not found</p>
          <Link href="/admin/bookings">
            <Button variant="outline" className="mt-4">Back to Bookings</Button>
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const hasWorkflow = workflow && workflow.stages.length > 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/bookings">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold" data-testid="text-booking-title">
              {booking.clientName}'s Booking
            </h1>
            <p className="text-muted-foreground text-sm">
              {format(new Date(booking.projectDate), "MMMM d, yyyy")}
            </p>
          </div>
          <Badge 
            variant={booking.status === "confirmed" ? "default" : booking.status === "completed" ? "secondary" : "outline"}
            className="ml-auto"
          >
            {booking.status}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle className="text-lg">Client Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <User size={16} className="text-muted-foreground" />
                <span data-testid="text-client-name">{booking.clientName}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={16} className="text-muted-foreground" />
                <span>{booking.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={16} className="text-muted-foreground" />
                <span>{booking.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-muted-foreground" />
                <span>{format(new Date(booking.projectDate), "PPP")}</span>
              </div>
              <div className="flex items-center gap-3">
                <Package size={16} className="text-muted-foreground" />
                <span className="capitalize">{booking.serviceType} - {booking.package}</span>
              </div>
              {booking.details && (
                <div className="pt-2 border-t border-white/10">
                  <p className="text-sm text-muted-foreground">{booking.details}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            {!hasWorkflow ? (
              <Card className="bg-card border-white/10">
                <CardContent className="py-12 text-center">
                  <Clock size={48} className="mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-serif text-xl font-semibold mb-2">No Workflow Started</h3>
                  <p className="text-muted-foreground mb-6">
                    Initialize the workflow to start tracking this project's progress
                  </p>
                  <Button 
                    onClick={() => initWorkflowMutation.mutate()}
                    disabled={initWorkflowMutation.isPending}
                    data-testid="button-init-workflow"
                  >
                    {initWorkflowMutation.isPending ? "Initializing..." : "Start Workflow"}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card className="bg-card border-white/10">
                  <CardHeader>
                    <CardTitle className="text-lg">Production Pipeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative">
                      <div className="absolute left-[11px] top-6 bottom-6 w-0.5 bg-white/10" />
                      <div className="space-y-4">
                        {workflow.stages.map((stage) => (
                          <div key={stage.id} className="flex items-start gap-4 relative" data-testid={`stage-${stage.stageKey}`}>
                            <div className="z-10 bg-card">
                              {getStageIcon(stage.status)}
                            </div>
                            <div className="flex-1 pb-4">
                              <div className="flex items-center justify-between">
                                <h4 className="font-medium">{stage.stageLabel}</h4>
                                {stage.status !== "completed" && (
                                  <Button
                                    size="sm"
                                    variant={stage.status === "in_progress" ? "default" : "outline"}
                                    onClick={() => {
                                      const nextStatus = getNextStatus(stage.status);
                                      if (nextStatus) {
                                        updateStageMutation.mutate({ 
                                          stageId: stage.id, 
                                          updates: { status: nextStatus } 
                                        });
                                      }
                                    }}
                                    disabled={updateStageMutation.isPending}
                                    data-testid={`button-advance-${stage.stageKey}`}
                                  >
                                    {stage.status === "pending" ? "Start" : "Complete"}
                                  </Button>
                                )}
                              </div>
                              <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                {stage.startedAt && (
                                  <span>Started: {format(new Date(stage.startedAt), "MMM d")}</span>
                                )}
                                {stage.completedAt && (
                                  <span>Completed: {format(new Date(stage.completedAt), "MMM d")}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-white/10">
                  <CardHeader>
                    <CardTitle className="text-lg">Team Assignments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {workflow.roles.map((role) => (
                        <div 
                          key={role.id} 
                          className="p-4 rounded-lg bg-white/5 border border-white/10"
                          data-testid={`role-${role.roleKey}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{role.roleLabel}</span>
                            <Badge variant={role.teamMemberId ? "default" : "outline"}>
                              {role.teamMemberId ? "Assigned" : "Unassigned"}
                            </Badge>
                          </div>
                          <Select
                            value={role.teamMemberId || ""}
                            onValueChange={(value) => {
                              updateRoleMutation.mutate({
                                roleId: role.id,
                                updates: { 
                                  teamMemberId: value || null,
                                  status: value ? "assigned" : "unassigned"
                                }
                              });
                            }}
                          >
                            <SelectTrigger className="bg-white/5 border-white/10" data-testid={`select-${role.roleKey}`}>
                              <SelectValue placeholder="Select team member" />
                            </SelectTrigger>
                            <SelectContent>
                              {teamMembers?.map((member) => (
                                <SelectItem key={member.id} value={member.id}>
                                  {member.name} ({member.role})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-white/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MessageSquare size={18} />
                      Activity Log
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2 mb-4">
                      <Input
                        placeholder="Add a note..."
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="bg-white/5 border-white/10"
                        data-testid="input-note"
                      />
                      <Button
                        onClick={() => newNote && addNoteMutation.mutate(newNote)}
                        disabled={!newNote || addNoteMutation.isPending}
                        data-testid="button-add-note"
                      >
                        <Plus size={16} />
                      </Button>
                    </div>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {workflow.activityLog.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">No activity yet</p>
                      ) : (
                        workflow.activityLog.map((activity) => (
                          <div 
                            key={activity.id} 
                            className="p-3 rounded bg-white/5 text-sm"
                            data-testid={`activity-${activity.id}`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-primary">{activity.performedBy}</span>
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(activity.createdAt), "MMM d, h:mm a")}
                              </span>
                            </div>
                            <p className="text-muted-foreground">{activity.description}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-white/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Link2 size={18} />
                      Client Portal
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Generate a link for the client to track their project progress
                    </p>
                    <Button
                      onClick={() => createTrackingTokenMutation.mutate()}
                      disabled={createTrackingTokenMutation.isPending}
                      className="w-full mb-4"
                      data-testid="button-generate-tracking-link"
                    >
                      <Link2 size={16} className="mr-2" />
                      {createTrackingTokenMutation.isPending ? "Generating..." : "Generate Tracking Link"}
                    </Button>
                    {trackingTokens.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">Existing links:</p>
                        {trackingTokens.map((token) => (
                          <div 
                            key={token.id}
                            className="flex items-center justify-between p-2 rounded bg-white/5 text-sm"
                          >
                            <span className="text-muted-foreground truncate max-w-[200px]">
                              /track/{token.token.slice(0, 8)}...
                            </span>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => copyTrackingLink(token.token)}
                                data-testid={`button-copy-link-${token.id}`}
                              >
                                <Copy size={14} />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => window.open(`/track/${token.token}`, "_blank")}
                                data-testid={`button-open-link-${token.id}`}
                              >
                                <ExternalLink size={14} />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-card border-white/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <FileVideo size={18} />
                        Deliverables
                      </span>
                      <Dialog open={isAddDeliverableOpen} onOpenChange={setIsAddDeliverableOpen}>
                        <DialogTrigger asChild>
                          <Button size="sm" data-testid="button-add-deliverable">
                            <Plus size={14} className="mr-1" /> Add File
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-card border-white/10">
                          <DialogHeader>
                            <DialogTitle>Add Deliverable</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>File Name</Label>
                              <Input
                                value={newDeliverable.fileName}
                                onChange={(e) => setNewDeliverable({ ...newDeliverable, fileName: e.target.value })}
                                placeholder="e.g., Wedding Highlight Video"
                                className="bg-white/5 border-white/10"
                                data-testid="input-deliverable-name"
                              />
                            </div>
                            <div>
                              <Label>File Type</Label>
                              <Select 
                                value={newDeliverable.fileType}
                                onValueChange={(value) => setNewDeliverable({ ...newDeliverable, fileType: value })}
                              >
                                <SelectTrigger className="bg-white/5 border-white/10">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="video">Video</SelectItem>
                                  <SelectItem value="photo">Photo</SelectItem>
                                  <SelectItem value="document">Document</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>File URL (Google Drive, Dropbox, etc.)</Label>
                              <Input
                                value={newDeliverable.fileUrl}
                                onChange={(e) => setNewDeliverable({ ...newDeliverable, fileUrl: e.target.value })}
                                placeholder="https://drive.google.com/..."
                                className="bg-white/5 border-white/10"
                                data-testid="input-deliverable-url"
                              />
                            </div>
                            <div>
                              <Label>File Size (optional)</Label>
                              <Input
                                value={newDeliverable.fileSize}
                                onChange={(e) => setNewDeliverable({ ...newDeliverable, fileSize: e.target.value })}
                                placeholder="e.g., 2.5 GB"
                                className="bg-white/5 border-white/10"
                                data-testid="input-deliverable-size"
                              />
                            </div>
                            <div>
                              <Label>Description (optional)</Label>
                              <Input
                                value={newDeliverable.description}
                                onChange={(e) => setNewDeliverable({ ...newDeliverable, description: e.target.value })}
                                placeholder="Brief description"
                                className="bg-white/5 border-white/10"
                                data-testid="input-deliverable-description"
                              />
                            </div>
                            <Button
                              onClick={() => addDeliverableMutation.mutate(newDeliverable)}
                              disabled={!newDeliverable.fileName || !newDeliverable.fileUrl || addDeliverableMutation.isPending}
                              className="w-full"
                              data-testid="button-save-deliverable"
                            >
                              {addDeliverableMutation.isPending ? "Adding..." : "Add Deliverable"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {deliverables.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No deliverables yet. Add files for the client to download.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {deliverables.map((file) => (
                          <div 
                            key={file.id}
                            className="flex items-center justify-between p-3 rounded bg-white/5"
                            data-testid={`deliverable-${file.id}`}
                          >
                            <div className="flex items-center gap-3">
                              {getFileIcon(file.fileType)}
                              <div>
                                <p className="font-medium text-sm">{file.fileName}</p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  {file.fileSize && <span>{file.fileSize}</span>}
                                  <Badge variant="outline" className={file.isLocked === 1 ? "text-yellow-400 border-yellow-400/30" : "text-green-400 border-green-400/30"}>
                                    {file.isLocked === 1 ? "Locked" : "Unlocked"}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-400 hover:text-red-300"
                              onClick={() => deleteDeliverableMutation.mutate(file.id)}
                              data-testid={`button-delete-deliverable-${file.id}`}
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-card border-white/10">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <FileImage size={18} />
                        Raw Files (for Client Selection)
                      </span>
                      <Dialog open={isAddRawFileOpen} onOpenChange={setIsAddRawFileOpen}>
                        <DialogTrigger asChild>
                          <Button size="sm" data-testid="button-add-raw-file">
                            <Plus size={14} className="mr-1" /> Add Raw File
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-card border-white/10">
                          <DialogHeader>
                            <DialogTitle>Add Raw File for Selection</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>File Name</Label>
                              <Input
                                value={newRawFile.fileName}
                                onChange={(e) => setNewRawFile({ ...newRawFile, fileName: e.target.value })}
                                placeholder="e.g., Ceremony Clip 001"
                                className="bg-white/5 border-white/10"
                                data-testid="input-raw-file-name"
                              />
                            </div>
                            <div>
                              <Label>File Type</Label>
                              <Select 
                                value={newRawFile.fileType}
                                onValueChange={(value) => setNewRawFile({ ...newRawFile, fileType: value })}
                              >
                                <SelectTrigger className="bg-white/5 border-white/10">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="video">Video</SelectItem>
                                  <SelectItem value="photo">Photo</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>Preview/Thumbnail URL (watermarked or low-res)</Label>
                              <Input
                                value={newRawFile.thumbnailUrl}
                                onChange={(e) => setNewRawFile({ ...newRawFile, thumbnailUrl: e.target.value })}
                                placeholder="https://..."
                                className="bg-white/5 border-white/10"
                                data-testid="input-raw-file-thumbnail"
                              />
                            </div>
                            <div>
                              <Label>Original File URL (admin only - never shared)</Label>
                              <Input
                                value={newRawFile.originalUrl}
                                onChange={(e) => setNewRawFile({ ...newRawFile, originalUrl: e.target.value })}
                                placeholder="https://drive.google.com/..."
                                className="bg-white/5 border-white/10"
                                data-testid="input-raw-file-original"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>File Size (optional)</Label>
                                <Input
                                  value={newRawFile.fileSize}
                                  onChange={(e) => setNewRawFile({ ...newRawFile, fileSize: e.target.value })}
                                  placeholder="e.g., 500 MB"
                                  className="bg-white/5 border-white/10"
                                />
                              </div>
                              <div>
                                <Label>Duration (optional)</Label>
                                <Input
                                  value={newRawFile.duration}
                                  onChange={(e) => setNewRawFile({ ...newRawFile, duration: e.target.value })}
                                  placeholder="e.g., 00:03:45"
                                  className="bg-white/5 border-white/10"
                                />
                              </div>
                            </div>
                            <Button
                              onClick={() => addRawFileMutation.mutate(newRawFile)}
                              disabled={!newRawFile.fileName || !newRawFile.thumbnailUrl || !newRawFile.originalUrl || addRawFileMutation.isPending}
                              className="w-full"
                              data-testid="button-save-raw-file"
                            >
                              {addRawFileMutation.isPending ? "Adding..." : "Add Raw File"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {rawFiles.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No raw files yet. Add files for the client to preview and select.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {rawFiles.map((file) => (
                          <div 
                            key={file.id}
                            className="flex items-center justify-between p-3 rounded bg-white/5"
                            data-testid={`raw-file-${file.id}`}
                          >
                            <div className="flex items-center gap-3">
                              {getFileIcon(file.fileType)}
                              <div>
                                <p className="font-medium text-sm">{file.fileName}</p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  {file.duration && <span>{file.duration}</span>}
                                  {file.fileSize && <span>• {file.fileSize}</span>}
                                  <Badge variant="outline" className={
                                    file.isSelected === 1 ? "text-green-400 border-green-400/30" : "text-gray-400 border-gray-400/30"
                                  }>
                                    {file.isSelected === 1 ? "Selected" : "Available"}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-400 hover:text-red-300"
                              onClick={() => deleteRawFileMutation.mutate(file.id)}
                              data-testid={`button-delete-raw-file-${file.id}`}
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-muted-foreground">Client Selection Links</p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => createSelectionLinkMutation.mutate()}
                          disabled={rawFiles.length === 0 || createSelectionLinkMutation.isPending}
                          data-testid="button-create-selection-link"
                        >
                          <Link2 size={14} className="mr-1" />
                          {createSelectionLinkMutation.isPending ? "Creating..." : "Create Selection Link"}
                        </Button>
                      </div>
                      {fileSelections.length > 0 && (
                        <div className="space-y-2">
                          {fileSelections.map((selection) => (
                            <div 
                              key={selection.id}
                              className="flex items-center justify-between p-2 rounded bg-white/5 text-sm"
                            >
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className={
                                  selection.status === "pending" ? "text-yellow-400 border-yellow-400/30" :
                                  selection.status === "submitted" ? "text-blue-400 border-blue-400/30" :
                                  "text-green-400 border-green-400/30"
                                }>
                                  {selection.status}
                                </Badge>
                                <span className="text-muted-foreground truncate max-w-[150px]">
                                  /select/{selection.selectionToken.slice(0, 8)}...
                                </span>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => copySelectionLink(selection.selectionToken)}
                                >
                                  <Copy size={14} />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => window.open(`/select/${selection.selectionToken}`, "_blank")}
                                >
                                  <ExternalLink size={14} />
                                </Button>
                                {selection.status === "submitted" && (
                                  <Button
                                    size="sm"
                                    variant="default"
                                    className="bg-green-600 hover:bg-green-700"
                                    onClick={() => approveSelectionMutation.mutate(selection.id)}
                                    disabled={approveSelectionMutation.isPending}
                                    data-testid={`button-approve-selection-${selection.id}`}
                                  >
                                    Approve
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
