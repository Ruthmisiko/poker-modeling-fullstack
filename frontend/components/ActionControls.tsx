'use client';
import { useState } from "react";

export default function ActionControls({
  onAction,
}: { onAction: (type: string, amount?: number) => void }) {
  const [amount, setAmount] = useState(40);

  const inc = () => setAmount(a => a + 40);
  const dec = () => setAmount(a => Math.max(40, a - 40));

  const Btn = (p: any) => (
    <button
      {...p}
      className={`rounded-lg px-3 py-2 text-sm font-semibold shadow-sm border
      bg-white hover:bg-slate-50 active:translate-y-[1px] ${p.className || ""}`}
    />
  );

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <Btn onClick={() => onAction("fold")}>Fold</Btn>
      <Btn onClick={() => onAction("check")}>Check</Btn>
      <Btn onClick={() => onAction("call")}>Call</Btn>
      <Btn onClick={() => onAction("bet", amount)}>Bet {amount}</Btn>
      <Btn onClick={() => onAction("raise", amount)}>Raise {amount}</Btn>

      <button
        onClick={() => onAction("allin")}
        className="rounded-lg px-3 py-2 text-sm font-bold shadow-sm bg-black text-white hover:bg-zinc-900 active:translate-y-[1px]"
      >
        ALL IN
      </button>

      <div className="ml-2 inline-flex items-center gap-1">
        <button onClick={dec} className="h-9 w-9 rounded-lg border bg-white font-bold">-</button>
        <span className="w-12 text-center font-mono">{amount}</span>
        <button onClick={inc} className="h-9 w-9 rounded-lg border bg-white font-bold">+</button>
      </div>
    </div>
  );
}
