# backend/app/repository.py
from typing import List
from psycopg2.extras import RealDictCursor, Json
from .db import get_conn
from .models import PokerHand

class HandRepository:
    def __init__(self) -> None:
        self.conn = get_conn()  # keep one connection; simple for this exercise

    def list(self) -> List[PokerHand]:
        with self.conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute("""
                SELECT uuid, dealer, stacks, hands, actions, board, winnings
                FROM hands
                ORDER BY created_at DESC;
            """)
            rows = cur.fetchall()

        # psycopg2 will turn JSONB into Python lists/dicts automatically
        return [
            PokerHand(
                uuid=row["uuid"],
                dealer=row["dealer"],
                stacks=row["stacks"],
                hands=row["hands"],
                actions=row["actions"],
                board=row["board"],
                winnings=row["winnings"],
            )
            for row in rows
        ]

    def insert(self, hand: PokerHand) -> None:
        with self.conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO hands (uuid, dealer, stacks, hands, actions, board, winnings)
                VALUES (%s, %s, %s, %s, %s, %s, %s);
                """,
                (
                    hand.uuid,
                    hand.dealer,
                    hand.stacks,
                    Json(hand.hands),     # JSONB
                    hand.actions,
                    Json(hand.board),     # JSONB
                    Json(hand.winnings),  # JSONB
                ),
            )
        self.conn.commit()
