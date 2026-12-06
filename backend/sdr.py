"""Daily Site Report (SDR) — US-2.1 Mobile SDR Form (GA, Must).

Supports mobile SDR submission with English/Hindi bilingual fields,
photo attachments, offline-ready payload structure, and per-project
listing with date-range filtering.
"""

import os
import uuid
from datetime import date, datetime
from enum import Enum
from typing import List, Optional


class WeatherCondition(str, Enum):
    SUNNY = "Sunny"
    RAINY = "Rainy"
    CLOUDY = "Cloudy"
    WINDY = "Windy"
    STORMY = "Stormy"


class SDRStatus(str, Enum):
    DRAFT = "Draft"
    SUBMITTED = "Submitted"
    SYNCED = "Synced"
    SYNC_FAILED = "Sync Failed"
    PENDING_SYNC = "Pending Sync"


class SDR:
    def __init__(
        self,
        report_date: date,
        project_id: str,
        project_name: str,
        weather: str,
        labor_count_own: int,
        labor_count_subcontractor: int,
        work_completed: str,
        work_planned: str,
        material_consumed: str,
        delays_issues: str,
        language: str = "en",
        photos: Optional[List[dict]] = None,
        reported_by: Optional[str] = None,
        reported_by_name: Optional[str] = None,
        sdr_id: Optional[str] = None,
        is_offline: bool = False,
    ):
        self.sdr_id = sdr_id or f"SDR-{uuid.uuid4().hex[:8].upper()}"
        self.report_date = report_date
        self.project_id = project_id
        self.project_name = project_name
        self.weather = weather
        self.labor_count_own = labor_count_own
        self.labor_count_subcontractor = labor_count_subcontractor
        self.work_completed = work_completed
        self.work_planned = work_planned
        self.material_consumed = material_consumed
        self.delays_issues = delays_issues
        self.language = language
        self.photos = photos or []
        self.reported_by = reported_by
        self.reported_by_name = reported_by_name
        self.total_labor = labor_count_own + labor_count_subcontractor
        self.status = SDRStatus.DRAFT
        self.created_at = datetime.now()
        self.submitted_at: Optional[datetime] = None
        self.synced_at: Optional[datetime] = None
        self.is_offline: bool = is_offline
        self.sync_attempts: int = 0
        self.last_sync_attempt: Optional[datetime] = None
        self.sync_error: Optional[str] = None

    def submit(self):
        self.status = SDRStatus.SUBMITTED
        self.submitted_at = datetime.now()

    def submit_offline(self):
        """Mark SDR as submitted while offline (queued for sync)."""
        self.status = SDRStatus.PENDING_SYNC
        self.submitted_at = datetime.now()
        self.is_offline = True
        self.sync_attempts = 0
        self.sync_error = None

    def sync(self):
        """Mark SDR as successfully synced."""
        self.status = SDRStatus.SYNCED
        self.synced_at = datetime.now()
        self.is_offline = False
        self.sync_attempts += 1
        self.last_sync_attempt = datetime.now()
        self.sync_error = None

    def mark_sync_failed(self, error_message: str):
        """Mark SDR sync as failed."""
        self.status = SDRStatus.SYNC_FAILED
        self.sync_attempts += 1
        self.last_sync_attempt = datetime.now()
        self.sync_error = error_message

    def retry_sync(self):
        """Retry sync for a failed SDR."""
        self.status = SDRStatus.PENDING_SYNC
        self.sync_error = None

    def to_dict(self):
        return {
            "sdr_id": self.sdr_id,
            "report_date": self.report_date.isoformat(),
            "project_id": self.project_id,
            "project_name": self.project_name,
            "weather": self.weather,
            "labor_count_own": self.labor_count_own,
            "labor_count_subcontractor": self.labor_count_subcontractor,
            "total_labor": self.labor_count_own
            + self.labor_count_subcontractor,
            "work_completed": self.work_completed,
            "work_planned": self.work_planned,
            "material_consumed": self.material_consumed,
            "delays_issues": self.delays_issues,
            "language": self.language,
            "photos": self.photos,
            "reported_by": self.reported_by,
            "reported_by_name": self.reported_by_name,
            "status": self.status.value,
            "is_offline": self.is_offline,
            "sync_attempts": self.sync_attempts,
            "last_sync_attempt": self.last_sync_attempt.isoformat()
            if self.last_sync_attempt
            else None,
            "sync_error": self.sync_error,
            "created_at": self.created_at.isoformat(),
            "submitted_at": self.submitted_at.isoformat()
            if self.submitted_at
            else None,
            "synced_at": self.synced_at.isoformat()
            if self.synced_at
            else None,
        }


# In-memory SDR store (replace with database in production)
_sdrs: dict[str, SDR] = {}


def get_sdr(sdr_id: str) -> Optional[SDR]:
    """Get an SDR by ID."""
    return _sdrs.get(sdr_id)


