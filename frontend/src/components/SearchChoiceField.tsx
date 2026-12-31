"use client";

import { useCallback } from "react";

import { RequiredMark } from "@/components/RequiredMark";
import { SearchSelect } from "@/components/SearchSelect";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { filterByName } from "@/lib/search";

interface SearchChoiceFieldProps {
  id: string;
  label: string;
  options: readonly { id: number; name: string }[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled: boolean;
  searchPlaceholder: string;
}

export function SearchChoiceField({ id, label, options, value, onChange, error, disabled, searchPlaceholder }: SearchChoiceFieldProps) {
  const search = useCallback(
    async (query: string) => filterByName(options, query).map((option) => ({ value: String(option.id), label: option.name })),
    [options],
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
        selectedLabel={options.find((option) => String(option.id) === value)?.name ?? ""}
        placeholder={options.length === 0 ? "Nenhum cadastrado" : "Selecione"}
        searchPlaceholder={searchPlaceholder}
        disabled={disabled || options.length === 0}
        invalid={Boolean(error)}
        search={search}
        onChange={(option) => onChange(option?.value ?? "")}
      />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}
