import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Plus, Trash2, Save, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { ManagerAvailability, ManagerBlackoutDate } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

interface ScheduleItem {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export default function AvailabilitySettings() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>(() => 
    DAYS_OF_WEEK.map(day => ({
      dayOfWeek: day.value,
      startTime: '09:00',
      endTime: '17:00',
      isActive: day.value >= 1 && day.value <= 5
    }))
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [blackoutDialogOpen, setBlackoutDialogOpen] = useState(false);
  const [newBlackoutDate, setNewBlackoutDate] = useState("");
  const [newBlackoutReason, setNewBlackoutReason] = useState("");
  const [initialized, setInitialized] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: availability = [], isLoading: availabilityLoading } = useQuery<ManagerAvailability[]>({
    queryKey: ['/api/availability'],
    queryFn: async () => {
      const res = await fetch('/api/availability', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch availability');
      return res.json();
    }
  });

  const { data: blackoutDates = [], isLoading: blackoutLoading } = useQuery<ManagerBlackoutDate[]>({
    queryKey: ['/api/blackout-dates'],
    queryFn: async () => {
      const res = await fetch('/api/blackout-dates', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch blackout dates');
      return res.json();
    }
  });

  useEffect(() => {
    if (!availabilityLoading && !initialized) {
      if (availability.length > 0) {
        setSchedules(availability.map(a => ({
          dayOfWeek: a.dayOfWeek,
          startTime: a.startTime,
          endTime: a.endTime,
          isActive: a.isActive
        })));
      }
      setInitialized(true);
    }
  }, [availability, availabilityLoading, initialized]);

  const saveAvailabilityMutation = useMutation({
    mutationFn: async (schedules: ScheduleItem[]) => {
      const res = await fetch('/api/availability', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ schedules }),
      });
      if (!res.ok) throw new Error('Failed to save availability');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/availability'] });
      toast({ title: "Availability saved" });
      setHasChanges(false);
    },
    onError: () => toast({ title: "Failed to save availability", variant: "destructive" })
  });

  const addBlackoutMutation = useMutation({
    mutationFn: async (data: { date: string; reason: string }) => {
      const res = await fetch('/api/blackout-dates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to add blackout date');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blackout-dates'] });
      toast({ title: "Blackout date added" });
      setBlackoutDialogOpen(false);
      setNewBlackoutDate("");
      setNewBlackoutReason("");
    },
    onError: () => toast({ title: "Failed to add blackout date", variant: "destructive" })
  });

  const deleteBlackoutMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/blackout-dates/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to delete blackout date');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blackout-dates'] });
      toast({ title: "Blackout date removed" });
    },
    onError: () => toast({ title: "Failed to remove blackout date", variant: "destructive" })
  });

  const updateSchedule = (index: number, updates: Partial<ScheduleItem>) => {
    setSchedules(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], ...updates };
      return updated;
    });
    setHasChanges(true);
  };

  const handleSave = () => {
    saveAvailabilityMutation.mutate(schedules);
  };

  const handleAddBlackout = () => {
    if (!newBlackoutDate) {
      toast({ title: "Please select a date", variant: "destructive" });
      return;
    }
    addBlackoutMutation.mutate({ date: newBlackoutDate, reason: newBlackoutReason });
  };

  const copyBookingLink = () => {
    const url = `${window.location.origin}/book`;
    navigator.clipboard.writeText(url);
    toast({ title: "Booking link copied to clipboard" });
  };

  const isLoading = availabilityLoading || blackoutLoading;

  return (
    <Layout>
      <div className="space-y-6" data-testid="availability-settings">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Availability Settings</h1>
            <p className="text-sm text-muted-foreground">Configure your showing availability and blackout dates</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={copyBookingLink}>
              Copy Booking Link
            </Button>
            {hasChanges && (
              <Button onClick={handleSave} data-testid="button-save">
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading...</div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr,400px]">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Weekly Schedule
                </CardTitle>
                <CardDescription>Set your available hours for each day of the week</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {schedules.map((schedule, index) => (
                  <div 
                    key={schedule.dayOfWeek} 
                    className={`flex items-center gap-4 p-4 rounded-lg border ${schedule.isActive ? 'bg-card' : 'bg-muted/30'}`}
                    data-testid={`schedule-${schedule.dayOfWeek}`}
                  >
                    <div className="w-28">
                      <p className="font-medium">{DAYS_OF_WEEK[schedule.dayOfWeek].label}</p>
                    </div>
                    <Switch
                      checked={schedule.isActive}
                      onCheckedChange={(checked) => updateSchedule(index, { isActive: checked })}
                      data-testid={`switch-${schedule.dayOfWeek}`}
                    />
                    {schedule.isActive && (
                      <div className="flex items-center gap-2 flex-1">
                        <Input
                          type="time"
                          value={schedule.startTime}
                          onChange={(e) => updateSchedule(index, { startTime: e.target.value })}
                          className="w-32"
                          data-testid={`start-${schedule.dayOfWeek}`}
                        />
                        <span className="text-muted-foreground">to</span>
                        <Input
                          type="time"
                          value={schedule.endTime}
                          onChange={(e) => updateSchedule(index, { endTime: e.target.value })}
                          className="w-32"
                          data-testid={`end-${schedule.dayOfWeek}`}
                        />
                      </div>
                    )}
                    {!schedule.isActive && (
                      <p className="text-muted-foreground text-sm">Unavailable</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Blackout Dates
                    </CardTitle>
                    <CardDescription>Dates you're unavailable for showings</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => setBlackoutDialogOpen(true)} data-testid="button-add-blackout">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {blackoutDates.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No blackout dates set</p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-2"
                      onClick={() => setBlackoutDialogOpen(true)}
                    >
                      Add Blackout Date
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {blackoutDates
                      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                      .map((blackout) => (
                        <div 
                          key={blackout.id} 
                          className="flex items-center justify-between p-3 rounded-lg border"
                          data-testid={`blackout-${blackout.id}`}
                        >
                          <div>
                            <p className="font-medium">
                              {new Date(blackout.date + 'T12:00:00').toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </p>
                            {blackout.reason && (
                              <p className="text-sm text-muted-foreground">{blackout.reason}</p>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => deleteBlackoutMutation.mutate(blackout.id)}
                            data-testid={`button-delete-${blackout.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <Dialog open={blackoutDialogOpen} onOpenChange={setBlackoutDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Blackout Date</DialogTitle>
            <DialogDescription>
              Add a date when you're unavailable for showings.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={newBlackoutDate}
                onChange={(e) => setNewBlackoutDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                data-testid="input-blackout-date"
              />
            </div>
            <div className="space-y-2">
              <Label>Reason (optional)</Label>
              <Input
                value={newBlackoutReason}
                onChange={(e) => setNewBlackoutReason(e.target.value)}
                placeholder="e.g. Vacation, Personal day"
                data-testid="input-blackout-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBlackoutDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddBlackout} data-testid="button-confirm-blackout">Add Date</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
