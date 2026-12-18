import { useCallback, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { StaggerContainer, StaggerItem } from "@/components/animations/Stagger";
import { AnimatedDropdown } from "@/components/animations/AnimatedDropdown";
import useDropdownDismiss from "@/components/animations/useDropdownDismiss";

export type AnimatedSelectOption = { value: string; label: string };

type AnimatedSelectProps = {
  value: string;
  options: AnimatedSelectOption[];
  onChange: (value: string) => void;
  label: string;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
};

const AnimatedSelect = ({ value, options, onChange, label, className = "", triggerClassName = "", menuClassName = "" }: AnimatedSelectProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const close = useCallback(() => setOpen(false), []);
  useDropdownDismiss(rootRef, open, close, triggerRef);

  const selected = options.find((option) => option.value === value);
  const focusOption = (index: number) => {
    window.requestAnimationFrame(() => rootRef.current?.querySelectorAll<HTMLButtonElement>("[role='option']")[index]?.focus());
  };
  const openAndFocus = (index = Math.max(0, options.findIndex((option) => option.value === value))) => {
    setOpen(true);
    focusOption(index);
  };

  return (
    <div ref={rootRef} className={`relative min-w-0 ${className}`}>
      <button
        ref={triggerRef}
        id={`${id}-trigger`}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openAndFocus(event.key === "ArrowUp" ? options.length - 1 : undefined);
          }
        }}
        className={`flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixora-gold ${triggerClassName}`}
      >
        <span className="truncate">{selected?.label || options[0]?.label}</span>
        <ChevronDown size={15} aria-hidden="true" className={`shrink-0 text-gray-400 transition-transform duration-150 ${open ? "rotate-180 text-pixora-gold" : ""}`} />
      </button>

      <AnimatedDropdown
        open={open}
        id={`${id}-listbox`}
        role="listbox"
        label={label}
        className={`absolute left-0 top-full z-[60] mt-2 w-full origin-top overflow-y-auto rounded-xl border border-pixora-border bg-pixora-card p-1.5 shadow-2xl shadow-black/40 ${menuClassName}`}
      >
        <StaggerContainer className="space-y-0.5" role="presentation" style={{ maxHeight: "min(16rem, calc(100dvh - 8rem))" }}>
          {options.map((option, index) => {
            const active = option.value === value;
            return (
              <StaggerItem key={option.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => {
                    onChange(option.value);
                    close();
                    triggerRef.current?.focus();
                  }}
                  onKeyDown={(event) => {
                    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") return;
                    event.preventDefault();
                    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : (index + (event.key === "ArrowDown" ? 1 : options.length - 1)) % options.length;
                    focusOption(nextIndex);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-pixora-gold ${active ? "bg-pixora-gold/15 text-pixora-gold" : "text-gray-200 hover:bg-white/[0.07] hover:text-white"}`}
                >
                  <span className="truncate">{option.label}</span>
                  {active && <Check size={14} aria-hidden="true" />}
                </button>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </AnimatedDropdown>
    </div>
  );
};

export default AnimatedSelect;
