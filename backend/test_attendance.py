"""Tests for attendance module (US-3.1 & US-3.2 - GA, Must)."""

from datetime import date, datetime

from attendance import (
    AttendanceStatus,
    create_labor,
    get_labor,
    list_labors,
    check_in,
    check_out,
    attest_attendance,
    clear_attendances,
)


def _clear():
    """Clear all attendance and labor data."""
    clear_attendances()


def test_create_labor():
    _clear()
    labor = create_labor(
        name="Rajesh Kumar",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
        aadhaar="123456789012",
        epf_number="EPF12345",
        esi_number="ESI67890",
    )
    assert labor.labor_id.startswith("LAB-")
    assert labor.name == "Rajesh Kumar"
    assert labor.role == "Mason"
    assert labor.subcontractor == "ABC Constructions"
    assert labor.phone == "+91-9876543210"
    assert labor.aadhaar == "123456789012"
    assert labor.epf_number == "EPF12345"
    assert labor.esi_number == "ESI67890"


def test_get_labor():
    _clear()
    labor = create_labor(
        name="Rajesh Kumar",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
        aadhaar="123456789012",
        epf_number="EPF12345",
        esi_number="ESI67890",
    )
    fetched = get_labor(labor.labor_id)
    assert fetched is not None
    assert fetched.labor_id == labor.labor_id
    assert fetched.name == "Rajesh Kumar"
    assert fetched.role == "Mason"


def test_get_labor_not_found():
    _clear()
    assert get_labor("LAB-NONEXISTENT") is None


def test_list_labors():
    _clear()
    create_labor(
        name="Worker 1",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
    )
    create_labor(
        name="Worker 2",
        role="Helper",
        subcontractor="XYZ Constructions",
        phone="+91-9876543211",
    )
    all_labors = list_labors()
    assert len(all_labors) == 2

    masons = list_labors(role="Mason")
    assert len(masons) == 1
    assert masons[0].name == "Worker 1"


def test_check_in():
    _clear()
    labor = create_labor(
        name="Rajesh Kumar",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
    )
    check_in_time = datetime(2026, 1, 15, 9, 0, 0)
    check_in(
        labor_id=labor.labor_id,
        project_id="PROJ-001",
        check_in_time=check_in_time,
    )
    assert record.attendance_id.startswith("ATT-")
    assert record.labor_id == labor.labor_id
    assert record.project_id == "PROJ-001"
    assert record.check_in_time == check_in_time
    assert record.check_out_time is None
    assert record.attestation_status == AttendanceStatus.PENDING


def test_check_out():
    _clear()
    labor = create_labor(
        name="Rajesh Kumar",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
    )
    check_in_time = datetime(2026, 1, 15, 9, 0, 0)
    check_out_time = datetime(2026, 1, 15, 17, 0, 0)
    check_in(
        labor_id=labor.labor_id,
        project_id="PROJ-001",
        check_in_time=check_in_time,
    )
    checked_out = check_out(
        labor_id=labor.labor_id,
        check_out_time=check_out_time,
    )
    assert checked_out.check_out_time == check_out_time
    assert checked_out.total_hours == 8.0


def test_check_out_without_check_in():
    _clear()
    labor = create_labor(
        name="Rajesh Kumar",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
    )
    try:
        check_out(labor_id=labor.labor_id, check_out_time=datetime(2026, 1, 15, 17, 0, 0))
        assert False, "Should have raised ValueError"
    except ValueError as e:
        assert "No active check-in found" in str(e)


def test_double_check_in():
    _clear()
    labor = create_labor(
        name="Rajesh Kumar",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
    )
    check_in(
        labor_id=labor.labor_id,
        project_id="PROJ-001",
        check_in_time=datetime(2026, 1, 15, 9, 0, 0),
    )
    try:
        check_in(
            labor_id=labor.labor_id,
            project_id="PROJ-001",
            check_in_time=datetime(2026, 1, 15, 9, 30, 0),
        )
        assert False, "Should have raised ValueError"
    except ValueError as e:
        assert "already checked in today" in str(e)


