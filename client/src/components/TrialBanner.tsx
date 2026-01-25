import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Clock, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function TrialBanner() {
  const { user } = useAuth();
  
  if (!user?.trialEndsAt || user?.planType !== "trial") {
    return null;
  }

  const trialEndDate = new Date(user.trialEndsAt);
  const now = new Date();
  const daysLeft = Math.max(0, Math.ceil((trialEndDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  
  if (daysLeft <= 0) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-destructive text-destructive-foreground py-3 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5" />
            <span className="text-sm font-medium">
              Your trial has expired. Upgrade now to continue using Managator.
            </span>
          </div>
          <Button size="sm" variant="secondary" className="shrink-0" asChild>
            <Link href="/manager/settings?tab=billing">
              Upgrade Now <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5" />
          <span className="text-sm font-medium">
            You are currently on a trial ending in {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
          </span>
        </div>
        <Button size="sm" variant="secondary" className="shrink-0 bg-white text-orange-600 hover:bg-white/90" asChild>
          <Link href="/manager/settings?tab=billing">
            Upgrade <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
