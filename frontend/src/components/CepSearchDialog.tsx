"use client";

import { ExternalLink, Loader2, MapPin, Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import { TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATES, searchCep, type CepAddress } from "@/lib/cep";

const POST_OFFICE_URL = "https://buscacepinter.correios.com.br/app/endereco/index.php";

interface CepSearchDialogProps {
  initialState: string;
  initialCity: string;
  onSelect: (address: CepAddress) => void;
  onClose: () => void;
}

export function CepSearchDialog({ initialState, initialCity, onSelect, onClose }: CepSearchDialogProps) {
  const [state, setState] = useState(STATES.includes(initialState.trim().toUpperCase()) ? initialState.trim().toUpperCase() : "");
  const [city, setCity] = useState(initialCity);
  const [street, setStreet] = useState("");
  const [results, setResults] = useState<CepAddress[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    setResults(null);
    if (!state || city.trim().length < 3 || street.trim().length < 3) return setError("Escolha o estado e informe a cidade e a rua com pelo menos 3 letras.");

    setError(null);
    setIsSearching(true);
    try {
      setResults(await searchCep(state, city, street));
    } catch {
      setError("Não foi possível buscar agora. Tente novamente.");
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <RecordFormDialog open onOpenChange={(open) => !open && onClose()} title="Não sei o meu CEP" description="Informe o endereço e escolha o resultado para preencher os campos." className="sm:max-w-2xl" isSaving={isSearching} formError={error} onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field>
          <FieldLabel htmlFor="cep-state">Estado</FieldLabel>
          <Select value={state} onValueChange={setState} disabled={isSearching}>
            <SelectTrigger id="cep-state" className="w-full">
              <SelectValue placeholder="UF" />
            </SelectTrigger>
            <SelectContent>
              {STATES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <TextField id="cep-city" label="Cidade" className="sm:col-span-2" placeholder="Ex.: Fortaleza" value={city} onChange={setCity} disabled={isSearching} />
      </div>
      <TextField id="cep-street" label="Rua" placeholder="Nome da rua, sem o número" value={street} onChange={setStreet} disabled={isSearching} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <a href={POST_OFFICE_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:underline">
          Buscar no site dos Correios <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
        <Button type="submit" disabled={isSearching}>
          {isSearching ? <Loader2 className="animate-spin" /> : <Search />} Buscar CEP
        </Button>
      </div>

      {results?.length === 0 && <p role="status" className="rounded-sm border p-4 text-center text-sm text-muted-foreground">Nenhum endereço encontrado. Tente só parte do nome da rua.</p>}
      {results && results.length > 0 && (
        <ul aria-label="Endereços encontrados" className="flex max-h-72 flex-col divide-y overflow-y-auto rounded-sm border">
          {results.map((address) => (
            <li key={address.zipCode}>
              <button type="button" className="flex w-full cursor-pointer items-center gap-3 p-3 text-left outline-none hover:bg-muted focus-visible:bg-muted" onClick={() => onSelect(address)}>
                <MapPin className="size-4 shrink-0 text-brand" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{[address.address, address.detail].filter(Boolean).join(", ")}</span>
                  <span className="block text-sm text-muted-foreground">{[address.neighborhood, `${address.city}/${address.state}`].filter(Boolean).join(" · ")}</span>
                </span>
                <span className="shrink-0 font-semibold">{address.zipCode}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </RecordFormDialog>
  );
}
