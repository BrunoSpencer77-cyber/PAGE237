#!/usr/bin/env python3
"""
PAGE_237 — Click & Interaction Anti-Fraud Engine
Analyzes click streams to prevent synthetic or bot traffic from skewing statistics or triggering fraudulent events.
"""
import sys
import json
import time

def evaluate_click_event(payload):
    """
    Evaluates click event integrity:
    payload contains:
    - professional_id: string
    - user_id: string (optional)
    - session_id: string
    - event_type: view, phone_click, whatsapp_click, website_click, booking_request
    - recent_events_count_last_minute: int
    - client_timestamp: int
    - user_agent: string
    """
    score = 0
    reasons = []

    recent_count = payload.get("recent_events_count_last_minute", 0)
    user_agent = payload.get("user_agent", "").lower()
    event_type = payload.get("event_type", "view")

    # 1. High frequency check
    if recent_count > 15:
        score += 60
        reasons.append("Fréquence de clics anormale (>15 événements/minute depuis cette session)")
    elif recent_count > 6:
        score += 25
        reasons.append("Fréquence élevée (>6 événements/minute)")

    # 2. Suspicious user agent
    bot_keywords = ["curl", "python-requests", "wget", "headless", "phantomjs", "selenium", "puppeteer", "postman"]
    if any(k in user_agent for k in bot_keywords):
        score += 50
        reasons.append(f"Signature d'automatisation détectée dans le User-Agent: {user_agent[:30]}")

    # 3. Action type weight
    if event_type in ["phone_click", "whatsapp_click"]:
        # Phone and whatsapp leads have high economic significance
        if recent_count > 3:
            score += 20
            reasons.append("Multiples clics répétitifs sur contact téléphonique")

    # Classification
    if score >= 50:
        status = "EXCLUDED" # Event discarded from billed/published analytics
    elif score >= 20:
        status = "SUSPECT"  # Flagged for moderation review
    else:
        status = "VALID"    # Normal legitimate user behavior

    return {
        "status": status,
        "risk_score": min(score, 100),
        "reasons": reasons,
        "processed_at": int(time.time()),
        "billable_candidate": (status == "VALID")
    }

if __name__ == "__main__":
    try:
        input_data = sys.stdin.read().strip()
        if input_data:
            data = json.loads(input_data)
        elif len(sys.argv) > 1:
            data = json.loads(sys.argv[1])
        else:
            data = {"recent_events_count_last_minute": 1, "user_agent": "Mozilla/5.0"}
        
        result = evaluate_click_event(data)
        print(json.dumps(result, ensure_ascii=False))
    except Exception as e:
        print(json.dumps({"status": "VALID", "risk_score": 0, "error": str(e)}))
