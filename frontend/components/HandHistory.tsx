'use client';

import { useEffect, useState } from "react";
import { fetchHandHistory } from "@/lib/api";

type Hand = {
  uuid: string;
  dealer: number;
  stacks: number;
  hands: string[];   
  actions: string;    
  board: string[];    
  winnings: number[]; 
};

const suitMap: Record<string, string> = { h: "♥", d: "♦", s: "♠", c: "♣" };
const suitClass: Record<string, string> = {
  h: "text-red-500",
  d: "text-red-500",
  s: "text-slate-700",
  c: "text-slate-700",
};

function Card({ c }: { c: string }) {
  const r = c[0];
  const s = c[1];
  return (
    <span className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-xs ${suitClass[s]}`}>
      <span className="mr-1">{r}</span>
      <span>{suitMap[s]}</span>
    </span>
  );
}

function formatWinningsLabel(w: number, i: number) {
  const sign = w > 0 ? "+" : "";
  return `Player ${i + 1}: ${sign}${w}`;
}

function WinningsPills({ winnings }: { winnings: number[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {winnings.map((w, i) => (
        <span
          key={i}
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border
            ${w > 0 ? "bg-green-50 text-green-700 border-green-200" :
             w < 0 ? "bg-rose-50 text-rose-700 border-rose-200" :
                     "bg-slate-50 text-slate-700 border-slate-200"}`}
          title={`Player ${i + 1}`}
        >
          {formatWinningsLabel(w, i)}
        </span>
      ))}
    </div>
  );
}

export default function HandHistory({ refreshAt }: { refreshAt?: number }) {
  const [hands, setHands] = useState<Hand[]>([]);

  useEffect(() => {
    fetchHandHistory().then(setHands);
  }, [refreshAt]);

  return (
    <div className="rounded-2xl border bg-slate-50 p-4">
      <h2 className="font-semibold mb-3">Hand history</h2>

      {hands.length === 0 ? (
        <div className="text-slate-500 text-sm">No hands yet.</div>
      ) : (
        <div className="flex flex-col gap-4 max-h-[70vh] overflow-auto pr-2">
          {hands.slice().reverse().map((hand) => (
            <div key={hand.uuid} className="rounded-lg border bg-white p-3 shadow-sm">
              <div className="text-xs text-slate-500 mb-1">
                Hand <span className="font-mono">{hand.uuid}</span> · Dealer: {hand.dealer}
              </div>

              <div className="text-sm mb-1">
                <span className="font-medium">Stacks:</span> {hand.stacks}
              </div>

              {/* Hole cards */}
              <div className="mb-1 flex flex-wrap gap-1">
                {hand.hands.flatMap((h, idx) => {
                  const a = h.slice(0, 2);
                  const b = h.slice(2, 4);
                  return (
                    <span key={`${hand.uuid}-p${idx}`} className="mr-1">
                      <Card c={a} /> <Card c={b} />
                    </span>
                  );
                })}
              </div>

              <div className="text-sm mb-1">
                <span className="font-medium">Actions:</span>{" "}
                <span className="font-mono text-slate-700">{hand.actions}</span>
              </div>

              {/* Pretty winnings */}
              <div className="text-sm">
                <span className="font-medium mr-2">Winnings:</span>
                <WinningsPills winnings={hand.winnings} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
