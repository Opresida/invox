import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Building2, Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Beneficiaries() {
  const { user, isAuthenticated, loading } = useAuth();
  const [location, setLocation] = useLocation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    type: "beneficiary",
    name: "",
    address: "",
    account: "",
    swift: "",
    bank: "",
    bankAddress: "",
  });

  const { data: beneficiaries, refetch } = trpc.beneficiaries.getAll.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createMutation = trpc.beneficiaries.create.useMutation({
    onSuccess: () => {
      toast.success("Beneficiary created successfully!");
      setIsDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create beneficiary");
    },
  });

  const updateMutation = trpc.beneficiaries.update.useMutation({
    onSuccess: () => {
      toast.success("Beneficiary updated successfully!");
      setIsDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update beneficiary");
    },
  });

  const deleteMutation = trpc.beneficiaries.delete.useMutation({
    onSuccess: () => {
      toast.success("Beneficiary deleted successfully!");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete beneficiary");
    },
  });

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  const resetForm = () => {
    setFormData({
      type: "beneficiary",
      name: "",
      address: "",
      account: "",
      swift: "",
      bank: "",
      bankAddress: "",
    });
    setEditingId(null);
  };

  const handleSubmit = () => {
    if (!formData.name) {
      toast.error("Name is required");
      return;
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (b: any) => {
    setEditingId(b.id);
    setFormData({
      type: b.type,
      name: b.name,
      address: b.address || "",
      account: b.account || "",
      swift: b.swift || "",
      bank: b.bank || "",
      bankAddress: b.bankAddress || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this beneficiary?")) {
      deleteMutation.mutate({ id });
    }
  };

  const beneficiaryList = beneficiaries?.filter((b: any) => b.type === "beneficiary") || [];
  const billToList = beneficiaries?.filter((b: any) => b.type === "billto") || [];

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="pt-24 pb-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Building2 className="w-8 h-8 text-slate-900" />
              <h1 className="text-4xl font-bold text-slate-900">{"Manage Beneficiaries"}</h1>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="w-4 h-4 mr-2" />
                  {"Add New"}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingId ? "Edit" : "Add"} {"Beneficiary"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Type</Label>
                    <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beneficiary">Beneficiary (Payment Details)</SelectItem>
                        <SelectItem value="billto">Bill To (Client)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Name *</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Company or person name"
                    />
                  </div>
                  <div>
                    <Label>Address</Label>
                    <Textarea
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Full address"
                    />
                  </div>
                  {formData.type === "beneficiary" && (
                    <>
                      <div>
                        <Label>Account Number</Label>
                        <Input
                          value={formData.account}
                          onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                          placeholder="Bank account number"
                        />
                      </div>
                      <div>
                        <Label>SWIFT Code</Label>
                        <Input
                          value={formData.swift}
                          onChange={(e) => setFormData({ ...formData, swift: e.target.value })}
                          placeholder="SWIFT/BIC code"
                        />
                      </div>
                      <div>
                        <Label>Bank Name</Label>
                        <Input
                          value={formData.bank}
                          onChange={(e) => setFormData({ ...formData, bank: e.target.value })}
                          placeholder="Bank name"
                        />
                      </div>
                      <div>
                        <Label>Bank Address</Label>
                        <Textarea
                          value={formData.bankAddress}
                          onChange={(e) => setFormData({ ...formData, bankAddress: e.target.value })}
                          placeholder="Bank address"
                        />
                      </div>
                    </>
                  )}
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSubmit}>
                      {editingId ? "Update" : "Create"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <p className="text-slate-600 mb-8">Save beneficiary and bill-to information for quick invoice creation</p>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Beneficiaries (Payment Details)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {beneficiaryList.length === 0 ? (
                    <p className="text-slate-500 text-center py-8">No beneficiaries saved yet</p>
                  ) : (
                    beneficiaryList.map((b: any) => (
                      <div key={b.id} className="border rounded p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold">{b.name}</h3>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(b)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDelete(b.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        {b.address && <p className="text-sm text-slate-600">{b.address}</p>}
                        {b.account && <p className="text-sm text-slate-600">Account: {b.account}</p>}
                        {b.swift && <p className="text-sm text-slate-600">SWIFT: {b.swift}</p>}
                        {b.bank && <p className="text-sm text-slate-600">Bank: {b.bank}</p>}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Bill To (Clients)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {billToList.length === 0 ? (
                    <p className="text-slate-500 text-center py-8">No clients saved yet</p>
                  ) : (
                    billToList.map((b: any) => (
                      <div key={b.id} className="border rounded p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold">{b.name}</h3>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(b)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDelete(b.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        {b.address && <p className="text-sm text-slate-600">{b.address}</p>}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

