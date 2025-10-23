import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Wallet, FileText, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import Header from "@/components/Header";

export default function Landing() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [topUpAmount, setTopUpAmount] = useState("");
  const { data: walletData, refetch } = trpc.wallet.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  
  const { data: appSettings } = trpc.admin.getAppSettings.useQuery();
  const invoiceCost = appSettings?.invoiceCost || 2;
  const appName = appSettings?.appName || "Invoice Generator";
  
  const createTopupMutation = trpc.wallet.createTopupRequest.useMutation({
    onSuccess: () => {
      toast.success("Credits added successfully!");
      setTopUpAmount("");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const handleGetStarted = () => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    } else {
      window.location.href = getLoginUrl();
    }
  };

  const handleLogout = () => {
    logout();
  };

  const handleTopUp = () => {
    const amount = parseInt(topUpAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    
    toast.success("Top-up request submitted! Waiting for admin approval.");
    createTopupMutation.mutate({ amount });
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="pt-24 py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-6xl font-bold text-slate-900 mb-6">
            {"Create Professional Invoices In Minutes"}
          </h1>
          <p className="text-xl text-slate-600 mb-4 max-w-2xl mx-auto">
            {"Generate, customize, and manage your invoices with ease. Save drafts, adjust layouts, and download as PDF."}
          </p>
          <p className="text-2xl font-bold text-slate-900 mb-8">
            Only {invoiceCost} credits (${invoiceCost}) per invoice
          </p>
          <Button onClick={handleGetStarted} size="lg" className="text-lg px-8 py-6">
            {"Get Started"}
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-slate-900 mb-12">
            {"Everything You Need"}
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-slate-900" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">{"Easy to Use"}</h3>
              <p className="text-slate-600">
                {"Simple interface to create professional invoices quickly with customizable templates"}
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">{"Save Drafts"}</h3>
              <p className="text-slate-600">
                {"Save your invoices as drafts and access them anytime from your dashboard"}
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">{"Export as PDF"}</h3>
              <p className="text-slate-600">
                {"Download your invoices as PDF with customizable margins and layouts"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Wallet Top-up Section */}
      {isAuthenticated && (
        <section className="py-16 px-4">
          <div className="max-w-2xl mx-auto">
            <Card className="shadow-xl">
              <CardHeader className="text-center">
                <CardTitle className="text-3xl flex items-center justify-center gap-3">
                  <Wallet className="w-8 h-8 text-slate-900" />
                  {"Top Up Your Wallet"}
                </CardTitle>
                <p className="text-slate-600 mt-2">{"Add credits to create invoices"}</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center p-6 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600 mb-2">{"Current Balance"}</p>
                  <p className="text-4xl font-bold text-slate-900">{walletData?.credits || 0} credits</p>
                  <p className="text-sm text-slate-500 mt-1">{"1 credit = $1 USD"}</p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="topUpAmount">{"Top-up Amount (credits)"}</Label>
                    <Input
                      id="topUpAmount"
                      type="number"
                      min="1"
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      placeholder={"Enter amount"}
                      className="text-lg"
                    />
                    {topUpAmount && parseInt(topUpAmount) > 0 && (
                      <p className="text-sm text-slate-600 mt-2">
                        Total: ${parseInt(topUpAmount)} USD
                      </p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-4 gap-2">
                    {[10, 20, 50, 100].map((amount) => (
                      <Button
                        key={amount}
                        onClick={() => setTopUpAmount(amount.toString())}
                        variant="outline"
                        size="sm"
                      >
                        +{amount}
                      </Button>
                    ))}
                  </div>
                  
                  <Button
                    onClick={handleTopUp}
                    className="w-full"
                    size="lg"
                    disabled={!topUpAmount || parseInt(topUpAmount) <= 0 || createTopupMutation.isPending}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {"Add Credits"}
                  </Button>
                </div>
                
                <div className="text-center text-sm text-slate-500 pt-4 border-t">
                  <p className="font-semibold mb-2">{"Pricing"}</p>
                  <p>Each invoice costs {invoiceCost} credits (${invoiceCost})</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 px-4 bg-black">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            {"Ready to Get Started?"}
          </h2>
          <p className="text-xl text-slate-300 mb-4">
            {"Join thousands of businesses creating professional invoices every day"}
          </p>
          <p className="text-2xl font-bold text-white mb-8">
            Pay only for what you use • {invoiceCost} credits per invoice
          </p>
          <Button onClick={handleGetStarted} size="lg" variant="secondary" className="text-lg px-8 py-6">
            {"Start Creating Invoices"}
          </Button>
        </div>
      </section>
    </div>
  );
}

