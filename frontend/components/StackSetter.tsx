'use client';
import { useState } from "react";

export default function StackSetter({ onApply }: { onApply: (v: number) => void }) {
  const [v, setV] = useState(10000);
  return (
    <div className="flex items-center gap-3">
      <div className="text-sm font-medium">Stacks</div>
      <input
        type="number"
        value={v}
        onChange={(e) => setV(parseInt(e.target.value || "0", 10))}
        className="h-10 w-28 rounded-lg border bg-white px-3 font-mono"
      />
      <button onClick={() => onApply(v)} className="h-10 rounded-lg bg-black px-3 text-sm font-semibold text-white">
        Apply
      </button>
      <button onClick={() => onApply(10000)} className="h-10 rounded-lg border bg-white px-3 text-sm font-semibold">
        Reset
      </button>
    </div>
  );
}
