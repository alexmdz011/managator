import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/components/theme-provider";
import { CheckCircle2 } from "lucide-react";
import logoDark from "@/assets/logo-website.png";
import logoLight from "@/assets/logo-website-light.png";

export default function Waitlist() {
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    companyOrWebsite: "",
    email: "",
    phone: "",
    numberOfUnits: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to join waitlist");
      }

      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center mb-10">
            <img 
              src={theme === 'dark' ? logoDark : logoLight} 
              alt="Managator" 
              className="h-6 w-auto" 
            />
          </div>
          
          <Card className="border shadow-sm">
            <CardContent className="p-10 text-center space-y-6">
              <div className="mx-auto w-16 h-16 bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold tracking-tight">You're on the list!</h2>
                <p className="text-muted-foreground">
                  Thank you for signing up for early access. We'll reach out soon with more information.
                </p>
              </div>
              <Button 
                variant="outline" 
                className="w-full h-12 text-base font-medium"
                onClick={() => window.location.href = "https://www.managator.com"}
                data-testid="button-back-home"
              >
                Back to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center mb-10">
          <img 
            src={theme === 'dark' ? logoDark : logoLight} 
            alt="Managator" 
            className="h-6 w-auto" 
          />
        </div>
        
        <Card className="border shadow-sm">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-semibold tracking-tight mb-2">Join the Waitlist</h1>
              <p className="text-muted-foreground">Get early access to Managator</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-sm font-medium">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="John Smith"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                  className="h-12 text-base"
                  data-testid="input-fullname"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyOrWebsite" className="text-sm font-medium">Company or Website</Label>
                <Input
                  id="companyOrWebsite"
                  type="text"
                  placeholder="Acme Properties or https://acme.com"
                  value={formData.companyOrWebsite}
                  onChange={(e) => setFormData({ ...formData, companyOrWebsite: e.target.value })}
                  required
                  className="h-12 text-base"
                  data-testid="input-company"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="h-12 text-base"
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="(555) 123-4567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  className="h-12 text-base"
                  data-testid="input-phone"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="numberOfUnits" className="text-sm font-medium">Number of Units</Label>
                <Input
                  id="numberOfUnits"
                  type="number"
                  min="1"
                  placeholder="50"
                  value={formData.numberOfUnits}
                  onChange={(e) => setFormData({ ...formData, numberOfUnits: e.target.value })}
                  required
                  className="h-12 text-base"
                  data-testid="input-units"
                />
              </div>

              {error && (
                <p className="text-sm text-destructive text-center" data-testid="text-error">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="w-full h-12 text-base font-medium"
                disabled={isLoading}
                data-testid="button-submit"
              >
                {isLoading ? "Submitting..." : "Join Waitlist"}
              </Button>

              <p className="text-sm text-center text-muted-foreground pt-4">
                Already have an account?{" "}
                <a href="/login" className="text-primary hover:underline font-medium">
                  Sign in
                </a>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
