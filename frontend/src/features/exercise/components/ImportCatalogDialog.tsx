"use client";

import { Download, Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { exerciseService } from "@/features/exercise/services/exerciseService";
import type { Catalog } from "@/features/exercise/types/exerciseTypes";
import { filterCatalog } from "@/features/exercise/utils/filterCatalog";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";

const ALL_GROUPS = "todos";

interface ImportCatalogDialogProps {
  open: boolean;
  onImported: () => void;
  onClose: () => void;
}

export function ImportCatalogDialog({ open, onImported, onClose }: ImportCatalogDialogProps) {
  const [isImporting, setIsImporting] = useState(false);

  async function handleImport(): Promise<void> {
    setIsImporting(true);
    try {
      await exerciseService.importCatalog();
      toast.success("Catálogo importado.");
      onImported();
      onClose();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível importar o catálogo.");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="gap-4 overflow-hidden sm:h-[85dvh] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Importar exercícios</DialogTitle>
          <DialogDescription>Itens com o mesmo nome são atualizados. Os demais são criados.</DialogDescription>
        </DialogHeader>

        <CatalogList />

        <DialogFooter>
          <Button variant="outline" className="h-10 px-4" onClick={onClose} disabled={isImporting}>
            Agora não
          </Button>
          <Button className="h-10 px-4" onClick={handleImport} disabled={isImporting}>
            {isImporting ? <Loader2 className="animate-spin" /> : <Download />}
            Importar tudo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CatalogList() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    exerciseService.catalog().then(setCatalog, () => setFailed(true));
  }, []);

  if (failed) return <p className="flex-1 text-muted-foreground">Não foi possível carregar a lista.</p>;
  if (!catalog) return <Skeleton className="min-h-40 flex-1" />;

  const rows = filterCatalog(catalog, search, selected).flatMap((section) => section.exercises);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        <InputGroup className="h-10 rounded-sm sm:flex-1">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput aria-label="Buscar no catálogo" placeholder="Buscar exercício, grupo ou equipamento" value={search} onChange={(event) => setSearch(event.target.value)} />
        </InputGroup>

        <Select value={selected ?? ALL_GROUPS} onValueChange={(value) => setSelected(value === ALL_GROUPS ? null : value)}>
          <SelectTrigger aria-label="Grupo muscular" className="w-full rounded-sm data-[size=default]:h-10 sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_GROUPS}>Todos os grupos</SelectItem>
            {catalog.muscleGroups.map((group) => (
              <SelectItem key={group.name} value={group.name}>
                {group.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="min-h-40 flex-1 overflow-hidden rounded-sm border *:data-[slot=table-container]:h-full *:data-[slot=table-container]:overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="sticky top-0 z-10 bg-muted px-3">Exercício</TableHead>
              <TableHead className="sticky top-0 z-10 hidden bg-muted px-3 sm:table-cell">Grupo muscular</TableHead>
              <TableHead className="sticky top-0 z-10 bg-muted px-3">Equipamento</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="py-6 text-center text-muted-foreground">
                  Nenhum exercício encontrado.
                </TableCell>
              </TableRow>
            )}
            {rows.map((exercise) => (
              <TableRow key={exercise.name} className="even:bg-muted/30">
                <TableCell className="px-3 py-2.5 font-medium whitespace-normal">
                  {exercise.name}
                  <span className="block text-xs font-normal text-muted-foreground sm:hidden">{exercise.muscleGroup}</span>
                </TableCell>
                <TableCell className="hidden px-3 text-muted-foreground sm:table-cell">{exercise.muscleGroup}</TableCell>
                <TableCell className="px-3 text-muted-foreground">{exercise.equipmentType}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className="shrink-0 text-xs text-muted-foreground">
        Mostrando {rows.length} de {catalog.exercises.length}. Serão importados {catalog.exercises.length} exercícios, {catalog.muscleGroups.length} grupos musculares e {catalog.equipmentTypes.length} tipos de equipamento. A busca não limita a importação.
      </p>
    </div>
  );
}
