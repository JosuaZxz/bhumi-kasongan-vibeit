"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface ObsidianSelectOption<T extends string> {
  value: T;
  label: string;
  swatchHex?: string;
}

interface ObsidianSelectProps<T extends string> {
  id: string;
  labelId: string;
  value: T;
  options: ReadonlyArray<ObsidianSelectOption<T>>;
  onChange: (value: T) => void;
}

/** Custom accessible select listbox styled for the dark obsidian order ledger. */
export function ObsidianSelect<T extends string>({
  id,
  labelId,
  value,
  options,
  onChange,
}: ObsidianSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const selectedOption = options[selectedIndex] ?? options[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  const openMenu = useCallback(
    (startIndex = selectedIndex) => {
      setHighlightedIndex(Math.max(0, Math.min(options.length - 1, startIndex)));
      setOpen(true);
    },
    [options.length, selectedIndex]
  );

  const selectOption = useCallback(
    (nextValue: T) => {
      onChange(nextValue);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [onChange]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (options.length === 0) return;

      switch (event.key) {
        case "ArrowDown": {
          event.preventDefault();
          if (!open) {
            openMenu(selectedIndex);
          } else {
            setHighlightedIndex((idx) => (idx + 1) % options.length);
          }
          break;
        }
        case "ArrowUp": {
          event.preventDefault();
          if (!open) {
            openMenu(selectedIndex);
          } else {
            setHighlightedIndex((idx) => (idx - 1 + options.length) % options.length);
          }
          break;
        }
        case "Home": {
          if (!open) return;
          event.preventDefault();
          setHighlightedIndex(0);
          break;
        }
        case "End": {
          if (!open) return;
          event.preventDefault();
          setHighlightedIndex(options.length - 1);
          break;
        }
        case "Enter":
        case " ": {
          if (!open) return;
          event.preventDefault();
          const chosen = options[highlightedIndex];
          if (chosen) selectOption(chosen.value);
          break;
        }
        case "Escape": {
          if (!open) return;
          event.preventDefault();
          setOpen(false);
          triggerRef.current?.focus();
          break;
        }
        case "Tab": {
          if (open) setOpen(false);
          break;
        }
        default:
          break;
      }
    },
    [highlightedIndex, open, openMenu, options, selectOption, selectedIndex]
  );

  return (
    <div
      ref={rootRef}
      className={`obsidian-select ${open ? "is-open" : ""}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="obsidian-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={`${labelId} ${id}`}
        onClick={() => (open ? setOpen(false) : openMenu(selectedIndex))}
      >
        <span className="obsidian-select-value-wrap">
          {selectedOption?.swatchHex && (
            <span
              className="obsidian-select-swatch"
              style={{ backgroundColor: selectedOption.swatchHex }}
              aria-hidden="true"
            />
          )}
          <span className="obsidian-select-value">{selectedOption?.label}</span>
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className="obsidian-select-menu"
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`obsidian-select-option ${isHighlighted ? "is-highlighted" : ""}`}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => selectOption(option.value)}
              >
                <span className="obsidian-select-value-wrap">
                  {option.swatchHex && (
                    <span
                      className="obsidian-select-swatch"
                      style={{ backgroundColor: option.swatchHex }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{option.label}</span>
                </span>
                {isSelected && <Check size={15} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
