import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SearchFormProps {
  action: string;
  defaultValue: string;
  placeholder: string;
}

export function SearchForm({ action, defaultValue, placeholder }: SearchFormProps) {
  return (
    <form action={action} method="get" className="flex w-full min-w-0 gap-2 sm:max-w-md">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input name="search" defaultValue={defaultValue} placeholder={placeholder} className="h-10 pl-9" />
      </div>
      <Button type="submit" variant="outline" className="h-10 px-4 text-sm">
        Buscar
      </Button>
    </form>
  );
}
