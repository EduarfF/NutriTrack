'use client';

import { useDateLocale } from '@/lib/hooks/date-format';
import { cn } from "@/lib/utils";
import { CalendarIcon, CircleAlert } from "lucide-react";
import { useState } from "react";
import { DatePicker as DefaultDatePicker, } from 'react-date-picker';

type ValuePiece = Date | null;

export interface DatePickerProps {
    value: Date;
    onChange: (value: ValuePiece | [ValuePiece, ValuePiece]) => void;
    invalid: boolean;
    className?: string;
}


const DatePicker = ({ className, value, onChange, invalid }: DatePickerProps) => {
    const dateLocale = useDateLocale();
    const [focused, setFocused] = useState(false);

    return (
        <div
            className={cn(
                "relative flex gap-2 w-full items-center rounded-md border border-input bg-background text-sm text-foreground shadow-sm transition-colors cursor-text px-3 py-2",
                focused ? "border-ring ring-ring" : "focus-within:border-ring focus-within:ring-1 focus-within:ring-ring",
                "disabled:cursor-not-allowed disabled:opacity-50",
                invalid && 'border-destructive',
                className
            )}
        >
            <CalendarIcon className="h-4 w-4" />
            <DefaultDatePicker
                value={value}
                onChange={onChange}
                locale={dateLocale.code}
                format="dd.MM.yyyy"
                className="w-full bg-transparent"
                disableCalendar
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                clearIcon={null}
            />
            {invalid && <CircleAlert size={18} className="absolute right-2 top-2 text-destructive" />}
        </div>
    );
}

export default DatePicker;
