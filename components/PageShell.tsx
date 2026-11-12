export function PageShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-md px-4 pt-6">
      <h1 className="mb-4 text-xl font-bold">{title}</h1>
      {children}
    </section>
  );
}
