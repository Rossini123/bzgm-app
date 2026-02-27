import { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit2, Trash2, Save, X, FileText, Image, Code } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Textarea } from "@/components/ui/textarea";

const CONTENT_CATEGORIES = [
  { value: "hero", label: "Hero Section" },
  { value: "about", label: "About Section" },
  { value: "services", label: "Services" },
  { value: "portfolio", label: "Portfolio" },
  { value: "testimonials", label: "Testimonials" },
  { value: "contact", label: "Contact" },
  { value: "footer", label: "Footer" },
  { value: "general", label: "General" },
];

const CONTENT_TYPES = [
  { value: "text", label: "Text", icon: FileText },
  { value: "image", label: "Image URL", icon: Image },
  { value: "html", label: "HTML", icon: Code },
  { value: "json", label: "JSON", icon: Code },
];

export default function AdminContent() {
  const queryClient = useQueryClient();
  const [isAddingContent, setIsAddingContent] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");

  const [newContent, setNewContent] = useState({
    sectionKey: "",
    label: "",
    contentType: "text",
    content: "",
    category: "general",
    sortOrder: 0,
  });

  const [editContent, setEditContent] = useState({
    content: "",
    label: "",
    sortOrder: 0,
  });

  const { data: siteContent = [] } = useQuery({
    queryKey: ["site-content"],
    queryFn: async () => {
      const response = await fetch("/api/site-content", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch site content");
      return response.json();
    },
  });

  const addContentMutation = useMutation({
    mutationFn: async (content: typeof newContent) => {
      const response = await fetch("/api/site-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(content),
      });
      if (!response.ok) throw new Error("Failed to add content");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-content"] });
      setIsAddingContent(false);
      setNewContent({
        sectionKey: "",
        label: "",
        contentType: "text",
        content: "",
        category: "general",
        sortOrder: 0,
      });
    },
  });

  const updateContentMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await fetch(`/api/site-content/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error("Failed to update content");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-content"] });
      setEditingId(null);
    },
  });

  const deleteContentMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/site-content/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete content");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-content"] });
    },
  });

  const handleAddContent = (e: React.FormEvent) => {
    e.preventDefault();
    addContentMutation.mutate(newContent);
  };

  const handleUpdateContent = (id: string) => {
    updateContentMutation.mutate({ id, updates: editContent });
  };

  const startEditing = (item: any) => {
    setEditingId(item.id);
    setEditContent({
      content: item.content,
      label: item.label,
      sortOrder: item.sortOrder,
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditContent({ content: "", label: "", sortOrder: 0 });
  };

  const filteredContent = activeCategory === "all" 
    ? siteContent 
    : siteContent.filter((item: any) => item.category === activeCategory);

  const getContentTypeIcon = (type: string) => {
    const contentType = CONTENT_TYPES.find(t => t.value === type);
    if (!contentType) return <FileText className="h-4 w-4" />;
    const Icon = contentType.icon;
    return <Icon className="h-4 w-4" />;
  };

  const getCategoryLabel = (category: string) => {
    return CONTENT_CATEGORIES.find(c => c.value === category)?.label || category;
  };

  const groupedContent = CONTENT_CATEGORIES.reduce((acc, category) => {
    acc[category.value] = siteContent.filter((item: any) => item.category === category.value);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">Content Management</h1>
            <p className="text-muted-foreground">Edit website text, images, and content dynamically.</p>
          </div>
          <Dialog open={isAddingContent} onOpenChange={setIsAddingContent}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-content">
                <Plus className="mr-2 h-4 w-4" /> Add Content
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Content</DialogTitle>
                <DialogDescription>Create a new content block for your website.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddContent} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Section Key</Label>
                    <Input
                      value={newContent.sectionKey}
                      onChange={(e) => setNewContent({ ...newContent, sectionKey: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                      placeholder="e.g., hero_title"
                      required
                      data-testid="input-section-key"
                    />
                    <p className="text-xs text-muted-foreground">Unique identifier for this content</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Display Label</Label>
                    <Input
                      value={newContent.label}
                      onChange={(e) => setNewContent({ ...newContent, label: e.target.value })}
                      placeholder="e.g., Hero Title"
                      required
                      data-testid="input-content-label"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={newContent.category}
                      onValueChange={(value) => setNewContent({ ...newContent, category: value })}
                    >
                      <SelectTrigger data-testid="select-content-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CONTENT_CATEGORIES.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Content Type</Label>
                    <Select
                      value={newContent.contentType}
                      onValueChange={(value) => setNewContent({ ...newContent, contentType: value })}
                    >
                      <SelectTrigger data-testid="select-content-type">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {CONTENT_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Sort Order</Label>
                  <Input
                    type="number"
                    value={newContent.sortOrder}
                    onChange={(e) => setNewContent({ ...newContent, sortOrder: parseInt(e.target.value) || 0 })}
                    data-testid="input-sort-order"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Content</Label>
                  <Textarea
                    value={newContent.content}
                    onChange={(e) => setNewContent({ ...newContent, content: e.target.value })}
                    placeholder={newContent.contentType === "json" ? '{"key": "value"}' : "Enter your content here..."}
                    rows={5}
                    required
                    data-testid="textarea-content"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-primary text-black hover:bg-primary/90"
                  disabled={addContentMutation.isPending}
                  data-testid="button-save-content"
                >
                  {addContentMutation.isPending ? "Adding..." : "Add Content"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="bg-card/50 border-white/10">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold">{siteContent.length}</p>
                <p className="text-sm text-muted-foreground">Total Items</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-white/10">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold">{Object.keys(groupedContent).filter(k => groupedContent[k].length > 0).length}</p>
                <p className="text-sm text-muted-foreground">Active Sections</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-white/10">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold">{siteContent.filter((c: any) => c.contentType === "text").length}</p>
                <p className="text-sm text-muted-foreground">Text Blocks</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-white/10">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold">{siteContent.filter((c: any) => c.contentType === "image").length}</p>
                <p className="text-sm text-muted-foreground">Images</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
          <TabsList className="bg-card/50 border border-white/10 flex-wrap h-auto">
            <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
            {CONTENT_CATEGORIES.map((cat) => (
              <TabsTrigger key={cat.value} value={cat.value} data-testid={`tab-${cat.value}`}>
                {cat.label}
                {groupedContent[cat.value]?.length > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 justify-center">
                    {groupedContent[cat.value].length}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeCategory} className="mt-6">
            <div className="space-y-4">
              {filteredContent.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No content found. Add some content to get started.
                </div>
              ) : (
                filteredContent.map((item: any) => (
                  <Card key={item.id} className="bg-card/50 border-white/10" data-testid={`card-content-${item.id}`}>
                    <CardContent className="pt-6">
                      {editingId === item.id ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Label</Label>
                              <Input
                                value={editContent.label}
                                onChange={(e) => setEditContent({ ...editContent, label: e.target.value })}
                                data-testid="input-edit-label"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Sort Order</Label>
                              <Input
                                type="number"
                                value={editContent.sortOrder}
                                onChange={(e) => setEditContent({ ...editContent, sortOrder: parseInt(e.target.value) || 0 })}
                                data-testid="input-edit-sort-order"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Content</Label>
                            <Textarea
                              value={editContent.content}
                              onChange={(e) => setEditContent({ ...editContent, content: e.target.value })}
                              rows={5}
                              data-testid="textarea-edit-content"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="bg-primary text-black hover:bg-primary/90"
                              onClick={() => handleUpdateContent(item.id)}
                              disabled={updateContentMutation.isPending}
                              data-testid="button-save-edit"
                            >
                              <Save className="h-4 w-4 mr-1" />
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={cancelEditing}
                              data-testid="button-cancel-edit"
                            >
                              <X className="h-4 w-4 mr-1" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              {getContentTypeIcon(item.contentType)}
                              <h3 className="font-bold">{item.label}</h3>
                              <Badge variant="outline" className="text-xs">
                                {item.sectionKey}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {getCategoryLabel(item.category)}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground mt-2 max-h-24 overflow-hidden">
                              {item.contentType === "image" ? (
                                <div className="flex items-center gap-2">
                                  <img src={item.content} alt={item.label} className="h-16 w-auto rounded" />
                                  <span className="truncate">{item.content}</span>
                                </div>
                              ) : (
                                <pre className="whitespace-pre-wrap font-sans text-sm">
                                  {item.content.substring(0, 200)}
                                  {item.content.length > 200 && "..."}
                                </pre>
                              )}
                            </div>
                            {item.updatedBy && (
                              <p className="text-xs text-muted-foreground mt-2">
                                Last updated by: {item.updatedBy} on {new Date(item.updatedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-primary border-primary/30 hover:bg-primary/10"
                              onClick={() => startEditing(item)}
                              data-testid={`button-edit-${item.id}`}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-400 border-red-400/30 hover:bg-red-400/10"
                              onClick={() => {
                                if (confirm("Are you sure you want to delete this content?")) {
                                  deleteContentMutation.mutate(item.id);
                                }
                              }}
                              data-testid={`button-delete-${item.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
