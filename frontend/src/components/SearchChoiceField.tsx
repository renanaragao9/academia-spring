"use client";

import { useCallback, useMemo, useState } from "react";

import { RequiredMark } from "@/components/RequiredMark";
import { SearchSelect } from "@/components/SearchSelect";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { activeOptions } from "@/lib/activeOptions";
import { filterByName } from "@/lib/search";

interface SearchChoiceFieldProps {
  id: string;
  label: string;
  options: readonly { id: number; name: string; isActive?: boolean }[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled: boolean;
  searchPlaceholder: string;
}

export function SearchChoiceField({ id, label, options, value, onChange, error, disabled, searchPlaceholder }: SearchChoiceFieldProps) {
  const [initialValue] = useState(value);
  const available = useMemo(() => activeOptions(options, value, initialValue), [options, value, initialValue]);
  const search = useCallback(
    async (query: string) => filterByName(available, query).map((option) => ({ value: String(option.id), label: option.name })),
    [available],
  );

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>
        {label}
        <RequiredMark />
      </FieldLabel>
      <SearchSelect
        id={id}
        value={value}
        selectedLabel={available.find((option) => String(option.id) === value)?.name ?? ""}
        placeholder={available.length === 0 ? "Nenhum cadastrado" : "Selecione"}
        searchPlaceholder={searchPlaceholder}
        disabled={disabled || available.length === 0}
        invalid={Boolean(error)}
        search={search}
        onChange={(option) => onChange(option?.value ?? "")}
      />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}
