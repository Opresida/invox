import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Users, Edit, Save, X } from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import { useState } from "react";
import { useLocation } from "wouter";

export default function UserManagement() {
  const { user, isAuthenticated, loading } = useAuth();
  const [location, setLocation] = useLocation();
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  const { data: users, refetch } = trpc.admin.getAllUsers.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const updateUserMutation = trpc.admin.updateUser.useMutation({
    onSuccess: () => {
      toast.success("User updated successfully!");
      setEditingUser(null);
      setEditForm({});
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update user");
    },
  });

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated || user?.role !== "admin") {
    setLocation("/");
    return null;
  }

  const handleEdit = (u: any) => {
    setEditingUser(u.id);
    setEditForm({
      name: u.name || "",
      email: u.email || "",
      role: u.role || "user",
      status: u.status || "active",
      credits: u.credits || 0,
    });
  };

  const handleSave = (userId: string) => {
    updateUserMutation.mutate({
      userId,
      ...editForm,
    });
  };

  const handleCancel = () => {
    setEditingUser(null);
    setEditForm({});
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="pt-24 pb-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-slate-900" />
              <h1 className="text-4xl font-bold text-slate-900">User Management</h1>
            </div>
            <Button onClick={() => setLocation("/admin")} variant="outline">
              Back to Dashboard
            </Button>
          </div>
          <p className="text-slate-600 mb-8">View and manage user accounts</p>

          <Card>
            <CardHeader>
              <CardTitle>All Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Name</th>
                      <th className="text-left py-3 px-4">Email</th>
                      <th className="text-left py-3 px-4">Role</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Credits</th>
                      <th className="text-left py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users?.map((u: any) => (
                      <tr key={u.id} className="border-b">
                        {editingUser === u.id ? (
                          <>
                            <td className="py-3 px-4">
                              <Input
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                className="w-full"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <Input
                                value={editForm.email}
                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                className="w-full"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <Select
                                value={editForm.role}
                                onValueChange={(value) => setEditForm({ ...editForm, role: value })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="user">User</SelectItem>
                                  <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="py-3 px-4">
                              <Select
                                value={editForm.status}
                                onValueChange={(value) => setEditForm({ ...editForm, status: value })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="active">Active</SelectItem>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="suspended">Suspended</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="py-3 px-4">
                              <Input
                                type="number"
                                value={editForm.credits}
                                onChange={(e) => setEditForm({ ...editForm, credits: parseInt(e.target.value) })}
                                className="w-full"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex gap-2">
                                <Button size="sm" onClick={() => handleSave(u.id)}>
                                  <Save className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="outline" onClick={handleCancel}>
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="py-3 px-4">{u.name || "N/A"}</td>
                            <td className="py-3 px-4">{u.email || "N/A"}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded text-xs ${u.role === "admin" ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-900"}`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded text-xs ${
                                u.status === "active" ? "bg-green-100 text-green-800" :
                                u.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                                "bg-red-100 text-red-800"
                              }`}>
                                {u.status}
                              </span>
                            </td>
                            <td className="py-3 px-4">{u.credits || 0}</td>
                            <td className="py-3 px-4">
                              <Button size="sm" variant="outline" onClick={() => handleEdit(u)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

