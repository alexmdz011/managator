import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

const COUNTRIES = [
  { code: "US", name: "United States", regionLabel: "State" },
  { code: "CA", name: "Canada", regionLabel: "Province" },
];

const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
  "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
  "Wisconsin", "Wyoming", "District of Columbia"
];

const CA_PROVINCES = [
  "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador",
  "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island",
  "Quebec", "Saskatchewan", "Yukon"
];

function getRegionsForCountry(countryCode: string): string[] {
  switch (countryCode) {
    case "US": return US_STATES;
    case "CA": return CA_PROVINCES;
    default: return [];
  }
}

function getRegionLabel(countryCode: string): string {
  const country = COUNTRIES.find(c => c.code === countryCode);
  return country?.regionLabel || "State/Province";
}

interface AddressFieldsProps {
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  onChange: (field: string, value: string) => void;
  onCountryChange?: (country: string) => void;
  required?: boolean;
}

export function AddressFields({
  address,
  city,
  state,
  zipCode,
  country,
  onChange,
  onCountryChange,
  required = false,
}: AddressFieldsProps) {
  const [stateOpen, setStateOpen] = useState(false);
  const regions = getRegionsForCountry(country);
  const regionLabel = getRegionLabel(country);

  const handleCountryChange = (newCountry: string) => {
    if (onCountryChange) {
      onCountryChange(newCountry);
    } else {
      onChange("country", newCountry);
      onChange("state", "");
    }
  };

  return (
    <div className="space-y-4">
      {/* Country - First */}
      <div className="space-y-2">
        <Label htmlFor="country">Country {required && "*"}</Label>
        <Select value={country} onValueChange={handleCountryChange}>
          <SelectTrigger id="country" data-testid="select-country">
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((c) => (
              <SelectItem key={c.code} value={c.code}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* State/Province - Searchable dropdown after country */}
      {country && (
        <div className="space-y-2">
          <Label htmlFor="state">{regionLabel} {required && "*"}</Label>
          <Popover open={stateOpen} onOpenChange={setStateOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={stateOpen}
                className="w-full justify-between font-normal"
                data-testid="select-state"
              >
                {state || `Select ${regionLabel.toLowerCase()}...`}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0" align="start" side="bottom">
              <Command>
                <CommandInput placeholder={`Search ${regionLabel.toLowerCase()}...`} />
                <CommandList>
                  <CommandEmpty>No {regionLabel.toLowerCase()} found.</CommandEmpty>
                  <CommandGroup>
                    {regions.map((r) => (
                      <CommandItem
                        key={r}
                        value={r}
                        onSelect={() => {
                          onChange("state", r);
                          setStateOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            state === r ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {r}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
      )}

      {/* City */}
      <div className="space-y-2">
        <Label htmlFor="city">City {required && "*"}</Label>
        <Input
          id="city"
          data-testid="input-city"
          value={city}
          onChange={(e) => onChange("city", e.target.value)}
          placeholder="City"
          required={required}
        />
      </div>

      {/* ZIP/Postal Code */}
      <div className="space-y-2">
        <Label htmlFor="zipCode">{country === "CA" ? "Postal Code" : "ZIP Code"} {required && "*"}</Label>
        <Input
          id="zipCode"
          data-testid="input-zipcode"
          value={zipCode}
          onChange={(e) => onChange("zipCode", e.target.value)}
          placeholder={country === "CA" ? "A1A 1A1" : "12345"}
          required={required}
        />
      </div>

      {/* Street Address */}
      <div className="space-y-2">
        <Label htmlFor="address">Street Address {required && "*"}</Label>
        <Input
          id="address"
          data-testid="input-address"
          value={address}
          onChange={(e) => onChange("address", e.target.value)}
          placeholder="123 Main Street"
          required={required}
        />
      </div>
    </div>
  );
}
