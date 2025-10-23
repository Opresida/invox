import { useAuth } from "@/_core/hooks/useAuth";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { Printer, Plus, Trash2, Save, Download, ArrowLeft, Pen } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useLocation, useSearch } from "wouter";
import { getLoginUrl } from "@/const";
import { templateStyles, getTemplateStyle } from "@/lib/templateStyles";
import SignatureCanvas from "@/components/SignatureCanvas";

interface Product {
  id: string;
  numberOfItems: string;
  description: string;
  unitPrice: string;
  amount: string;
}

export default function InvoiceCreate() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { data: walletData, refetch: refetchWallet } = trpc.wallet.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  
  const { data: appSettings } = trpc.admin.getAppSettings.useQuery(undefined, {
    refetchInterval: 5000, // Refetch every 5 seconds to get latest pricing
  });
  const invoiceCost = appSettings?.invoiceCost || 2;
  
  // Load beneficiaries for selection
  const { data: billToList } = trpc.beneficiaries.getAll.useQuery(
    { type: "billto" },
    { enabled: isAuthenticated }
  );
  
  const { data: beneficiaryList } = trpc.beneficiaries.getAll.useQuery(
    { type: "beneficiary" },
    { enabled: isAuthenticated }
  );
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const invoiceId = searchParams.get("id");

  const [template, setTemplate] = useState("classic");
  const [invoiceTitle, setInvoiceTitle] = useState("INVOICE");
  const [logo, setLogo] = useState<string>("");
  const [logoSize, setLogoSize] = useState("medium");
  const [titleSize, setTitleSize] = useState("large");
  const [printMargin, setPrintMargin] = useState("1");
  const [companyName, setCompanyName] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [date, setDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [version, setVersion] = useState("");
  
  const [products, setProducts] = useState<Product[]>([
    { id: "1", numberOfItems: "", description: "", unitPrice: "", amount: "" }
  ]);
  
  const [saleTerm, setSaleTerm] = useState("");
  const [beneficiary, setBeneficiary] = useState("");
  const [account, setAccount] = useState("");
  const [swift, setSwift] = useState("");
  const [beneficiaryAddress, setBeneficiaryAddress] = useState("");
  const [bank, setBank] = useState("");
  const [bankAddress, setBankAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [onBehalfOf, setOnBehalfOf] = useState("");
  const [stamp, setStamp] = useState<string>("");
  const [signatureName, setSignatureName] = useState("");
  const [signature, setSignature] = useState<string>("");
  const [showSignatureCanvas, setShowSignatureCanvas] = useState(false);
  
  // VAT, Service Charges, Markup
  const [vatPercentage, setVatPercentage] = useState("");
  const [serviceCharges, setServiceCharges] = useState("");
  const [markupPercentage, setMarkupPercentage] = useState("");
  
  // Currency
  const [currency, setCurrency] = useState("USD");
  
  // Font size controls
  const [billToFontSize, setBillToFontSize] = useState("text-sm");
  const [invoiceDetailsFontSize, setInvoiceDetailsFontSize] = useState("text-sm");
  const [productsFontSize, setProductsFontSize] = useState("text-sm");
  const [paymentDetailsFontSize, setPaymentDetailsFontSize] = useState("text-sm");

  // Load existing invoice if editing
  const { data: existingInvoice } = trpc.invoices.get.useQuery(
    { id: invoiceId! },
    { enabled: !!invoiceId && isAuthenticated }
  );

  const createMutation = trpc.invoices.create.useMutation({
    onSuccess: () => {
      toast.success("Invoice saved successfully!");
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to save invoice");
    },
  });

  const updateMutation = trpc.invoices.update.useMutation({
    onSuccess: () => {
      toast.success("Invoice updated successfully!");
      setLocation("/dashboard");
    },
    onError: () => {
      toast.error("Failed to update invoice");
    },
  });

  const deductCreditsMutation = trpc.wallet.deductCredits.useMutation({
    onSuccess: () => {
      refetchWallet();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to deduct credits");
    },
  });

  useEffect(() => {
    if (existingInvoice) {
      setTemplate(existingInvoice.template || "classic");
      setInvoiceTitle(existingInvoice.invoiceTitle || "INVOICE");
      setLogo(existingInvoice.logo || "");
      setLogoSize(existingInvoice.logoSize || "medium");
      setTitleSize(existingInvoice.titleSize || "large");
      setPrintMargin(existingInvoice.printMargin || "1");
      setCompanyName(existingInvoice.companyName || "");
      setCompanyAddress(existingInvoice.companyAddress || "");
      setDate(existingInvoice.date || "");
      setDueDate(existingInvoice.dueDate || "");
      setInvoiceNo(existingInvoice.invoiceNo || "");
      setVersion(existingInvoice.version || "");
      setProducts(existingInvoice.products ? JSON.parse(existingInvoice.products) : [{ id: "1", numberOfItems: "", description: "", unitPrice: "", amount: "" }]);
      setSaleTerm(existingInvoice.saleTerm || "");
      setBeneficiary(existingInvoice.beneficiary || "");
      setAccount(existingInvoice.account || "");
      setSwift(existingInvoice.swift || "");
      setBeneficiaryAddress(existingInvoice.beneficiaryAddress || "");
      setBank(existingInvoice.bank || "");
      setBankAddress(existingInvoice.bankAddress || "");
      setNotes(existingInvoice.notes || "");
      setOnBehalfOf(existingInvoice.onBehalfOf || "");
      setStamp(existingInvoice.stamp || "");
      setSignatureName(existingInvoice.signatureName || "");
      setSignature(existingInvoice.signature || "");
      setBillToFontSize(existingInvoice.billToFontSize || "text-sm");
      setInvoiceDetailsFontSize(existingInvoice.invoiceDetailsFontSize || "text-sm");
      setProductsFontSize(existingInvoice.productsFontSize || "text-sm");
      setPaymentDetailsFontSize(existingInvoice.paymentDetailsFontSize || "text-sm");
      setVatPercentage(existingInvoice.vat || "");
      setServiceCharges(existingInvoice.serviceCharges || "");
      setMarkupPercentage(existingInvoice.markup || "");
      setCurrency(existingInvoice.currency || "USD");
    }
  }, [existingInvoice]);

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center"><p>Loading...</p></div>;
  }

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  const addProduct = () => {
    setProducts([...products, { 
      id: Date.now().toString(), 
      numberOfItems: "", 
      description: "", 
      unitPrice: "", 
      amount: "" 
    }]);
  };

  const removeProduct = (id: string) => {
    if (products.length > 1) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const updateProduct = (id: string, field: keyof Product, value: string) => {
    setProducts(products.map(p => {
      if (p.id === id) {
        const updated = { ...p, [field]: value };
        if (field === "numberOfItems" || field === "unitPrice") {
          const items = parseFloat(updated.numberOfItems) || 0;
          const price = parseFloat(updated.unitPrice) || 0;
          updated.amount = (items * price).toFixed(2);
        }
        return updated;
      }
      return p;
    }));
  };

  const calculateSubtotal = () => {
    return products.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0).toFixed(2);
  };
  
  const calculateVAT = () => {
    const subtotal = parseFloat(calculateSubtotal());
    const vatRate = parseFloat(vatPercentage) || 0;
    return (subtotal * (vatRate / 100)).toFixed(2);
  };
  
  const calculateMarkup = () => {
    const subtotal = parseFloat(calculateSubtotal());
    const vat = parseFloat(calculateVAT());
    const service = parseFloat(serviceCharges) || 0;
    const baseAmount = subtotal + vat + service;
    const markupRate = parseFloat(markupPercentage) || 0;
    return (baseAmount * (markupRate / 100)).toFixed(2);
  };
  
  const calculateTotal = () => {
    const subtotal = parseFloat(calculateSubtotal());
    const vat = parseFloat(calculateVAT());
    const service = parseFloat(serviceCharges) || 0;
    const markup = parseFloat(calculateMarkup());
    return (subtotal + vat + service + markup).toFixed(2);
  };
  
  const formatCurrency = (value: string | number) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return isNaN(num) ? '0.00' : num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  
  const getCurrencySymbol = () => {
    const symbols: Record<string, string> = {
      USD: '$', EUR: '€', GBP: '£', JPY: '¥', AUD: '$', 
      CAD: '$', CHF: 'Fr', CNY: '¥', INR: '₹', BRL: 'R$'
    };
    return symbols[currency] || '$';
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogo("");
  };

  const handleStampUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStamp(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveStamp = () => {
    setStamp("");
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSignature(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveSignature = () => {
    setSignature("");
  };

  const handleSaveDraft = () => {
    const invoiceData = {
      id: invoiceId || `inv-${Date.now()}`,
      template,
      invoiceTitle,
      logo,
      logoSize,
      titleSize,
      printMargin,
      companyName,
      companyAddress,
      date,
      dueDate,
      invoiceNo,
      version,
      products: JSON.stringify(products),
      saleTerm,
      beneficiary,
      account,
      swift,
      beneficiaryAddress,
      bank,
      bankAddress,
      notes,
      onBehalfOf,
      stamp,
      signatureName,
      signature,
      billToFontSize,
      invoiceDetailsFontSize,
      productsFontSize,
      paymentDetailsFontSize,
      vat: vatPercentage,
      serviceCharges,
      markup: markupPercentage,
      currency
    };

    if (invoiceId) {
      updateMutation.mutate(invoiceData);
    } else {
      createMutation.mutate(invoiceData);
    }
  };

  const handlePrint = () => {
    // Check if user has enough credits
    if (!walletData || walletData.credits < invoiceCost) {
      toast.error(`Insufficient credits. You need ${invoiceCost} credits to print/download. Current balance: ${walletData?.credits || 0} credits.`);
      return;
    }
    
    const originalTitle = document.title;
    document.title = '';
    
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 100);
    }, 100);
  };

  const handleDownloadPDF = async () => {
    const isAdmin = user?.role === "admin";
    
    // Admin users have unlimited credits, skip credit check
    if (!isAdmin) {
      // Check if user has enough credits
      if (!walletData || walletData.credits < invoiceCost) {
        toast.error(`Insufficient credits. You need ${invoiceCost} credits to download. Current balance: ${walletData?.credits || 0} credits.`);
        return;
      }
      
      // Show confirmation dialog
      const confirmed = window.confirm(
        `Download Invoice as PDF?\n\nThis will deduct ${invoiceCost} credits from your wallet.\nCurrent balance: ${walletData.credits} credits\nBalance after download: ${walletData.credits - invoiceCost} credits\n\nDo you want to continue?`
      );
      
      if (!confirmed) {
        return; // User cancelled
      }
    } else {
      // Admin confirmation without credit deduction
      const confirmed = window.confirm(
        `Download Invoice as PDF?\n\nAs an admin, you have unlimited credits.\n\nDo you want to continue?`
      );
      
      if (!confirmed) {
        return; // User cancelled
      }
    }
    
    // Deduct credits for non-admin users
    try {
      if (!isAdmin) {
        await deductCreditsMutation.mutateAsync({ amount: invoiceCost });
        // Wait for wallet to refresh
        await refetchWallet();
      }
      
      // Prepare for print/PDF - wait a bit to ensure UI updates are complete
      const originalTitle = document.title;
      document.title = '';
      
      // Wait longer to ensure no toast appears in PDF
      setTimeout(() => {
        window.print();
        setTimeout(() => {
          document.title = originalTitle;
          // Show success message after print dialog closes
          if (!isAdmin) {
            toast.success(`Invoice downloaded! ${invoiceCost} credits deducted.`);
          } else {
            toast.success('Invoice downloaded successfully!');
          }
        }, 500);
      }, 300);
    } catch (error: any) {
      toast.error(error.message || 'Failed to process download');
    }
  };

  const getLogoSizeClass = () => {
    switch (logoSize) {
      case "small": return "h-12";
      case "medium": return "h-16";
      case "large": return "h-24";
      default: return "h-16";
    }
  };

  const getTitleSizeClass = () => {
    switch (titleSize) {
      case "small": return "text-xl";
      case "medium": return "text-2xl";
      case "large": return "text-3xl";
      case "xlarge": return "text-4xl";
      default: return "text-3xl";
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="print:hidden">
        <Header />
      </div>
      <div className="pt-24 py-8 px-4 bg-gradient-to-br from-slate-50 to-slate-100 print:pt-0 print:py-0 print:px-0 print:bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 print:hidden">
          <Button onClick={() => setLocation("/dashboard")} variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        <div className="text-center mb-8 print:hidden">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            {invoiceId ? "Edit Invoice" : "Create Invoice"}
          </h1>
          <p className="text-slate-600">Fill in the details to generate your invoice</p>
          {walletData && (
            <div className="mt-4 inline-block px-4 py-2 bg-slate-100 border border-slate-300 rounded-md">
              <p className="text-sm text-slate-900">
                <span className="font-semibold">Wallet Balance:</span> {walletData.credits} credits (Each invoice costs {invoiceCost} credits)
              </p>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="space-y-6 print:hidden">
            {/* Template Selector */}
            <Card>
              <CardHeader>
                <CardTitle>Template Style</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="template">Select Template</Label>
                  <select
                    id="template"
                    value={template}
                    onChange={(e) => setTemplate(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    {templateStyles.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="invoiceTitle">Invoice Title</Label>
                  <Input
                    id="invoiceTitle"
                    value={invoiceTitle}
                    onChange={(e) => setInvoiceTitle(e.target.value)}
                    placeholder="INVOICE"
                  />
                </div>
                <div>
                  <Label htmlFor="titleSize">Title Size</Label>
                  <select
                    id="titleSize"
                    value={titleSize}
                    onChange={(e) => setTitleSize(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                    <option value="xlarge">Extra Large</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="logo">Company Logo</Label>
                  <div className="space-y-2">
                    {logo ? (
                      <div className="flex items-center gap-3">
                        <img src={logo} alt="Logo" className="h-16 w-auto object-contain border rounded" />
                        <Button onClick={handleRemoveLogo} variant="outline" size="sm">
                          Remove Logo
                        </Button>
                      </div>
                    ) : (
                      <Input
                        id="logo"
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="cursor-pointer"
                      />
                    )}
                  </div>
                </div>
                {logo && (
                  <div>
                    <Label htmlFor="logoSize">Logo Size</Label>
                    <select
                      id="logoSize"
                      value={logoSize}
                      onChange={(e) => setLogoSize(e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                    >
                      <option value="small">Small</option>
                      <option value="medium">Medium</option>
                      <option value="large">Large</option>
                    </select>
                  </div>
                )}
                <div>
                  <Label htmlFor="printMargin">Print Margin (cm)</Label>
                  <div className="flex items-center gap-3">
                    <input
                      id="printMargin"
                      type="range"
                      min="0.3"
                      max="3"
                      step="0.1"
                      value={printMargin}
                      onChange={(e) => setPrintMargin(e.target.value)}
                      className="flex-1"
                    />
                    <span className="text-sm font-semibold w-12 text-center">{printMargin}cm</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Adjust margins for print/PDF output</p>
                </div>
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <select
                    id="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="JPY">JPY (¥)</option>
                    <option value="AUD">AUD ($)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="CHF">CHF (Fr)</option>
                    <option value="CNY">CNY (¥)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="BRL">BRL (R$)</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Bill To Section */}
            <Card>
              <CardHeader>
                <CardTitle>Bill To</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="billToSelect">Select from Saved Clients</Label>
                  <select
                    id="billToSelect"
                    onChange={(e) => {
                      const selected = billToList?.find((b: any) => b.id === e.target.value);
                      if (selected) {
                        setCompanyName(selected.name);
                        setCompanyAddress(selected.address || "");
                      }
                    }}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="">-- Select a client or enter manually --</option>
                    {billToList?.map((b: any) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="billToFontSize">Font Size</Label>
                  <select
                    id="billToFontSize"
                    value={billToFontSize}
                    onChange={(e) => setBillToFontSize(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="text-xs">Extra Small</option>
                    <option value="text-sm">Small</option>
                    <option value="text-base">Medium</option>
                    <option value="text-lg">Large</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter company name"
                  />
                </div>
                <div>
                  <Label htmlFor="companyAddress">Company Address</Label>
                  <Input
                    id="companyAddress"
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                    placeholder="Enter company address"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Invoice Details */}
            <Card>
              <CardHeader>
                <CardTitle>Invoice Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="invoiceDetailsFontSize">Font Size</Label>
                  <select
                    id="invoiceDetailsFontSize"
                    value={invoiceDetailsFontSize}
                    onChange={(e) => setInvoiceDetailsFontSize(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="text-xs">Extra Small</option>
                    <option value="text-sm">Small</option>
                    <option value="text-base">Medium</option>
                    <option value="text-lg">Large</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="dueDate">Due Date (Optional)</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="invoiceNo">Invoice No</Label>
                  <Input
                    id="invoiceNo"
                    value={invoiceNo}
                    onChange={(e) => setInvoiceNo(e.target.value)}
                    placeholder="INV-001"
                  />
                </div>
                <div>
                  <Label htmlFor="version">Version (Optional)</Label>
                  <Input
                    id="version"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="v1.0"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Products Section */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Products</CardTitle>
                <Button onClick={addProduct} size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Item
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="productsFontSize">Font Size</Label>
                  <select
                    id="productsFontSize"
                    value={productsFontSize}
                    onChange={(e) => setProductsFontSize(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="text-xs">Extra Small</option>
                    <option value="text-sm">Small</option>
                    <option value="text-base">Medium</option>
                    <option value="text-lg">Large</option>
                  </select>
                </div>
                {products.map((product, index) => (
                  <div key={product.id} className="p-4 border rounded-lg space-y-3 bg-slate-50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-sm">Item {index + 1}</span>
                      {products.length > 1 && (
                        <Button
                          onClick={() => removeProduct(product.id)}
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Number of Items</Label>
                        <Input
                          type="number"
                          value={product.numberOfItems}
                          onChange={(e) => updateProduct(product.id, "numberOfItems", e.target.value)}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <Label>Unit Price</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={product.unitPrice}
                          onChange={(e) => updateProduct(product.id, "unitPrice", e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Input
                        value={product.description}
                        onChange={(e) => updateProduct(product.id, "description", e.target.value)}
                        placeholder="Product description"
                      />
                    </div>
                    <div>
                      <Label>Amount</Label>
                      <Input
                        value={product.amount}
                        readOnly
                        className="bg-slate-100"
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* VAT, Service Charges, Markup */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Charges (Optional)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="vatPercentage">VAT Percentage (%)</Label>
                  <Input
                    id="vatPercentage"
                    type="number"
                    value={vatPercentage}
                    onChange={(e) => setVatPercentage(e.target.value)}
                    placeholder="e.g., 5 for 5%"
                  />
                </div>
                <div>
                  <Label htmlFor="serviceCharges">Service Charges (Fixed Amount)</Label>
                  <Input
                    id="serviceCharges"
                    type="number"
                    value={serviceCharges}
                    onChange={(e) => setServiceCharges(e.target.value)}
                    placeholder="e.g., 100.00"
                  />
                </div>
                <div>
                  <Label htmlFor="markupPercentage">Markup Percentage (%)</Label>
                  <Input
                    id="markupPercentage"
                    type="number"
                    value={markupPercentage}
                    onChange={(e) => setMarkupPercentage(e.target.value)}
                    placeholder="e.g., 10 for 10%"
                  />
                </div>
                <div className="bg-slate-50 p-4 rounded space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span className="font-semibold">{getCurrencySymbol()}{formatCurrency(calculateSubtotal())}</span>
                  </div>
                  {vatPercentage && (
                    <div className="flex justify-between text-sm">
                      <span>VAT ({vatPercentage}%):</span>
                      <span className="font-semibold">{getCurrencySymbol()}{formatCurrency(calculateVAT())}</span>
                    </div>
                  )}
                  {serviceCharges && (
                    <div className="flex justify-between text-sm">
                      <span>Service Charges:</span>
                      <span className="font-semibold">{getCurrencySymbol()}{formatCurrency(serviceCharges)}</span>
                    </div>
                  )}
                  {markupPercentage && (
                    <div className="flex justify-between text-sm">
                      <span>Markup ({markupPercentage}%):</span>
                      <span className="font-semibold">{getCurrencySymbol()}{formatCurrency(calculateMarkup())}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-slate-300">
                    <span>Total:</span>
                    <span>{getCurrencySymbol()}{formatCurrency(calculateTotal())}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Details */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="beneficiarySelect">Select from Saved Beneficiaries</Label>
                  <select
                    id="beneficiarySelect"
                    onChange={(e) => {
                      const selected = beneficiaryList?.find((b: any) => b.id === e.target.value);
                      if (selected) {
                        setBeneficiary(selected.name);
                        setAccount(selected.account || "");
                        setSwift(selected.swift || "");
                        setBeneficiaryAddress(selected.address || "");
                        setBank(selected.bank || "");
                        setBankAddress(selected.bankAddress || "");
                      }
                    }}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="">-- Select a beneficiary or enter manually --</option>
                    {beneficiaryList?.map((b: any) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="paymentDetailsFontSize">Font Size</Label>
                  <select
                    id="paymentDetailsFontSize"
                    value={paymentDetailsFontSize}
                    onChange={(e) => setPaymentDetailsFontSize(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="text-xs">Extra Small</option>
                    <option value="text-sm">Small</option>
                    <option value="text-base">Medium</option>
                    <option value="text-lg">Large</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="saleTerm">Sale Term</Label>
                  <Input
                    id="saleTerm"
                    value={saleTerm}
                    onChange={(e) => setSaleTerm(e.target.value)}
                    placeholder="e.g., Net 30, Due on Receipt"
                  />
                </div>
                <div>
                  <Label htmlFor="beneficiary">Beneficiary</Label>
                  <Input
                    id="beneficiary"
                    value={beneficiary}
                    onChange={(e) => setBeneficiary(e.target.value)}
                    placeholder="Beneficiary name"
                  />
                </div>
                <div>
                  <Label htmlFor="account">Account</Label>
                  <Input
                    id="account"
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder="Account number"
                  />
                </div>
                <div>
                  <Label htmlFor="swift">SWIFT</Label>
                  <Input
                    id="swift"
                    value={swift}
                    onChange={(e) => setSwift(e.target.value)}
                    placeholder="SWIFT code"
                  />
                </div>
                <div>
                  <Label htmlFor="beneficiaryAddress">Beneficiary Address</Label>
                  <Input
                    id="beneficiaryAddress"
                    value={beneficiaryAddress}
                    onChange={(e) => setBeneficiaryAddress(e.target.value)}
                    placeholder="Beneficiary address"
                  />
                </div>
                <div>
                  <Label htmlFor="bank">Bank</Label>
                  <Input
                    id="bank"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                    placeholder="Bank name"
                  />
                </div>
                <div>
                  <Label htmlFor="bankAddress">Bank Address</Label>
                  <Input
                    id="bankAddress"
                    value={bankAddress}
                    onChange={(e) => setBankAddress(e.target.value)}
                    placeholder="Bank address"
                  />
                </div>
                <div>
                  <Label htmlFor="notes">Notes/Comments</Label>
                  <textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional notes or comments"
                    className="w-full min-h-[80px] px-3 py-2 rounded-md border border-input bg-background text-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="onBehalfOf">For and on behalf of (Optional)</Label>
                  <Input
                    id="onBehalfOf"
                    value={onBehalfOf}
                    onChange={(e) => setOnBehalfOf(e.target.value)}
                    placeholder="Company name or authorized person"
                  />
                </div>
                <div>
                  <Label htmlFor="stamp">Company Stamp (Optional)</Label>
                  <div className="space-y-2">
                    {stamp ? (
                      <div className="flex items-center gap-3">
                        <img src={stamp} alt="Stamp" className="h-16 w-auto object-contain border rounded" />
                        <Button onClick={handleRemoveStamp} variant="outline" size="sm">
                          Remove Stamp
                        </Button>
                      </div>
                    ) : (
                      <Input
                        id="stamp"
                        type="file"
                        accept="image/*"
                        onChange={handleStampUpload}
                        className="cursor-pointer"
                      />
                    )}
                  </div>
                </div>
                <div>
                  <Label htmlFor="signatureName">Signature Name (Optional)</Label>
                  <Input
                    id="signatureName"
                    value={signatureName}
                    onChange={(e) => setSignatureName(e.target.value)}
                    placeholder="Name of authorized signatory"
                  />
                </div>
                <div>
                  <Label htmlFor="signature">Signature (Optional)</Label>
                  <div className="space-y-2">
                    {signature ? (
                      <div className="flex items-center gap-3">
                        <img src={signature} alt="Signature" className="h-16 w-auto object-contain border rounded" />
                        <Button onClick={handleRemoveSignature} variant="outline" size="sm">
                          Remove Signature
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Input
                          id="signature"
                          type="file"
                          accept="image/*"
                          onChange={handleSignatureUpload}
                          className="cursor-pointer"
                        />
                        <Button
                          onClick={() => setShowSignatureCanvas(true)}
                          variant="outline"
                          className="w-full"
                          type="button"
                        >
                          <Pen className="w-4 h-4 mr-2" />
                          Draw Signature
                        </Button>
                      </div>
                    )}
                    <p className="text-xs text-slate-500">Upload an image of your signature or draw one digitally</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              <Button onClick={handleDownloadPDF} className="w-full" size="lg">
                <Download className="w-4 h-4 mr-2" />
                Download as PDF
              </Button>
              <Button onClick={handleSaveDraft} className="w-full" size="lg" variant="secondary">
                <Save className="w-4 h-4 mr-2" />
                Save as Draft
              </Button>
            </div>
          </div>

          {/* Invoice Preview */}
          <div className="lg:sticky lg:top-8 h-fit">
            <Card className="shadow-xl print:shadow-none print:border-0">
              <CardContent className="p-8 print:p-12 relative">
                {/* Watermark overlay - only visible on screen, hidden on print */}
                <div className="absolute inset-0 pointer-events-none print:hidden" style={{ zIndex: 10 }}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-slate-300 text-6xl font-bold opacity-20 transform -rotate-45 select-none">
                      PREVIEW
                    </div>
                  </div>
                  <div className="absolute top-1/4 left-1/4 text-slate-300 text-4xl font-bold opacity-15 transform -rotate-45 select-none">
                    UNPAID
                  </div>
                  <div className="absolute bottom-1/4 right-1/4 text-slate-300 text-4xl font-bold opacity-15 transform -rotate-45 select-none">
                    SAMPLE
                  </div>
                </div>
                <div className={`space-y-8 relative ${getTemplateStyle(template).fontFamily}`} style={{ zIndex: 1 }}>
                  {/* Header */}
                  <div className={`${getTemplateStyle(template).headerBg} ${getTemplateStyle(template).borderStyle} ${getTemplateStyle(template).borderColor} pb-4 px-4 py-4 rounded-t-lg`}>
                    <div className="flex items-center justify-between gap-8">
                      {logo && (
                        <img src={logo} alt="Company Logo" className={`${getLogoSizeClass()} w-auto object-contain`} />
                      )}
                      <h2 className={`${getTitleSizeClass()} font-bold ${getTemplateStyle(template).headerText} ${logo ? 'ml-auto' : 'mx-auto'}`}>{invoiceTitle || "INVOICE"}</h2>
                    </div>
                  </div>

                  {/* Bill To and Invoice Details */}
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <h3 className={`font-bold text-sm ${getTemplateStyle(template).accentColor} mb-2`}>BILL TO</h3>
                      <p className={`font-semibold ${billToFontSize} ${getTemplateStyle(template).accentColor}`}>{companyName || "Company Name"}</p>
                      <p className={`${billToFontSize} text-slate-600`}>{companyAddress || "Company Address"}</p>
                    </div>
                    <div className="text-right">
                      <div className="mb-2">
                        <span className={`${invoiceDetailsFontSize} text-slate-600`}>Date: </span>
                        <span className={`${invoiceDetailsFontSize} font-semibold`}>{date || "YYYY-MM-DD"}</span>
                      </div>
                      {dueDate && (
                        <div className="mb-2">
                          <span className={`${invoiceDetailsFontSize} text-slate-600`}>Due Date: </span>
                          <span className={`${invoiceDetailsFontSize} font-semibold`}>{dueDate}</span>
                        </div>
                      )}
                      <div className="mb-2">
                        <span className={`${invoiceDetailsFontSize} text-slate-600`}>Invoice No: </span>
                        <span className={`${invoiceDetailsFontSize} font-semibold`}>{invoiceNo || "INV-000"}</span>
                      </div>
                      {version && (
                        <div>
                          <span className={`${invoiceDetailsFontSize} text-slate-600`}>Version: </span>
                          <span className={`${invoiceDetailsFontSize} font-semibold`}>{version}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Products Table */}
                  <div>
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className={`${getTemplateStyle(template).borderStyle} ${getTemplateStyle(template).borderColor} ${getTemplateStyle(template).tableHeaderBg}`}>
                          <th className={`text-left py-3 px-4 ${productsFontSize} font-bold w-20 ${getTemplateStyle(template).tableHeaderText}`}>QTY</th>
                          <th className={`text-left py-3 px-4 ${productsFontSize} font-bold ${getTemplateStyle(template).tableHeaderText}`}>DESCRIPTION</th>
                          <th className={`text-right py-3 px-6 ${productsFontSize} font-bold w-36 ${getTemplateStyle(template).tableHeaderText}`}>UNIT PRICE</th>
                          <th className={`text-right py-3 px-6 ${productsFontSize} font-bold w-36 ${getTemplateStyle(template).tableHeaderText}`}>AMOUNT</th>
                        </tr>
                      </thead>
                      <tbody className={getTemplateStyle(template).tableBg}>
                        {products.map((product) => (
                          <tr key={product.id} className={`border-b ${getTemplateStyle(template).borderColor}`}>
                            <td className={`py-4 px-4 ${productsFontSize}`}>{product.numberOfItems || "0"}</td>
                            <td className={`py-4 px-4 ${productsFontSize}`}>{product.description || "Product description"}</td>
                            <td className={`py-4 px-6 ${productsFontSize} text-right`}>{getCurrencySymbol()}{formatCurrency(product.unitPrice || "0")}</td>
                            <td className={`py-4 px-6 ${productsFontSize} text-right font-semibold`}>{getCurrencySymbol()}{formatCurrency(product.amount || "0")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="flex justify-end mt-4 pt-4 border-t-2 border-slate-900">
                      <div className="text-right space-y-2 min-w-[300px]">
                        <div className="flex justify-between">
                          <span className="text-sm text-slate-600">Subtotal:</span>
                          <span className="text-sm font-semibold">{getCurrencySymbol()}{formatCurrency(calculateSubtotal())}</span>
                        </div>
                        {vatPercentage && (
                          <div className="flex justify-between">
                            <span className="text-sm text-slate-600">VAT ({vatPercentage}%):</span>
                            <span className="text-sm font-semibold">{getCurrencySymbol()}{formatCurrency(calculateVAT())}</span>
                          </div>
                        )}
                        {serviceCharges && (
                          <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Service Charges:</span>
                            <span className="text-sm font-semibold">{getCurrencySymbol()}{formatCurrency(serviceCharges)}</span>
                          </div>
                        )}
                        {markupPercentage && (
                          <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Markup ({markupPercentage}%):</span>
                            <span className="text-sm font-semibold">{getCurrencySymbol()}{formatCurrency(calculateMarkup())}</span>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 border-t border-slate-300">
                          <span className="text-base font-bold text-slate-900">Total Amount:</span>
                          <span className="text-xl font-bold text-slate-900">{getCurrencySymbol()}{formatCurrency(calculateTotal())}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className={`border-t ${getTemplateStyle(template).borderColor} pt-6 space-y-4`}>
                    <h3 className={`font-bold text-sm ${getTemplateStyle(template).accentColor} mb-3`}>PAYMENT DETAILS</h3>
                    <div className={`grid grid-cols-2 gap-4 ${paymentDetailsFontSize}`}>
                      {saleTerm && (
                        <div className="col-span-2">
                          <p className="text-slate-600">Sale Term:</p>
                          <p className="font-semibold">{saleTerm}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-slate-600">Beneficiary:</p>
                        <p className="font-semibold">{beneficiary || "Beneficiary Name"}</p>
                      </div>
                      <div>
                        <p className="text-slate-600">Account:</p>
                        <p className="font-semibold">{account || "Account Number"}</p>
                      </div>
                      <div>
                        <p className="text-slate-600">SWIFT:</p>
                        <p className="font-semibold">{swift || "SWIFT Code"}</p>
                      </div>
                      <div>
                        <p className="text-slate-600">Amount:</p>
                        <p className="font-semibold">{getCurrencySymbol()}{formatCurrency(calculateTotal())}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-slate-600">Beneficiary Address:</p>
                        <p className="font-semibold">{beneficiaryAddress || "Beneficiary Address"}</p>
                      </div>
                      <div>
                        <p className="text-slate-600">Bank:</p>
                        <p className="font-semibold">{bank || "Bank Name"}</p>
                      </div>
                      <div>
                        <p className="text-slate-600">Bank Address:</p>
                        <p className="font-semibold">{bankAddress || "Bank Address"}</p>
                      </div>
                    </div>
                    {notes && (
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-slate-600 text-sm mb-1">Notes/Comments:</p>
                        <p className="text-sm whitespace-pre-wrap">{notes}</p>
                      </div>
                    )}
                    
                    {/* Signature and Stamp Section */}
                    {(onBehalfOf || stamp || signatureName || signature) && (
                      <div className="mt-6 pt-6 border-t">
                        {onBehalfOf && (
                          <p className="text-sm font-semibold mb-4">For and on behalf of: {onBehalfOf}</p>
                        )}
                        <div className="flex justify-end items-end gap-8 mt-4">
                          {stamp && (
                            <div className="flex flex-col items-center">
                              <img src={stamp} alt="Company Stamp" className="h-20 w-auto object-contain" />
                            </div>
                          )}
                          {(signatureName || signature) && (
                            <div className="flex flex-col items-center">
                              {signature && (
                                <div className="mb-1">
                                  <img src={signature} alt="Signature" className="h-12 w-auto object-contain" />
                                </div>
                              )}
                              {signatureName && (
                                <div className="border-t border-slate-900 pt-1 min-w-[200px] text-center">
                                  <p className="text-sm font-semibold">{signatureName}</p>
                                  <p className="text-xs text-slate-600">Authorized Signatory</p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          @page {
            margin: 0;
            size: auto;
          }
          
          html, body {
            height: auto;
            overflow: visible;
          }
          
          body {
            background: white;
            margin: ${printMargin}cm;
          }
          
          * {
            page-break-inside: avoid;
            page-break-after: avoid;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          
          .print\\:hidden {
            display: none !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          .print\\:border-0 {
            border: 0 !important;
          }
          .print\\:p-12 {
            padding: 3rem !important;
          }
        }
      `}</style>
      
      {/* Signature Canvas Modal */}
      {showSignatureCanvas && (
        <SignatureCanvas
          onSave={(dataUrl) => {
            setSignature(dataUrl);
            setShowSignatureCanvas(false);
            toast.success("Signature saved!");
          }}
          onClose={() => setShowSignatureCanvas(false)}
        />
      )}
      </div>
    </div>
  );
}

