"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon } from "@/components/Icons";

export interface M3SelectOption {
  value: string;
  label: string;
  hint?: string;
}

interface M3SelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly M3SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`m3-select-chevron ${open ? "is-open" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function M3Select({
  id,
  value,
  onChange,
  options,
  placeholder = "Pilih...",
  ariaLabel,
  disabled = false,
}: M3SelectProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    width: number;
    openUp: boolean;
  } | null>(null);

  const selectedOption = options.find((o) => o.value === value);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = Math.min(options.length * 44 + 16, 280);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const width = Math.max(rect.width, 196);
    const maxLeft = Math.max(8, window.innerWidth - width - 8);
    const left = Math.min(Math.max(8, rect.left), maxLeft);
    setPos({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left,
      width,
      openUp,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const onScrollOrResize = () => updatePosition();
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    return () => {
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const currIdx = Math.max(
          0,
          options.findIndex((o) => o.value === value)
        );
        const delta = e.key === "ArrowDown" ? 1 : -1;
        const nextIdx = (currIdx + delta + options.length) % options.length;
        if (options[nextIdx]) {
          onChange(options[nextIdx].value);
        }
      } else if (e.key === "Enter") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, options, value, onChange]);

  const portalMenu =
    typeof document !== "undefined"
      ? createPortal(
          <AnimatePresence>
            {open && pos && (
              <motion.ul
                ref={menuRef}
                role="listbox"
                aria-label={ariaLabel}
                className="m3-select-menu"
                style={{
                  position: "fixed",
                  top: pos.openUp ? undefined : pos.top,
                  bottom: pos.openUp
                    ? window.innerHeight - pos.top
                    : undefined,
                  left: pos.left,
                  width: pos.width,
                  transformOrigin: pos.openUp ? "bottom center" : "top center",
                }}
                initial={{ opacity: 0, scale: 0.94, y: pos.openUp ? 6 : -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: pos.openUp ? 4 : -4 }}
                transition={{
                  type: "spring",
                  stiffness: 520,
                  damping: 30,
                  mass: 0.75,
                }}
              >
                {options.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <li key={opt.value} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        className={`m3-select-option ${
                          isSelected ? "is-selected" : ""
                        }`}
                        onClick={() => {
                          onChange(opt.value);
                          setOpen(false);
                          triggerRef.current?.focus();
                        }}
                      >
                        <span className="m3-select-opt-text">
                          <span>{opt.label}</span>
                          {opt.hint && (
                            <span className="m3-select-opt-hint">
                              {opt.hint}
                            </span>
                          )}
                        </span>
                        {isSelected && (
                          <span className="m3-select-check">
                            <CheckIcon className="w-4 h-4" />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`m3-select-trigger ${open ? "is-open" : ""}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="m3-select-val">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDownIcon open={open} />
      </button>
      {portalMenu}
    </>
  );
}
