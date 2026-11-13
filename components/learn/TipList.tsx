export function TipList({ tips }: { tips: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
      {tips.map((t) => <li key={t}>{t}</li>)}
    </ul>
  );
}
