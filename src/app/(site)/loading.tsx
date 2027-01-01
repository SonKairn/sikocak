export default function SiteLoading() {
  return (
    <div className="paper-grain flex min-h-[55vh] items-center justify-center px-5">
      <div className="flex items-center gap-3 text-sm font-semibold text-muted">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-wine border-t-transparent" />
        Memuat… / Loading…
      </div>
    </div>
  );
}
