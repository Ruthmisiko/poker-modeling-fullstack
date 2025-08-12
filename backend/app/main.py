from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from uuid import uuid4
from .schemas import HandIn, HandOut
from .models import PokerHand
from .repository import HandRepository
from .poker_logic import compute_winnings

app = FastAPI(title="Poker Backend")
repo = HandRepository()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/hands", response_model=list[HandOut])
def list_hands():
    return [HandOut(**h.__dict__) for h in repo.list()]

@app.post("/hands", response_model=dict)
def create_hand(payload: HandIn):
    try:
        # stacks can be a single int (same for all) or list[int]
        stacks = payload.stacks if isinstance(payload.stacks, list) else payload.stacks
        winnings = compute_winnings(payload.hands, payload.board, stacks)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid hand/actions: {e}")

    hand = PokerHand(
        uuid=str(uuid4()),
        dealer=payload.dealer,
        stacks=payload.stacks if not isinstance(payload.stacks, list) else 0,  # store base if you prefer
        hands=payload.hands,
        actions=payload.actions,
        board=payload.board,
        winnings=winnings,
    )
    repo.insert(hand)
    return {"uuid": hand.uuid}
