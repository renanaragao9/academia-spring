import { maskCep, onlyDigits } from "@/lib/masks";

const API = "https://viacep.com.br/ws";
const TIMEOUT_MS = 10_000;

export const STATES = ["AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO"];

export interface CepAddress {
  zipCode: string;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  detail: string;
}

interface ViaCepResult {
  erro?: boolean | string;
  cep?: string;
  logradouro?: string;
  complemento?: string;
  unidade?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
}

export function isCep(value: string): boolean {
  return onlyDigits(value).length === 8;
}

export function toCepAddress(result: ViaCepResult): CepAddress | null {
  if (result.erro || !result.cep) return null;

  return { zipCode: maskCep(result.cep), address: result.logradouro ?? "", neighborhood: result.bairro ?? "", city: result.localidade ?? "", state: result.uf ?? "", detail: [result.complemento, result.unidade].filter(Boolean).join(" · ") };
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API}/${path}/json/`, { signal: AbortSignal.timeout(TIMEOUT_MS), credentials: "omit", referrerPolicy: "no-referrer" });
  if (!response.ok) throw new Error("Busca de CEP indisponível.");

  return (await response.json()) as T;
}

export async function findCep(cep: string): Promise<CepAddress | null> {
  return toCepAddress(await request<ViaCepResult>(onlyDigits(cep)));
}

export async function searchCep(state: string, city: string, street: string): Promise<CepAddress[]> {
  const results = await request<ViaCepResult[]>([state, city.trim(), street.trim()].map(encodeURIComponent).join("/"));

  return Array.isArray(results) ? results.map(toCepAddress).filter((address) => address !== null) : [];
}
