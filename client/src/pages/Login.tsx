import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth, AuthUser } from "@/lib/auth";
import { ArrowLeft, KeyRound } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useTheme } from "@/components/theme-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import logoDark from "@/assets/logo-website.png";
import logoLight from "@/assets/logo-website-light.png";

type ForgotPasswordStep = "email" | "code" | "newPassword" | "success";

export default function Login() {
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading, login, refetch } = useAuth();
  const { theme } = useTheme();

  useEffect(() => {
    if (!authLoading && user) {
      redirectToPortal(user.role);
    }
  }, [user, authLoading]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [rememberMe, setRememberMe] = useState(false);

  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordStep, setForgotPasswordStep] = useState<ForgotPasswordStep>("email");
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showForcePasswordChange, setShowForcePasswordChange] = useState(false);
  const [forceNewPassword, setForceNewPassword] = useState("");
  const [forceConfirmPassword, setForceConfirmPassword] = useState("");
  const [forcePasswordError, setForcePasswordError] = useState<string | null>(null);
  const [forcePasswordLoading, setForcePasswordLoading] = useState(false);
  const [pendingUser, setPendingUser] = useState<AuthUser | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    
    try {
      const loggedInUser = await login(loginData.email, loginData.password, rememberMe);
      
      if (loggedInUser.mustChangePassword) {
        setPendingUser(loggedInUser);
        setShowForcePasswordChange(true);
      } else {
        redirectToPortal(loggedInUser.role);
      }
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForcePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setForcePasswordError(null);

    if (forceNewPassword !== forceConfirmPassword) {
      setForcePasswordError("Passwords do not match");
      return;
    }

    if (forceNewPassword.length < 6) {
      setForcePasswordError("Password must be at least 6 characters");
      return;
    }

    setForcePasswordLoading(true);

    try {
      const response = await fetch("/api/auth/force-change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: forceNewPassword }),
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to change password");
      }

      await refetch();
      setShowForcePasswordChange(false);
      if (pendingUser) {
        redirectToPortal(pendingUser.role);
      }
    } catch (err: any) {
      setForcePasswordError(err.message);
    } finally {
      setForcePasswordLoading(false);
    }
  };

  const redirectToPortal = (role: string) => {
    let path = "/";
    switch (role) {
      case "superadmin":
        path = "/superadmin";
        break;
      case "manager":
        path = "/manager";
        break;
      case "owner":
        path = "/owner";
        break;
      case "vendor":
        path = "/vendor";
        break;
      case "tenant":
        path = "/tenant";
        break;
    }
    window.location.href = path;
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to send reset code");
      }

      setForgotPasswordStep("code");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/verify-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, code: resetCode }),
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Invalid code");
      }

      setForgotPasswordStep("newPassword");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: resetEmail, 
          code: resetCode, 
          newPassword 
        }),
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to reset password");
      }

      setForgotPasswordStep("success");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForgotPassword = () => {
    setShowForgotPassword(false);
    setForgotPasswordStep("email");
    setResetEmail("");
    setResetCode("");
    setNewPassword("");
    setConfirmPassword("");
    setError(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (showForgotPassword) {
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
                <h1 className="text-2xl font-semibold tracking-tight mb-2">
                  {forgotPasswordStep === "email" && "Reset Password"}
                  {forgotPasswordStep === "code" && "Enter Code"}
                  {forgotPasswordStep === "newPassword" && "New Password"}
                  {forgotPasswordStep === "success" && "Success"}
                </h1>
                <p className="text-muted-foreground">
                  {forgotPasswordStep === "email" && "Enter your email to receive a reset code"}
                  {forgotPasswordStep === "code" && "Enter the 6-digit code sent to your email"}
                  {forgotPasswordStep === "newPassword" && "Create your new password"}
                  {forgotPasswordStep === "success" && "Your password has been reset"}
                </p>
              </div>

              {forgotPasswordStep === "email" && (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="reset-email" className="text-sm font-medium">Email</Label>
                    <Input
                      id="reset-email"
                      type="email"
                      placeholder="name@example.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                      className="h-12 text-base"
                      data-testid="input-reset-email"
                    />
                  </div>
                  {error && <p className="text-sm text-destructive" data-testid="error-message">{error}</p>}
                  <Button type="submit" className="w-full h-12 text-base font-medium" disabled={isLoading} data-testid="button-send-code">
                    {isLoading ? "Sending..." : "Send Reset Code"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    className="w-full h-12" 
                    onClick={resetForgotPassword}
                    data-testid="button-back-to-login"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Sign In
                  </Button>
                </form>
              )}

              {forgotPasswordStep === "code" && (
                <form onSubmit={handleVerifyCode} className="space-y-6">
                  <div className="space-y-4">
                    <Label className="text-sm font-medium">Verification Code</Label>
                    <div className="flex justify-center">
                      <InputOTP
                        maxLength={6}
                        value={resetCode}
                        onChange={(value) => setResetCode(value)}
                        data-testid="input-reset-code"
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} className="h-14 w-12 text-lg" />
                          <InputOTPSlot index={1} className="h-14 w-12 text-lg" />
                          <InputOTPSlot index={2} className="h-14 w-12 text-lg" />
                          <InputOTPSlot index={3} className="h-14 w-12 text-lg" />
                          <InputOTPSlot index={4} className="h-14 w-12 text-lg" />
                          <InputOTPSlot index={5} className="h-14 w-12 text-lg" />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    <p className="text-sm text-muted-foreground text-center">
                      Check your email for the 6-digit code
                    </p>
                  </div>
                  {error && <p className="text-sm text-destructive" data-testid="error-message">{error}</p>}
                  <Button type="submit" className="w-full h-12 text-base font-medium" disabled={isLoading || resetCode.length !== 6} data-testid="button-verify-code">
                    {isLoading ? "Verifying..." : "Verify Code"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    className="w-full h-12" 
                    onClick={() => setForgotPasswordStep("email")}
                    data-testid="button-back-to-email"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                </form>
              )}

              {forgotPasswordStep === "newPassword" && (
                <form onSubmit={handleResetPassword} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="new-password" className="text-sm font-medium">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                      className="h-12 text-base"
                      data-testid="input-new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-sm font-medium">Confirm Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      className="h-12 text-base"
                      data-testid="input-confirm-password"
                    />
                  </div>
                  {error && <p className="text-sm text-destructive" data-testid="error-message">{error}</p>}
                  <Button type="submit" className="w-full h-12 text-base font-medium" disabled={isLoading} data-testid="button-reset-password">
                    {isLoading ? "Resetting..." : "Reset Password"}
                  </Button>
                </form>
              )}

              {forgotPasswordStep === "success" && (
                <div className="space-y-6">
                  <p className="text-center text-emerald-600">
                    Your password has been successfully reset. You can now sign in with your new password.
                  </p>
                  <Button 
                    className="w-full h-12 text-base font-medium" 
                    onClick={resetForgotPassword}
                    data-testid="button-go-to-login"
                  >
                    Continue to Sign In
                  </Button>
                </div>
              )}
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
              <h1 className="text-2xl font-semibold tracking-tight mb-2">Welcome back</h1>
              <p className="text-muted-foreground">Sign in to your account</p>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-sm font-medium">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="name@example.com"
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  required
                  className="h-12 text-base"
                  data-testid="input-login-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-sm font-medium">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  placeholder="Enter your password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  required
                  className="h-12 text-base"
                  data-testid="input-login-password"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="remember-me" 
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked === true)}
                    data-testid="checkbox-remember-me"
                  />
                  <Label htmlFor="remember-me" className="text-sm font-normal cursor-pointer">
                    Keep me signed in
                  </Label>
                </div>
                <Button 
                  type="button" 
                  variant="link" 
                  className="p-0 h-auto text-sm" 
                  onClick={() => setShowForgotPassword(true)}
                  data-testid="button-forgot-password"
                >
                  Forgot password?
                </Button>
              </div>
              {error && <p className="text-sm text-destructive" data-testid="error-message">{error}</p>}
              <Button type="submit" className="w-full h-12 text-base font-medium" disabled={isLoading} data-testid="button-login">
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
            
            <p className="text-sm text-muted-foreground text-center mt-8">
              Need an account? Contact your property manager.
            </p>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showForcePasswordChange} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-12 w-12 bg-primary/10 flex items-center justify-center">
                <KeyRound className="h-6 w-6 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-xl">Set Your New Password</DialogTitle>
                <DialogDescription>
                  Please create a new password to continue
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={handleForcePasswordChange} className="space-y-6 mt-4">
            <div className="space-y-2">
              <Label htmlFor="force-new-password" className="text-sm font-medium">New Password</Label>
              <Input
                id="force-new-password"
                type="password"
                placeholder="Enter new password"
                value={forceNewPassword}
                onChange={(e) => setForceNewPassword(e.target.value)}
                required
                minLength={6}
                className="h-12 text-base"
                data-testid="input-force-new-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="force-confirm-password" className="text-sm font-medium">Confirm Password</Label>
              <Input
                id="force-confirm-password"
                type="password"
                placeholder="Confirm new password"
                value={forceConfirmPassword}
                onChange={(e) => setForceConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="h-12 text-base"
                data-testid="input-force-confirm-password"
              />
            </div>
            {forcePasswordError && (
              <p className="text-sm text-destructive" data-testid="force-password-error">
                {forcePasswordError}
              </p>
            )}
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-medium" 
              disabled={forcePasswordLoading}
              data-testid="button-force-change-password"
            >
              {forcePasswordLoading ? "Changing Password..." : "Set New Password"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
