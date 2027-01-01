"use client";

import { Loader2, Search } from "lucide-react";
import { useState } from "react";

import { CepSearchDialog } from "@/components/CepSearchDialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { findCep, isCep, type CepAddress } from "@/lib/cep";
import { maskCep } from "@/lib/masks";
import { toast } from "@/lib/toast";

interface CepFieldProps {
  id: string;
  value: string;
  state: string;
  city: string;
  onChange: (value: string) => void;
  onFound: (address: CepAddress) => void;
  disabled?: boolean;
}

export function CepField({ id, value, state, city, onChange, onFound, disabled = false }: CepFieldProps) {
  const [error, setError] = useState<string>();
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  function apply(address: CepAddress): void {
    setError(undefined);
    onFound(address);
    toast.success(address.address ? "Endereço preenchido. Confira o número." : "Cidade preenchida. Complete a rua e o bairro.");
  }

  async function search(): Promise<void> {
    if (isSearching) return;
    if (!isCep(value)) return setError("Informe os 8 números do CEP.");

    setError(undefined);
    setIsSearching(true);
    try {
      const address = await findCep(value);
      if (address) apply(address);
      else setError("CEP não encontrado.");
    } catch {
      setError("Não foi possível buscar o CEP. Tente novamente.");
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>CEP</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id={id}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="00000-000"
          value={value}
          onChange={(event) => onChange(maskCep(event.target.value))}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            search();
          }}
          aria-invalid={Boolean(error)}
          disabled={disabled || isSearching}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton className="cursor-pointer" onClick={search} disabled={disabled || isSearching}>
            {isSearching ? <Loader2 className="animate-spin" /> : <Search />} Buscar
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {error && <FieldError>{error}</FieldError>}
      {!disabled && (
        <Button type="button" variant="link" className="h-auto w-fit self-start p-0 text-sm text-brand" onClick={() => setIsOpen(true)}>
          Não sei o meu CEP
        </Button>
      )}
      {isOpen && (
        <CepSearchDialog
          initialState={state}
          initialCity={city}
          onSelect={(address) => {
            setIsOpen(false);
            apply(address);
          }}
          onClose={() => setIsOpen(false)}
        />
      )}
    </Field>
  );
}
