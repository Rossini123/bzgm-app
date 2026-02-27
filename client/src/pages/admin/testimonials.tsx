import { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Star, Edit2, Trash2, Quote, Eye, EyeOff } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Textarea } from "@/components/ui/textarea";

const PROJECT_TYPES = [
  { value: "wedding", label: "Wedding" },
  { value: "corporate", label: "Corporate" },
  { value: "commercial", label: "Commercial" },
  { value: "event", label: "Event" },
  { value: "portrait", label: "Portrait" },
  { value: "documentary", label: "Documentary" },
  { value: "music_video", label: "Music Video" },
  { value: "other", label: "Other" },
];

interface Testimonial {
  id: string;
  clientName: string;
  clientTitle?: string;
  clientImage?: string;
  content: string;
  rating: number;
  projectType?: string;
  isPublished: number;
  sortOrder: number;
  createdAt: string;
}

export default function AdminTestimonials() {
  const queryClient = useQueryClient();
  const [isAddingTestimonial, setIsAddingTestimonial] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  
  const [formData, setFormData] = useState({
    clientName: "",
    clientTitle: "",
    clientImage: "",
    content: "",
    rating: 5,
    projectType: "",
    isPublished: 1,
    sortOrder: 0,
  });

  const resetForm = () => {
    setFormData({
      clientName: "",
      clientTitle: "",
      clientImage: "",
      content: "",
      rating: 5,
      projectType: "",
      isPublished: 1,
      sortOrder: 0,
    });
  };

  const { data: testimonials = [], isLoading } = useQuery<Testimonial[]>({
    queryKey: ["testimonials-admin"],
    queryFn: async () => {
      const response = await fetch("/api/testimonials/all", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch testimonials");
      return response.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to create testimonial");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testimonials-admin"] });
      setIsAddingTestimonial(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof formData> }) => {
      const response = await fetch(`/api/testimonials/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to update testimonial");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testimonials-admin"] });
      setEditingTestimonial(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/testimonials/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete testimonial");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testimonials-admin"] });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: async ({ id, isPublished }: { id: string; isPublished: number }) => {
      const response = await fetch(`/api/testimonials/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to update testimonial");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["testimonials-admin"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTestimonial) {
      updateMutation.mutate({ id: editingTestimonial.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (testimonial: Testimonial) => {
    setFormData({
      clientName: testimonial.clientName,
      clientTitle: testimonial.clientTitle || "",
      clientImage: testimonial.clientImage || "",
      content: testimonial.content,
      rating: testimonial.rating,
      projectType: testimonial.projectType || "",
      isPublished: testimonial.isPublished,
      sortOrder: testimonial.sortOrder,
    });
    setEditingTestimonial(testimonial);
  };

  const StarRating = ({ rating, onChange }: { rating: number; onChange?: (rating: number) => void }) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 cursor-pointer transition-colors ${
              star <= rating ? "text-[#d4af37] fill-[#d4af37]" : "text-gray-400"
            }`}
            onClick={() => onChange?.(star)}
            data-testid={`star-${star}`}
          />
        ))}
      </div>
    );
  };

  const TestimonialForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="clientName">Client Name *</Label>
          <Input
            id="clientName"
            value={formData.clientName}
            onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
            placeholder="John Doe"
            required
            data-testid="input-client-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientTitle">Title / Company</Label>
          <Input
            id="clientTitle"
            value={formData.clientTitle}
            onChange={(e) => setFormData({ ...formData, clientTitle: e.target.value })}
            placeholder="CEO, Acme Corp"
            data-testid="input-client-title"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="clientImage">Client Photo URL</Label>
        <Input
          id="clientImage"
          value={formData.clientImage}
          onChange={(e) => setFormData({ ...formData, clientImage: e.target.value })}
          placeholder="https://example.com/photo.jpg"
          data-testid="input-client-image"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Testimonial Content *</Label>
        <Textarea
          id="content"
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          placeholder="Write the client's testimonial here..."
          rows={4}
          required
          data-testid="textarea-content"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Rating</Label>
          <StarRating rating={formData.rating} onChange={(rating) => setFormData({ ...formData, rating })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="projectType">Project Type</Label>
          <Select value={formData.projectType} onValueChange={(value) => setFormData({ ...formData, projectType: value })}>
            <SelectTrigger data-testid="select-project-type">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {PROJECT_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="sortOrder">Sort Order</Label>
          <Input
            id="sortOrder"
            type="number"
            value={formData.sortOrder}
            onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
            data-testid="input-sort-order"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isPublished"
          checked={formData.isPublished === 1}
          onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked ? 1 : 0 })}
          className="h-4 w-4"
          data-testid="checkbox-published"
        />
        <Label htmlFor="isPublished">Published (visible on website)</Label>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setIsAddingTestimonial(false);
            setEditingTestimonial(null);
            resetForm();
          }}
          data-testid="button-cancel"
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          className="bg-[#d4af37] hover:bg-[#c9a032] text-black"
          disabled={createMutation.isPending || updateMutation.isPending}
          data-testid="button-save"
        >
          {createMutation.isPending || updateMutation.isPending ? "Saving..." : editingTestimonial ? "Update Testimonial" : "Add Testimonial"}
        </Button>
      </div>
    </form>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Testimonials Manager</h1>
            <p className="text-gray-400">Manage customer reviews and testimonials</p>
          </div>
          <Dialog open={isAddingTestimonial} onOpenChange={setIsAddingTestimonial}>
            <DialogTrigger asChild>
              <Button 
                className="bg-[#d4af37] hover:bg-[#c9a032] text-black"
                onClick={() => {
                  resetForm();
                  setEditingTestimonial(null);
                }}
                data-testid="button-add-testimonial"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Testimonial
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-white">Add New Testimonial</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Add a customer review to display on your website
                </DialogDescription>
              </DialogHeader>
              <TestimonialForm />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
          <Card className="bg-gray-900/50 border-gray-800">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-[#d4af37]/20 flex items-center justify-center">
                  <Quote className="h-6 w-6 text-[#d4af37]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{testimonials.length}</p>
                  <p className="text-gray-400 text-sm">Total Testimonials</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Eye className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {testimonials.filter((t) => t.isPublished === 1).length}
                  </p>
                  <p className="text-gray-400 text-sm">Published</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {testimonials.length > 0
                      ? (testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length).toFixed(1)
                      : "0"}
                  </p>
                  <p className="text-gray-400 text-sm">Average Rating</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">All Testimonials</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-gray-400 text-center py-8">Loading testimonials...</p>
            ) : testimonials.length === 0 ? (
              <div className="text-center py-12">
                <Quote className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No testimonials yet</p>
                <p className="text-gray-500 text-sm">Add your first customer testimonial</p>
              </div>
            ) : (
              <div className="space-y-4">
                {testimonials.map((testimonial) => (
                  <div
                    key={testimonial.id}
                    className="bg-gray-800/50 rounded-lg p-4 border border-gray-700"
                    data-testid={`testimonial-${testimonial.id}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        {testimonial.clientImage ? (
                          <img
                            src={testimonial.clientImage}
                            alt={testimonial.clientName}
                            className="h-12 w-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-full bg-[#d4af37]/20 flex items-center justify-center">
                            <span className="text-[#d4af37] font-bold">
                              {testimonial.clientName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium text-white">{testimonial.clientName}</h3>
                            {testimonial.clientTitle && (
                              <span className="text-gray-400 text-sm">- {testimonial.clientTitle}</span>
                            )}
                          </div>
                          <StarRating rating={testimonial.rating} />
                          <p className="text-gray-300 mt-2 italic">"{testimonial.content}"</p>
                          <div className="flex items-center gap-2 mt-2">
                            {testimonial.projectType && (
                              <Badge variant="outline" className="text-xs">
                                {PROJECT_TYPES.find((t) => t.value === testimonial.projectType)?.label || testimonial.projectType}
                              </Badge>
                            )}
                            <Badge variant={testimonial.isPublished === 1 ? "default" : "secondary"}>
                              {testimonial.isPublished === 1 ? "Published" : "Draft"}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => togglePublishMutation.mutate({ 
                            id: testimonial.id, 
                            isPublished: testimonial.isPublished === 1 ? 0 : 1 
                          })}
                          title={testimonial.isPublished === 1 ? "Unpublish" : "Publish"}
                          data-testid={`button-toggle-publish-${testimonial.id}`}
                        >
                          {testimonial.isPublished === 1 ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-green-500" />
                          )}
                        </Button>
                        <Dialog open={editingTestimonial?.id === testimonial.id} onOpenChange={(open) => !open && setEditingTestimonial(null)}>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(testimonial)}
                              data-testid={`button-edit-${testimonial.id}`}
                            >
                              <Edit2 className="h-4 w-4 text-[#d4af37]" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-gray-900 border-gray-800 max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="text-white">Edit Testimonial</DialogTitle>
                              <DialogDescription className="text-gray-400">
                                Update this customer review
                              </DialogDescription>
                            </DialogHeader>
                            <TestimonialForm />
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (confirm("Are you sure you want to delete this testimonial?")) {
                              deleteMutation.mutate(testimonial.id);
                            }
                          }}
                          data-testid={`button-delete-${testimonial.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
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