def create_sdr(
    report_date: date,
    project_id: str,
    project_name: str,
    weather: str,
    labor_count_own: int,
    labor_count_subcontractor: int,
    work_completed: str,
    work_planned: str,
    material_consumed: str,
    delays_issues: str,
    language: str = "en",
    photos: Optional[List[dict]] = None,
    reported_by: Optional[str] = None,
    reported_by_name: Optional[str] = None,
    is_offline: bool = False,
) -> SDR:
    """Create a new SDR entry."""
    sdr = SDR(
        report_date=report_date,
        project_id=project_id,
        project_name=project_name,
        weather=weather,
        labor_count_own=labor_count_own,
        labor_count_subcontractor=labor_count_subcontractor,
        work_completed=work_completed,
        work_planned=work_planned,
        material_consumed=material_consumed,
        delays_issues=delays_issues,
        language=language,
        photos=photos,
        reported_by=reported_by,
        reported_by_name=reported_by_name,
        is_offline=is_offline,
    )
    if is_offline:
        sdr.submit_offline()
    _sdrs[sdr.sdr_id] = sdr
    return sdr


def submit_offline_sdr(
    report_date: date,
    project_id: str,
    project_name: str,
    weather: str,
    labor_count_own: int,
    labor_count_subcontractor: int,
    work_completed: str,
    work_planned: str,
    material_consumed: str,
    delays_issues: str,
    language: str = "en",
    photos: Optional[List[dict]] = None,
    reported_by: Optional[str] = None,
    reported_by_name: Optional[str] = None,
) -> SDR:
    """Create a new SDR entry while offline (queued for sync)."""
    return create_sdr(
        report_date=report_date,
        project_id=project_id,
        project_name=project_name,
        weather=weather,
        labor_count_own=labor_count_own,
        labor_count_subcontractor=labor_count_subcontractor,
        work_completed=work_completed,
        work_planned=work_planned,
        material_consumed=material_consumed,
        delays_issues=delays_issues,
        language=language,
        photos=photos,
        reported_by=reported_by,
        reported_by_name=reported_by_name,
        is_offline=True,
    )


def sync_sdr(sdr_id: str) -> SDR:
    """Sync an offline SDR to the server."""
    sdr = get_sdr(sdr_id)
    if not sdr:
        raise ValueError(f"SDR {sdr_id} not found")
    sdr.sync()
    return sdr


def retry_sdr_sync(sdr_id: str) -> SDR:
    """Retry sync for a failed SDR."""
    sdr = get_sdr(sdr_id)
    if not sdr:
        raise ValueError(f"SDR {sdr_id} not found")
    sdr.retry_sync()
    return sdr


def mark_sdr_sync_failed(sdr_id: str, error_message: str) -> SDR:
    """Mark SDR sync as failed."""
    sdr = get_sdr(sdr_id)
    if not sdr:
        raise ValueError(f"SDR {sdr_id} not found")
    sdr.mark_sync_failed(error_message)
    return sdr


def list_sdrs(
    project_id: Optional[str] = None,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None,
    language: Optional[str] = None,
) -> List[SDR]:
    """List SDRs with optional filtering."""
    results = list(_sdrs.values())
    if project_id:
        results = [s for s in results if s.project_id == project_id]
    if from_date:
        results = [s for s in results if s.report_date >= from_date]
    if to_date:
        results = [s for s in results if s.report_date <= to_date]
    if language:
        results = [s for s in results if s.language == language]
    results.sort(key=lambda s: s.created_at, reverse=True)
    return results


def list_pending_sync_sdrs() -> List[SDR]:
    """List all SDRs pending sync (offline submissions)."""
    results = [s for s in _sdrs.values() if s.status == SDRStatus.PENDING_SYNC]
    results.sort(key=lambda s: s.created_at)
    return results


def list_failed_sync_sdrs() -> List[SDR]:
    """List all SDRs with failed sync."""
    results = [s for s in _sdrs.values() if s.status == SDRStatus.SYNC_FAILED]
    results.sort(key=lambda s: s.last_sync_attempt or s.created_at)
    return results


def get_sync_status_summary() -> dict:
    """Get sync status summary for dashboard."""
    total = len(_sdrs)
    synced = len([s for s in _sdrs.values() if s.status == SDRStatus.SYNCED])
    pending = len([s for s in _sdrs.values()
                   if s.status == SDRStatus.PENDING_SYNC])
    failed = len([s for s in _sdrs.values()
                  if s.status == SDRStatus.SYNC_FAILED])
    submitted = len([s for s in _sdrs.values()
                     if s.status == SDRStatus.SUBMITTED])
    return {
        "total": total,
        "synced": synced,
        "pending": pending,
        "failed": failed,
        "submitted": submitted,
    }


def clear_sdrs():
    """Clear the in-memory SDR store (test helper)."""
    _sdrs.clear()


def save_sdr_photo(
    sdr_id: str,
    photo_filename: str,
    photo_data: bytes,
    caption: Optional[str] = None,
) -> dict:
    """Save an SDR photo attachment."""
    photo_id = f"photo-{uuid.uuid4().hex[:8]}"
    photo_path = f"/tmp/sdr_photos/{sdr_id}/{photo_id}_{photo_filename}"
    os.makedirs(os.path.dirname(photo_path), exist_ok=True)
    with open(photo_path, "wb") as f:
        f.write(photo_data)

    photo_record = {
        "photo_id": photo_id,
        "filename": photo_filename,
        "caption": caption,
        "path": photo_path,
        "uploaded_at": datetime.now().isoformat(),
    }

    if sdr_id in _sdrs:
        _sdrs[sdr_id].photos.append(photo_record)

    return photo_record
