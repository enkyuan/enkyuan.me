"""A seeded random source, bit-for-bit the same as the web app's (src/lib/player/rng.ts)."""

from __future__ import annotations

from collections.abc import Callable

#: Returns floats in [0, 1). Injected so a game replays exactly from its seed.
Rng = Callable[[], float]

_MASK = 0xFFFFFFFF


def _imul(a: int, b: int) -> int:
    """JavaScript's Math.imul: 32-bit multiplication, kept here as an unsigned value."""
    return (a * b) & _MASK


def seeded_rng(seed: int) -> Rng:
    """mulberry32: small, fast, and deterministic for a given 32-bit seed."""
    a = seed & _MASK

    def next_float() -> float:
        nonlocal a
        a = (a + 0x6D2B79F5) & _MASK
        t = _imul(a ^ (a >> 15), a | 1)
        t ^= (t + _imul(t ^ (t >> 7), t | 61)) & _MASK
        return ((t ^ (t >> 14)) & _MASK) / 4294967296

    return next_float
