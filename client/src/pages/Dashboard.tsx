import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { FileText, Plus, Trash2, Search } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import Header from "@/components/Header";

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: invoices, isLoading, refetch } = trpc.invoices.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const deleteMutation = trpc.invoices.delete.useMutation({
    onSuccess: () => {
      toast.success("Invoice deleted successfully");
      refetch();
    },
    onError: () => {
      toast.error("Failed to delete invoice");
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

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      deleteMutation.mutate({ id });
    }
  };

  // Filter invoices based on search query
  const filteredInvoices = invoices?.filter((invoice) => {
    const query = searchQuery.toLowerCase();
    return (
      invoice.invoiceTitle?.toLowerCase().includes(query) ||
      invoice.invoiceNo?.toLowerCase().includes(query) ||
      invoice.companyName?.toLowerCase().includes(query) ||
      invoice.beneficiary?.toLowerCase().includes(query)
    );
  }) || [];

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="pt-24 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">{"My Invoices"}</h1>
            <p className="text-slate-600">{"Manage your saved invoice drafts"}</p>
          </div>
          <Button onClick={() => setLocation("/create")} size="lg">
            <Plus className="w-5 h-5 mr-2" />
            {"New Invoice"}
          </Button>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              type="text"
              placeholder={"Search invoices by title, invoice number, company name, or beneficiary..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-6 text-base"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-slate-600">{"Loading invoices..."}</p>
          </div>
        ) : filteredInvoices.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInvoices.map((invoice) => (
              <Card key={invoice.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    {invoice.invoiceTitle || "Invoice"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-semibold">{"Invoice No:"}</span> {invoice.invoiceNo || "N/A"}
                    </p>
                    <p>
                      <span className="font-semibold">{"Company:"}</span> {invoice.companyName || "N/A"}
                    </p>
                    <p>
                      <span className="font-semibold">{"Date:"}</span> {invoice.date || "N/A"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {"Last updated:"} {new Date(invoice.updatedAt!).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={() => setLocation(`/create?id=${invoice.id}`)}
                      className="flex-1"
                      variant="outline"
                    >
                      {"Edit"}
                    </Button>
                    <Button
                      onClick={() => handleDelete(invoice.id)}
                      variant="outline"
                      size="icon"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="w-16 h-16 mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">{"No invoices yet"}</h3>
              <p className="text-slate-600 mb-6">{"Create your first invoice to get started"}</p>
              <Button onClick={() => setLocation("/create")}>
                <Plus className="w-4 h-4 mr-2" />
                {"Create Invoice"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
      </div>
    </div>
  );
}

