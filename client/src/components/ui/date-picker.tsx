"use client"

import * as React from "react"
import { format, parse, isValid, addMonths, addYears } from "date-fns"
import { CalendarIcon, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type QuickSelectOption = {
  label: string
  getValue: (baseDate?: Date) => Date
}

interface DatePickerProps {
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  clearable?: boolean
  minDate?: Date
  maxDate?: Date
  quickSelects?: QuickSelectOption[]
  baseDate?: Date
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Select date",
  disabled = false,
  className,
  clearable = true,
  minDate,
  maxDate,
  quickSelects,
  baseDate,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)

  const date = React.useMemo(() => {
    if (!value) return undefined
    const parsed = parse(value, "yyyy-MM-dd", new Date())
    return isValid(parsed) ? parsed : undefined
  }, [value])

  const handleSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      onChange?.(format(selectedDate, "yyyy-MM-dd"))
    } else {
      onChange?.("")
    }
    setOpen(false)
  }

  const handleQuickSelect = (option: QuickSelectOption) => {
    const newDate = option.getValue(baseDate)
    onChange?.(format(newDate, "yyyy-MM-dd"))
    setOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange?.("")
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn(
            "w-full justify-start text-left font-normal h-10 border-border/60 hover:border-border hover:bg-accent/50 transition-all",
            !date && "text-muted-foreground",
            className
          )}
          data-testid="date-picker-trigger"
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="flex-1 truncate">
            {date ? format(date, "MMM d, yyyy") : placeholder}
          </span>
          {clearable && date && (
            <X
              className="ml-2 h-4 w-4 shrink-0 opacity-50 hover:opacity-100 transition-opacity"
              onClick={handleClear}
            />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 shadow-lg border-border/60" align="start">
        <div className="flex flex-col">
          {quickSelects && quickSelects.length > 0 && (
            <div className="flex flex-wrap gap-1.5 p-3 border-b border-border/40 bg-muted/30">
              {quickSelects.map((option, idx) => (
                <Button
                  key={idx}
                  variant="secondary"
                  size="sm"
                  className="h-7 px-2.5 text-xs font-medium"
                  onClick={() => handleQuickSelect(option)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          )}
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSelect}
            disabled={(d) => {
              if (minDate && d < minDate) return true
              if (maxDate && d > maxDate) return true
              return false
            }}
            initialFocus
            captionLayout="dropdown"
            className="p-3"
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}

export const startDateQuickSelects: QuickSelectOption[] = [
  { label: "Today", getValue: () => new Date() },
]

export const endDateQuickSelects: QuickSelectOption[] = [
  { label: "6 Months", getValue: (base) => addMonths(base || new Date(), 6) },
  { label: "1 Year", getValue: (base) => addYears(base || new Date(), 1) },
  { label: "2 Years", getValue: (base) => addYears(base || new Date(), 2) },
]

interface DateRangePickerProps {
  startValue?: string
  endValue?: string
  onStartChange?: (value: string) => void
  onEndChange?: (value: string) => void
  startPlaceholder?: string
  endPlaceholder?: string
  disabled?: boolean
  className?: string
}

export function DateRangePicker({
  startValue,
  endValue,
  onStartChange,
  onEndChange,
  startPlaceholder = "Start date",
  endPlaceholder = "End date",
  disabled = false,
  className,
}: DateRangePickerProps) {
  const startDate = React.useMemo(() => {
    if (!startValue) return undefined
    const parsed = parse(startValue, "yyyy-MM-dd", new Date())
    return isValid(parsed) ? parsed : undefined
  }, [startValue])

  const endDate = React.useMemo(() => {
    if (!endValue) return undefined
    const parsed = parse(endValue, "yyyy-MM-dd", new Date())
    return isValid(parsed) ? parsed : undefined
  }, [endValue])

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <DatePicker
        value={startValue}
        onChange={onStartChange}
        placeholder={startPlaceholder}
        disabled={disabled}
        maxDate={endDate}
        clearable
      />
      <span className="text-muted-foreground text-sm">to</span>
      <DatePicker
        value={endValue}
        onChange={onEndChange}
        placeholder={endPlaceholder}
        disabled={disabled}
        minDate={startDate}
        clearable
      />
    </div>
  )
}
