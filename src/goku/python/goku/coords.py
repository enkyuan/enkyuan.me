"""Board labels such as "F2". Columns skip the letter I, so it is never confused with J or 1."""

from __future__ import annotations

import re

COLUMNS = "ABCDEFGHJKLMNOPQRST"
_LABEL = re.compile(r"^([A-HJ-T])(\d{1,2})$", re.IGNORECASE)


def to_label(index: int, size: int) -> str:
    """Index to "F2". Rows count up from the bottom edge, as on a real board."""
    row, col = divmod(index, size)
    return f"{COLUMNS[col]}{size - row}"


def looks_like_label(label: str) -> bool:
    """True for text written like a point, such as "K5" or "E10", whether or not it is on the board."""
    return _LABEL.match(label.strip()) is not None


def from_label(label: str, size: int) -> int | None:
    """ "F2" to index, or None if the label is not a point on this board."""
    match = _LABEL.match(label.strip())
    if not match:
        return None
    col = COLUMNS.index(match.group(1).upper())
    row_from_bottom = int(match.group(2))
    if col >= size or row_from_bottom < 1 or row_from_bottom > size:
        return None
    return (size - row_from_bottom) * size + col
