"use client";

import { useCallback } from "react";

import { RequiredMark } from "@/components/RequiredMark";
import { SearchSelect } from "@/components/SearchSelect";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { StudentAvatar } from "@/features/student/components/StudentAvatar";
import { filterByName } from "@/lib/search";

interface StudentOption {
  id: number;
  name: string;
  imagePath?: string | null;
}

interface StudentSelectProps {
  id: string;
  students: readonly StudentOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled: boolean;
}

const avatar = (student: StudentOption) => <StudentAvatar name={student.name} imagePath={student.imagePath ?? null} className="size-6 text-[10px]" />;

export function StudentSelect({ id, students, value, onChange, error, disabled }: StudentSelectProps) {
  const selected = students.find((student) => String(student.id) === value);
  const search = useCallback(
    async (query: string) => filterByName(students, query).map((student) => ({ value: String(student.id), label: student.name, icon: avatar(student) })),
    [students],
  );

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>
        Aluno
        <RequiredMark />
      </FieldLabel>
      <SearchSelect
        id={id}
        value={value}
        selectedLabel={selected?.name ?? ""}
        selectedIcon={selected && avatar(selected)}
        placeholder={students.length === 0 ? "Nenhum cadastrado" : "Selecione"}
        searchPlaceholder="Buscar aluno..."
        emptyLabel="Nenhum aluno encontrado."
        disabled={disabled || students.length === 0}
        invalid={Boolean(error)}
        search={search}
        onChange={(option) => onChange(option?.value ?? "")}
      />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}
