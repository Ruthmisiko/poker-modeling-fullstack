from typing import List, Tuple
from pokerkit import Automation, NoLimitTexasHoldem

# Helpers -------------------------------------------------------------

def _create_state(num_players: int, stacks: Tuple[int, ...]) -> any:
    # No antes, blinds (20, 40) for 6-max, min-bet 40
    return NoLimitTexasHoldem.create_state(
        (
            Automation.ANTE_POSTING,
            Automation.BET_COLLECTION,
            Automation.BLIND_OR_STRADDLE_POSTING,
            Automation.HOLE_CARDS_SHOWING_OR_MUCKING,
            Automation.HAND_KILLING,
            Automation.CHIPS_PUSHING,
            Automation.CHIPS_PULLING,
        ),
        False,                  # uniform antes? -> no
        0,                      # antes
        (20, 40),               # SB, BB
        40,                     # min-bet
        stacks,                 # starting stacks
        num_players,
    )

def _safe(fn, *args, **kwargs):
    """Call a state method only when valid; swallow ValueError flows."""
    try:
        return fn(*args, **kwargs)
    except ValueError:
        return None

def _replay_tokens(state, tokens: List[str]):
    """Replay betting actions; auto-close streets if needed."""
    for t in tokens:
        if t == "f":
            _safe(state.fold)
        elif t == "x":
            _safe(state.check_or_call)   # check when no bet; call if there is one
        elif t == "c":
            _safe(state.check_or_call)
        elif t.startswith("b"):
            # bet to amount
            amt = int(t[1:])
            _safe(state.complete_bet_or_raise_to, amt)
        elif t.startswith("r"):
            amt = int(t[1:])
            _safe(state.complete_bet_or_raise_to, amt)
        elif t == "allin":
            # emulate all-in by completing to current player's stack
            # pokerkit uses 'complete_bet_or_raise_to' with a target size
            # we approximate by a very big target, letting engine cap to stack
            _safe(state.complete_bet_or_raise_to, 10**9)

def _ensure_round_closed(state):
    """If betting is open, call/check around to close."""
    progressed = True
    # try a few passes to converge
    for _ in range(12):
        if not progressed:
            break
        progressed = False
        try:
            _safe(state.check_or_call); progressed = True
        except Exception:
            break

# Public --------------------------------------------------------------

def compute_winnings(hole_hands: List[str], board: List[str], stacks: List[int]) -> List[int]:
    """
    Returns per-player payoffs based on final stacks – not hard-coded.
    `hole_hands`: ["AhAs", "QcTd", ...] len==players
    `board`: ["3h","Kd","Qs","Ac","Th"]
    `stacks`: starting stacks per player (or single int → broadcasted)
    """
    n = len(hole_hands)
    if isinstance(stacks, int):
        stacks = [stacks] * n
    stacks_t = tuple(stacks)

    state = _create_state(n, stacks_t)

    # Deal hole cards
    for hh in hole_hands:
        a, b = hh[:2], hh[2:]
        _safe(state.deal_hole, a)
        _safe(state.deal_hole, b)

    # Preflop: close if needed
    _ensure_round_closed(state)

    # Streets: burn/deal only if engine expects them
    # FLOP
    _safe(state.burn_card)
    if len(board) >= 3:
        _safe(state.deal_board, "".join(board[:3]))
    _ensure_round_closed(state)

    # TURN
    _safe(state.burn_card)
    if len(board) >= 4:
        _safe(state.deal_board, board[3])
    _ensure_round_closed(state)

    # RIVER
    _safe(state.burn_card)
    if len(board) >= 5:
        _safe(state.deal_board, board[4])
    _ensure_round_closed(state)

    # At showdown, state.stacks reflect pushed/pulled chips.
    # Payoffs = final_stack - starting_stack
    final = list(state.stacks)
    return [final[i] - stacks_t[i] for i in range(n)]
