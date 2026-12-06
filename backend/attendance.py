"""Labor Attendance (Shared-Phone Model) — US-3.1 & US-3.2 (GA, Must).

Supports shared-phone crew check-in/check-out with supervisor OTP/PIN
attestation for Indian construction sites where laborers don't have
individual smartphones.
"""

import uuid
from datetime import date, datetime
from enum import Enum
from typing import List, Optional


class AttendanceStatus(str, Enum):
    PENDING = "Pending Approval"
    APPROVED = "Approved"
    REJECTED = "Rejected"


class LaborRole(str, Enum):
    MASON = "Mason"
    HELPER = "Helper"
    CARPENTER = "Carpenter"
    PAINTER = "Painter"
    ELECTRICIAN = "Electrician"
    LABORER = "Laborer"
    SUPERVISOR = "Supervisor"


class Labor:
    def __init__(
        self,
        name: str,
        role: str,
        subcontractor: Optional[str] = None,
        phone: Optional[str] = None,
        aadhaar: Optional[str] = None,
        epf_number: Optional[str] = None,
        esi_number: Optional[str] = None,
        user_id: Optional[str] = None,
    ):
        self.labor_id = user_id or f"LAB-{uuid.uuid4().hex[:8].upper()}"
        self.name = name
        self.role = role
        self.subcontractor = subcontractor
        self.phone = phone
        self.aadhaar = aadhaar
        self.epf_number = epf_number
        self.esi_number = esi_number
        self.created_at = datetime.now()

    def to_dict(self):
        return {
            "labor_id": self.labor_id,
            "name": self.name,
            "role": self.role,
            "subcontractor": self.subcontractor,
            "phone": self.phone,
            "aadhaar": self.aadhaar,
            "epf_number": self.epf_number,
            "esi_number": self.esi_number,
            "created_at": self.created_at.isoformat(),
        }


class AttendanceRecord:
    def __init__(
        self,
        labor_id: str,
        labor_name: str,
        role: str,
        project_id: str,
        check_in_time: Optional[datetime] = None,
        check_out_time: Optional[datetime] = None,
        attendance_date: Optional[date] = None,
        attestation_status: str = AttendanceStatus.PENDING,
        attested_by: Optional[str] = None,
        attested_at: Optional[datetime] = None,
        otp_pin: Optional[str] = None,
        attendance_id: Optional[str] = None,
    ):
        self.attendance_id = (
            attendance_id or f"ATT-{uuid.uuid4().hex[:8].upper()}"
        )
        self.labor_id = labor_id
        self.labor_name = labor_name
        self.role = role
        self.project_id = project_id
        self.check_in_time = check_in_time
        self.check_out_time = check_out_time
        self.attendance_date = attendance_date or date.today()
        self.attestation_status = attestation_status
        self.attested_by = attested_by
        self.attested_at = attested_at
        self.otp_pin = otp_pin
        self.created_at = datetime.now()

    @property
    def total_hours(self) -> Optional[float]:
        if self.check_in_time and self.check_out_time:
            delta = self.check_out_time - self.check_in_time
            return round(delta.total_seconds() / 3600, 2)
        return None

    def to_dict(self):
        return {
            "attendance_id": self.attendance_id,
            "labor_id": self.labor_id,
            "labor_name": self.labor_name,
            "role": self.role,
            "project_id": self.project_id,
            "check_in_time": self.check_in_time.isoformat()
            if self.check_in_time
            else None,
            "check_out_time": self.check_out_time.isoformat()
            if self.check_out_time
            else None,
            "attendance_date": self.attendance_date.isoformat(),
            "total_hours": self.total_hours,
            "attestation_status": self.attestation_status,
            "attested_by": self.attested_by,
            "attested_at": self.attested_at.isoformat()
            if self.attested_at
            else None,
            "otp_pin": self.otp_pin,
            "created_at": self.created_at.isoformat(),
        }


# In-memory stores (replace with database in production)
_labors: dict[str, Labor] = {}
_attendances: dict[str, AttendanceRecord] = {}


def create_labor(
    name: str,
    role: str,
    subcontractor: Optional[str] = None,
    phone: Optional[str] = None,
    aadhaar: Optional[str] = None,
    epf_number: Optional[str] = None,
    esi_number: Optional[str] = None,
    labor_id: Optional[str] = None,
) -> Labor:
    """Create a new labor record."""
    labor = Labor(
        name=name,
        role=role,
        subcontractor=subcontractor,
        phone=phone,
        aadhaar=aadhaar,
        epf_number=epf_number,
        esi_number=esi_number,
        user_id=labor_id,
    )
    _labors[labor.labor_id] = labor
    return labor


