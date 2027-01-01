import { Construction } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { PageTitle } from "@/components/PageTitle";

export function SectionPlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <>
      <PageTitle title={title} description={description} />
      <EmptyState icon={Construction} title="Em construção" description="Esta tela ainda será montada." />
    </>
  );
}
