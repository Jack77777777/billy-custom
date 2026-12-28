"""Month detail of the Overview forecast chart: paid, open and available capital."""
from __future__ import annotations

from datetime import date
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1] / "custom_components" / "bill_tracker"


def _load():
    spec = spec_from_file_location("billy_accounts_for_month_overview", ROOT / "accounts.py")
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


ACCOUNTS = _load()
TODAY = date(2026, 10, 12)


def bill(identifier, category, amount, *, paid=False, payment_date=None, due=None, provider="",
         period=(2026, 10), placeholder=False, autopay=None):
    return {
        "id": identifier, "category_id": category, "category": category.title(), "amount": amount,
        "paid": paid, "payment_date": payment_date, "due_date": due, "provider": provider,
        "paid_year": period[0], "paid_month": period[1], "is_placeholder": placeholder,
        "scheduled_autopay_date": autopay,
    }


class Harness(ACCOUNTS.AccountMixin):
    """The mixin plus fixed stand-ins for the manager parts it reads."""

    def __init__(self):
        self.accounts = []
        self.payers = [{"id": "owner", "name": "Owner"}]
        self.default_account_id = None
        self.accounts_config = {}
        self.internal_transfers = []
        self.incomes = []
        self.expenses = []
        self.recurring_expenses = [
            {"id": "mort", "name": "Mortgage", "reimbursement_tracking_start_date": "2026-09-01"},
            {"id": "gym", "name": "Gym", "reimbursement_tracking_start_date": "2026-01-01"},
        ]
        self.recurring_payments = []
        self.categories = {"power": {"id": "power", "name": "Power"}, "water": {"id": "water", "name": "Water"}}
        self.occurrences = {}      # (year, month) -> list of recurring_month_items rows
        self.forecast_rows = []    # rows as returned by forecast()
        self.income_rows = []      # rows as returned by income_forecast_monthly_totals()

    def category(self, category_id):
        return self.categories.get(category_id)

    def current_month_unpaid_bills(self):
        return [
            {"id": x["id"], "category_id": x["category_id"], "category": x["category"], "amount": x["amount"],
             "due_date": x["due_date"], "is_placeholder": x["is_placeholder"], "provider": x["provider"],
             "autopay": bool(x["scheduled_autopay_date"]), "year": x["paid_year"], "month": x["paid_month"]}
            for x in self.expenses
            if not x["paid"]
            and ((x["paid_year"], x["paid_month"]) == (TODAY.year, TODAY.month)
                 or str(x["due_date"] or "").startswith(f"{TODAY.year}-{TODAY.month:02d}-"))
        ]

    def recurring_month_items(self, year, month):
        return list(self.occurrences.get((year, month), []))

    def forecast(self, months_ahead=12):
        return [row for row in self.forecast_rows][:months_ahead]

    def income_forecast_monthly_totals(self, months_ahead=12):
        return list(self.income_rows)

    def _recurring_tracking_start(self, rule):
        return "2026-01-01"


def occurrence(identifier, name, amount, due, autopay=False):
    return {"id": identifier, "name": name, "kind": "recurring", "amount": amount, "due_date": due, "autopay": autopay}


@pytest.fixture
def ledger():
    manager = Harness()
    manager.accounts = [
        {"id": "giro", "name": "Giro", "account_type": "checking", "opening_date": "2026-01-01",
         "opening_balance": 1000, "payer_id": "owner", "balance_adjustments": []},
        {"id": "spar", "name": "Spar", "account_type": "savings", "opening_date": "2026-01-01",
         "opening_balance": 500, "payer_id": "owner", "balance_adjustments": []},
    ]
    manager.expenses = [
        bill("p1", "power", 80, paid=True, payment_date="2026-10-05", due="2026-10-04", provider="EON"),
        bill("p2", "water", 40, paid=True, payment_date="2026-09-20", due="2026-09-18", period=(2026, 9)),
        bill("p3", "power", 999, paid=True, payment_date="2026-10-01", placeholder=True),
        bill("o1", "power", 120, due="2026-10-25", provider="Stadtwerke"),
        bill("o2", "water", 60, due="2026-09-15", period=(2026, 9)),                  # overdue from September
        bill("o3", "power", 33, due="2026-10-30", autopay="2026-10-30"),               # pays itself on the due date
        bill("o4", "water", 70, due="2026-11-12", period=(2026, 11)),                  # already issued for November
    ]
    manager.recurring_payments = [
        {"recurring_id": "gym", "due_date": "2026-10-01", "payment_date": "2026-10-02", "amount": 25},
        {"recurring_id": "gym", "due_date": "2026-09-01", "payment_date": "2026-09-02", "amount": 24},
        {"recurring_id": "gym", "due_date": "2026-10-01", "payment_date": "2026-10-03", "amount": 400, "already_recorded": True},
    ]
    manager.occurrences = {
        (2026, 10): [occurrence("gym", "Gym", 25, "2026-10-01"), occurrence("mort", "Mortgage", 800, "2026-10-15", True)],
        (2026, 9): [occurrence("gym", "Gym", 24, "2026-09-01"), occurrence("mort", "Mortgage", 800, "2026-09-15"),
                    occurrence("mort", "Mortgage", 1, "2026-08-15")],
    }
    manager.forecast_rows = [
        {"year": 2026, "month": 11, "bill_total": 150.0, "categories": {"Power": 100.0, "Water": 50.0},
         "recurring_items": [occurrence("mort", "Mortgage", 800, "2026-11-15"), occurrence("gym", "Gym", 25, "2026-11-01")]},
        {"year": 2026, "month": 12, "bill_total": 90.0, "categories": {"Power": 90.0},
         "recurring_items": [occurrence("mort", "Mortgage", 800, "2026-12-15")]},
    ]
    manager.income_rows = [
        {"year": 2026, "month": 10, "total": 2000.0}, {"year": 2026, "month": 11, "total": 2100.0},
        {"year": 2026, "month": 12, "total": 2200.0},
    ]
    return manager


