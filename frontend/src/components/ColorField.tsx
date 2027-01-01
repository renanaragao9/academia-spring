"use client";

import { Check, Pipette, X } from "lucide-react";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Hint } from "@/components/ui/tooltip";
import { normalizeHex } from "@/lib/color";
import { cn } from "@/lib/utils";

const PRESETS = [
  { name: "Laranja", value: "#ea7a2b" },
  { name: "Vermelho", value: "#dc2626" },
  { name: "Rosa", value: "#db2777" },
  { name: "Roxo", value: "#7c3aed" },
  { name: "Azul", value: "#2563eb" },
  { name: "Turquesa", value: "#0d9488" },
  { name: "Verde", value: "#16a34a" },
  { name: "Grafite", value: "#334155" },
];

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export function ColorField({ id, label, value, onChange, error, disabled = false }: ColorFieldProps) {
  const color = normalizeHex(value);

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <span className={cn("relative flex size-6 items-center justify-center overflow-hidden rounded-full border has-focus-visible:ring-3 has-focus-visible:ring-ring/50", disabled && "opacity-50")} style={{ backgroundColor: color ?? undefined }}>
            {!color && <Pipette className="size-3.5 text-muted-foreground" aria-hidden="true" />}
            <input type="color" aria-label={`Escolher ${label.toLowerCase()}`} title="Escolher cor" value={color ?? PRESETS[0].value} onChange={(event) => onChange(event.target.value)} disabled={disabled} className="absolute -inset-2 size-10 cursor-pointer opacity-0 disabled:cursor-not-allowed" />
          </span>
        </InputGroupAddon>
        <InputGroupInput id={id} placeholder="#ea7a2b" maxLength={7} autoComplete="off" spellCheck={false} value={value} onChange={(event) => onChange(event.target.value)} onBlur={() => color && color !== value && onChange(color)} aria-invalid={Boolean(error)} disabled={disabled} />
        {value && !disabled && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" className="cursor-pointer" aria-label="Limpar cor" onClick={() => onChange("")}>
              <X />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
      {error && <FieldError>{error}</FieldError>}
      <div role="group" aria-label="Cores prontas" className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <Hint key={preset.value} label={preset.name}>
            <button
              type="button"
              aria-label={preset.name}
              aria-pressed={color === preset.value}
              disabled={disabled}
              onClick={() => onChange(preset.value)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border text-white outline-none transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              style={{ backgroundColor: preset.value }}
            >
              {color === preset.value && <Check className="size-4" aria-hidden="true" />}
            </button>
          </Hint>
        ))}
      </div>
    </Field>
  );
}
