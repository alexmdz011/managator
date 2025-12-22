import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, MapPin, ArrowLeft, ArrowRight, Calendar, Clock, User, Video, CheckCircle2, Home
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Property, Unit, ManagerAvailability, ManagerBlackoutDate, Showing } from "@shared/schema";

type BookingStep = 'property' | 'unit' | 'type' | 'datetime' | 'info' | 'success';

interface Manager {
  id: number;
  firstName: string;
  lastName: string;
}

interface AvailabilityData {
  availability: ManagerAvailability[];
  blackoutDates: ManagerBlackoutDate[];
  existingShowings: Showing[];
}

export default function PublicBooking() {
  const [step, setStep] = useState<BookingStep>('property');
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [availabilityData, setAvailabilityData] = useState<AvailabilityData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [selectedManager, setSelectedManager] = useState<Manager | null>(null);
  const [showingType, setShowingType] = useState<'in-person' | 'virtual'>('in-person');
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [prospectName, setProspectName] = useState("");
  const [prospectEmail, setProspectEmail] = useState("");
  const [prospectPhone, setProspectPhone] = useState("");
  const [prospectNotes, setProspectNotes] = useState("");

  const { toast } = useToast();

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    if (selectedProperty) {
      fetchUnits(selectedProperty.id);
      fetchManagers(selectedProperty.id);
    }
  }, [selectedProperty]);

  useEffect(() => {
    if (selectedManager) {
      fetchAvailability(selectedManager.id);
    }
  }, [selectedManager]);

  const fetchProperties = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/public/properties');
      if (res.ok) {
        const data = await res.json();
        setProperties(data);
      }
    } catch (error) {
      toast({ title: "Failed to load properties", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUnits = async (propertyId: number) => {
    try {
      const res = await fetch(`/api/public/properties/${propertyId}/units`);
      if (res.ok) {
        const data = await res.json();
        setUnits(data);
      }
    } catch (error) {
      console.error('Failed to fetch units');
    }
  };

  const fetchManagers = async (propertyId: number) => {
    try {
      const res = await fetch(`/api/public/properties/${propertyId}/managers`);
      if (res.ok) {
        const data = await res.json();
        setManagers(data);
        if (data.length === 1) {
          setSelectedManager(data[0]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch managers');
    }
  };

  const fetchAvailability = async (managerId: number) => {
    try {
      const res = await fetch(`/api/public/availability/${managerId}`);
      if (res.ok) {
        const data = await res.json();
        setAvailabilityData(data);
      }
    } catch (error) {
      console.error('Failed to fetch availability');
    }
  };

  const handleSubmit = async () => {
    if (!selectedProperty || !prospectName || !prospectEmail) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/public/showings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: selectedProperty.id,
          unitId: selectedUnit?.id || null,
          managerId: selectedManager?.id || null,
          showingType,
          scheduledDate: selectedDate || null,
          scheduledTime: selectedTime || null,
          prospectName,
          prospectEmail,
          prospectPhone: prospectPhone || null,
          prospectNotes: prospectNotes || null
        }),
      });

      if (res.ok) {
        setStep('success');
      } else {
        throw new Error('Failed to submit');
      }
    } catch (error) {
      toast({ title: "Failed to book showing", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAvailableTimeSlots = () => {
    if (!selectedDate || !availabilityData) return [];
    
    const dayOfWeek = new Date(selectedDate + 'T12:00:00').getDay();
    const daySchedule = availabilityData.availability.find(a => a.dayOfWeek === dayOfWeek && a.isActive);
    
    if (!daySchedule) return [];

    const isBlackout = availabilityData.blackoutDates.some(b => b.date === selectedDate);
    if (isBlackout) return [];

    const bookedTimes = availabilityData.existingShowings
      .filter(s => s.scheduledDate === selectedDate && s.status !== 'Cancelled')
      .map(s => s.scheduledTime);

    const slots: string[] = [];
    const [startHour, startMin] = daySchedule.startTime.split(':').map(Number);
    const [endHour, endMin] = daySchedule.endTime.split(':').map(Number);
    
    let currentHour = startHour;
    let currentMin = startMin;

    while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
      const timeStr = `${currentHour.toString().padStart(2, '0')}:${currentMin.toString().padStart(2, '0')}`;
      if (!bookedTimes.includes(timeStr)) {
        slots.push(timeStr);
      }
      currentMin += 30;
      if (currentMin >= 60) {
        currentMin = 0;
        currentHour++;
      }
    }

    return slots;
  };

  const getAvailableDays = () => {
    if (!availabilityData) return [];
    return availabilityData.availability.filter(a => a.isActive).map(a => a.dayOfWeek);
  };

  const isDateAvailable = (dateStr: string) => {
    if (!availabilityData) return false;
    
    const date = new Date(dateStr + 'T12:00:00');
    const dayOfWeek = date.getDay();
    
    const hasSchedule = availabilityData.availability.some(a => a.dayOfWeek === dayOfWeek && a.isActive);
    const isBlackout = availabilityData.blackoutDates.some(b => b.date === dateStr);
    
    return hasSchedule && !isBlackout;
  };

  const goBack = () => {
    const steps: BookingStep[] = ['property', 'unit', 'type', 'datetime', 'info'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  const goNext = () => {
    const steps: BookingStep[] = ['property', 'unit', 'type', 'datetime', 'info'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1]);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 'property': return !!selectedProperty;
      case 'unit': return true;
      case 'type': return true;
      case 'datetime': return true;
      case 'info': return !!prospectName && !!prospectEmail;
      default: return false;
    }
  };

  const renderStepIndicator = () => {
    const steps = [
      { key: 'property', label: 'Property' },
      { key: 'unit', label: 'Unit' },
      { key: 'type', label: 'Type' },
      { key: 'datetime', label: 'Schedule' },
      { key: 'info', label: 'Your Info' },
    ];

    const currentIndex = steps.findIndex(s => s.key === step);

    return (
      <div className="flex items-center justify-center gap-2 mb-8">
        {steps.map((s, i) => (
          <div key={s.key} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              i < currentIndex ? 'bg-primary text-primary-foreground' :
              i === currentIndex ? 'bg-primary text-primary-foreground' :
              'bg-muted text-muted-foreground'
            }`}>
              {i < currentIndex ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </div>
            {i < steps.length - 1 && (
              <div className={`w-12 h-0.5 mx-1 ${i < currentIndex ? 'bg-primary' : 'bg-muted'}`} />
            )}
          </div>
        ))}
      </div>
    );
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-8 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Showing Booked!</h2>
            <p className="text-muted-foreground mb-6">
              Thank you for scheduling a showing. You'll receive a confirmation email shortly.
            </p>
            <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2 mb-6">
              <p><strong>Property:</strong> {selectedProperty?.name}</p>
              {selectedUnit && <p><strong>Unit:</strong> {selectedUnit.number}</p>}
              <p><strong>Type:</strong> {showingType === 'virtual' ? 'Virtual (Video Call)' : 'In-Person'}</p>
              {selectedDate && <p><strong>Date:</strong> {selectedDate}</p>}
              {selectedTime && <p><strong>Time:</strong> {selectedTime}</p>}
            </div>
            <Button onClick={() => window.location.reload()} className="w-full">
              Book Another Showing
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="public-booking">
      <div className="max-w-4xl mx-auto p-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Schedule a Showing</h1>
          <p className="text-muted-foreground">Book a property tour in a few simple steps</p>
        </div>

        {renderStepIndicator()}

        {isLoading && step === 'property' ? (
          <div className="text-center py-12 text-muted-foreground">Loading properties...</div>
        ) : (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="pt-6">
              {step === 'property' && (
                <div className="space-y-4">
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Select a Property
                  </CardTitle>
                  <CardDescription>Choose the property you'd like to tour</CardDescription>
                  
                  {properties.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground">No properties available</p>
                  ) : (
                    <div className="grid gap-3 mt-4">
                      {properties.map(property => (
                        <button
                          key={property.id}
                          onClick={() => setSelectedProperty(property)}
                          className={`p-4 rounded-lg border text-left transition-colors ${
                            selectedProperty?.id === property.id 
                              ? 'border-primary bg-primary/5' 
                              : 'hover:bg-muted/50'
                          }`}
                          data-testid={`property-${property.id}`}
                        >
                          <p className="font-medium">{property.name}</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <MapPin className="h-3 w-3" />
                            {property.address}, {property.city}, {property.state}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {step === 'unit' && (
                <div className="space-y-4">
                  <CardTitle className="flex items-center gap-2">
                    <Home className="h-5 w-5" />
                    Select a Unit (Optional)
                  </CardTitle>
                  <CardDescription>Choose a specific unit or skip to view the property</CardDescription>
                  
                  <div className="grid gap-3 mt-4">
                    <button
                      onClick={() => setSelectedUnit(null)}
                      className={`p-4 rounded-lg border text-left transition-colors ${
                        !selectedUnit ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                      }`}
                    >
                      <p className="font-medium">General Property Tour</p>
                      <p className="text-sm text-muted-foreground">Tour the entire property</p>
                    </button>
                    
                    {units.map(unit => (
                      <button
                        key={unit.id}
                        onClick={() => setSelectedUnit(unit)}
                        className={`p-4 rounded-lg border text-left transition-colors ${
                          selectedUnit?.id === unit.id 
                            ? 'border-primary bg-primary/5' 
                            : 'hover:bg-muted/50'
                        }`}
                        data-testid={`unit-${unit.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Unit {unit.number}</p>
                            <p className="text-sm text-muted-foreground">
                              {unit.type} • {unit.sqft ? `${unit.sqft} sq ft` : 'Size N/A'}
                            </p>
                          </div>
                          {unit.rent && (
                            <Badge variant="secondary">${unit.rent}/mo</Badge>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 'type' && (
                <div className="space-y-4">
                  <CardTitle>Choose Showing Type</CardTitle>
                  <CardDescription>How would you like to tour the property?</CardDescription>
                  
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <button
                      onClick={() => setShowingType('in-person')}
                      className={`p-6 rounded-lg border text-center transition-colors ${
                        showingType === 'in-person' 
                          ? 'border-primary bg-primary/5' 
                          : 'hover:bg-muted/50'
                      }`}
                      data-testid="type-inperson"
                    >
                      <User className="h-8 w-8 mx-auto mb-2" />
                      <p className="font-medium">In-Person</p>
                      <p className="text-sm text-muted-foreground">Visit the property</p>
                    </button>
                    <button
                      onClick={() => setShowingType('virtual')}
                      className={`p-6 rounded-lg border text-center transition-colors ${
                        showingType === 'virtual' 
                          ? 'border-primary bg-primary/5' 
                          : 'hover:bg-muted/50'
                      }`}
                      data-testid="type-virtual"
                    >
                      <Video className="h-8 w-8 mx-auto mb-2" />
                      <p className="font-medium">Virtual</p>
                      <p className="text-sm text-muted-foreground">Video call tour</p>
                    </button>
                  </div>
                </div>
              )}

              {step === 'datetime' && (
                <div className="space-y-4">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Select Date & Time
                  </CardTitle>
                  <CardDescription>Choose a convenient time for your showing</CardDescription>
                  
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label>Preferred Date</Label>
                      <Input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => {
                          setSelectedDate(e.target.value);
                          setSelectedTime("");
                        }}
                        min={new Date().toISOString().split('T')[0]}
                        className="mt-1"
                        data-testid="input-date"
                      />
                    </div>
                    
                    {selectedDate && (
                      <div>
                        <Label>Available Times</Label>
                        {!isDateAvailable(selectedDate) ? (
                          <p className="text-sm text-muted-foreground mt-2">
                            No availability on this date. Please select another date.
                          </p>
                        ) : (
                          <div className="grid grid-cols-4 gap-2 mt-2">
                            {getAvailableTimeSlots().map(time => (
                              <button
                                key={time}
                                onClick={() => setSelectedTime(time)}
                                className={`p-2 rounded border text-sm transition-colors ${
                                  selectedTime === time 
                                    ? 'border-primary bg-primary/5' 
                                    : 'hover:bg-muted/50'
                                }`}
                                data-testid={`time-${time}`}
                              >
                                {time}
                              </button>
                            ))}
                            {getAvailableTimeSlots().length === 0 && (
                              <p className="col-span-4 text-sm text-muted-foreground">
                                All time slots are booked. Please select another date.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <p className="text-sm text-muted-foreground">
                      You can skip this step if you'd like us to contact you to schedule.
                    </p>
                  </div>
                </div>
              )}

              {step === 'info' && (
                <div className="space-y-4">
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Your Information
                  </CardTitle>
                  <CardDescription>How can we contact you about this showing?</CardDescription>
                  
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label>Name *</Label>
                      <Input
                        value={prospectName}
                        onChange={(e) => setProspectName(e.target.value)}
                        placeholder="Your full name"
                        className="mt-1"
                        data-testid="input-name"
                      />
                    </div>
                    <div>
                      <Label>Email *</Label>
                      <Input
                        type="email"
                        value={prospectEmail}
                        onChange={(e) => setProspectEmail(e.target.value)}
                        placeholder="your@email.com"
                        className="mt-1"
                        data-testid="input-email"
                      />
                    </div>
                    <div>
                      <Label>Phone (Optional)</Label>
                      <Input
                        type="tel"
                        value={prospectPhone}
                        onChange={(e) => setProspectPhone(e.target.value)}
                        placeholder="(555) 123-4567"
                        className="mt-1"
                        data-testid="input-phone"
                      />
                    </div>
                    <div>
                      <Label>Notes (Optional)</Label>
                      <Textarea
                        value={prospectNotes}
                        onChange={(e) => setProspectNotes(e.target.value)}
                        placeholder="Any questions or special requests?"
                        className="mt-1"
                        data-testid="input-notes"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mt-8 pt-4 border-t">
                {step !== 'property' ? (
                  <Button variant="outline" onClick={goBack}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                ) : (
                  <div />
                )}
                
                {step === 'info' ? (
                  <Button onClick={handleSubmit} disabled={!canProceed() || isSubmitting} data-testid="button-submit">
                    {isSubmitting ? 'Booking...' : 'Book Showing'}
                  </Button>
                ) : (
                  <Button onClick={goNext} disabled={!canProceed()} data-testid="button-next">
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
