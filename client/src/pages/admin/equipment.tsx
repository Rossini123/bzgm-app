import { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Camera, Package, CheckCircle, AlertTriangle, ArrowLeftRight, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Textarea } from "@/components/ui/textarea";

const EQUIPMENT_CATEGORIES = [
  { value: "camera", label: "Camera" },
  { value: "lens", label: "Lens" },
  { value: "tripod", label: "Tripod" },
  { value: "lighting", label: "Lighting" },
  { value: "audio", label: "Audio" },
  { value: "drone", label: "Drone" },
  { value: "accessory", label: "Accessory" },
  { value: "other", label: "Other" },
];

const CONDITION_OPTIONS = [
  { value: "excellent", label: "Excellent" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "needs_repair", label: "Needs Repair" },
  { value: "retired", label: "Retired" },
];

const STATUS_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "checked_out", label: "Checked Out" },
  { value: "maintenance", label: "Maintenance" },
  { value: "retired", label: "Retired" },
];

export default function AdminEquipment() {
  const queryClient = useQueryClient();
  const [isAddingEquipment, setIsAddingEquipment] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  const [newEquipment, setNewEquipment] = useState({
    name: "",
    category: "",
    brand: "",
    model: "",
    serialNumber: "",
    purchasePrice: "",
    condition: "good",
    description: "",
  });

  const [checkoutData, setCheckoutData] = useState({
    teamMemberId: "",
    bookingId: "",
    expectedReturnAt: "",
    checkoutNotes: "",
  });

  const [returnData, setReturnData] = useState({
    returnNotes: "",
    conditionOnReturn: "good",
  });

  const { data: equipmentList = [] } = useQuery({
    queryKey: ["equipment"],
    queryFn: async () => {
      const response = await fetch("/api/equipment", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch equipment");
      return response.json();
    },
  });

  const { data: checkouts = [] } = useQuery({
    queryKey: ["equipment-checkouts"],
    queryFn: async () => {
      const response = await fetch("/api/equipment-checkouts", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch checkouts");
      return response.json();
    },
  });

  const { data: activeCheckouts = [] } = useQuery({
    queryKey: ["equipment-checkouts-active"],
    queryFn: async () => {
      const response = await fetch("/api/equipment-checkouts/active", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch active checkouts");
      return response.json();
    },
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ["team"],
    queryFn: async () => {
      const response = await fetch("/api/team", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch team");
      return response.json();
    },
  });

  const { data: bookings = [] } = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const response = await fetch("/api/bookings", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch bookings");
      return response.json();
    },
  });

  const addEquipmentMutation = useMutation({
    mutationFn: async (equipment: typeof newEquipment) => {
      const response = await fetch("/api/equipment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(equipment),
      });
      if (!response.ok) throw new Error("Failed to add equipment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      setIsAddingEquipment(false);
      setNewEquipment({
        name: "",
        category: "",
        brand: "",
        model: "",
        serialNumber: "",
        purchasePrice: "",
        condition: "good",
        description: "",
      });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/equipment-checkouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to checkout equipment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      queryClient.invalidateQueries({ queryKey: ["equipment-checkouts"] });
      queryClient.invalidateQueries({ queryKey: ["equipment-checkouts-active"] });
      setIsCheckoutOpen(false);
      setSelectedEquipment(null);
      setCheckoutData({ teamMemberId: "", bookingId: "", expectedReturnAt: "", checkoutNotes: "" });
    },
  });

  const returnMutation = useMutation({
    mutationFn: async ({ checkoutId, data }: { checkoutId: string; data: any }) => {
      const response = await fetch(`/api/equipment-checkouts/${checkoutId}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to return equipment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      queryClient.invalidateQueries({ queryKey: ["equipment-checkouts"] });
      queryClient.invalidateQueries({ queryKey: ["equipment-checkouts-active"] });
      setReturnData({ returnNotes: "", conditionOnReturn: "good" });
    },
  });

  const handleAddEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    addEquipmentMutation.mutate(newEquipment);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEquipment) return;
    checkoutMutation.mutate({
      equipmentId: selectedEquipment.id,
      ...checkoutData,
    });
  };

  const handleReturn = (checkoutId: string) => {
    returnMutation.mutate({ checkoutId, data: returnData });
  };

  const filteredEquipment = equipmentList.filter((item: any) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.model?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "all" || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "text-green-400 border-green-400/30";
      case "checked_out": return "text-yellow-400 border-yellow-400/30";
      case "maintenance": return "text-orange-400 border-orange-400/30";
      case "retired": return "text-red-400 border-red-400/30";
      default: return "text-gray-400 border-gray-400/30";
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case "excellent": return "text-green-400";
      case "good": return "text-blue-400";
      case "fair": return "text-yellow-400";
      case "needs_repair": return "text-orange-400";
      case "retired": return "text-red-400";
      default: return "text-gray-400";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "camera": return <Camera className="h-5 w-5" />;
      default: return <Package className="h-5 w-5" />;
    }
  };

  const getTeamMemberName = (id: string) => {
    const member = teamMembers.find((m: any) => m.id === id);
    return member?.name || "Unknown";
  };

  const getEquipmentName = (id: string) => {
    const item = equipmentList.find((e: any) => e.id === id);
    return item ? `${item.name} ${item.brand ? `(${item.brand})` : ""}` : "Unknown";
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">Equipment Management</h1>
            <p className="text-muted-foreground">Track cameras, lenses, and other gear inventory.</p>
          </div>
          <Dialog open={isAddingEquipment} onOpenChange={setIsAddingEquipment}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-equipment">
                <Plus className="mr-2 h-4 w-4" /> Add Equipment
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 max-w-md">
              <DialogHeader>
                <DialogTitle>Add Equipment</DialogTitle>
                <DialogDescription>Add new equipment to your inventory.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddEquipment} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={newEquipment.name}
                      onChange={(e) => setNewEquipment({ ...newEquipment, name: e.target.value })}
                      placeholder="e.g., Canon EOS R5"
                      required
                      data-testid="input-equipment-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={newEquipment.category}
                      onValueChange={(value) => setNewEquipment({ ...newEquipment, category: value })}
                    >
                      <SelectTrigger data-testid="select-equipment-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {EQUIPMENT_CATEGORIES.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Brand</Label>
                    <Input
                      value={newEquipment.brand}
                      onChange={(e) => setNewEquipment({ ...newEquipment, brand: e.target.value })}
                      placeholder="e.g., Canon"
                      data-testid="input-equipment-brand"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Model</Label>
                    <Input
                      value={newEquipment.model}
                      onChange={(e) => setNewEquipment({ ...newEquipment, model: e.target.value })}
                      placeholder="e.g., EOS R5"
                      data-testid="input-equipment-model"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Serial Number</Label>
                    <Input
                      value={newEquipment.serialNumber}
                      onChange={(e) => setNewEquipment({ ...newEquipment, serialNumber: e.target.value })}
                      data-testid="input-equipment-serial"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Condition</Label>
                    <Select
                      value={newEquipment.condition}
                      onValueChange={(value) => setNewEquipment({ ...newEquipment, condition: value })}
                    >
                      <SelectTrigger data-testid="select-equipment-condition">
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>
                      <SelectContent>
                        {CONDITION_OPTIONS.map((cond) => (
                          <SelectItem key={cond.value} value={cond.value}>{cond.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Purchase Price</Label>
                  <Input
                    value={newEquipment.purchasePrice}
                    onChange={(e) => setNewEquipment({ ...newEquipment, purchasePrice: e.target.value })}
                    placeholder="e.g., $3,899"
                    data-testid="input-equipment-price"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={newEquipment.description}
                    onChange={(e) => setNewEquipment({ ...newEquipment, description: e.target.value })}
                    placeholder="Additional notes about the equipment"
                    rows={2}
                    data-testid="textarea-equipment-description"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-primary text-black hover:bg-primary/90"
                  disabled={addEquipmentMutation.isPending}
                  data-testid="button-save-equipment"
                >
                  {addEquipmentMutation.isPending ? "Adding..." : "Add Equipment"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/50 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Items</p>
                  <p className="text-3xl font-bold">{equipmentList.length}</p>
                </div>
                <Package className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Available</p>
                  <p className="text-3xl font-bold text-green-400">
                    {equipmentList.filter((e: any) => e.status === "available").length}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Checked Out</p>
                  <p className="text-3xl font-bold text-yellow-400">
                    {equipmentList.filter((e: any) => e.status === "checked_out").length}
                  </p>
                </div>
                <ArrowLeftRight className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Needs Attention</p>
                  <p className="text-3xl font-bold text-orange-400">
                    {equipmentList.filter((e: any) => e.condition === "needs_repair" || e.status === "maintenance").length}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="inventory" className="w-full">
          <TabsList className="bg-card/50 border border-white/10">
            <TabsTrigger value="inventory" data-testid="tab-inventory">Inventory</TabsTrigger>
            <TabsTrigger value="checkouts" data-testid="tab-checkouts">Active Checkouts</TabsTrigger>
            <TabsTrigger value="history" data-testid="tab-history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="mt-6">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search equipment..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-equipment"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-[180px]" data-testid="select-filter-category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {EQUIPMENT_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEquipment.length === 0 ? (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  No equipment found. Add some equipment to get started.
                </div>
              ) : (
                filteredEquipment.map((item: any) => (
                  <Card key={item.id} className="bg-card/50 border-white/10 hover:border-primary/50 transition-colors" data-testid={`card-equipment-${item.id}`}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(item.category)}
                        <span className="text-sm text-muted-foreground capitalize">{item.category}</span>
                      </div>
                      <Badge variant="outline" className={getStatusColor(item.status)}>
                        {item.status.replace("_", " ")}
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      <h3 className="text-lg font-bold mb-1">{item.name}</h3>
                      {(item.brand || item.model) && (
                        <p className="text-sm text-primary mb-2">
                          {[item.brand, item.model].filter(Boolean).join(" ")}
                        </p>
                      )}
                      {item.serialNumber && (
                        <p className="text-xs text-muted-foreground mb-2">S/N: {item.serialNumber}</p>
                      )}
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
                        <span className={`text-sm ${getConditionColor(item.condition)}`}>
                          {item.condition.replace("_", " ")}
                        </span>
                        {item.status === "available" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-primary border-primary/30 hover:bg-primary/10"
                            onClick={() => {
                              setSelectedEquipment(item);
                              setIsCheckoutOpen(true);
                            }}
                            data-testid={`button-checkout-${item.id}`}
                          >
                            Check Out
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="checkouts" className="mt-6">
            <div className="space-y-4">
              {activeCheckouts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No active checkouts at the moment.
                </div>
              ) : (
                activeCheckouts.map((checkout: any) => (
                  <Card key={checkout.id} className="bg-card/50 border-white/10" data-testid={`card-checkout-${checkout.id}`}>
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-bold">{getEquipmentName(checkout.equipmentId)}</h3>
                          <p className="text-sm text-muted-foreground">
                            Checked out by: <span className="text-primary">{getTeamMemberName(checkout.teamMemberId)}</span>
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Since: {new Date(checkout.checkedOutAt).toLocaleDateString()}
                            {checkout.expectedReturnAt && (
                              <> | Expected return: {new Date(checkout.expectedReturnAt).toLocaleDateString()}</>
                            )}
                          </p>
                          {checkout.checkoutNotes && (
                            <p className="text-xs text-muted-foreground mt-2">Notes: {checkout.checkoutNotes}</p>
                          )}
                        </div>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              className="bg-primary text-black hover:bg-primary/90"
                              data-testid={`button-return-${checkout.id}`}
                            >
                              Return Equipment
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-card border-white/10">
                            <DialogHeader>
                              <DialogTitle>Return Equipment</DialogTitle>
                              <DialogDescription>Record the equipment return and its condition.</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <Label>Condition on Return</Label>
                                <Select
                                  value={returnData.conditionOnReturn}
                                  onValueChange={(value) => setReturnData({ ...returnData, conditionOnReturn: value })}
                                >
                                  <SelectTrigger data-testid="select-return-condition">
                                    <SelectValue placeholder="Select condition" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {CONDITION_OPTIONS.map((cond) => (
                                      <SelectItem key={cond.value} value={cond.value}>{cond.label}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label>Return Notes</Label>
                                <Textarea
                                  value={returnData.returnNotes}
                                  onChange={(e) => setReturnData({ ...returnData, returnNotes: e.target.value })}
                                  placeholder="Any issues or notes about the equipment"
                                  rows={3}
                                  data-testid="textarea-return-notes"
                                />
                              </div>
                              <Button
                                className="w-full bg-primary text-black hover:bg-primary/90"
                                onClick={() => handleReturn(checkout.id)}
                                disabled={returnMutation.isPending}
                                data-testid="button-confirm-return"
                              >
                                {returnMutation.isPending ? "Processing..." : "Confirm Return"}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <div className="space-y-4">
              {checkouts.filter((c: any) => c.status === "returned").length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No checkout history available.
                </div>
              ) : (
                checkouts
                  .filter((c: any) => c.status === "returned")
                  .map((checkout: any) => (
                    <Card key={checkout.id} className="bg-card/50 border-white/10" data-testid={`card-history-${checkout.id}`}>
                      <CardContent className="pt-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-bold">{getEquipmentName(checkout.equipmentId)}</h3>
                            <p className="text-sm text-muted-foreground">
                              Used by: <span className="text-primary">{getTeamMemberName(checkout.teamMemberId)}</span>
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(checkout.checkedOutAt).toLocaleDateString()} - {new Date(checkout.returnedAt).toLocaleDateString()}
                            </p>
                            {checkout.conditionOnReturn && (
                              <p className="text-xs mt-1">
                                Returned in: <span className={getConditionColor(checkout.conditionOnReturn)}>
                                  {checkout.conditionOnReturn.replace("_", " ")}
                                </span> condition
                              </p>
                            )}
                          </div>
                          <Badge variant="outline" className="text-green-400 border-green-400/30">
                            Returned
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))
              )}
            </div>
          </TabsContent>
        </Tabs>

        <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
          <DialogContent className="bg-card border-white/10">
            <DialogHeader>
              <DialogTitle>Check Out Equipment</DialogTitle>
              <DialogDescription>
                {selectedEquipment && `Checking out: ${selectedEquipment.name}`}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCheckout} className="space-y-4">
              <div className="space-y-2">
                <Label>Team Member</Label>
                <Select
                  value={checkoutData.teamMemberId}
                  onValueChange={(value) => setCheckoutData({ ...checkoutData, teamMemberId: value })}
                >
                  <SelectTrigger data-testid="select-checkout-team-member">
                    <SelectValue placeholder="Select team member" />
                  </SelectTrigger>
                  <SelectContent>
                    {teamMembers.map((member: any) => (
                      <SelectItem key={member.id} value={member.id}>{member.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Project (Optional)</Label>
                <Select
                  value={checkoutData.bookingId}
                  onValueChange={(value) => setCheckoutData({ ...checkoutData, bookingId: value })}
                >
                  <SelectTrigger data-testid="select-checkout-booking">
                    <SelectValue placeholder="Select project (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No specific project</SelectItem>
                    {bookings.map((booking: any) => (
                      <SelectItem key={booking.id} value={booking.id}>
                        {booking.projectTitle || booking.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Expected Return Date</Label>
                <Input
                  type="date"
                  value={checkoutData.expectedReturnAt}
                  onChange={(e) => setCheckoutData({ ...checkoutData, expectedReturnAt: e.target.value })}
                  data-testid="input-expected-return"
                />
              </div>
              <div className="space-y-2">
                <Label>Checkout Notes</Label>
                <Textarea
                  value={checkoutData.checkoutNotes}
                  onChange={(e) => setCheckoutData({ ...checkoutData, checkoutNotes: e.target.value })}
                  placeholder="Any notes about this checkout"
                  rows={2}
                  data-testid="textarea-checkout-notes"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-primary text-black hover:bg-primary/90"
                disabled={checkoutMutation.isPending || !checkoutData.teamMemberId}
                data-testid="button-confirm-checkout"
              >
                {checkoutMutation.isPending ? "Processing..." : "Confirm Checkout"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
