import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getLoginUrl } from "@/const";
import { MessageCircle, Send, Mail, HelpCircle, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Header from "@/components/Header";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function Support() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("medium");
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState("");

  const { data: appSettings } = trpc.admin.getAppSettings.useQuery();

  const { data: tickets, refetch: refetchTickets } = trpc.support.getMyTickets.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: selectedTicketData } = trpc.support.getTicket.useQuery(
    { ticketId: selectedTicket || "" },
    { enabled: !!selectedTicket }
  );

  const { data: replies, refetch: refetchReplies } = trpc.support.getReplies.useQuery(
    { ticketId: selectedTicket || "" },
    { enabled: !!selectedTicket }
  );

  const createTicketMutation = trpc.support.createTicket.useMutation({
    onSuccess: () => {
      toast.success("Support ticket created successfully!");
      setSubject("");
      setMessage("");
      setPriority("medium");
      refetchTickets();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create ticket");
    },
  });

  const addReplyMutation = trpc.support.addReply.useMutation({
    onSuccess: () => {
      toast.success("Reply added successfully!");
      setReplyMessage("");
      refetchReplies();
      refetchTickets();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to add reply");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subject.trim() || !message.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    createTicketMutation.mutate({
      id: `ticket-${Date.now()}`,
      subject,
      message,
      priority,
    });
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!replyMessage.trim() || !selectedTicket) {
      toast.error("Please enter a message");
      return;
    }

    addReplyMutation.mutate({
      id: `reply-${Date.now()}`,
      ticketId: selectedTicket,
      message: replyMessage,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open": return "bg-green-100 text-green-800";
      case "in_progress": return "bg-blue-100 text-blue-800";
      case "resolved": return "bg-gray-100 text-gray-800";
      case "closed": return "bg-slate-100 text-slate-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "open": return "Open";
      case "in_progress": return "In Progress";
      case "resolved": return "Resolved";
      case "closed": return "Closed";
      default: return status;
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "high": return "High";
      case "medium": return "Medium";
      case "low": return "Low";
      default: return priority;
    }
  };

  if (selectedTicket && selectedTicketData) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="pt-24 pb-8 px-4">
          <div className="max-w-4xl mx-auto">
            <Button onClick={() => setSelectedTicket(null)} variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {"Back to Tickets"}
            </Button>

            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{selectedTicketData.subject}</CardTitle>
                    <p className="text-sm text-slate-600 mt-1">
                      Ticket ID: {selectedTicketData.id}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedTicketData.status || "open")}`}>
                      {getStatusLabel(selectedTicketData.status || "open").toUpperCase()}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedTicketData.priority || "medium")}`}>
                      {getPriorityLabel(selectedTicketData.priority || "medium").toUpperCase()}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-600 mb-2">{"Original Message:"}</p>
                    <p className="text-slate-900">{selectedTicketData.message}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {"Created:"} {new Date(selectedTicketData.createdAt || "").toLocaleString()}
                    </p>
                  </div>

                  {replies && replies.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="font-semibold">{"Replies"}</h3>
                      {replies.map((reply) => (
                        <div
                          key={reply.id}
                          className={`p-4 rounded-lg ${
                            reply.isAdmin === "true" ? "bg-blue-50 border-l-4 border-blue-500" : "bg-slate-50"
                          }`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-semibold text-sm">
                              {reply.isAdmin === "true" ? "support.supportTeam" : "support.you"}
                            </span>
                            <span className="text-xs text-slate-500">
                              {new Date(reply.createdAt || "").toLocaleString()}
                            </span>
                          </div>
                          <p className="text-slate-900">{reply.message}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedTicketData.status !== "closed" && (
                    <form onSubmit={handleReply} className="space-y-4">
                      <div>
                        <Label htmlFor="reply">{"support.addReply"}</Label>
                        <Textarea
                          id="reply"
                          value={replyMessage}
                          onChange={(e) => setReplyMessage(e.target.value)}
                          placeholder={"support.typeMessage"}
                          rows={4}
                          required
                        />
                      </div>
                      <Button type="submit" disabled={addReplyMutation.isPending}>
                        <Send className="w-4 h-4 mr-2" />
                        {addReplyMutation.isPending ? "support.sending" : "support.sendReply"}
                      </Button>
                    </form>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="pt-24 pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">{"Support Center"}</h1>
          <p className="text-slate-600 mb-8">{"Get help with your invoice generator account"}</p>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <MessageCircle className="w-6 h-6 text-slate-900" />
                </div>
                <h3 className="font-semibold mb-1">{"Ticket System"}</h3>
                <p className="text-sm text-slate-600">{"support.ticketSystemDesc"}</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Mail className="w-6 h-6 text-slate-900" />
                </div>
                <h3 className="font-semibold mb-1">{"Email Support"}</h3>
                <p className="text-sm text-slate-600">{appSettings?.supportEmail || "support@example.com"}</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <HelpCircle className="w-6 h-6 text-slate-900" />
                </div>
                <h3 className="font-semibold mb-1">{"Response Time"}</h3>
                <p className="text-sm text-slate-600">{appSettings?.responseTime || "24-48 hours"}</p>
              </CardContent>
            </Card>
          </div>

          {tickets && tickets.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>{"Your Tickets"}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="p-4 border rounded-lg hover:bg-slate-50 cursor-pointer transition"
                      onClick={() => setSelectedTicket(ticket.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold">{ticket.subject}</h3>
                          <p className="text-sm text-slate-600 mt-1 line-clamp-2">{ticket.message}</p>
                          <p className="text-xs text-slate-500 mt-2">
                            {new Date(ticket.createdAt || "").toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status || "open")}`}>
                            {getStatusLabel(ticket.status || "open").toUpperCase()}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority || "medium")}`}>
                            {getPriorityLabel(ticket.priority || "medium").toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                {"Submit New Request"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="userInfo">Your Account</Label>
                  <Input
                    id="userInfo"
                    value={`${user?.name} (${user?.email})`}
                    disabled
                    className="bg-slate-50"
                  />
                </div>
                
                <div>
                  <Label htmlFor="priority">{"Priority"}</Label>
                  <select
                    id="priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  >
                    <option value="low">{"Low"}</option>
                    <option value="medium">{"Medium"}</option>
                    <option value="high">{"High"}</option>
                  </select>
                </div>
                
                <div>
                  <Label htmlFor="subject">{"Subject"}</Label>
                  <Input
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief description of your issue"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="message">{"Message"}</Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Please provide detailed information about your request..."
                    rows={8}
                    required
                  />
                </div>

                <div className="bg-slate-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-sm mb-2">Common Support Topics:</h4>
                  <ul className="text-sm text-slate-600 space-y-1">
                    <li>• Account settings and profile updates</li>
                    <li>• Wallet and payment issues</li>
                    <li>• Invoice generation problems</li>
                    <li>• Feature requests and feedback</li>
                    <li>• Technical issues and bugs</li>
                  </ul>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={createTicketMutation.isPending}
                >
                  <Send className="w-4 h-4 mr-2" />
                  {createTicketMutation.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

