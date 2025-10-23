import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Wallet, User as UserIcon, Mail, CreditCard, Lock, Clock, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { toast } from "sonner";
import Header from "@/components/Header";

export default function Profile() {
  const { user, isAuthenticated, loading } = useAuth();
  const [topUpAmount, setTopUpAmount] = useState("");
  const [topUpNotes, setTopUpNotes] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCryptoPayment, setShowCryptoPayment] = useState(false);
  const { data: walletData, refetch: refetchWallet } = trpc.wallet.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: transactions } = trpc.wallet.getTransactions.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: topupRequests, refetch: refetchRequests } = trpc.wallet.getTopupRequests.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: appSettings } = trpc.admin.getAppSettings.useQuery();

  const createTopupMutation = trpc.wallet.createTopupRequest.useMutation({
    onSuccess: () => {
      toast.success("Top-up request submitted! Waiting for admin approval.");
      setTopUpAmount("");
      setTopUpNotes("");
      refetchRequests();
    },
    onError: (error: any) => {
      toast.error(error.message);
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

  const handleTopUp = () => {
    const amount = parseInt(topUpAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    
    if (!appSettings?.usdtWalletAddress) {
      toast.error("Crypto payment not configured. Please contact admin.");
      return;
    }
    
    setShowCryptoPayment(true);
  };

  const handleCancelPayment = () => {
    setShowCryptoPayment(false);
  };

  const handleConfirmPayment = () => {
    const amount = parseInt(topUpAmount);
    createTopupMutation.mutate({ amount, notes: topUpNotes });
    setShowCryptoPayment(false);
  };

  const translateDescription = (desc: string) => {
    if (!desc) return "N/A";
    if (desc.toLowerCase().includes("credit top-up") || desc.toLowerCase().includes("top-up")) {
      return "Credit top-up";
    }
    if (desc.toLowerCase().includes("invoice created") || desc.toLowerCase().includes("invoice")) {
      return "Invoice created";
    }
    return desc;
  };

  const handlePasswordChange = () => {
    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in both password fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    
    // For now, just show a message. Password change would need OAuth provider integration
    toast.info("Password change requires OAuth provider integration. Please contact support.");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="pt-24 pb-8 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 mb-8">{"Profile & Settings"}</h1>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Account Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5" />
                  {"Account Information"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">{"Name"}</Label>
                  <Input
                    id="name"
                    value={user?.name || ""}
                    disabled
                    className="bg-slate-50"
                  />
                  <p className="text-xs text-slate-500 mt-1">{"profile.account.contactSupport"}</p>
                </div>
                <div>
                  <Label htmlFor="email">{"Email"}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={user?.email || ""}
                    disabled
                    className="bg-slate-50"
                  />
                  <p className="text-xs text-slate-500 mt-1">{"profile.account.contactSupport"}</p>
                </div>
                <div>
                  <Label>{"Account ID"}</Label>
                  <Input
                    value={user?.id || ""}
                    disabled
                    className="bg-slate-50 text-xs"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Password Change */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  {"Change Password"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="newPassword">{"New Password"}</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={"Enter new password"}
                  />
                </div>
                <div>
                  <Label htmlFor="confirmPassword">{"Confirm Password"}</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={"Confirm new password"}
                  />
                </div>
                <Button onClick={handlePasswordChange} className="w-full">
                  {"Update Password"}
                </Button>
              </CardContent>
            </Card>

            {/* Wallet Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5" />
                  {"Wallet Management"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-6 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600 mb-2">{"Current Balance"}</p>
                  <p className="text-4xl font-bold text-slate-900">{walletData?.credits || 0} {"credits"}</p>
                  <p className="text-sm text-slate-500 mt-1">{"1 credit = $1 USD"}</p>
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor="topUpAmount">{"Top-up Amount (credits)"}</Label>
                  <Input
                    id="topUpAmount"
                    type="number"
                    min="1"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    placeholder={"Enter amount"}
                  />
                  <Label htmlFor="topUpNotes">{"Notes (optional)"}</Label>
                  <Input
                    id="topUpNotes"
                    value={topUpNotes}
                    onChange={(e) => setTopUpNotes(e.target.value)}
                    placeholder={"Add a note for your request"}
                  />
                  {topUpAmount && parseInt(topUpAmount) > 0 && (
                    <p className="text-sm text-slate-600">
                      {"Total:"} ${parseInt(topUpAmount)} USD
                    </p>
                  )}
                  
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
                    disabled={!topUpAmount || parseInt(topUpAmount) <= 0 || createTopupMutation.isPending}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    {"Add Credits"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Top-up Requests */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  {"Top-up Requests"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topupRequests && topupRequests.length > 0 ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-5 gap-4 font-semibold text-sm text-slate-600 pb-2 border-b">
                      <div>{"Date"}</div>
                      <div>{"Amount"}</div>
                      <div>{"Status"}</div>
                      <div>{"Notes"}</div>
                      <div>{"Processed"}</div>
                    </div>
                    {topupRequests.slice(0, 10).map((req) => (
                      <div key={req.id} className="grid grid-cols-5 gap-4 text-sm py-2 border-b">
                        <div className="text-slate-600">
                          {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "N/A"}
                        </div>
                        <div className="font-semibold">{req.amount} credits</div>
                        <div>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            req.status === "approved" ? "bg-green-100 text-green-800" :
                            req.status === "rejected" ? "bg-red-100 text-red-800" :
                            "bg-yellow-100 text-yellow-800"
                          }`}>
                            {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                          </span>
                        </div>
                        <div className="text-slate-600">{req.notes || "-"}</div>
                        <div className="text-slate-600">
                          {req.processedAt ? new Date(req.processedAt).toLocaleDateString() : "-"}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-slate-500 py-8">{"No top-up requests yet"}</p>
                )}
              </CardContent>
            </Card>

            {/* Transaction History */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>{"Transaction History"}</CardTitle>
              </CardHeader>
              <CardContent>
                {transactions && transactions.length > 0 ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-4 gap-4 font-semibold text-sm text-slate-600 pb-2 border-b">
                      <div>{"Date"}</div>
                      <div>{"Type"}</div>
                      <div>{"Amount"}</div>
                      <div>{"Description"}</div>
                    </div>
                    {transactions.slice(0, 10).map((txn) => (
                      <div key={txn.id} className="grid grid-cols-4 gap-4 text-sm py-2 border-b">
                        <div className="text-slate-600">
                          {txn.createdAt ? new Date(txn.createdAt).toLocaleDateString() : "N/A"}
                        </div>
                        <div>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            txn.type === "topup" ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-800"
                          }`}>
                            {txn.type === "topup" ? "Top-up" : "Usage"}
                          </span>
                        </div>
                        <div className={txn.type === "topup" ? "text-green-600 font-semibold" : "text-slate-900"}>
                          {txn.type === "topup" ? "+" : "-"}{txn.amount} {"credits"}
                        </div>
                        <div className="text-slate-600">{translateDescription(txn.description || "")}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-slate-500 py-8">{"No transactions yet"}</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Crypto Payment Modal */}
      {showCryptoPayment && appSettings?.usdtWalletAddress && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-sm w-full">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Complete Payment</CardTitle>
                <button onClick={handleCancelPayment} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-xs text-slate-600 mb-1">{"Amount to pay"}</p>
                <p className="text-2xl font-bold text-slate-900">{topUpAmount} USDT</p>
                <p className="text-xs text-slate-500 mt-1">{"Network: TRC20"}</p>
              </div>

              <div className="flex justify-center p-3 bg-white border-2 border-slate-200 rounded-lg">
                <QRCodeSVG value={appSettings.usdtWalletAddress} size={160} />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">{"Wallet Address (TRC20)"}</Label>
                <div className="p-2 bg-slate-50 rounded border border-slate-200">
                  <p className="text-[10px] font-mono break-all text-slate-900 leading-tight">
                    {appSettings.usdtWalletAddress}
                  </p>
                </div>
                <p className="text-[10px] text-slate-500">
                  {"profile.cryptoPayment.sendExactly".replace("{amount}", topUpAmount)}
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                <p className="text-[10px] text-yellow-800">
                  {"profile.cryptoPayment.warning"}
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleCancelPayment}
                  variant="outline"
                  className="flex-1"
                >
                  {"EXIT"}
                </Button>
                <Button
                  onClick={handleConfirmPayment}
                  className="flex-1"
                  disabled={createTopupMutation.isPending}
                >
                  {createTopupMutation.isPending ? "Submitting..." : "PAID"}
                </Button>
              </div>

              <p className="text-[10px] text-center text-slate-500">
                {"profile.cryptoPayment.clickPaid"}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

