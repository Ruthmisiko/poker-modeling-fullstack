from dataclasses import dataclass
from typing import List

@dataclass
class PokerHand:
    uuid: str
    dealer: int
    stacks: int
    hands: List[str]
    actions: str
    board: List[str]
    winnings: List[int]
