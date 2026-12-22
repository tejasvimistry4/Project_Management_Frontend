"use client";

import type { InputHTMLAttributes } from "react";
import { Search } from "lucide-react";

interface SearchInputProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "onChange" | "value"
> {
    value: string;
    onChange: (value: string) => void;
    containerClassName?: string;
}

/**
 * Reusable minimal search input with leading search icon.
 */
export default function SearchInput({
    value,
    onChange,
    placeholder = "Search...",
    containerClassName = "",
    className = "",
    ...props
}: SearchInputProps) {
    return (
        <div className={`relative min-w-0 flex-1 ${containerClassName}`}>
            <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                className={`h-9 w-full rounded-lg border border-slate-200 bg-slate-50/40 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 ${className}`}
                {...props}
            />
        </div>
    );
}
