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
    <fieldset className="segments">
      <legend className="sr-only">{legend}</legend>
      <div>
        <i
          aria-hidden
          style={{
            width: 100 / options.length + "%",
            transform: "translateX(" + options.findIndex((o) => o.id === value) * 100 + "%)",
          }}
        />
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
            <span className="peer-checked:text-[#141414] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
