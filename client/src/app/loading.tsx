export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <span className="loading loading-spinner loading-lg text-brand"></span>
        <p className="mt-3 text-sm text-neutral/60">Loading Bechedaw...</p>
      </div>
    </div>
  );
}
