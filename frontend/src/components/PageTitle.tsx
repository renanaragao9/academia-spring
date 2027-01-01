export function PageTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-l-[1.25rem] border-l-6 border-brand py-1 pl-4">
      <h1 className="text-2xl font-bold tracking-tight wrap-break-word">{title}</h1>
      {description && <p className="text-muted-foreground">{description}</p>}
    </div>
  );
}
