export default function Footer() {
  return (
    <footer className="border-t border-border/40 bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 py-6 text-center text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>
          Data from{' '}
          <span className="font-medium text-foreground/70">Polymarket</span>,{' '}
          <span className="font-medium text-foreground/70">Manifold</span>,{' '}
          <span className="font-medium text-foreground/70">Kalshi</span>,{' '}
          <span className="font-medium text-foreground/70">Metaculus</span>
        </p>
        <p className="text-xs text-muted-foreground/70">
          Not financial advice
        </p>
      </div>
    </footer>
  );
}
