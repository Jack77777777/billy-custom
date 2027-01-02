"""Regression tests for imported-bill scheduled autopay (#23)."""
from __future__ import annotations

from copy import deepcopy
from datetime import date, datetime
from zoneinfo import ZoneInfo

from test_bill_placeholders import add, manager, run


def test_scheduled_bill_stays_unpaid_until_due_and_sync_is_idempotent(manager):
    bill = add(
        manager, due_date="2026-10-20",
        scheduled_autopay_date="2026-10-20",
    )
    assert bill["payment_status"] == "scheduled"
    assert bill["paid"] is False
    assert bill["payment_date"] is None
    assert bill["scheduled_autopay_date"] == "2026-10-20"
    # Still unpaid until the due date, so it stays in the open-this-month list.
    assert [row["id"] for row in manager.current_month_unpaid_bills()] == [bill["id"]]
    assert manager._sync_scheduled_autopay(date(2026, 10, 19)) is False
    assert manager._sync_scheduled_autopay(date(2026, 10, 20)) is True
    assert manager.current_month_unpaid_bills() == []  # paid now, no longer open
    settled = manager._public_expense(manager.expenses[0])
    assert settled["payment_status"] == "paid"
    assert settled["payment_date"] == "2026-10-20"
    assert settled["scheduled_autopay_date"] is None
    assert manager._sync_scheduled_autopay(date(2026, 10, 21)) is False


def test_scheduler_recovers_missed_payment_on_reload(manager):
    bill = add(manager, due_date="2026-10-12", scheduled_autopay_date="2026-10-12")
    assert bill["payment_status"] == "scheduled"
    previous = deepcopy(manager._store.data)
    manager.clock.value = datetime(2026, 10, 16, tzinfo=ZoneInfo("Europe/Rome"))
    restarted = type(manager)(manager.hass)
    restarted._store.data = previous
    run(restarted.async_load())
    assert len(restarted.expenses) == 1
    assert restarted.expenses[0]["paid"] is True
    assert restarted.expenses[0]["payment_date"] == "2026-10-12"
    assert restarted.expenses[0]["scheduled_autopay_date"] is None
    assert restarted._store.data["expenses"][0]["paid"] is True


def test_schedule_with_due_date_today_is_paid_immediately(manager):
    bill = add(manager, due_date="2026-10-11", scheduled_autopay_date="2026-10-11")
    assert bill["payment_status"] == "paid"
    assert bill["payment_date"] == "2026-10-11"
    assert bill["scheduled_autopay_date"] is None


def test_manual_toggle_cancels_scheduled_payment(manager):
    bill = add(manager, due_date="2026-10-20", scheduled_autopay_date="2026-10-20")
    unpaid = run(manager.async_set_paid(bill["id"], False))
    assert unpaid["payment_status"] == "unpaid"
    assert unpaid["scheduled_autopay_date"] is None
    assert manager._sync_scheduled_autopay(date(2026, 10, 20)) is False


def test_scheduled_joint_reimbursement_is_deferred_to_actual_due_date(manager):
    manager.payers = [
        {"id": "a", "name": "Alice", "enabled": True},
        {"id": "b", "name": "Bob", "enabled": True},
    ]
    bill = add(
        manager, amount=100, payer_id="a",
        split=[
            {"payer_id": "a", "percentage": 60},
            {"payer_id": "b", "percentage": 40},
        ],
        due_date="2026-10-20", scheduled_autopay_date="2026-10-20",
        scheduled_autopay_joint=True,
    )
    assert bill["payment_status"] == "scheduled"
    assert bill["reimbursement_status"] == "none"
    assert manager._pairwise_debts() == []
    assert manager._sync_scheduled_autopay(date(2026, 10, 20)) is True
    paid = manager._public_expense(manager.expenses[0])
    assert paid["paid"] is True
    assert paid["reimbursement_status"] == "done"
    assert paid["reimbursement_manual_done"] is True
    assert manager._pairwise_debts() == []


