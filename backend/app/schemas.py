from pydantic import BaseModel, Field
from typing import List
from uuid import UUID

class HandIn(BaseModel):
    dealer: int
    stacks: int = Field(ge=0)
    hands: List[str]           # e.g. ["AhAs","QcTd",...]
    actions: str               # compact log from client
    board: List[str]           # 5 cards (can be <5 mid-hand)

class HandOut(BaseModel):
    uuid: UUID
    dealer: int
    stacks: int
    hands: List[str]
    actions: str
    board: List[str]
    winnings: List[int]
