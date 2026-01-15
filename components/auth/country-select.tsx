"use client"

import { Select } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { countries } from "@/lib/countries"

interface CountrySelectProps {
  value?: string
  onChange: (value: string) => void
  className?: string
  required?: boolean
  disabled?: boolean
}

export function CountrySelect({
  value = "",
  onChange,
  className,
  required = false,
  disabled = false,
}: CountrySelectProps) {
  return (
    <div className={className}>
      <Label htmlFor="country">Country</Label>
      <Select
        id="country"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
      >
        <option value="">Select a country</option>
        {countries.map((country) => (
          <option key={country.code} value={country.code}>
            {country.name}
          </option>
        ))}
      </Select>
    </div>
  )
}
