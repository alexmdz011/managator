import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { Search, Building2, DoorOpen, MapPin, DollarSign, Maximize2, ArrowRight, Home } from "lucide-react";

interface AvailableUnit {
  id: number;
  propertyId: number;
  number: string;
  type: string | null;
  sqft: number | null;
  rent: number | null;
  floor: string | null;
  featuredImage: string | null;
  propertyName: string;
  propertyAddress: string;
}

interface ApplicationForm {
  id: number;
  name: string;
  propertyId: number | null;
  shareToken: string;
}

interface PortalBranding {
  title: string;
  tagline: string;
  primaryColor: string | null;
  accentColor: string | null;
  logoUrl: string | null;
}

export default function PublicTenantApplications() {
  const [, setLocation] = useLocation();
  const [units, setUnits] = useState<AvailableUnit[]>([]);
  const [forms, setForms] = useState<ApplicationForm[]>([]);
  const [unitTypes, setUnitTypes] = useState<string[]>([]);
  const [branding, setBranding] = useState<PortalBranding | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  
  const { slug } = useParams<{ slug: string }>();

  useEffect(() => {
    const fetchUnits = async () => {
      if (!slug) return;
      
      try {
        const params = new URLSearchParams();
        if (typeFilter !== 'all') params.append('type', typeFilter);
        if (searchQuery) params.append('search', searchQuery);
        
        const queryString = params.toString();
        const res = await fetch(`/api/public/${slug}/units${queryString ? `?${queryString}` : ''}`);
        if (!res.ok) {
          throw new Error('Failed to load available units');
        }
        const data = await res.json();
        setUnits(data.units || []);
        setForms(data.forms || []);
        setUnitTypes(data.unitTypes || []);
        if (data.branding) {
          setBranding(data.branding);
        }
      } catch (err) {
        setError("Unable to load available units. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUnits();
  }, [slug, typeFilter, searchQuery]);

  const customStyles = branding?.primaryColor ? {
    '--portal-primary': branding.primaryColor,
    '--portal-accent': branding.accentColor || branding.primaryColor,
  } as React.CSSProperties : {};

  const getFormForUnit = (unit: AvailableUnit): ApplicationForm | undefined => {
    const specificForm = forms.find(f => f.propertyId === unit.propertyId);
    if (specificForm) return specificForm;
    return forms.find(f => f.propertyId === null);
  };

  const handleApply = (unit: AvailableUnit) => {
    const form = getFormForUnit(unit);
    if (form) {
      setLocation(`/apply/${form.shareToken}?unit=${unit.id}`);
    }
  };

  const filteredUnits = units.filter(unit => {
    if (searchQuery && !unit.number.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading available units...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20" style={customStyles}>
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            {branding?.logoUrl ? (
              <img src={branding.logoUrl} alt="Logo" className="h-12 w-auto object-contain" />
            ) : (
              <Home className="h-10 w-10" style={branding?.primaryColor ? { color: branding.primaryColor } : undefined} />
            )}
            <h1 className="text-4xl font-bold">{branding?.title || 'Find Your New Home'}</h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {branding?.tagline || 'Browse our available units and submit your rental application online.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by unit number..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-units"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[180px]" data-testid="filter-type">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {unitTypes.map(type => (
                <SelectItem key={type} value={type!}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filteredUnits.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <DoorOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-medium mb-2">No Available Units</h3>
              <p className="text-muted-foreground">
                {searchQuery || typeFilter !== 'all' 
                  ? "No units match your search criteria. Try adjusting your filters."
                  : "There are currently no units available for application. Please check back later."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredUnits.map(unit => (
              <Card key={unit.id} className="overflow-hidden hover:shadow-lg transition-shadow" data-testid={`unit-card-${unit.id}`}>
                <div className="aspect-video relative bg-muted">
                  {unit.featuredImage ? (
                    <img 
                      src={unit.featuredImage} 
                      alt={`Unit ${unit.number}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Building2 className="h-16 w-16 text-muted-foreground/30" />
                    </div>
                  )}
                  {unit.type && (
                    <Badge className="absolute top-3 right-3">{unit.type}</Badge>
                  )}
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">Unit {unit.number}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" />
                        {unit.propertyName}
                      </CardDescription>
                    </div>
                    {unit.rent && (
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary">${unit.rent.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">/month</p>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    {unit.sqft && (
                      <span className="flex items-center gap-1">
                        <Maximize2 className="h-4 w-4" />
                        {unit.sqft.toLocaleString()} sqft
                      </span>
                    )}
                    {unit.floor && (
                      <span className="flex items-center gap-1">
                        <DoorOpen className="h-4 w-4" />
                        Floor {unit.floor}
                      </span>
                    )}
                  </div>
                  <Button 
                    className="w-full" 
                    onClick={() => handleApply(unit)}
                    disabled={!getFormForUnit(unit)}
                    style={branding?.primaryColor ? { backgroundColor: branding.primaryColor, borderColor: branding.primaryColor } : undefined}
                    data-testid={`button-apply-${unit.id}`}
                  >
                    Apply Now
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>Need help? Contact the property management office for assistance.</p>
        </div>
      </div>
    </div>
  );
}
