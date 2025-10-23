import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { FileText, LogOut, User, Wallet, MessageCircle, Shield, Building2 } from "lucide-react";

import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location, setLocation] = useLocation();

  const { data: walletData } = trpc.wallet.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  
  // Fetch app settings for branding
  const { data: appSettings } = trpc.admin.getAppSettings.useQuery();
  const appName = appSettings?.appName || "Invoice Generator";
  const appLogo = appSettings?.appLogo;
  
  // Update document title when app name changes
  useEffect(() => {
    document.title = appName;
  }, [appName]);

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 py-4 px-4 border-b bg-white/95 backdrop-blur">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setLocation("/")}>
          {appLogo ? (
            <img src={appLogo} alt="Logo" className="w-8 h-8 object-contain" />
          ) : (
            <FileText className="w-8 h-8 text-slate-900" />
          )}
          <span className="text-2xl font-bold text-slate-900">{appName}</span>
        </div>
        <div>
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-lg border border-slate-300">
                <Wallet className="w-4 h-4 text-slate-900" />
                <span className="font-semibold text-slate-900">
                  {user?.role === "admin" ? `∞ Unlimited` : `${walletData?.credits || 0} credits`}
                </span>
              </div>
              <span className="text-sm text-slate-600">Welcome, {user?.name}</span>
              <Button onClick={() => setLocation("/dashboard")} variant="outline" size="sm">
                Dashboard
              </Button>
              {user?.role === "admin" && (
                <Button onClick={() => setLocation("/admin")} variant="outline" size="sm">
                  <Shield className="w-4 h-4 mr-1" />
                  Admin
                </Button>
              )}
              <Button onClick={() => setLocation("/beneficiaries")} variant="outline" size="sm">
                <Building2 className="w-4 h-4 mr-1" />
                Beneficiaries
              </Button>
              <Button onClick={() => setLocation("/profile")} variant="outline" size="sm">
                <User className="w-4 h-4 mr-1" />
                Profile
              </Button>
              <Button onClick={() => setLocation("/support")} variant="outline" size="sm">
                <MessageCircle className="w-4 h-4 mr-1" />
                Support
              </Button>

              <Button onClick={handleLogout} variant="ghost" size="sm">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button onClick={() => window.location.href = getLoginUrl()} variant="outline">
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

