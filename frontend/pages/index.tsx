'use client';

import { useEffect, useMemo, useRef, useState } from "react";
import StackSetter from "@/components/StackSetter";
import ActionControls from "@/components/ActionControls";
import PlayingLog from "@/components/PlayingLog";
import HandHistory from "@/components/HandHistory";
import { postNewHand, fetchHandHistory } from "@/lib/api";

/* ---------- minimal helpers: cards & random deals ---------- */
function dealRandom() {
  const ranks = ["2","3","4","5","6","7","8","9","T","J","Q","K","A"];
  const suits = ["h","d","s","c"];
  const deck: string[] = [];
  for (const r of ranks) for (const s of suits) deck.push(r + s);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const draw = (n: number) => deck.splice(0, n);

  const hole = draw(12);
  const hands: string[] = [];
  for (let i = 0; i < 12; i += 2) hands.push(hole[i] + hole[i + 1]);

  const board = draw(5); // e.g. ["3h","Kd","Qs","Ac","Th"]
  return { hands, board };
}

/** Convert UI action -> poker token used by backend replayer */
function toToken(type: string, amount?: number) {
  switch (type) {
    case "fold":  return "f";
    case "check": return "x";
    case "call":  return "c";
    case "bet":   return `b${amount ?? 40}`;
    case "raise": return `r${amount ?? 80}`;
    case "allin": return "allin";
    default:      return "";
  }
}

/** Compact string with streets (backend tolerates empty street actions) */
function buildCompact(tokens: string[], board: string[]) {
  const flop3  = board.slice(0, 3).join(""); // "3hKdQs"
  const turn1  = board[3] ?? "";             // "Ac"
  const river1 = board[4] ?? "";             // "Th"
  const pre = tokens.join(":");              // "f:x:b80:c"
  // pre | FLOP | (flop actions) | TURN | (turn actions) | RIVER | (river actions)
  return `${pre}|${flop3}|${""}|${turn1}|${""}|${river1}|${""}`;
}

export default function Home() {
  // UI/state
  const [logs, setLogs] = useState<string[]>(["Game reset."]);
  const [acting, setActing] = useState<number>(1); // 1..6
  const [lastSavedUuid, setLastSavedUuid] = useState<string | null>(null);

  // current hand state
  const [dealer] = useState<number>(3); // fixed for now
  const [stacks, setStacks] = useState<number>(10000);
  const [holeHands, setHoleHands] = useState<string[]>([]);
  const [board, setBoard] = useState<string[]>([]);
  const [tokens, setTokens] = useState<string[]>([]);

  // history refresh trigger
  const [refreshAt, setRefreshAt] = useState<number>(0);

  // prevent duplicate autosaves per hand
  const savedRef = useRef(false);

  const label = useMemo(() => (seat: number, t: string, amount?: number) =>
    t === "fold"  ? `Player ${seat} folds` :
    t === "check" ? `Player ${seat} checks` :
    t === "call"  ? `Player ${seat} calls` :
    t === "bet"   ? `Player ${seat} bets ${amount}` :
    t === "raise" ? `Player ${seat} raises ${amount}` :
                    `Player ${seat} allins`
  , []);

  // Start a fresh hand (deal hole cards + full board). Does NOT clear history panel.
  const startNewHand = (newStacks?: number) => {
    const d = dealRandom();
    if (newStacks !== undefined) setStacks(newStacks);
    setHoleHands(d.hands);
    setBoard(d.board);
    setTokens([]);
    setLogs(["Game reset."]);
    setActing(1);
    setLastSavedUuid(null);
    savedRef.current = false;
  };

  useEffect(() => {
    startNewHand(stacks);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Auto-save current hand to backend; do NOT clear UI */
  const autoSave = async (reason: string) => {
    if (savedRef.current) return;                     // only once per hand
    if (holeHands.length !== 6 || board.length !== 5) return;
    if (tokens.length < 3) return;                    // avoid trivial hands

    const actions = buildCompact(tokens, board);
    try {
      const res = await postNewHand({
        dealer,
        stacks,
        hands: holeHands,
        actions,
        board,
      });

      if (res?.uuid) {
        setLastSavedUuid(res.uuid);
        setLogs((l) => [...l, `Hand ${res.uuid} ended`]);
      } else {
        setLogs((l) => [...l, `-- Saved (no uuid?) (${reason}) --`]);
      }

      savedRef.current = true;
      setRefreshAt(Date.now()); // refresh right panel

      // ---- NEW: compute and log "Final pot was ..." from saved hand ----
      if (res?.uuid) {
        try {
          const list = await fetchHandHistory();
          const saved = list.find((h: any) => h.uuid === res.uuid);
          if (saved && Array.isArray(saved.winnings)) {
            const pot = saved.winnings.reduce(
              (sum: number, w: number) => (w > 0 ? sum + w : sum),
              0
            );
            setLogs((l) => [...l, `Final pot was ${pot}`]);
          }
        } catch {
          // ignore fetch error, history panel still refreshes
        }
      }
      // ------------------------------------------------------------------

    } catch (e: any) {
      setLogs((l) => [...l, `-- Save failed (${reason}) -- ${e?.message ?? ""}`]);
    }
  };

  // Handle Actions from the control panel
  const onAction = (type: string, amount?: number) => {
    setLogs((l) => [...l, label(acting, type, amount)]);

    const tok = toToken(type, amount);
    if (tok) setTokens((t) => [...t, tok]);

    // advance seat 1..6
    setActing((s) => (s % 6) + 1);

    // autosave when: ALL-IN or after 8 total actions (simple demo rule)
    if (type === "allin") {
      void autoSave("all-in");
    } else {
      // check length *after* this click
      setTimeout(() => {
        setTokens((t) => {
          if (!savedRef.current && t.length >= 8) void autoSave("8-actions");
          return t;
        });
      }, 0);
    }
  };

  const onApplyStacks = (v: number) => {
    startNewHand(v); // reset & deal fresh
  };

  return (
    <main className="mx-auto max-w-7xl p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <StackSetter onApply={onApplyStacks} />
          <span className="rounded-lg border bg-white px-3 py-2 text-sm font-semibold">
            Acting: <span className="font-bold">Player {acting}</span>
          </span>
        </div>

        {/* Show the last saved hand code (UUID) */}
        <div className="min-h-[38px]">
          {lastSavedUuid && (
            <span className="rounded-lg border bg-white px-3 py-2 text-xs font-mono">
              Hand {lastSavedUuid}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left: felt table */}
        <div className="rounded-3xl border shadow-sm p-4 felt">
          <div className="rounded-2xl border-2 border-emerald-700 bg-emerald-900/20 p-4">
            <PlayingLog lines={logs} />
            <ActionControls onAction={onAction} />
          </div>
        </div>

        {/* Right: history */}
        <HandHistory refreshAt={refreshAt} />
      </div>
    </main>
  );
}
