import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { CheckCircle, XCircle, Clock, Users, FileText, Wallet, MessageCircle, Send, Settings } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import Header from "@/components/Header";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function AdminDashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [location, setLocation] = useLocation();
  const { data: topupRequests, refetch } = trpc.admin.getAllTopupRequests.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });
  
  const { data: supportTickets, refetch: refetchTickets } = trpc.admin.getAllSupportTickets.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });
  
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [ticketReply, setTicketReply] = useState("");
  
  const { data: ticketReplies, refetch: refetchReplies } = trpc.support.getReplies.useQuery(
    { ticketId: selectedTicket || "" },
    { enabled: !!selectedTicket }
  );

  const approveMutation = trpc.admin.approveTopupRequest.useMutation({
    onSuccess: () => {
      toast.success("Top-up request approved!");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to approve request");
    },
  });

  const rejectMutation = trpc.admin.rejectTopupRequest.useMutation({
    onSuccess: () => {
      toast.success("Top-up request rejected");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to reject request");
    },
  });
  
  const updateTicketStatusMutation = trpc.admin.updateTicketStatus.useMutation({
    onSuccess: () => {
      toast.success("Ticket status updated!");
      refetchTickets();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update ticket");
    },
  });
  
  const addReplyMutation = trpc.support.addReply.useMutation({
    onSuccess: () => {
      toast.success("Reply sent!");
      setTicketReply("");
      refetchReplies();
      refetchTickets();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to send reply");
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p className="text-slate-600">Access denied. Admin privileges required.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleApprove = (requestId: string) => {
    if (window.confirm("Approve this top-up request?")) {
      approveMutation.mutate({ requestId });
    }
  };

  const handleReject = (requestId: string) => {
    if (window.confirm("Reject this top-up request?")) {
      rejectMutation.mutate({ requestId });
    }
  };

  const pendingRequests = topupRequests?.filter(r => r.status === "pending") || [];
  const processedRequests = topupRequests?.filter(r => r.status !== "pending") || [];

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="pt-24 pb-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-slate-900">{"Admin Dashboard"}</h1>
            <div className="flex gap-2">
              <Button onClick={() => setLocation("/admin/users")} variant="outline">
                <Users className="w-4 h-4 mr-2" />
                Manage Users
              </Button>
              <Button onClick={() => setLocation("/admin/settings")} variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                App Settings
              </Button>
            </div>
          </div>
          <p className="text-slate-600 mb-8">Manage top-up requests and system settings</p>

          {/* Stats Overview */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Pending Requests</p>
                    <p className="text-3xl font-bold text-slate-900">{pendingRequests.length}</p>
                  </div>
                  <Clock className="w-10 h-10 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Total Requests</p>
                    <p className="text-3xl font-bold text-slate-900">{topupRequests?.length || 0}</p>
                  </div>
                  <Wallet className="w-10 h-10 text-slate-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Approved</p>
                    <p className="text-3xl font-bold text-green-600">
                      {topupRequests?.filter(r => r.status === "approved").length || 0}
                    </p>
                  </div>
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Rejected</p>
                    <p className="text-3xl font-bold text-red-600">
                      {topupRequests?.filter(r => r.status === "rejected").length || 0}
                    </p>
                  </div>
                  <XCircle className="w-10 h-10 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Pending Requests */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Pending Top-up Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingRequests.length > 0 ? (
                <div className="space-y-3">
                  {pendingRequests.map((req) => (
                    <div key={req.id} className="p-4 border rounded-lg bg-yellow-50 border-yellow-200">
                      <div className="grid md:grid-cols-6 gap-4 items-center">
                        <div>
                          <p className="text-xs text-slate-600">User ID</p>
                          <p className="text-sm font-mono">{req.userId.substring(0, 12)}...</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-600">Amount</p>
                          <p className="text-lg font-bold">{req.amount} credits</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-600">Date</p>
                          <p className="text-sm">{req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "N/A"}</p>
                        </div>
                        <div className="md:col-span-2">
                          <p className="text-xs text-slate-600">Notes</p>
                          <p className="text-sm">{req.notes || "No notes"}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleApprove(req.id)}
                            size="sm"
                            disabled={approveMutation.isPending || rejectMutation.isPending}
                            className="flex-1"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            onClick={() => handleReject(req.id)}
                            size="sm"
                            variant="destructive"
                            disabled={approveMutation.isPending || rejectMutation.isPending}
                            className="flex-1"
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-slate-500 py-8">No pending requests</p>
              )}
            </CardContent>
          </Card>
          
          {/* Support Tickets */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Support Tickets
              </CardTitle>
            </CardHeader>
            <CardContent>
              {supportTickets && supportTickets.length > 0 ? (
                <div className="space-y-3">
                  {supportTickets.map((ticket) => (
                    <div key={ticket.id} className="p-4 border rounded-lg hover:bg-slate-50">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold">{ticket.subject}</h3>
                          <p className="text-sm text-slate-600 mt-1">{ticket.message}</p>
                          <p className="text-xs text-slate-500 mt-2">
                            User: {ticket.userId.substring(0, 12)}... | Created: {new Date(ticket.createdAt || "").toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            ticket.status === "open" ? "bg-green-100 text-green-800" :
                            ticket.status === "in_progress" ? "bg-blue-100 text-blue-800" :
                            ticket.status === "resolved" ? "bg-gray-100 text-gray-800" :
                            "bg-slate-100 text-slate-800"
                          }`}>
                            {ticket.status?.toUpperCase()}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            ticket.priority === "high" ? "bg-red-100 text-red-800" :
                            ticket.priority === "medium" ? "bg-yellow-100 text-yellow-800" :
                            "bg-green-100 text-green-800"
                          }`}>
                            {ticket.priority?.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedTicket(selectedTicket === ticket.id ? null : ticket.id)}
                        >
                          {selectedTicket === ticket.id ? "Hide" : "View"} Details
                        </Button>
                        {ticket.status !== "closed" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateTicketStatusMutation.mutate({ ticketId: ticket.id, status: "in_progress" })}
                            >
                              Mark In Progress
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateTicketStatusMutation.mutate({ ticketId: ticket.id, status: "resolved" })}
                            >
                              Mark Resolved
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateTicketStatusMutation.mutate({ ticketId: ticket.id, status: "closed" })}
                            >
                              Close Ticket
                            </Button>
                          </>
                        )}
                      </div>
                      {selectedTicket === ticket.id && (
                        <div className="mt-4 p-4 bg-slate-50 rounded-lg space-y-4">
                          {ticketReplies && ticketReplies.length > 0 && (
                            <div className="space-y-3">
                              <h4 className="font-semibold text-sm">Replies:</h4>
                              {ticketReplies.map((reply) => (
                                <div key={reply.id} className={`p-3 rounded ${
                                  reply.isAdmin === "true" ? "bg-blue-50 border-l-4 border-blue-500" : "bg-white"
                                }`}>
                                  <div className="flex justify-between items-start mb-1">
                                    <span className="font-semibold text-xs">
                                      {reply.isAdmin === "true" ? "Admin" : "User"}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                      {new Date(reply.createdAt || "").toLocaleString()}
                                    </span>
                                  </div>
                                  <p className="text-sm">{reply.message}</p>
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="space-y-2">
                            <Label>Admin Reply</Label>
                            <Textarea
                              value={ticketReply}
                              onChange={(e) => setTicketReply(e.target.value)}
                              placeholder="Type your reply..."
                              rows={3}
                            />
                            <Button
                              size="sm"
                              onClick={() => {
                                if (ticketReply.trim()) {
                                  addReplyMutation.mutate({
                                    id: `reply-${Date.now()}`,
                                    ticketId: ticket.id,
                                    message: ticketReply,
                                  });
                                }
                              }}
                              disabled={addReplyMutation.isPending}
                            >
                              <Send className="w-4 h-4 mr-2" />
                              Send Reply
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-slate-500 py-8">No support tickets yet</p>
              )}
            </CardContent>
          </Card>

          {/* Processed Requests History */}
          <Card>            <CardHeader>
              <CardTitle>Recent Processed Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {processedRequests.length > 0 ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-6 gap-4 font-semibold text-sm text-slate-600 pb-2 border-b">
                    <div>User ID</div>
                    <div>Amount</div>
                    <div>Status</div>
                    <div>Requested</div>
                    <div>Processed</div>
                    <div>Notes</div>
                  </div>
                  {processedRequests.slice(0, 20).map((req) => (
                    <div key={req.id} className="grid grid-cols-6 gap-4 text-sm py-2 border-b">
                      <div className="font-mono text-xs">{req.userId.substring(0, 12)}...</div>
                      <div className="font-semibold">{req.amount} credits</div>
                      <div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          req.status === "approved" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}>
                          {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "N/A"}
                      </div>
                      <div className="text-slate-600">
                        {req.processedAt ? new Date(req.processedAt).toLocaleDateString() : "-"}
                      </div>
                      <div className="text-slate-600 text-xs">{req.notes || "-"}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-slate-500 py-8">No processed requests yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