# ---------------------------------------------------------------------------
# Hand-made bills: "pay automatically on the due date" (#autopay-form)
# ---------------------------------------------------------------------------
import pytest  # noqa: E402


def _two_payers(manager):
    manager.payers = [
        {"id": "a", "name": "Alice", "enabled": True},
        {"id": "b", "name": "Bob", "enabled": True},
    ]
    return [{"payer_id": "a", "percentage": 60}, {"payer_id": "b", "percentage": 40}]


def update(manager, bill, **kwargs):
    base = dict(year=2026, month=10, category_id="electricity", category_name=None, amount=80)
    base.update(kwargs)
    return run(manager.async_update(bill["id"], **base))


def test_new_bill_can_pay_itself_on_its_due_date(manager):
    bill = add(manager, due_date="2026-10-20", scheduled_autopay=True)
    assert bill["payment_status"] == "scheduled"
    assert bill["scheduled_autopay_date"] == "2026-10-20"
    assert bill["paid"] is False
    assert manager._sync_scheduled_autopay(date(2026, 10, 19)) is False
    assert manager._sync_scheduled_autopay(date(2026, 10, 20)) is True
    paid = manager._public_expense(manager.expenses[0])
    assert (paid["paid"], paid["payment_date"], paid["scheduled_autopay_date"]) == (True, "2026-10-20", None)


def test_autopay_needs_a_due_date_unless_the_bill_is_already_paid(manager):
    with pytest.raises(ValueError, match="due date"):
        add(manager, scheduled_autopay=True)
    paid = add(manager, scheduled_autopay=True, paid=True, payment_date="2026-10-02")
    assert paid["payment_status"] == "paid" and paid["scheduled_autopay_date"] is None


def test_bill_due_today_or_earlier_is_paid_immediately_with_its_reimbursement(manager):
    split = _two_payers(manager)
    bill = add(manager, amount=100, payer_id="a", split=split, due_date="2026-10-08",
               scheduled_autopay=True, scheduled_autopay_joint=True)
    assert bill["payment_status"] == "paid"
    assert bill["payment_date"] == "2026-10-08"
    assert bill["reimbursement_status"] == "done"
    other = add(manager, amount=100, payer_id="a", split=split, due_date="2026-10-09",
                scheduled_autopay=True)
    assert other["payment_status"] == "paid"
    assert other["reimbursement_status"] != "done", "joint settlement stays off unless requested"


def test_joint_settlement_waits_for_the_due_date(manager):
    split = _two_payers(manager)
    bill = add(manager, amount=100, payer_id="a", split=split, due_date="2026-10-20",
               scheduled_autopay=True, scheduled_autopay_joint=True)
    assert bill["scheduled_autopay_joint"] is True
    assert bill["reimbursement_status"] == "none"
    assert manager._sync_scheduled_autopay(date(2026, 10, 20)) is True
    assert manager._public_expense(manager.expenses[0])["reimbursement_status"] == "done"


def test_editing_a_bill_can_switch_autopay_on_move_it_and_off_again(manager):
    bill = add(manager, due_date="2026-10-20")
    assert bill["payment_status"] == "unpaid"
    on = update(manager, bill, due_date="2026-10-20", scheduled_autopay=True)
    assert (on["payment_status"], on["scheduled_autopay_date"]) == ("scheduled", "2026-10-20")
    moved = update(manager, bill, due_date="2026-10-25", scheduled_autopay=True)
    assert moved["scheduled_autopay_date"] == "2026-10-25", "schedule follows the new due date"
    kept = update(manager, bill, amount=95, scheduled_autopay=None)
    assert kept["scheduled_autopay_date"] == "2026-10-25", "no autopay flag = unchanged behaviour"
    cleared_by_date = update(manager, bill, amount=95, due_date="2026-10-28")
    assert cleared_by_date["scheduled_autopay_date"] is None, "old rule: new due date drops the schedule"
    again = update(manager, bill, due_date="2026-10-28", scheduled_autopay=True)
    assert again["scheduled_autopay_date"] == "2026-10-28"
    off = update(manager, bill, due_date="2026-10-28", scheduled_autopay=False)
    assert (off["payment_status"], off["scheduled_autopay_date"]) == ("unpaid", None)


