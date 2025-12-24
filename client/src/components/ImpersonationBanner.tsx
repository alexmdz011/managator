import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";

export function ImpersonationBanner() {
  const { user, refetch } = useAuth();
  const [, setLocation] = useLocation();

  const stopImpersonation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/superadmin/stop-impersonation", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to stop impersonation");
      return res.json();
    },
    onSuccess: async () => {
      await refetch();
      setLocation("/superadmin");
    },
  });

  if (!user?.impersonation?.isImpersonating) {
    return null;
  }

  return (
    <div
      data-testid="impersonation-banner"
      className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-black px-4 py-2 flex items-center justify-center gap-3"
    >
      <AlertTriangle className="h-4 w-4" />
      <span className="text-sm font-medium">
        You are currently impersonating <strong>{user.firstName} {user.lastName}</strong> ({user.email}).
      </span>
      <Button
        data-testid="stop-impersonation-banner-btn"
        variant="outline"
        size="sm"
        className="h-7 bg-white hover:bg-gray-100 text-black border-black"
        onClick={() => stopImpersonation.mutate()}
        disabled={stopImpersonation.isPending}
      >
        {stopImpersonation.isPending ? "Stopping..." : "Return to SuperAdmin"}
      </Button>
    </div>
  );
}