def get_labor(labor_id: str) -> Optional[Labor]:
    """Get a labor record by ID."""
    return _labors.get(labor_id)


def list_labors(
    project_id: Optional[str] = None,
    role: Optional[str] = None,
    subcontractor: Optional[str] = None,
) -> List[Labor]:
    """List labor records with optional filtering."""
    results = list(_labors.values())
    if role:
        results = [s for s in results if s.role == role]
    if subcontractor:
        results = [s for s in results if s.subcontractor == subcontractor]
    return results


def check_in(
    labor_id: str,
    project_id: str,
    check_in_time: Optional[datetime] = None,
) -> AttendanceRecord:
    """Check in a laborer for the day."""
    labor = get_labor(labor_id)
    if not labor:
        raise ValueError(f"Labor {labor_id} not found")

    today = date.today()
    now = check_in_time or datetime.now()

    # Check if already checked in today
    existing = _find_attendance(labor_id, today)
    if existing and existing.check_in_time and not existing.check_out_time:
        raise ValueError(f"Labor {labor_id} already checked in today")

    record = AttendanceRecord(
        labor_id=labor_id,
        labor_name=labor.name,
        role=labor.role,
        project_id=project_id,
        check_in_time=now,
        attendance_date=today,
        attestation_status=AttendanceStatus.PENDING,
    )
    _attendances[record.attendance_id] = record
    return record


def check_out(
    labor_id: str,
    check_out_time: Optional[datetime] = None,
) -> AttendanceRecord:
    """Check out a laborer for the day."""
    today = date.today()
    record = _find_attendance(labor_id, today)
    if not record:
        raise ValueError(
            f"No active check-in found for labor {labor_id} today"
        )
    if not record.check_in_time:
        raise ValueError(f"Labor {labor_id} has not checked in today")
    if record.check_out_time:
        raise ValueError(f"Labor {labor_id} already checked out today")

    record.check_out_time = check_out_time or datetime.now()
    return record


def attest_attendance(
    attendance_id: str,
    attested_by: str,
    otp_pin: str,
    approve: bool = True,
) -> AttendanceRecord:
    """Attest (approve/reject) attendance with supervisor OTP/PIN."""
    record = _attendances.get(attendance_id)
    if not record:
        raise ValueError(f"Attendance {attendance_id} not found")

    record.attested_by = attested_by
    record.attested_at = datetime.now()
    record.otp_pin = otp_pin

    if approve:
        record.attestation_status = AttendanceStatus.APPROVED
    else:
        record.attestation_status = AttendanceStatus.REJECTED

    return record


def get_attendance(attendance_id: str) -> Optional[AttendanceRecord]:
    """Get an attendance record by ID."""
    return _attendances.get(attendance_id)


def list_attendances(
    project_id: Optional[str] = None,
    attendance_date: Optional[date] = None,
    labor_id: Optional[str] = None,
    status: Optional[str] = None,
) -> List[AttendanceRecord]:
    """List attendance records with optional filtering."""
    results = list(_attendances.values())
    if project_id:
        results = [s for s in results if s.project_id == project_id]
    if attendance_date:
        results = [s for s in results if s.attendance_date == attendance_date]
    if labor_id:
        results = [s for s in results if s.labor_id == labor_id]
    if status:
        results = [s for s in results if s.attestation_status == status]
    results.sort(key=lambda s: s.created_at, reverse=True)
    return results


def _find_attendance(
    labor_id: str, attendance_date: date
) -> Optional[AttendanceRecord]:
    """Find today's attendance record for a laborer."""
    for record in _attendances.values():
        if (
            record.labor_id == labor_id
            and record.attendance_date == attendance_date
        ):
            return record
    return None


__all__ = [
    "Labor",
    "AttendanceRecord",
    "AttendanceStatus",
    "LaborRole",
    "create_labor",
    "get_labor",
    "list_labors",
    "check_in",
    "check_out",
    "attest_attendance",
    "get_attendance",
    "list_attendances",
    "clear_attendances",
]


def clear_attendances():
    """Clear all attendance records (test helper)."""
    _labors.clear()
    _attendances.clear()
