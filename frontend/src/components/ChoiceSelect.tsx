import { RequiredMark } from "@/components/RequiredMark";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Choice {
  value: string;
  label: string;
}

interface ChoiceSelectProps {
  id: string;
  label: string;
  choices: readonly Choice[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled: boolean;
  required?: boolean;
  placeholder?: string;
}

export function ChoiceSelect({ id, label, choices, value, onChange, error, disabled, required = true, placeholder = "Selecione" }: ChoiceSelectProps) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <RequiredMark />}
      </FieldLabel>
      <Select value={value} onValueChange={onChange} disabled={disabled || choices.length === 0}>
        <SelectTrigger id={id} className="w-full" aria-invalid={Boolean(error)}>
          <SelectValue placeholder={choices.length === 0 ? "Nenhum cadastrado" : placeholder} />
        </SelectTrigger>
        <SelectContent>
          {choices.map((choice) => (
            <SelectItem key={choice.value} value={choice.value}>
              {choice.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}
