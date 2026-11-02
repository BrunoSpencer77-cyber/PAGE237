#!/usr/bin/env python3
"""
PAGE_237 — Analytics & Financial Reporting Engine
Computes platform accounting metrics strictly differentiating:
- Encaissés (Confirmed payments)
- En attente (Pending payments)
- Abonnements actifs vs En période de grâce (7 days) vs Expirés
- Taux de conversion de leads
"""
import sys
import json
import time

def process_analytics(data: dict) -> dict:
    transactions = data.get("transactions", [])
    subscriptions = data.get("subscriptions", [])
    click_events = data.get("click_events", [])
    professionals = data.get("professionals", [])
    users = data.get("users", [])

    # Financial differentiation
    confirmed_revenue_xaf = 0
    pending_revenue_xaf = 0
    refunded_revenue_xaf = 0

    for tx in transactions:
        amount = tx.get("amount", 0)
        status = tx.get("status", "").upper()
        if status in ["COMPLETED", "SUCCESS", "CONFIRMED", "PAYE"]:
            confirmed_revenue_xaf += amount
        elif status in ["PENDING", "EN_ATTENTE"]:
            pending_revenue_xaf += amount
        elif status in ["REFUNDED", "REMBOURSE"]:
            refunded_revenue_xaf += amount

    # Subscription statuses
    now = int(time.time())
    active_subs = 0
    grace_period_subs = 0
    expired_subs = 0

    GRACE_PERIOD_SECONDS = 7 * 86400  # 7 days as mandated by prompt rule 14

    for sub in subscriptions:
        end_time = sub.get("endDateUnix", now + 86400)
        status = sub.get("status", "ACTIVE")
        if status == "SUSPENDED" or status == "CANCELLED":
            expired_subs += 1
        elif now <= end_time:
            active_subs += 1
        elif now <= end_time + GRACE_PERIOD_SECONDS:
            grace_period_subs += 1
        else:
            expired_subs += 1

    # Click events breakdown
    valid_clicks = 0
    suspect_clicks = 0
    excluded_clicks = 0
    phone_clicks = 0
    whatsapp_clicks = 0

    for ev in click_events:
        st = ev.get("status", "VALID")
        ev_type = ev.get("eventType", "")
        if st == "VALID":
            valid_clicks += 1
            if ev_type == "phone_click":
                phone_clicks += 1
            elif ev_type == "whatsapp_click":
                whatsapp_clicks += 1
        elif st == "SUSPECT":
            suspect_clicks += 1
        elif st == "EXCLUDED":
            excluded_clicks += 1

    # Verified professionals count
    verified_pros = sum(1 for p in professionals if p.get("verificationStatus") == "APPROVED" or p.get("isVerified"))
    pending_verifications = sum(1 for p in professionals if p.get("verificationStatus") in ["PENDING", "UNDER_REVIEW"])

    return {
        "financials": {
            "confirmed_revenue_xaf": confirmed_revenue_xaf,
            "pending_revenue_xaf": pending_revenue_xaf,
            "refunded_revenue_xaf": refunded_revenue_xaf,
            "currency": "XAF"
        },
        "subscriptions": {
            "active": active_subs,
            "grace_period": grace_period_subs,
            "grace_period_days": 7,
            "expired": expired_subs,
            "total": len(subscriptions)
        },
        "traffic_and_leads": {
            "valid_clicks": valid_clicks,
            "suspect_clicks": suspect_clicks,
            "excluded_clicks": excluded_clicks,
            "phone_leads": phone_clicks,
            "whatsapp_leads": whatsapp_clicks,
            "total_raw_events": len(click_events)
        },
        "community": {
            "total_users": len(users),
            "total_professionals": len(professionals),
            "verified_professionals": verified_pros,
            "pending_verifications": pending_verifications
        },
        "generated_at": now
    }

if __name__ == "__main__":
    try:
        raw_input = sys.stdin.read().strip()
        data = json.loads(raw_input) if raw_input else {}
        results = process_analytics(data)
        print(json.dumps(results, ensure_ascii=False))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
