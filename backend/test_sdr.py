"""Tests for Daily Site Report (SDR) — US-2.1 (GA, Must)."""

from datetime import date

from sdr import (
    SDRStatus,
    clear_sdrs,
    create_sdr,
    get_sdr,
    list_sdrs,
    save_sdr_photo,
    submit_offline_sdr,
    sync_sdr,
    retry_sdr_sync,
    mark_sdr_sync_failed,
    list_pending_sync_sdrs,
    list_failed_sync_sdrs,
    get_sync_status_summary,
)


def _clear_sdrs():
    """Clear the in-memory SDR store for test isolation."""
    clear_sdrs()


def test_create_sdr():
    _clear_sdrs()
    sdr = create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Highway Expansion",
        weather="Sunny",
        labor_count_own=10,
        labor_count_subcontractor=5,
        work_completed="Foundation pouring complete",
        work_planned="Column erection",
        material_consumed="50 bags cement, 2 tonnes steel",
        delays_issues="None",
        language="en",
        reported_by="site_engineer_1",
        reported_by_name="Rajesh Kumar",
    )
    assert sdr.sdr_id.startswith("SDR-")
    assert sdr.project_id == "PROJ-001"
    assert sdr.project_name == "Highway Expansion"
    assert sdr.weather == "Sunny"
    assert sdr.labor_count_own == 10
    assert sdr.labor_count_subcontractor == 5
    assert sdr.total_labor == 15
    assert sdr.language == "en"
    assert sdr.status == SDRStatus.DRAFT
    assert sdr.reported_by == "site_engineer_1"
    assert sdr.reported_by_name == "Rajesh Kumar"


def test_get_sdr():
    _clear_sdrs()
    sdr = create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Highway Expansion",
        weather="Rainy",
        labor_count_own=5,
        labor_count_subcontractor=3,
        work_completed="Site cleanup",
        work_planned="Resume work",
        material_consumed="None",
        delays_issues="Heavy rain stopped work",
        language="hi",
        reported_by="supervisor_1",
    )
    fetched = get_sdr(sdr.sdr_id)
    assert fetched is not None
    assert fetched.sdr_id == sdr.sdr_id
    assert fetched.weather == "Rainy"
    assert fetched.language == "hi"


def test_get_sdr_not_found():
    _clear_sdrs()
    assert get_sdr("SDR-NONEXISTENT") is None


def test_list_sdrs():
    _clear_sdrs()
    create_sdr(
        report_date=date(2026, 1, 10),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
    )
    create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-002",
        project_name="Project B",
        weather="Cloudy",
        labor_count_own=8,
        labor_count_subcontractor=4,
        work_completed="Work C",
        work_planned="Work D",
        material_consumed="None",
        delays_issues="None",
        language="hi",
        reported_by="user2",
    )

    all_sdrs = list_sdrs()
    assert len(all_sdrs) == 2

    proj1 = list_sdrs(project_id="PROJ-001")
    assert len(proj1) == 1
    assert proj1[0].project_id == "PROJ-001"

    hi_lang = list_sdrs(language="hi")
    assert len(hi_lang) == 1
    assert hi_lang[0].language == "hi"


def test_list_sdrs_date_filter():
    _clear_sdrs()
    create_sdr(
        report_date=date(2026, 1, 10),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
    )
    create_sdr(
        report_date=date(2026, 1, 20),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Rainy",
        labor_count_own=3,
        labor_count_subcontractor=1,
        work_completed="Work C",
        work_planned="Work D",
        material_consumed="None",
        delays_issues="Rain delay",
        language="en",
        reported_by="user1",
    )

    filtered = list_sdrs(
        project_id="PROJ-001",
        from_date=date(2026, 1, 15),
        to_date=date(2026, 1, 25),
    )
    assert len(filtered) == 1
    assert filtered[0].report_date == date(2026, 1, 20)


def test_save_sdr_photo():
    _clear_sdrs()
    sdr = create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
    )
    photo = save_sdr_photo(
        sdr_id=sdr.sdr_id,
        photo_filename="site_photo.jpg",
        photo_data=b"fake image data",
        caption="Foundation work",
    )
    assert photo["photo_id"].startswith("photo-")
    assert photo["filename"] == "site_photo.jpg"
    assert photo["caption"] == "Foundation work"

    updated_sdr = get_sdr(sdr.sdr_id)
    assert len(updated_sdr.photos) == 1
    assert updated_sdr.photos[0]["filename"] == "site_photo.jpg"


