import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Settings, Upload, Palette } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import Header from "@/components/Header";

export default function AdminSettings() {
  const { user, isAuthenticated, loading } = useAuth();
  const [appName, setAppName] = useState("");
  const [appLogo, setAppLogo] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#0f172a");
  const [secondaryColor, setSecondaryColor] = useState("#64748b");
  const [accentColor, setAccentColor] = useState("#1e293b");
  const [invoiceCost, setInvoiceCost] = useState(2);
  const [supportEmail, setSupportEmail] = useState("support@example.com");
  const [responseTime, setResponseTime] = useState("24-48 hours");
  const [usdtWalletAddress, setUsdtWalletAddress] = useState("");

  const { data: settings, refetch } = trpc.admin.getAppSettings.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const updateSettingsMutation = trpc.admin.updateAppSettings.useMutation({
    onSuccess: () => {
      toast.success("Settings updated successfully!");
      refetch();
      // Reload page to apply changes
      setTimeout(() => window.location.reload(), 1000);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update settings");
    },
  });

  useEffect(() => {
    if (settings) {
      setAppName(settings.appName || "Invoice Generator");
      setAppLogo(settings.appLogo || "");
      setPrimaryColor(settings.primaryColor || "#0f172a");
      setSecondaryColor(settings.secondaryColor || "#64748b");
      setAccentColor(settings.accentColor || "#1e293b");
      setInvoiceCost(settings.invoiceCost || 2);
      setSupportEmail(settings.supportEmail || "support@example.com");
      setResponseTime(settings.responseTime || "24-48 hours");
      setUsdtWalletAddress(settings.usdtWalletAddress || "");
    }
  }, [settings]);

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
        <p className="text-red-600">Access denied. Admin only.</p>
      </div>
    );
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAppLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    updateSettingsMutation.mutate({
      appName,
      appLogo,
      primaryColor,
      secondaryColor,
      accentColor,
      invoiceCost,
      supportEmail,
      responseTime,
      usdtWalletAddress,
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="pt-24 pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Settings className="w-8 h-8 text-slate-900" />
            <h1 className="text-4xl font-bold text-slate-900">App Settings</h1>
          </div>
          <p className="text-slate-600 mb-8">Customize the application branding and appearance</p>

          <div className="space-y-6">
            {/* Branding Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Branding</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="appName">Application Name</Label>
                  <Input
                    id="appName"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="Invoice Generator"
                  />
                  <p className="text-xs text-slate-500 mt-1">This will appear in the header and landing page</p>
                </div>

                <div>
                  <Label htmlFor="appLogo">Application Logo</Label>
                  <div className="flex items-center gap-4 mt-2">
                    {appLogo && (
                      <img src={appLogo} alt="App Logo" className="w-16 h-16 object-contain border rounded" />
                    )}
                    <div className="flex-1">
                      <Input
                        id="appLogo"
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                      />
                      <p className="text-xs text-slate-500 mt-1">Upload a logo image (PNG, JPG, SVG)</p>
                    </div>
                    {appLogo && (
                      <Button variant="outline" size="sm" onClick={() => setAppLogo("")}>
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Color Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Color Scheme
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-20 h-10"
                    />
                    <Input
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      placeholder="#0f172a"
                      className="flex-1"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Main text and header color</p>
                </div>

                <div>
                  <Label htmlFor="secondaryColor">Secondary Color</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-20 h-10"
                    />
                    <Input
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      placeholder="#64748b"
                      className="flex-1"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Secondary text and borders</p>
                </div>

                <div>
                  <Label htmlFor="accentColor">Accent Color</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Input
                      id="accentColor"
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-20 h-10"
                    />
                    <Input
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      placeholder="#1e293b"
                      className="flex-1"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Buttons and highlights</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-lg">
                  <h4 className="font-semibold text-sm mb-3">Preview</h4>
                  <div className="space-y-2">
                    <div className="p-3 rounded" style={{ backgroundColor: primaryColor, color: 'white' }}>
                      Primary Color Sample Text
                    </div>
                    <div className="p-3 rounded" style={{ backgroundColor: secondaryColor, color: 'white' }}>
                      Secondary Color Sample Text
                    </div>
                    <div className="p-3 rounded" style={{ backgroundColor: accentColor, color: 'white' }}>
                      Accent Color Sample Text
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Support Contact Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Support Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="supportEmail">Support Email</Label>
                  <Input
                    id="supportEmail"
                    type="email"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    placeholder="support@example.com"
                    className="mt-2"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    This email will be displayed to users on the Support page
                  </p>
                </div>
                <div>
                  <Label htmlFor="responseTime">Expected Response Time</Label>
                  <Input
                    id="responseTime"
                    type="text"
                    value={responseTime}
                    onChange={(e) => setResponseTime(e.target.value)}
                    placeholder="24-48 hours"
                    className="mt-2"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Set expectations for how quickly users can expect a response
                  </p>
                </div>
                <div>
                  <Label htmlFor="usdtWalletAddress">USDT TRC20 Wallet Address</Label>
                  <Input
                    id="usdtWalletAddress"
                    type="text"
                    value={usdtWalletAddress}
                    onChange={(e) => setUsdtWalletAddress(e.target.value)}
                    placeholder="TRC20 wallet address for crypto payments"
                    className="mt-2 font-mono text-sm"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Users will see this wallet address with QR code when topping up via crypto
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Pricing Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Pricing Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="invoiceCost">Cost Per Invoice (Credits)</Label>
                  <Input
                    id="invoiceCost"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={invoiceCost}
                    onChange={(e) => setInvoiceCost(parseFloat(e.target.value) || 0.01)}
                    className="mt-2"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Each invoice will cost {invoiceCost} credit{invoiceCost !== 1 ? 's' : ''} (${invoiceCost} USD) to download
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => refetch()}>
                Reset to Saved
              </Button>
              <Button onClick={handleSave} disabled={updateSettingsMutation.isPending}>
                {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

