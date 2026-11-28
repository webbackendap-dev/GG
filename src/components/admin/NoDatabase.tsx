export function NoDatabase() {
  return (
    <div className="max-w-xl rounded-xl bg-char p-6 ring-1 ring-gold/20">
      <h2 className="text-lg font-medium">The database isn&apos;t connected</h2>
      <p className="mt-2 text-mist">
        Set DATABASE_URL, run <code className="text-parchment">npm run db:migrate</code> and{" "}
        <code className="text-parchment">npm run db:seed</code>, then reload this page.
      </p>
    </div>
  );
}
