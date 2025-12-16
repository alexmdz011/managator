import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Construction } from "lucide-react";

export default function NotFound() {
  return (
    <Layout>
      <div className="flex items-center justify-center h-[calc(100vh-10rem)]">
        <Card className="w-full max-w-md border-sidebar-border bg-card/50">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Construction className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Page Under Construction</h1>
              <p className="text-muted-foreground mt-2">
                This section of the Managator platform is currently being built. 
                Please check back later or navigate to the Dashboard.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
