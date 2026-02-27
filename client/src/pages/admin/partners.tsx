import { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit2, Trash2, Handshake, Eye, EyeOff, Building2, Upload } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Textarea } from "@/components/ui/textarea";
import { useUpload } from "@/hooks/use-upload";

const PARTNER_CATEGORIES = [
  { value: "school", label: "School" },
  { value: "hotel", label: "Hotel" },
  { value: "venue", label: "Venue" },
  { value: "company", label: "Company" },
  { value: "government", label: "Government" },
  { value: "ngo", label: "NGO" },
  { value: "other", label: "Other" },
];

interface Partner {
  id: string;
  name: string;
  logo?: string;
  website?: string;
  category?: string;
  description?: string;
  isPublished: number;
  sortOrder: number;
  createdAt: string;
}

export default function AdminPartners() {
  const queryClient = useQueryClient();
  const [isAddingPartner, setIsAddingPartner] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    logo: "",
    website: "",
    category: "",
    description: "",
    isPublished: 1,
    sortOrder: 0,
  });

  const { uploadFile, isUploading } = useUpload({
    onSuccess: (response) => {
      const publicUrl = `/api/uploads/public/${response.objectPath.split('/').pop()}`;
      setFormData(prev => ({ ...prev, logo: publicUrl }));
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      logo: "",
      website: "",
      category: "",
      description: "",
      isPublished: 1,
      sortOrder: 0,
    });
  };

  const { data: partners = [], isLoading } = useQuery<Partner[]>({
    queryKey: ["partners-admin"],
    queryFn: async () => {
      const response = await fetch("/api/partners/all", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch partners");
      return response.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await fetch("/api/partners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to create partner");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["partners-admin"] });
      setIsAddingPartner(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof formData> }) => {
      const response = await fetch(`/api/partners/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to update partner");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["partners-admin"] });
      setEditingPartner(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/partners/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete partner");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["partners-admin"] });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: async ({ id, isPublished }: { id: string; isPublished: number }) => {
      const response = await fetch(`/api/partners/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to update partner");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["partners-admin"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPartner) {
      updateMutation.mutate({ id: editingPartner.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };

  const openEditDialog = (partner: Partner) => {
    setFormData({
      name: partner.name,
      logo: partner.logo || "",
      website: partner.website || "",
      category: partner.category || "",
      description: partner.description || "",
      isPublished: partner.isPublished,
      sortOrder: partner.sortOrder,
    });
    setEditingPartner(partner);
  };

  const FormContent = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Partner Name *</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Lusaka Grand Hotel"
            required
            data-testid="input-partner-name"
          />
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
            <SelectTrigger data-testid="select-partner-category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {PARTNER_CATEGORIES.map(cat => (
                <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Logo</Label>
        <div className="flex gap-2 items-center">
          <Input
            value={formData.logo}
            onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
            placeholder="Logo URL or upload"
            className="flex-1"
            data-testid="input-partner-logo"
          />
          <Label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoUpload}
            />
            <Button type="button" variant="outline" size="sm" disabled={isUploading} asChild>
              <span><Upload size={16} className="mr-1" /> {isUploading ? "Uploading..." : "Upload"}</span>
            </Button>
          </Label>
        </div>
        {formData.logo && (
          <div className="mt-2">
            <img src={formData.logo} alt="Logo preview" className="h-16 w-auto object-contain bg-white/10 rounded p-2" />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>Website URL</Label>
        <Input
          value={formData.website}
          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
          placeholder="https://example.com"
          data-testid="input-partner-website"
        />
      </div>

      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Brief description of the partnership..."
          rows={2}
          data-testid="input-partner-description"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Sort Order</Label>
          <Input
            type="number"
            value={formData.sortOrder}
            onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
            data-testid="input-partner-sort"
          />
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={formData.isPublished.toString()} onValueChange={(v) => setFormData({ ...formData, isPublished: parseInt(v) })}>
            <SelectTrigger data-testid="select-partner-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Published</SelectItem>
              <SelectItem value="0">Draft</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={() => { setIsAddingPartner(false); setEditingPartner(null); resetForm(); }}>
          Cancel
        </Button>
        <Button type="submit" className="bg-primary text-black hover:bg-primary/90" data-testid="button-save-partner">
          {editingPartner ? "Update Partner" : "Add Partner"}
        </Button>
      </div>
    </form>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Partners & Collaborators</h1>
            <p className="text-muted-foreground">Manage organizations you've worked with</p>
          </div>
          <Dialog open={isAddingPartner} onOpenChange={setIsAddingPartner}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-partner">
                <Plus size={16} className="mr-2" /> Add Partner
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Partner</DialogTitle>
                <DialogDescription>Add an organization you've collaborated with</DialogDescription>
              </DialogHeader>
              <FormContent />
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading partners...</p>
          </div>
        ) : partners.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Handshake size={48} className="mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">No partners yet</h3>
              <p className="text-muted-foreground mb-4">Add organizations you've collaborated with to showcase on your website.</p>
              <Button onClick={() => setIsAddingPartner(true)} className="bg-primary text-black hover:bg-primary/90">
                <Plus size={16} className="mr-2" /> Add Your First Partner
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {partners.map((partner) => (
              <Card key={partner.id} className={`relative ${partner.isPublished === 0 ? 'opacity-60' : ''}`} data-testid={`card-partner-${partner.id}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {partner.logo ? (
                        <img src={partner.logo} alt={partner.name} className="w-12 h-12 object-contain bg-white/10 rounded p-1" />
                      ) : (
                        <div className="w-12 h-12 bg-primary/20 rounded flex items-center justify-center">
                          <Building2 size={24} className="text-primary" />
                        </div>
                      )}
                      <div>
                        <CardTitle className="text-lg">{partner.name}</CardTitle>
                        {partner.category && (
                          <Badge variant="secondary" className="mt-1 capitalize">{partner.category}</Badge>
                        )}
                      </div>
                    </div>
                    <Badge variant={partner.isPublished === 1 ? "default" : "secondary"}>
                      {partner.isPublished === 1 ? "Published" : "Draft"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {partner.description && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{partner.description}</p>
                  )}
                  {partner.website && (
                    <a href={partner.website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline block mb-3 truncate">
                      {partner.website}
                    </a>
                  )}
                  <div className="flex gap-2 mt-4">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => togglePublishMutation.mutate({ id: partner.id, isPublished: partner.isPublished === 1 ? 0 : 1 })}
                      data-testid={`button-toggle-partner-${partner.id}`}
                    >
                      {partner.isPublished === 1 ? <EyeOff size={14} /> : <Eye size={14} />}
                    </Button>
                    <Dialog open={editingPartner?.id === partner.id} onOpenChange={(open) => !open && setEditingPartner(null)}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" onClick={() => openEditDialog(partner)} data-testid={`button-edit-partner-${partner.id}`}>
                          <Edit2 size={14} />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle>Edit Partner</DialogTitle>
                          <DialogDescription>Update partner information</DialogDescription>
                        </DialogHeader>
                        <FormContent />
                      </DialogContent>
                    </Dialog>
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      onClick={() => { if (confirm("Delete this partner?")) deleteMutation.mutate(partner.id); }}
                      data-testid={`button-delete-partner-${partner.id}`}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
