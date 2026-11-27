"use client";

import { useId, useState } from "react";
import { countries, indicatorByKey, indicatorGroups, type Country, type IndicatorKey } from "@/lib/data";
import { searchCountries } from "@/lib/search";

/** A tab per subject, and under it a switch between that subject's measures: total or per person, land or sea. */
export function IndicatorPicker({ value, onChange }: { value: IndicatorKey; onChange: (key: IndicatorKey) => void }) {
  const current = indicatorByKey.get(value)!;
  const members = indicatorGroups.find((g) => g.group === current.group)!.members;
  // Stay on "per person" when moving between subjects that both have it.
  const position = members.indexOf(current);

  return (
    <div className="picker">
      <div className="tabs" role="group" aria-label="Subject">
        {indicatorGroups.map(({ group, members: options }) => {
          const same = options.find((o) => o.variant === current.variant) ?? options[Math.min(position, options.length - 1)];
          return (
            <button
              key={group}
              type="button"
              className="tab"
              aria-pressed={group === current.group}
              onClick={() => onChange(group === current.group ? value : same.key)}
            >
              {group}
            </button>
          );
        })}
      </div>
      {members.length > 1 && (
        <div className="tabs is-small" role="group" aria-label="Measure">
          {members.map((m) => (
            <button key={m.key} type="button" className="tab" aria-pressed={m.key === value} onClick={() => onChange(m.key)}>
              {m.variant}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
/** A search box that suggests countries as you type. */
export function CountryPicker({
  onPick,
  placeholder = "Find a country",
  label = "Find a country",
  exclude = [],
  disabled = false,
}: {
  onPick: (country: Country) => void;
  placeholder?: string;
  label?: string;
  exclude?: string[];
  disabled?: boolean;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  const results = searchCountries(
    query,
    countries.filter((c) => !exclude.includes(c.iso)),
  );
  const showing = open && query.trim() !== "";

  function pick(country: Country) {
    setQuery("");
    setOpen(false);
    onPick(country);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && showing && results[active]) {
      e.preventDefault();
      pick(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="country-picker">
      <input
        type="search"
        role="combobox"
        aria-label={label}
        aria-expanded={showing}
        aria-controls={`${id}-list`}
        aria-activedescendant={showing && results[active] ? `${id}-${results[active].iso}` : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={query}
        disabled={disabled}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {showing && (
        <ul className="country-results" role="listbox" id={`${id}-list`}>
          {results.length === 0 && <li className="country-none">No country matches “{query.trim()}”.</li>}
          {results.map((c, i) => (
            <li
              key={c.iso}
              id={`${id}-${c.iso}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? "is-active" : undefined}
              // mousedown, not click: the input's blur would close the list first.
              onMouseDown={(e) => {
                e.preventDefault();
                pick(c);
              }}
              onMouseEnter={() => setActive(i)}
            >
              <span>{c.name}</span>
              <span className="country-region">{c.region}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
