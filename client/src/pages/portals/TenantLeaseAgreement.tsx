import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  ArrowLeft, 
  Pen, 
  AlertCircle,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";
import logoDark from "@/assets/logo-website.png";
import logoLight from "@/assets/logo-website-light.png";

type LeaseAgreement = {
  id: number;
  leaseId: number;
  version: number;
  province: string;
  templateType: string;
  htmlContent: string;
  status: string;
  sentAt: string | null;
  viewedAt: string | null;
  signedAt: string | null;
  signedByName: string | null;
  expiresAt: string | null;
  createdAt: string;
};

function getStatusBadge(status: string) {
  switch (status) {
    case "Sent":
      return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Pending Signature</Badge>;
    case "Viewed":
      return <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">Viewed - Awaiting Signature</Badge>;
    case "Signed":
      return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Signed</Badge>;
    case "Draft":
      return <Badge className="bg-gray-500/10 text-gray-500 border-gray-500/20">Draft</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
}

export default function TenantLeaseAgreement() {
  const params = useParams();
  const agreementId = params.id ? parseInt(params.id) : null;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const [consentChecked, setConsentChecked] = useState(false);
  const [signatureName, setSignatureName] = useState("");

  const { data: agreement, isLoading, error } = useQuery<LeaseAgreement>({
    queryKey: ['/api/lease-agreements', agreementId],
    queryFn: async () => {
      const res = await fetch(`/api/lease-agreements/${agreementId}`, {
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to fetch agreement');
      return res.json();
    },
    enabled: !!agreementId
  });

  const markViewedMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/lease-agreements/${agreementId}/view`, {
        method: 'POST',
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to mark as viewed');
      return res.json();
    }
  });

  const signMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await fetch(`/api/lease-agreements/${agreementId}/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ signedByName: name })
      });
      if (!res.ok) throw new Error('Failed to sign agreement');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/lease-agreements', agreementId] });
      toast({
        title: "Agreement Signed Successfully",
        description: "Your lease agreement has been digitally signed and recorded."
      });
    },
    onError: () => {
      toast({
        title: "Failed to sign agreement",
        variant: "destructive"
      });
    }
  });

  if (agreement && (agreement.status === "Sent") && !markViewedMutation.isSuccess) {
    markViewedMutation.mutate();
  }

  const handleSign = () => {
    if (!consentChecked) {
      toast({
        title: "Please accept the terms",
        description: "You must confirm that you have read and agree to the lease terms.",
        variant: "destructive"
      });
      return;
    }
    if (!signatureName.trim()) {
      toast({
        title: "Signature required",
        description: "Please type your full legal name as your digital signature.",
        variant: "destructive"
      });
      return;
    }
    signMutation.mutate(signatureName);
  };

  const logo = theme === 'dark' ? logoDark : logoLight;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !agreement) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Agreement Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The lease agreement you're looking for could not be found or you don't have permission to view it.
            </p>
            <Button onClick={() => navigate('/tenant')}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isSigned = agreement.status === "Signed";
  const canSign = (agreement.status === "Sent" || agreement.status === "Viewed");

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/tenant')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <img src={logo} alt="Managator" className="h-8" />
          </div>
          <div className="flex items-center gap-3">
            {getStatusBadge(agreement.status)}
          </div>
        </div>
      </header>

      <main className="container py-6 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Lease Agreement</h1>
              <p className="text-sm text-muted-foreground">
                Version {agreement.version} • Created {new Date(agreement.createdAt).toLocaleDateString()}
              </p>
            </div>
            {isSigned && agreement.signedAt && (
              <div className="text-right">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">Signed</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  by {agreement.signedByName} on {new Date(agreement.signedAt).toLocaleString()}
                </p>
              </div>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Agreement Document
              </CardTitle>
              <CardDescription>
                Please read the entire agreement carefully before signing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] border rounded-lg bg-white dark:bg-slate-950 p-6">
                <div 
                  className="prose prose-sm max-w-none dark:prose-invert"
                  dangerouslySetInnerHTML={{ __html: agreement.htmlContent }}
                />
              </ScrollArea>
            </CardContent>
          </Card>

          {canSign && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pen className="h-5 w-5" />
                  Digital Signature
                </CardTitle>
                <CardDescription>
                  Sign the lease agreement electronically
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-muted/50 p-4 rounded-lg space-y-4">
                  <div className="flex items-start gap-3">
                    <Checkbox 
                      id="consent" 
                      checked={consentChecked}
                      onCheckedChange={(checked) => setConsentChecked(checked as boolean)}
                      data-testid="checkbox-consent"
                    />
                    <Label htmlFor="consent" className="text-sm leading-relaxed cursor-pointer">
                      I have read and understand this Lease Agreement. I agree to be bound by the terms and conditions set forth in this agreement. I understand that by typing my name below and clicking "Sign Agreement", I am providing my electronic signature, which has the same legal effect as a handwritten signature.
                    </Label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signature">Type your full legal name as your signature</Label>
                  <Input 
                    id="signature"
                    placeholder="Your full legal name"
                    value={signatureName}
                    onChange={(e) => setSignatureName(e.target.value)}
                    className="text-lg font-medium"
                    data-testid="input-signature-name"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 inline mr-1" />
                    Signing as: {user?.email}
                  </div>
                  <Button 
                    size="lg"
                    onClick={handleSign}
                    disabled={signMutation.isPending || !consentChecked || !signatureName.trim()}
                    data-testid="button-sign-agreement"
                  >
                    {signMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Signing...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Sign Agreement
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {isSigned && (
            <Card className="border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-800 dark:text-green-300">Agreement Signed Successfully</h3>
                    <p className="text-sm text-green-700 dark:text-green-400">
                      This lease agreement was signed by {agreement.signedByName} on {agreement.signedAt ? new Date(agreement.signedAt).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
