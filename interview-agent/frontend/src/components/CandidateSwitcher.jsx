import { useState } from 'react';

export default function CandidateSwitcher({ candidates, currentId, onSwitch }) {
  const [open, setOpen] = useState(false);

  if (!candidates || candidates.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 bg-surface-container px-2 py-1 rounded-full border border-border-subtle hover:border-primary-container transition-colors cursor-pointer"
      >
        <span className="material-symbols-outlined text-on-surface-variant text-base">swap_horiz</span>
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

          {/* Dropdown */}
          <div className="absolute right-0 top-full mt-2 z-50 w-64 bg-surface-container-lowest border border-border-subtle rounded-xl shadow-lg overflow-hidden">
            <div className="p-2 border-b border-border-subtle">
              <span className="text-label-caps text-on-surface-variant">Switch candidate</span>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {candidates.map((c) => (
                <button
                  key={c.member.id}
                  onClick={() => {
                    onSwitch(c);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left hover:bg-surface-container transition-colors flex items-center justify-between cursor-pointer ${
                    c.member.id === currentId ? 'bg-surface-container' : ''
                  }`}
                >
                  <div>
                    <p className="text-body-md text-on-surface font-medium">{c.member.name}</p>
                    <p className="text-label-code text-on-surface-variant">{c.member.jobRole}</p>
                  </div>
                  {c.member.id === currentId && (
                    <span className="material-symbols-outlined text-primary-container text-base">check</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
