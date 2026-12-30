export default function Loading() {
  return (
    <div className="flex flex-col gap-6 animate-pulse" aria-busy="true">
      <div className="h-11 w-full rounded-s bg-surface-container" />
      <div className="flex flex-col gap-3">
        <div className="h-24 rounded-m bg-surface-container" />
        <div className="h-24 rounded-m bg-surface-container" />
        <div className="h-24 rounded-m bg-surface-container" />
      </div>
    </div>
  );
}