def test_create_offline_sdr():
    _clear_sdrs()
    sdr = create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    assert sdr.is_offline is True
    assert sdr.status == SDRStatus.PENDING_SYNC
    assert sdr.sync_attempts == 0


def test_submit_offline_sdr():
    _clear_sdrs()
    sdr = submit_offline_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
    )
    assert sdr.is_offline is True
    assert sdr.status == SDRStatus.PENDING_SYNC


def test_sync_sdr():
    _clear_sdrs()
    sdr = create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    assert sdr.status == SDRStatus.PENDING_SYNC

    synced = sync_sdr(sdr.sdr_id)
    assert synced.status == SDRStatus.SYNCED
    assert synced.is_offline is False
    assert synced.sync_attempts == 1
    assert synced.last_sync_attempt is not None


def test_mark_sdr_sync_failed():
    _clear_sdrs()
    sdr = create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    failed = mark_sdr_sync_failed(sdr.sdr_id, "Network timeout")
    assert failed.status == SDRStatus.SYNC_FAILED
    assert failed.sync_error == "Network timeout"
    assert failed.sync_attempts == 1


def test_retry_sdr_sync():
    _clear_sdrs()
    sdr = create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    mark_sdr_sync_failed(sdr.sdr_id, "Network timeout")
    assert sdr.status == SDRStatus.SYNC_FAILED

    retried = retry_sdr_sync(sdr.sdr_id)
    assert retried.status == SDRStatus.PENDING_SYNC
    assert retried.sync_error is None


def test_list_pending_sync_sdrs():
    _clear_sdrs()
    create_sdr(
        report_date=date(2026, 1, 10),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Rainy",
        labor_count_own=3,
        labor_count_subcontractor=1,
        work_completed="Work C",
        work_planned="Work D",
        material_consumed="None",
        delays_issues="Rain delay",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    synced = create_sdr(
        report_date=date(2026, 1, 20),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Cloudy",
        labor_count_own=2,
        labor_count_subcontractor=1,
        work_completed="Work E",
        work_planned="Work F",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    synced.sync()

    pending = list_pending_sync_sdrs()
    assert len(pending) == 2
    assert all(s.status == SDRStatus.PENDING_SYNC for s in pending)


def test_list_failed_sync_sdrs():
    _clear_sdrs()
    sdr = create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Rainy",
        labor_count_own=3,
        labor_count_subcontractor=1,
        work_completed="Work C",
        work_planned="Work D",
        material_consumed="None",
        delays_issues="Rain delay",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    mark_sdr_sync_failed(sdr.sdr_id, "Network timeout")

    failed = list_failed_sync_sdrs()
    assert len(failed) == 1
    assert failed[0].status == SDRStatus.SYNC_FAILED


def test_get_sync_status_summary():
    _clear_sdrs()
    s1 = create_sdr(
        report_date=date(2026, 1, 10),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Sunny",
        labor_count_own=5,
        labor_count_subcontractor=2,
        work_completed="Work A",
        work_planned="Work B",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    s1.sync()

    create_sdr(
        report_date=date(2026, 1, 15),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Rainy",
        labor_count_own=3,
        labor_count_subcontractor=1,
        work_completed="Work C",
        work_planned="Work D",
        material_consumed="None",
        delays_issues="Rain delay",
        language="en",
        reported_by="user1",
        is_offline=True,
    )

    create_sdr(
        report_date=date(2026, 1, 20),
        project_id="PROJ-001",
        project_name="Project A",
        weather="Cloudy",
        labor_count_own=2,
        labor_count_subcontractor=1,
        work_completed="Work E",
        work_planned="Work F",
        material_consumed="None",
        delays_issues="None",
        language="en",
        reported_by="user1",
        is_offline=True,
    )
    mark_sdr_sync_failed(list_pending_sync_sdrs()[0].sdr_id, "Network timeout")

    summary = get_sync_status_summary()
    assert summary["total"] == 3
    assert summary["synced"] == 1
    assert summary["pending"] == 1
    assert summary["failed"] == 1
    assert summary["submitted"] == 0
