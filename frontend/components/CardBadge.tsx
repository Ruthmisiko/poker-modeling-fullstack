export default function CardBadge({ card }: { card: string }) {
  const rank = card.slice(0, card.length - 1);
  const suit = card.slice(-1);
  const isRed = suit === "h" || suit === "d";
  const suitChar = suit === "h" ? "♥" : suit === "d" ? "♦" : suit === "s" ? "♠" : "♣";

  return (
    <span
      className={`inline-flex items-center justify-center rounded-md border px-1.5 py-0.5 text-xs font-semibold
      ${isRed ? "text-red-600 border-red-200 bg-red-50" : "text-slate-700 border-slate-200 bg-white"}`}
      title={card}
    >
      {rank}
      <span className="ml-0.5">{suitChar}</span>
    </span>
  );
}
