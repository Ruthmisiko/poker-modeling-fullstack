'use client';
export default function PlayingLog({ lines }: { lines: string[] }) {
  return (
    <div className="rounded-2xl border bg-white/70 backdrop-blur p-4 shadow-sm">
      <div className="h-[420px] overflow-auto rounded-lg border bg-white p-3 font-mono text-sm">
        {lines.length === 0 ? <div className="text-slate-400">No actions yet.</div> :
          lines.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  );
}
