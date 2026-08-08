export default function FocusTag({ reason }) {
  if (!reason) return null;

  return (
    <span className="inline-flex items-center gap-1 text-label-code text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full border border-border-subtle w-fit">
      <span className="material-symbols-outlined text-sm text-primary-container">target</span>
      {reason}
    </span>
  );
}
