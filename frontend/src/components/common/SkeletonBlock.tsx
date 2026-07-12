export function SkeletonBlock({ lines = 4 }: { lines?: number }) {
  return (
    <div className="space-y-3 rounded-erp border border-app-border bg-white p-4">
      {Array.from({ length: lines }).map((_, index) => (
        <div key={index} className="h-4 animate-pulse rounded bg-slate-200" style={{ width: `${92 - index * 10}%` }} />
      ))}
    </div>
  );
}
