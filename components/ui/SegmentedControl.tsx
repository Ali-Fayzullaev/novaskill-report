"use client";

import { useId } from "react";

type Props<T extends string> = {
  legend: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Группа радиокнопок в виде сегментов: стрелки и скринридеры работают нативно. */
export function SegmentedControl<T extends string>({ legend, options, value, onChange }: Props<T>) {
  const name = useId();
  return (
    <fieldset className="w-full sm:w-fit">
      <legend className="sr-only">{legend}</legend>
      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg border border-line bg-track p-1">
        {options.map((option) => (
          <label key={option.id} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={option.id === value}
              onChange={() => onChange(option.id)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center justify-center rounded-md px-3 text-center text-sm font-medium text-muted transition-colors hover:text-ink peer-checked:bg-accent peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent sm:px-6">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