def test_attest_attendance():
    _clear()
    labor = create_labor(
        name="Rajesh Kumar",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
    )
    check_in(
        labor_id=labor.labor_id,
        project_id="PROJ-001",
        check_in_time=datetime(2026, 1, 15, 9, 0, 0),
    )
    check_out(
        labor_id=labor.labor_id,
        check_out_time=datetime(2026, 1, 15, 17, 0, 0),
    )
    attested = attest_attendance(
        attendance_id=record.attendance_id,
        attested_by="supervisor_1",
        otp_pin="1234",
        approve=True,
    )
    assert attested.attestation_status == AttendanceStatus.APPROVED
    assert attested.attested_by == "supervisor_1"
    assert attested.otp_pin == "1234"
    assert attested.attested_at is not None
        attested_by="supervisor_1",
        otp_pin="1234",
        approve=True,
    )
    assert attested.attestation_status == AttendanceStatus.APPROVED
    assert attested.attested_by == "supervisor_1"
    assert attested.otp_pin == "1234"
    assert attested.attested_at is not None


def test_attest_attendance_reject():
    _clear()
    labor = create_labor(
        name="Rajesh Kumar",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
    )
    check_in(
        labor_id=labor.labor_id,
        project_id="PROJ-001",
        check_in_time=datetime(2026, 1, 15, 9, 0, 0),
    )
    check_out(
        labor_id=labor.labor_id,
        check_out_time=datetime(2026, 1, 15, 17, 0, 0),
    )
    attested = attest_attendance(
        attendance_id=record.attendance_id,
        attested_by="supervisor_1",
        otp_pin="1234",
        approve=True,
    )
    assert attested.attestation_status == AttendanceStatus.APPROVED
    assert attested.attested_by == "supervisor_1"
    assert attested.otp_pin == "1234"
    assert attested.attested_at is not None
        attested_by="supervisor_1",
        otp_pin="1234",
        approve=False,
    )
    assert attested.attestation_status == AttendanceStatus.REJECTED


def test_attest_attendance_not_found():
    _clear()
    try:
        attest_attendance(
            attendance_id="ATT-NONEXISTENT",
            attested_by="supervisor_1",
            otp_pin="1234",
            approve=True,
        )
        assert False, "Should have raised ValueError"
    except ValueError as e:
        assert "not found" in str(e).lower()


def test_attendance_date_filter():
    _clear()
    labor1 = create_labor(
        name="Worker 1",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
    )
    labor2 = create_labor(
        name="Worker 2",
        role="Helper",
        subcontractor="XYZ Constructions",
        phone="+91-9876543211",
    )
    check_in(
        labor_id=labor1.labor_id,
        project_id="PROJ-001",
        check_in_time=datetime(2026, 1, 10, 9, 0, 0),
    )
    check_in(
        labor_id=labor2.labor_id,
        project_id="PROJ-001",
        check_in_time=datetime(2026, 1, 20, 9, 0, 0),
    )
    r1.attendance_date = date(2026, 1, 10)
    r2.attendance_date = date(2026, 1, 20)

    filtered = list_attendances(
        project_id="PROJ-001",
        attendance_date=date(2026, 1, 20),
    )
    assert len(filtered) == 1
    assert filtered[0].attendance_date == date(2026, 1, 20)


def test_attendance_labor_filter():
    _clear()
    labor1 = create_labor(
        name="Worker 1",
        role="Mason",
        subcontractor="ABC Constructions",
        phone="+91-9876543210",
    )
    labor2 = create_labor(
        name="Worker 2",
        role="Helper",
        subcontractor="XYZ Constructions",
        phone="+91-9876543211",
    )
    check_in(
        labor_id=labor1.labor_id,
        project_id="PROJ-001",
        check_in_time=datetime(2026, 1, 10, 9, 0, 0),
    )
    check_in(
        labor_id=labor2.labor_id,
        project_id="PROJ-001",
        check_in_time=datetime(2026, 1, 15, 9, 0, 0),
    )

    labor1_records = list_attendances(labor_id=labor1.labor_id)
    assert len(labor1_records) == 1
    assert labor1_records[0].labor_id == labor1.labor_id
