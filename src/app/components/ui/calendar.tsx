"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker, type DateRange } from "react-day-picker";

import { de } from "date-fns/locale";
import { cn } from "./utils";
import { buttonVariants } from "./button";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col sm:flex-row gap-2",
        month: "flex flex-col gap-4",
        caption: "flex justify-center h-10 relative items-center w-full",
        caption_label: "text-sm font-medium",
        nav: "flex items-center gap-1",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "size-10 bg-transparent p-0",
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-x-1",
        head_row: "flex",
        head_cell:
          "text-muted-foreground rounded-md w-[min(11vw,42px)] font-normal text-[0.8rem]",
        row: "flex w-full mt-1",
        cell: cn(
          "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-accent [&:has([aria-selected].day-range-end)]:rounded-r-md",
          props.mode === "range"
            ? "[&:has(>.day-range-end)]:rounded-r-md [&:has(>.day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
            : "[&:has([aria-selected])]:rounded-md",
        ),
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "size-[min(11vw,42px)] p-0 font-normal aria-selected:opacity-100",
        ),
        day_range_start:
          "day-range-start aria-selected:bg-primary aria-selected:text-primary-foreground",
        day_range_end:
          "day-range-end aria-selected:bg-primary aria-selected:text-primary-foreground",
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        day_today: "bg-accent text-accent-foreground",
        day_outside:
          "day-outside text-muted-foreground aria-selected:text-muted-foreground",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ className, ...props }) => (
          <ChevronLeft className={cn("size-4", className)} {...props} />
        ),
        IconRight: ({ className, ...props }) => (
          <ChevronRight className={cn("size-4", className)} {...props} />
        ),
      }}
      {...props}
    />
  );
}

type DateRangePickerProps = {
  selected?: DateRange;
  onSelect?: (range: DateRange | undefined) => void;
  disabled?: React.ComponentProps<typeof DayPicker>["disabled"];
  numberOfMonths?: number;
  className?: string;
  classNames?: React.ComponentProps<typeof DayPicker>["classNames"];
  initialFocus?: boolean;
};

function DateRangePicker({
  selected,
  onSelect,
  disabled,
  numberOfMonths = 2,
  className,
  classNames,
  initialFocus = true,
}: DateRangePickerProps) {
  return (
    <Calendar
      mode="range"
      locale={de}
      defaultMonth={selected?.from}
      fromMonth={new Date()}
      showOutsideDays={false}
      labels={{ labelPrevious: () => "Voriger Monat", labelNext: () => "Nächster Monat" }}
      selected={selected}
      onSelect={onSelect}
      disabled={disabled}
      numberOfMonths={numberOfMonths}
      initialFocus={initialFocus}
      className={className}
      classNames={{
        day_range_start:
          "day-range-start bg-brand-blue text-white hover:bg-brand-blue hover:text-white focus:bg-brand-blue focus:text-white",
        day_range_end:
          "day-range-end bg-brand-blue text-white hover:bg-brand-blue hover:text-white focus:bg-brand-blue focus:text-white",
        day_selected:
          "bg-brand-blue text-white hover:bg-brand-blue hover:text-white focus:bg-brand-blue focus:text-white",
        day_range_middle:
          "aria-selected:bg-tint aria-selected:text-brand-dark",
        day_today: "underline underline-offset-4",
        ...classNames,
      }}
    />
  );
}

export { Calendar, DateRangePicker };
