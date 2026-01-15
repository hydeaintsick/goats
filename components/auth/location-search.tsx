"use client"

import { useState, useEffect, useRef } from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { MapPin } from "lucide-react"

interface LocationResult {
  display_name: string
  place_id: number
}

interface LocationSearchProps {
  value?: string
  onChange: (value: string) => void
  className?: string
  placeholder?: string
  country?: string // ISO country code for contextualized search
  disabled?: boolean
}

export function LocationSearch({
  value = "",
  onChange,
  className,
  placeholder = "Search for a city...",
  country,
  disabled = false,
}: LocationSearchProps) {
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState<LocationResult[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setQuery(value)
  }, [value])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const searchLocation = async (searchQuery: string) => {
    if (searchQuery.length < 3) {
      setResults([])
      setIsOpen(false)
      return
    }

    setIsLoading(true)
    try {
      // Build OSM query with country code if provided
      let url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5&addressdetails=1`
      if (country) {
        url += `&countrycodes=${country.toLowerCase()}`
      }

      const response = await fetch(url, {
        headers: {
          "User-Agent": "GOATS App",
        },
      })
      const data = await response.json()
      setResults(data)
      setIsOpen(true)
    } catch (error) {
      console.error("Error searching location:", error)
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setQuery(newValue)

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      searchLocation(newValue)
    }, 300)
  }

  const handleSelect = (location: LocationResult) => {
    setQuery(location.display_name)
    onChange(location.display_name)
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
        <Input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => query.length >= 3 && results.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="pl-10"
          disabled={disabled}
        />
      </div>
      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-auto">
          {isLoading ? (
            <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">
              Searching...
            </div>
          ) : (
            results.map((result) => (
              <button
                key={result.place_id}
                type="button"
                onClick={() => handleSelect(result)}
                className="w-full text-left px-4 py-3 hover:bg-green-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-b-0"
              >
                <div className="text-sm text-gray-900 dark:text-gray-100">{result.display_name}</div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
