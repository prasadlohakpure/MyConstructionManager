"""Tests for GSTIN validation (US-1.2 — GA, Must)."""

import pytest

from gstin import validate_gstin, compute_checksum, state_code_from_gstin


def test_valid_gstin_maharashtra():
    """MH GSTIN: 27 + PAN + entity + Z + checksum."""
    chk = compute_checksum("27AAAPL1234C1Z")
    ok, state_code, error = validate_gstin(f"27AAAPL1234C1Z{chk}")
    assert ok is True
    assert state_code == "27"
    assert error is None


def test_valid_gstin_delhi():
    chk = compute_checksum("07AAAPL1234C1Z")
    ok, state_code, error = validate_gstin(f"07AAAPL1234C1Z{chk}")
    assert ok is True
    assert state_code == "07"
    assert error is None


def test_checksum_computation():
    # First 14 chars of a GSTIN
    chk = compute_checksum("27AAAPL1234C1Z")
    assert chk == "2"


def test_invalid_too_short():
    ok, state_code, error = validate_gstin("27AAAPL1234C1Z")
    assert ok is False
    assert state_code is None
    assert "15 characters" in error


def test_invalid_too_long():
    ok, _, error = validate_gstin("27AAAPL1234C1Z55")
    assert ok is False
    assert error is not None


def test_invalid_position14_not_z():
    ok, _, error = validate_gstin("27AAAPL1234C1X5")
    assert ok is False
    assert "position 14" in error.lower()


def test_invalid_checksum():
    # Tamper the last char of a valid-format GSTIN
    ok, _, error = validate_gstin("27AAAPL1234C1Z9")
    assert ok is False
    assert "checksum" in error.lower()


def test_invalid_lowercase_accepted_and_uppercased():
    chk = compute_checksum("27AAAPL1234C1Z")
    ok, state_code, _ = validate_gstin(f"27aaapl1234c1z{chk}".lower())
    assert ok is True
    assert state_code == "27"


def test_empty_gstin():
    ok, state_code, error = validate_gstin("")
    assert ok is False
    assert state_code is None
    assert error is not None


def test_state_code_from_gstin():
    chk = compute_checksum("27AAAPL1234C1Z")
    assert state_code_from_gstin(f"27AAAPL1234C1Z{chk}") == "27"
    chk2 = compute_checksum("07AAAPL1234C1Z")
    assert state_code_from_gstin(f"07AAAPL1234C1Z{chk2}") == "07"
    assert state_code_from_gstin("INVALID") is None
