"""GSTIN (Goods and Services Tax Identification Number) validation.

India GSTIN format: 15 alphanumeric characters
  - Positions 1-2: State code (01-38)
  - Positions 3-12: PAN (10 alphanumeric)
  - Position 13: Entity code (1-9, A-Z for same PAN multiple registrations)
  - Position 14: Default 'Z'
  - Position 15: Checksum character (computed via GSTN algorithm)

Checksum algorithm (per GSTN):
  - Convert each char to value: 0-9 = 0-9, A-Z = 10-35
  - Multiply each value by weight (2,1,2,1,2,1...) from left
  - For each product, sum digits (if product > 9, add digits: e.g. 14 -> 1+4=5)
  - Sum all, subtract from next multiple of 10
  - Result maps to char: 0-9 = '0'-'9', 10-35 = 'A'-'Z'
"""

import re
from typing import Optional, Tuple

_GSTIN_RE = re.compile(r"^[0-9]{2}[A-Z0-9]{13}$")


def _char_value(ch: str) -> int:
    if "0" <= ch <= "9":
        return ord(ch) - ord("0")
    return ord(ch) - ord("A") + 10


def _value_char(val: int) -> str:
    if 0 <= val <= 9:
        return chr(ord("0") + val)
    return chr(ord("A") + val - 10)


def compute_checksum(gstin_without_check: str) -> str:
    """Compute the 15th (checksum) character for the first 14 chars of a
    GSTIN."""
    total = 0
    for i, ch in enumerate(gstin_without_check):
        weight = 2 if i % 2 == 0 else 1
        product = _char_value(ch) * weight
        # Sum digits of product (e.g. 14 -> 1 + 4 = 5)
        product_sum = (product // 10) + (product % 10)
        total += product_sum
    # Next multiple of 10 minus total
    remainder = (10 - (total % 10)) % 10
    return _value_char(remainder)


def validate_gstin(gstin: str) -> Tuple[bool, Optional[str], Optional[str]]:
    """Validate a GSTIN.

    Returns (is_valid, state_code_or_none, error_message_or_none).
    state_code is the 2-char state code when valid.
    """
    if not gstin:
        return False, None, "GSTIN is required"

    gstin = gstin.strip().upper()

    if len(gstin) != 15:
        return False, None, "GSTIN must be 15 characters"

    if not _GSTIN_RE.match(gstin):
        return False, None, "GSTIN contains invalid characters"

    # Position 14 should be 'Z'
    if gstin[13] != "Z":
        return False, None, "GSTIN position 14 must be 'Z'"

    expected_check = compute_checksum(gstin[:14])
    if gstin[14] != expected_check:
        return False, None, "GSTIN checksum mismatch"

    state_code = gstin[:2]
    return True, state_code, None


def state_code_from_gstin(gstin: str) -> Optional[str]:
    """Extract state code from a valid GSTIN, else None."""
    ok, state_code, _ = validate_gstin(gstin)
    return state_code if ok else None