def ids(rows):
    return [row["id"] for row in rows]


def test_paid_lists_bills_and_recurring_payments_of_the_month_by_payment_date(ledger):
    paid = ledger.month_overview(2026, 10, as_of=TODAY)["paid"]
    assert ids(paid["bills"]) == ["p1"], "placeholders and other months are left out"
    assert [row["id"] for row in paid["recurring"]] == ["gym:2026-10-01"], "payments that belong to a bill are not counted twice"
    assert paid["bills"][0]["provider"] == "EON" and paid["bills"][0]["category"] == "Power"
    assert paid["total"] == 80 + 25
    september = ledger.month_overview(2026, 9, as_of=TODAY)["paid"]
    assert september["total"] == 40 + 24


def test_current_month_open_matches_the_unpaid_this_month_list(ledger):
    result = ledger.month_overview(2026, 10, as_of=TODAY)
    assert result["relation"] == "current"
    assert ids(result["open"]["bills"]) == ["o1", "o3"], "unpaid bills of this month, including those that pay themselves"
    assert [row["id"] for row in result["open"]["recurring"]] == ["mort:2026-10-15"], "the gym charge is recorded already"
    assert result["open"]["total"] == 120 + 33 + 800
    assert result["open"]["estimated"] is False
    scheduled = next(row for row in result["open"]["bills"] if row["id"] == "o3")
    assert scheduled["autopay"] is True
    assert result["open"]["recurring"][0]["autopay"] is True


def test_past_month_open_uses_its_own_unpaid_bills_and_only_tracked_recurring_charges(ledger):
    result = ledger.month_overview(2026, 9, as_of=TODAY)
    assert result["relation"] == "past"
    assert ids(result["open"]["bills"]) == ["o2"]
    assert [row["id"] for row in result["open"]["recurring"]] == ["mort:2026-09-15"], "recorded and pre-tracking charges are skipped"
    assert result["open"]["total"] == 60 + 800


def test_future_month_open_is_the_forecast(ledger):
    result = ledger.month_overview(2026, 11, as_of=TODAY)
    assert result["relation"] == "future" and result["open"]["estimated"] is True
    assert sorted(row["category"] for row in result["open"]["bills"]) == ["Power", "Water"]
    assert all(row["estimate"] is True for row in result["open"]["bills"])
    assert [row["id"] for row in result["open"]["recurring"]] == ["gym:2026-11-01", "mort:2026-11-15"]
    assert result["open"]["total"] == 150 + 800 + 25
    assert result["paid"]["total"] == 0


def test_capital_current_month(ledger):
    capital = ledger.month_overview(2026, 10, as_of=TODAY)["capital"]
    # The sample bills carry no account, so only the opening balances make up the total.
    assert capital["balance_total"] == 1500
    assert [row["name"] for row in capital["accounts"]] == ["Giro", "Spar"]
    # open bills until October: o1 120 + o2 60 (overdue) + o3 33; the bill due in November (o4) belongs to the forecast
    assert capital["open_bills"] == 120 + 60 + 33
    assert capital["open_recurring"] == 800
    assert capital["expected_income"] == 2000
    assert capital["available"] == 1500 + 2000 - 213 - 800


def test_capital_is_cumulative_for_later_months(ledger):
    december = ledger.month_overview(2026, 12, as_of=TODAY)["capital"]
    assert december["open_bills"] == 213 + 150 + 90, "open bills now plus the forecast bills of November and December"
    assert december["open_recurring"] == 800 + (800 + 25) + 800
    assert december["expected_income"] == 2000 + 2100 + 2200
    assert december["available"] == 1500 + 6300 - 453 - 2425
    november = ledger.month_overview(2026, 11, as_of=TODAY)["capital"]
    assert november["expected_income"] == 4100
    assert november["open_bills"] == 213 + 150


def test_capital_for_a_past_month_counts_only_what_was_due_until_then(ledger):
    capital = ledger.month_overview(2026, 9, as_of=TODAY)["capital"]
    assert capital["open_bills"] == 60
    assert capital["open_recurring"] == 0 and capital["expected_income"] == 0
    assert capital["available"] == 1500 - 60


def test_capital_needs_accounts(ledger):
    ledger.accounts = []
    assert ledger.month_overview(2026, 10, as_of=TODAY)["capital"] is None


def test_invalid_month_is_rejected(ledger):
    for year, month in ((2026, 0), (2026, 13), (1999, 5)):
        with pytest.raises(ValueError):
            ledger.month_overview(year, month, as_of=TODAY)
