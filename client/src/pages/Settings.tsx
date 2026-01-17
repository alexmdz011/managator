import { useState, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit2, Shield, Globe, Mail, Phone, MapPin, Building, CreditCard, Bell, Loader2 } from "lucide-react";

interface NotificationPreferences {
  id: number;
  userId: number;
  messageEmailFrequency: string;
  digestIntervalMinutes: number;
  maintenanceEmails: boolean;
  paymentEmails: boolean;
  announcementEmails: boolean;
  leaseEmails: boolean;
}

export default function Settings() {
  const { toast } = useToast();
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences | null>(null);
  const [loadingPrefs, setLoadingPrefs] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    fetchNotificationPreferences();
  }, []);

  const fetchNotificationPreferences = async () => {
    setLoadingPrefs(true);
    try {
      const response = await fetch('/api/notification-preferences', { credentials: 'include' });
      if (response.ok) {
        const prefs = await response.json();
        setNotificationPrefs(prefs);
      } else {
        setNotificationPrefs(getDefaultPrefs());
      }
    } catch (error) {
      console.error('Failed to fetch notification preferences:', error);
      setNotificationPrefs(getDefaultPrefs());
    } finally {
      setLoadingPrefs(false);
    }
  };

  const getDefaultPrefs = (): NotificationPreferences => ({
    id: 0,
    userId: 0,
    messageEmailFrequency: 'digest',
    digestIntervalMinutes: 30,
    maintenanceEmails: true,
    paymentEmails: true,
    announcementEmails: true,
    leaseEmails: true
  });

  const updateNotificationPreferences = async (updates: Partial<NotificationPreferences>) => {
    setSavingPrefs(true);
    try {
      const currentPrefs = notificationPrefs || getDefaultPrefs();
      const response = await fetch('/api/notification-preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...currentPrefs, ...updates })
      });
      if (response.ok) {
        const updatedPrefs = await response.json();
        setNotificationPrefs(updatedPrefs);
        toast({
          title: "Preferences saved",
          description: "Your notification preferences have been updated."
        });
      } else {
        throw new Error('Failed to update preferences');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save notification preferences.",
        variant: "destructive"
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-2">
            Manage your organization, users, and platform preferences.
          </p>
        </div>

        <Tabs defaultValue="notifications" className="space-y-4">
          <TabsList className="bg-muted/50 border border-sidebar-border w-full justify-start h-auto p-1 overflow-x-auto">
            <TabsTrigger value="notifications" className="data-[state=active]:bg-background">Notifications</TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-background">Users and Roles</TabsTrigger>
            <TabsTrigger value="company" className="data-[state=active]:bg-background">Company</TabsTrigger>
            <TabsTrigger value="tenant-portal" className="data-[state=active]:bg-background">Tenant Portal</TabsTrigger>
            <TabsTrigger value="vendor-portal" className="data-[state=active]:bg-background">Vendor Portal</TabsTrigger>
            <TabsTrigger value="integrations" className="data-[state=active]:bg-background">Integrations</TabsTrigger>
          </TabsList>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4">
            <Card className="border-sidebar-border/50">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  <CardTitle>Email Notifications</CardTitle>
                </div>
                <CardDescription>Control how and when you receive email notifications.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {loadingPrefs ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">Message Notifications</h3>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="message-frequency">Email Frequency</Label>
                          <Select 
                            value={notificationPrefs?.messageEmailFrequency || 'digest'}
                            onValueChange={(value) => updateNotificationPreferences({ messageEmailFrequency: value })}
                            disabled={savingPrefs}
                          >
                            <SelectTrigger id="message-frequency" data-testid="select-message-frequency">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="immediate">Immediate</SelectItem>
                              <SelectItem value="digest">Digest (batched)</SelectItem>
                              <SelectItem value="disabled">Disabled</SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-muted-foreground">
                            {notificationPrefs?.messageEmailFrequency === 'immediate' 
                              ? 'Get notified immediately when you receive new messages.'
                              : notificationPrefs?.messageEmailFrequency === 'disabled'
                                ? 'You will not receive email notifications for messages.'
                                : 'Receive a summary email at regular intervals.'}
                          </p>
                        </div>
                        {notificationPrefs?.messageEmailFrequency === 'digest' && (
                          <div className="space-y-2">
                            <Label htmlFor="digest-interval">Digest Interval</Label>
                            <Select 
                              value={String(notificationPrefs?.digestIntervalMinutes || 30)}
                              onValueChange={(value) => updateNotificationPreferences({ digestIntervalMinutes: parseInt(value) })}
                              disabled={savingPrefs}
                            >
                              <SelectTrigger id="digest-interval" data-testid="select-digest-interval">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="15">Every 15 minutes</SelectItem>
                                <SelectItem value="30">Every 30 minutes</SelectItem>
                                <SelectItem value="60">Every hour</SelectItem>
                                <SelectItem value="240">Every 4 hours</SelectItem>
                                <SelectItem value="1440">Once daily</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">Other Notifications</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-base">Maintenance Updates</Label>
                            <p className="text-sm text-muted-foreground">Get notified about maintenance request status changes.</p>
                          </div>
                          <Switch 
                            checked={notificationPrefs?.maintenanceEmails ?? true}
                            onCheckedChange={(checked) => updateNotificationPreferences({ maintenanceEmails: checked })}
                            disabled={savingPrefs}
                            data-testid="switch-maintenance-emails"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-base">Payment Notifications</Label>
                            <p className="text-sm text-muted-foreground">Get notified about payment confirmations and reminders.</p>
                          </div>
                          <Switch 
                            checked={notificationPrefs?.paymentEmails ?? true}
                            onCheckedChange={(checked) => updateNotificationPreferences({ paymentEmails: checked })}
                            disabled={savingPrefs}
                            data-testid="switch-payment-emails"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-base">Announcements</Label>
                            <p className="text-sm text-muted-foreground">Get notified about property and community announcements.</p>
                          </div>
                          <Switch 
                            checked={notificationPrefs?.announcementEmails ?? true}
                            onCheckedChange={(checked) => updateNotificationPreferences({ announcementEmails: checked })}
                            disabled={savingPrefs}
                            data-testid="switch-announcement-emails"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-base">Lease Notifications</Label>
                            <p className="text-sm text-muted-foreground">Get notified about lease renewals and expirations.</p>
                          </div>
                          <Switch 
                            checked={notificationPrefs?.leaseEmails ?? true}
                            onCheckedChange={(checked) => updateNotificationPreferences({ leaseEmails: checked })}
                            disabled={savingPrefs}
                            data-testid="switch-lease-emails"
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">Daily Summary</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-base">Daily Overview Email</Label>
                            <p className="text-sm text-muted-foreground">Receive a daily summary of activity, upcoming tasks, and key metrics every morning.</p>
                          </div>
                          <Switch 
                            checked={false}
                            onCheckedChange={() => {
                              toast({
                                title: "Coming soon",
                                description: "Daily overview emails will be available in a future update."
                              });
                            }}
                            disabled={savingPrefs}
                            data-testid="switch-daily-overview"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-base">Weekly Summary Report</Label>
                            <p className="text-sm text-muted-foreground">Get a comprehensive weekly report with occupancy, revenue, and maintenance trends.</p>
                          </div>
                          <Switch 
                            checked={false}
                            onCheckedChange={() => {
                              toast({
                                title: "Coming soon",
                                description: "Weekly summary reports will be available in a future update."
                              });
                            }}
                            disabled={savingPrefs}
                            data-testid="switch-weekly-summary"
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">Additional Notifications</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-base">Showing Reminders</Label>
                            <p className="text-sm text-muted-foreground">Get reminded about upcoming property showings.</p>
                          </div>
                          <Switch 
                            checked={true}
                            onCheckedChange={() => {}}
                            disabled={savingPrefs}
                            data-testid="switch-showing-reminders"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-base">Application Alerts</Label>
                            <p className="text-sm text-muted-foreground">Get notified when new rental applications are submitted.</p>
                          </div>
                          <Switch 
                            checked={true}
                            onCheckedChange={() => {}}
                            disabled={savingPrefs}
                            data-testid="switch-application-alerts"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-base">Inspection Reminders</Label>
                            <p className="text-sm text-muted-foreground">Get reminded about upcoming scheduled inspections.</p>
                          </div>
                          <Switch 
                            checked={true}
                            onCheckedChange={() => {}}
                            disabled={savingPrefs}
                            data-testid="switch-inspection-reminders"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users and Roles Tab */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-medium">Team Members</h2>
                <p className="text-sm text-muted-foreground">Manage who has access to your workspace.</p>
              </div>
              <Button><Plus className="mr-2 h-4 w-4" /> Invite User</Button>
            </div>
            <Card className="border-sidebar-border/50">
              <CardContent className="p-0">
                <div className="divide-y divide-sidebar-border">
                  {[
                    { name: "John Doe", email: "john@managator.com", role: "Admin", avatar: "JD" },
                    { name: "Sarah Wilson", email: "sarah@managator.com", role: "Property Manager", avatar: "SW" },
                    { name: "Mike Jones", email: "mike@managator.com", role: "Maintenance Tech", avatar: "MJ" },
                  ].map((user, i) => (
                    <div key={i} className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarFallback>{user.avatar}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="min-w-[80px] justify-center">{user.role}</Badge>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Company Tab */}
          <TabsContent value="company" className="space-y-4">
            <Card className="border-sidebar-border/50">
              <CardHeader>
                <CardTitle>Company Profile</CardTitle>
                <CardDescription>Update your company details and public information.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="h-24 w-24 rounded-lg bg-muted flex items-center justify-center border border-dashed border-sidebar-border">
                    <img src="/attached_assets/logo-website_1765843241842.png" alt="Company Logo" className="h-8 w-auto opacity-50" />
                  </div>
                  <Button variant="outline">Change Logo</Button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="company-name">Company Name</Label>
                    <Input id="company-name" defaultValue="Managator Properties LLC" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input id="website" defaultValue="www.managator.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Contact Email</Label>
                    <Input id="email" defaultValue="contact@managator.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" defaultValue="+1 (555) 123-4567" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" defaultValue="123 Property Lane, Suite 100, San Francisco, CA 94105" />
                </div>
              </CardContent>
              <CardFooter className="border-t border-sidebar-border bg-muted/20 px-6 py-4">
                <Button>Save Changes</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Tenant Portal Tab */}
          <TabsContent value="tenant-portal" className="space-y-4">
            <Card className="border-sidebar-border/50">
              <CardHeader>
                <CardTitle>Tenant Portal Configuration</CardTitle>
                <CardDescription>Control what tenants can see and do in their portal.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Online Payments</Label>
                    <p className="text-sm text-muted-foreground">Allow tenants to pay rent online.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Maintenance Requests</Label>
                    <p className="text-sm text-muted-foreground">Allow tenants to submit maintenance requests.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Document Access</Label>
                    <p className="text-sm text-muted-foreground">Allow tenants to view lease documents.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Community Board</Label>
                    <p className="text-sm text-muted-foreground">Enable community announcements and discussions.</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vendor Portal Tab */}
          <TabsContent value="vendor-portal" className="space-y-4">
            <Card className="border-sidebar-border/50">
              <CardHeader>
                <CardTitle>Vendor Portal Access</CardTitle>
                <CardDescription>Manage vendor permissions and work order visibility.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Work Order Acceptance</Label>
                    <p className="text-sm text-muted-foreground">Allow vendors to accept/decline work orders.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Invoice Upload</Label>
                    <p className="text-sm text-muted-foreground">Allow vendors to upload invoices directly.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Integrations Tab */}
          <TabsContent value="integrations" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border-sidebar-border/50">
                <CardHeader>
                  <CreditCard className="h-8 w-8 mb-2 text-primary" />
                  <CardTitle>Stripe</CardTitle>
                  <CardDescription>Process rent payments and fees.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-emerald-500">Connected</span>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
              <Card className="border-sidebar-border/50">
                <CardHeader>
                  <Building className="h-8 w-8 mb-2 text-blue-500" />
                  <CardTitle>QuickBooks</CardTitle>
                  <CardDescription>Sync financial data and accounting.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Not Connected</span>
                    <Switch />
                  </div>
                </CardContent>
              </Card>
              <Card className="border-sidebar-border/50">
                <CardHeader>
                  <Mail className="h-8 w-8 mb-2 text-orange-500" />
                  <CardTitle>Gmail</CardTitle>
                  <CardDescription>Send emails from your domain.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-emerald-500">Connected</span>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
              <Card className="border-sidebar-border/50">
                <CardHeader>
                  <Globe className="h-8 w-8 mb-2 text-purple-500" />
                  <CardTitle>Zillow</CardTitle>
                  <CardDescription>Syndicate listings automatically.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Not Connected</span>
                    <Switch />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