def test_editing_with_autopay_requires_a_due_date(manager):
    bill = add(manager)
    with pytest.raises(ValueError, match="due date"):
        update(manager, bill, scheduled_autopay=True)


def test_editing_to_a_past_due_date_pays_at_once(manager):
    split = _two_payers(manager)
    bill = add(manager, amount=100, payer_id="a", split=split, due_date="2026-10-20")
    done = update(manager, bill, amount=100, due_date="2026-10-05", scheduled_autopay=True,
                  scheduled_autopay_joint=True)
    assert done["payment_status"] == "paid"
    assert done["payment_date"] == "2026-10-05"
    assert done["reimbursement_status"] == "done"


def test_already_paid_bill_ignores_the_autopay_flag(manager):
    bill = add(manager, due_date="2026-10-20", paid=True, payment_date="2026-10-02")
    result = update(manager, bill, due_date="2026-10-20", paid=True, scheduled_autopay=True)
    assert result["payment_status"] == "paid"
    assert result["scheduled_autopay_date"] is None


# ---------------------------------------------------------------------------
# Bill types: default for new bills
# ---------------------------------------------------------------------------
def _new_type(manager, **kwargs):
    return run(manager.async_add_category(name=kwargs.pop("name", "Telefon"), interval_months=1, **kwargs))


def test_bill_type_stores_the_autopay_default(manager):
    plain = _new_type(manager, name="Plain")
    assert plain["default_autopay"] is False and plain["default_autopay_joint"] is False
    auto = _new_type(manager, name="Auto", default_autopay=True, default_autopay_joint=True)
    assert auto["default_autopay"] is True and auto["default_autopay_joint"] is True
    only_joint = _new_type(manager, name="JointOnly", default_autopay_joint=True)
    assert only_joint["default_autopay_joint"] is False, "joint settlement is meaningless without autopay"


def test_bill_type_update_keeps_the_default_unless_told_otherwise(manager):
    auto = _new_type(manager, name="Auto", default_autopay=True, default_autopay_joint=True)

    def change(**kwargs):
        return run(manager.async_update_category(
            auto["id"], name="Auto", interval_months=1, enabled=True, **kwargs))

    assert change()["default_autopay"] is True, "callers that do not know the field leave it alone"
    assert change(default_autopay_joint=False)["default_autopay_joint"] is False
    assert change(default_autopay=False)["default_autopay"] is False
    switched = change(default_autopay=True, default_autopay_joint=True)
    assert (switched["default_autopay"], switched["default_autopay_joint"]) == (True, True)
    assert change(default_autopay=False)["default_autopay_joint"] is False


def test_bill_type_default_survives_save_and_load(manager):
    _new_type(manager, name="Auto", default_autopay=True, default_autopay_joint=True)
    run(manager._save())
    run(manager.async_load())
    stored = next(item for item in manager.categories if item["name"] == "Auto")
    assert stored["default_autopay"] is True and stored["default_autopay_joint"] is True
    legacy = next(item for item in manager.categories if item["id"] == "electricity")
    assert not legacy.get("default_autopay"), "existing types default to off"


def test_open_month_checklist_carries_the_provider(manager):
    with_provider = add(manager, due_date="2026-10-20", provider="Stadtwerke")
    without = add(manager, due_date="2026-10-21")
    rows = {row["id"]: row for row in manager.current_month_unpaid_bills()}
    assert rows[with_provider["id"]]["provider"] == "Stadtwerke"
    assert rows[without["id"]]["provider"] == ""


