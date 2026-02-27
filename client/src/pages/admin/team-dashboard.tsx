import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Calendar, Eye, Briefcase, Clock, CheckCircle2, PlayCircle, CircleDashed } from "lucide-react";
import { format } from "date-fns";
import type { Booking, WorkflowStage } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface TaskWithBooking {
  stage: WorkflowStage;
  booking: Booking;
}

export default function TeamDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: bookings = [], isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["my-bookings"],
    queryFn: async () => {
      const response = await fetch("/api/my-bookings", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch bookings");
      return response.json();
    },
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<TaskWithBooking[]>({
    queryKey: ["my-tasks"],
    queryFn: async () => {
      const response = await fetch("/api/my-tasks", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch tasks");
      return response.json();
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ stageId, status }: { stageId: string; status: string }) => {
      const response = await fetch(`/api/my-tasks/${stageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update task");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-tasks"] });
      toast({
        title: "Task updated",
        description: "Your task status has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const activeBookings = bookings.filter(b => b.status === "confirmed");
  const pendingBookings = bookings.filter(b => b.status === "pending");
  const completedBookings = bookings.filter(b => b.status === "completed");

  const pendingTasks = tasks.filter(t => t.stage.status === "pending");
  const inProgressTasks = tasks.filter(t => t.stage.status === "in_progress");
  const completedTasks = tasks.filter(t => t.stage.status === "completed");

  const getRoleBadgeColor = (role: string | undefined) => {
    switch (role) {
      case "photographer":
        return "bg-blue-500/20 text-blue-400";
      case "videographer":
        return "bg-purple-500/20 text-purple-400";
      case "editor":
        return "bg-green-500/20 text-green-400";
      case "makeup_artist":
        return "bg-pink-500/20 text-pink-400";
      case "assistant":
        return "bg-orange-500/20 text-orange-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  const formatRole = (role: string | undefined) => {
    if (!role) return "";
    return role.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "in_progress":
        return <PlayCircle className="h-5 w-5 text-blue-500" />;
      default:
        return <CircleDashed className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500/20 text-green-400">Completed</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-500/20 text-blue-400">In Progress</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const handleStartTask = (stageId: string) => {
    updateTaskMutation.mutate({ stageId, status: "in_progress" });
  };

  const handleCompleteTask = (stageId: string) => {
    updateTaskMutation.mutate({ stageId, status: "completed" });
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2" data-testid="text-welcome">
              Welcome, {user?.name}
            </h1>
            <div className="flex items-center gap-2">
              <p className="text-muted-foreground">Your assigned projects and tasks</p>
              <Badge className={getRoleBadgeColor(user?.role)} data-testid="badge-role">
                {formatRole(user?.role)}
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-card/50 border-white/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
              <Briefcase className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-active-count">{activeBookings.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-white/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Tasks</CardTitle>
              <CircleDashed className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-pending-tasks">{pendingTasks.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-white/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
              <PlayCircle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-400" data-testid="text-inprogress-tasks">{inProgressTasks.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-white/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400" data-testid="text-completed-tasks">{completedTasks.length}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card/50 border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              My Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tasksLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground" data-testid="text-no-tasks">
                <Clock className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>No tasks assigned to you yet.</p>
                <p className="text-sm mt-2">When you're assigned to a workflow stage, it will appear here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map(({ stage, booking }) => (
                  <div 
                    key={stage.id} 
                    className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                    data-testid={`task-${stage.id}`}
                  >
                    <div className="flex items-center gap-4">
                      {getStatusIcon(stage.status)}
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-medium">{stage.stageLabel}</h3>
                          {getStatusBadge(stage.status)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{booking.clientName}</span>
                          <span className="capitalize">{booking.serviceType}</span>
                          <span>{format(new Date(booking.projectDate), "MMM d, yyyy")}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {stage.status === "pending" && (
                        <Button 
                          size="sm" 
                          onClick={() => handleStartTask(stage.id)}
                          disabled={updateTaskMutation.isPending}
                          data-testid={`button-start-${stage.id}`}
                        >
                          <PlayCircle size={14} className="mr-1" />
                          Start
                        </Button>
                      )}
                      {stage.status === "in_progress" && (
                        <Button 
                          size="sm" 
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleCompleteTask(stage.id)}
                          disabled={updateTaskMutation.isPending}
                          data-testid={`button-complete-${stage.id}`}
                        >
                          <CheckCircle2 size={14} className="mr-1" />
                          Complete
                        </Button>
                      )}
                      <Link href={`/admin/bookings/${booking.id}`}>
                        <Button variant="outline" size="sm" data-testid={`button-view-task-${stage.id}`}>
                          <Eye size={14} className="mr-1" />
                          View Project
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-white/10">
          <CardHeader>
            <CardTitle>Your Assigned Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {bookingsLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground" data-testid="text-no-bookings">
                <Briefcase className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>No bookings assigned to you yet.</p>
                <p className="text-sm mt-2">When you're assigned to a project, it will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div 
                    key={booking.id} 
                    className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                    data-testid={`booking-${booking.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-medium">{booking.clientName}</h3>
                        <Badge 
                          variant={
                            booking.status === "confirmed" ? "default" : 
                            booking.status === "completed" ? "secondary" : 
                            "outline"
                          }
                        >
                          {booking.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="capitalize">{booking.serviceType}</span>
                        <span>{format(new Date(booking.projectDate), "MMM d, yyyy")}</span>
                      </div>
                    </div>
                    <Link href={`/admin/bookings/${booking.id}`}>
                      <Button variant="outline" size="sm" data-testid={`button-view-${booking.id}`}>
                        <Eye size={14} className="mr-1" />
                        View
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
