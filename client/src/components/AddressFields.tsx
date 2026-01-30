import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  required?: boolean;
}

export function AddressFields({
  address,
  city,
  state,
  zipCode,
  country,
  onChange,
  required = false,
}: AddressFieldsProps) {
  const regions = getRegionsForCountry(country);
  const regionLabel = getRegionLabel(country);
  const hasRegionDropdown = regions.length > 0;

  const handleCountryChange = (newCountry: string) => {
    onChange("country", newCountry);
    onChange("state", "");
  };

  return (
    <div className="space-y-4">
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

      <div className="grid grid-cols-2 gap-4">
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

        <div className="space-y-2">
          <Label htmlFor="country">Country {required && "*"}</Label>
          <Select value={country || "US"} onValueChange={handleCountryChange}>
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
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="state">{regionLabel} {required && "*"}</Label>
          {hasRegionDropdown ? (
            <Select value={state} onValueChange={(value) => onChange("state", value)}>
              <SelectTrigger id="state" data-testid="select-state">
                <SelectValue placeholder={`Select ${regionLabel.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {regions.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              id="state"
              data-testid="input-state"
              value={state}
              onChange={(e) => onChange("state", e.target.value)}
              placeholder={regionLabel}
              required={required}
            />
          )}
        </div>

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
      </div>
    </div>
  );
}
