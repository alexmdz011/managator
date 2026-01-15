import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, FileText, CheckCircle, AlertCircle, Building, Calendar, DollarSign, PenTool } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AgreementData {
  agreement: {
    id: number;
    htmlContent: string;
    status: string;
    createdAt: string;
  };
  lease: {
    tenantName: string;
    tenantEmail: string;
    startDate: string;
    endDate: string;
    monthlyRent: number;
  };
  property: {
    name: string;
    address: string;
  } | null;
  unit: {
    number: string;
  } | null;
}

export default function PublicSignAgreement() {
  const [, params] = useRoute("/sign/:token");
  const token = params?.token;
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AgreementData | null>(null);
  const [signed, setSigned] = useState(false);
  const [signedByName, setSignedByName] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [confirmDigitalSignature, setConfirmDigitalSignature] = useState(false);

  useEffect(() => {
    if (!token) return;

    const fetchAgreement = async () => {
      try {
        const response = await fetch(`/api/public/sign/${token}`);
        if (!response.ok) {
          const errorData = await response.json();
          setError(errorData.error || "Failed to load agreement");
          return;
        }
        const agreementData = await response.json();
        setData(agreementData);
        setSignedByName(agreementData.lease.tenantName || "");
      } catch (err) {
        setError("Failed to load agreement. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchAgreement();
  }, [token]);

  const handleSign = async () => {
    if (!confirmDigitalSignature) {
      toast({
        title: "Confirmation Required",
        description: "Please confirm you agree to use a digital signature.",
        variant: "destructive",
      });
      return;
    }

    if (!signedByName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your full legal name to sign.",
        variant: "destructive",
      });
      return;
    }

    if (!agreedToTerms) {
      toast({
        title: "Agreement Required",
        description: "Please check the box to confirm you agree to the terms.",
        variant: "destructive",
      });
      return;
    }

    setSigning(true);
    try {
      const response = await fetch(`/api/public/sign/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          signedByName: signedByName.trim()
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to sign agreement");
      }

      setSigned(true);
      toast({
        title: "Agreement Signed",
        description: "Your lease agreement has been signed successfully!",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to sign agreement",
        variant: "destructive",
      });
    } finally {
      setSigning(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Loading your lease agreement...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <AlertCircle className="h-16 w-16 text-destructive mx-auto" />
              <h1 className="text-xl font-semibold">Unable to Load Agreement</h1>
              <p className="text-muted-foreground">{error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (signed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
                <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
              </div>
              <h1 className="text-2xl font-semibold">Agreement Signed!</h1>
              <p className="text-muted-foreground">
                Your lease agreement has been signed successfully. A copy will be sent to your email.
              </p>
              <p className="text-sm text-muted-foreground">
                Signed by: <strong>{signedByName}</strong>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground py-4 px-6">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <FileText className="h-6 w-6" />
          <h1 className="text-xl font-semibold">Lease Agreement Review & Sign</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Agreement Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-sm text-muted-foreground">Property</p>
                <p className="font-medium">{data.property?.name || "N/A"}</p>
                {data.unit && <p className="text-sm text-muted-foreground">Unit {data.unit.number}</p>}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tenant</p>
                <p className="font-medium">{data.lease.tenantName}</p>
                <p className="text-sm text-muted-foreground">{data.lease.tenantEmail}</p>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Lease Period</p>
                  <p className="font-medium">
                    {data.lease.startDate} - {data.lease.endDate}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Monthly Rent</p>
                  <p className="font-medium">${data.lease.monthlyRent?.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lease Agreement Document</CardTitle>
            <CardDescription>Please review the entire agreement carefully before signing</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-sm dark:prose-invert max-w-none p-6 bg-white dark:bg-zinc-900 border rounded-lg max-h-[500px] overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: data.agreement.htmlContent }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PenTool className="h-5 w-5" />
              Digital Signature
            </CardTitle>
            <CardDescription>
              By signing below, you agree to the terms and conditions outlined in this lease agreement
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start space-x-3">
              <Checkbox
                id="confirmDigitalSignature"
                checked={confirmDigitalSignature}
                onCheckedChange={(checked) => setConfirmDigitalSignature(checked === true)}
                data-testid="checkbox-confirm-digital-signature"
              />
              <label htmlFor="confirmDigitalSignature" className="text-sm leading-relaxed cursor-pointer">
                I agree to use an electronic signature to sign this lease agreement. I understand that my typed name below will serve as my legally binding signature.
              </label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="signedByName">Type Your Full Legal Name as Your Signature</Label>
              <Input
                id="signedByName"
                value={signedByName}
                onChange={(e) => setSignedByName(e.target.value)}
                placeholder="Enter your full legal name"
                className="text-lg font-medium"
                data-testid="input-signed-name"
              />
              {signedByName.trim() && (
                <div className="mt-2 p-4 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">Your signature will appear as:</p>
                  <p className="text-xl italic font-serif">{signedByName}</p>
                </div>
              )}
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="agreeTerms"
                checked={agreedToTerms}
                onCheckedChange={(checked) => setAgreedToTerms(checked === true)}
                data-testid="checkbox-agree-terms"
              />
              <label htmlFor="agreeTerms" className="text-sm leading-relaxed cursor-pointer">
                I have read and agree to the terms and conditions of this lease agreement. I understand that by
                signing electronically, I am entering into a legally binding contract.
              </label>
            </div>

            <Button
              onClick={handleSign}
              disabled={signing || !agreedToTerms || !signedByName.trim() || !confirmDigitalSignature}
              className="w-full"
              size="lg"
              data-testid="button-sign-agreement"
            >
              {signing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Sign Agreement
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              Your digital signature will be recorded with a timestamp and IP address for verification purposes.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