def test_open_month_checklist_flags_bills_that_pay_themselves(manager):
    scheduled = add(manager, due_date="2026-10-20", scheduled_autopay_date="2026-10-20")
    plain = add(manager, due_date="2026-10-21")
    rows = {row["id"]: row for row in manager.current_month_unpaid_bills()}
    assert rows[scheduled["id"]]["autopay"] is True
    assert rows[plain["id"]]["autopay"] is False


def test_new_bills_follow_the_estimate_exclusion_of_their_bill_type(manager):
    assert add(manager)["exclude_from_estimates"] is False
    manager.categories[0]["exclude_from_estimates"] = True
    inherited = add(manager)
    assert inherited["exclude_from_estimates"] is True
    explicit_off = add(manager, exclude_from_estimates=False)
    assert explicit_off["exclude_from_estimates"] is False
    assert add(manager, exclude_from_estimates=True)["exclude_from_estimates"] is True
    # Existing bills are not rewritten when the type changes or when the bill is edited.
    manager.categories[0]["exclude_from_estimates"] = False
    stored = next(row for row in manager.expenses if row["id"] == inherited["id"])
    assert stored["exclude_from_estimates"] is True


def test_month_overview_runs_on_a_real_manager(manager):
    """The aggregation works with the real forecast, recurring and account code, not only with stand-ins."""
    today = manager.clock.value.date()
    manager.payers = [{"id": "owner", "name": "Owner"}]
    payer = "owner"
    run(manager.async_add_account(
        name="Giro", account_type="checking", opening_balance=1000,
        opening_date="2026-01-01", payer_id=payer, make_default=True,
    ))
    paid = add(manager, paid=True, payment_date="2026-10-03", amount=80)
    open_bill = add(manager, due_date="2026-10-25", amount=120)
    result = manager.month_overview(2026, 10, as_of=today)
    assert result["relation"] == "current"
    assert [row["id"] for row in result["paid"]["bills"]] == [paid["id"]]
    assert result["paid"]["total"] == 80
    assert [row["id"] for row in result["open"]["bills"]] == [open_bill["id"]]
    assert result["open"]["total"] == 120
    assert result["capital"]["balance_total"] == 920
    assert result["capital"]["open_bills"] == 120
    assert result["capital"]["available"] == 800
    later = manager.month_overview(2027, 1, as_of=today)
    assert later["relation"] == "future" and later["open"]["estimated"] is True
    assert later["capital"]["balance_total"] == 920
    earlier = manager.month_overview(2026, 9, as_of=today)
    assert earlier["relation"] == "past" and earlier["paid"]["total"] == 0


def test_recently_created_bills_do_not_depend_on_the_month(manager):
    from datetime import datetime, timedelta

    now = datetime.now().astimezone()

    def created(bill, age):
        row = next(item for item in manager.expenses if item["id"] == bill["id"])
        row["created_at"] = (now - age).isoformat(timespec="seconds") if age is not None else "not a date"
        return bill["id"]

    newest = created(add(manager, due_date="2027-01-10", provider="Stadtwerke"), timedelta(minutes=5))  # due in another month
    earlier = created(add(manager, due_date="2026-10-20"), timedelta(hours=20))
    old = created(add(manager, due_date="2026-10-21"), timedelta(days=3))
    created(add(manager, due_date="2026-10-22"), None)                                                    # unreadable timestamp

    rows = manager.recently_created_bills(now=now)
    assert [row["id"] for row in rows] == [newest, earlier], "only the last 24 hours, newest first"
    assert rows[0]["provider"] == "Stadtwerke" and rows[0]["due_date"] == "2027-01-10"
    assert rows[0]["paid"] is False and rows[0]["is_placeholder"] is False and rows[0]["autopay"] is False
    assert rows[0]["created_at"] and rows[0]["category"] and rows[0]["amount"] == 80
    assert [row["id"] for row in manager.recently_created_bills(hours=24 * 7, now=now)] == [newest, earlier, old]
    assert [row["id"] for row in manager.recently_created_bills(limit=1, now=now)] == [newest]
    assert manager.recently_created_bills(limit=0, now=now) == []
