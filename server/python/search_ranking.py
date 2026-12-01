#!/usr/bin/env python3
"""
PAGE_237 — Professional Relevance & Search Ranking Engine
Calculates multi-criteria scoring for search queries taking into account:
- Textual query matching (business name, category, services, tags)
- Cameroonian geographic proximity (city, neighborhood/district)
- Verified badge boost (+20 points)
- Review rating and satisfaction weight
- Active subscription / sponsored listing tier
"""
import sys
import json
import re
import unicodedata

STOP_WORDS = {"a", "au", "aux", "avec", "chez", "de", "des", "du", "en", "et", "la", "le", "les", "ma", "mon", "pour", "un", "une", "dans", "sur"}

def normalize_text(text: str) -> str:
    if not text:
        return ""
    text = unicodedata.normalize("NFKD", str(text)).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", " ", text.lower()).strip()

def score_professional(pro: dict, query_terms: list, city_filter: str, category_filter: str) -> float:
    score = 0.0
    
    name = normalize_text(pro.get("name", ""))
    desc = normalize_text(pro.get("description", ""))
    cat = normalize_text(pro.get("category", ""))
    city = normalize_text(pro.get("city", ""))
    neighborhood = normalize_text(pro.get("neighborhood", ""))
    address = normalize_text(pro.get("address", ""))
    subcategory = normalize_text(pro.get("subcategory", ""))
    services = pro.get("services", []) or []
    service_titles = [normalize_text(service.get("title", "")) for service in services]
    service_texts = [
        normalize_text(" ".join(str(service.get(key, "")) for key in ("title", "description", "category")))
        for service in services
    ]
    service_text = " ".join(service_texts)

    # 1. Category exact match
    if category_filter:
        norm_cat_filter = normalize_text(category_filter)
        if norm_cat_filter in cat:
            score += 40.0
        else:
            # If category filter doesn't match at all, filter out or heavily penalize
            return -1.0

    # 2. City filter match
    if city_filter and normalize_text(city_filter) not in ("all", "toutes", "toutes les villes"):
        norm_city_filter = normalize_text(city_filter)
        if norm_city_filter in city:
            score += 35.0
        else:
            return -1.0

    # 3. Search names, services, locations and descriptions, with phrase and token relevance.
    if query_terms:
        phrase = " ".join(query_terms)
        fields = [name, *service_titles, cat, subcategory, city, neighborhood, address, service_text, desc]
        matched_terms = [term for term in query_terms if any(term in field for field in fields)]
        if not matched_terms:
            return -1.0

        coverage = len(matched_terms) / len(query_terms)
        # Multi-word queries still return useful partial matches, but complete matches rank first.
        if len(query_terms) > 1 and coverage < 0.5:
            return -1.0

        if phrase and phrase in name:
            score += 150.0
        if any(phrase in title for title in service_titles):
            score += 130.0
        if phrase and phrase in service_text:
            score += 95.0
        if phrase and phrase in cat:
            score += 80.0

        for term in matched_terms:
            if term in name:
                score += 36.0
            if any(term in title for title in service_titles):
                score += 32.0
            elif term in service_text:
                score += 25.0
            if term in cat or term in subcategory:
                score += 24.0
            if term in city:
                score += 18.0
            if term in neighborhood or term in address:
                score += 15.0
            if term in desc:
                score += 10.0
        score += coverage * 30.0

    # Paid placement is only a tie-breaker; it must not outrank a relevant result.
    if pro.get("verificationStatus") == "APPROVED" or pro.get("isVerified"):
        score += 2.0

    # 6. Video presence boost (30-90s authentic vendor video like Alibaba)
    if pro.get("videoUrl"):
        score += 1.0

    # 7. Rating and reviews weight
    rating = pro.get("rating", 0)
    review_count = pro.get("reviewCount", 0)
    score += min(float(rating or 0), 5.0) * 0.4 + min(float(review_count or 0), 100.0) * 0.01

    if pro.get("isSponsored"):
        score += 0.5

    return max(0.0, score)

def rank_professionals(payload: dict) -> list:
    query = payload.get("query", "")
    city_filter = payload.get("city", "")
    category_filter = payload.get("category", "")
    pros = payload.get("professionals", [])
    sort_by = payload.get("sortBy", "relevance")

    query_norm = normalize_text(query)
    query_terms = [term for term in query_norm.split() if len(term) > 1 and term not in STOP_WORDS]

    scored_pros = []
    for pro in pros:
        score = score_professional(pro, query_terms, city_filter, category_filter)
        if score >= 0:
            pro_copy = dict(pro)
            pro_copy["_relevance_score"] = round(score, 2)
            scored_pros.append(pro_copy)

    # Sorting
    if sort_by == "rating":
        scored_pros.sort(key=lambda x: (x.get("rating", 0), x.get("reviewCount", 0)), reverse=True)
    elif sort_by == "alphabetical":
        scored_pros.sort(key=lambda x: normalize_text(x.get("name", "")))
    else:  # relevance
        scored_pros.sort(key=lambda x: x["_relevance_score"], reverse=True)

    return scored_pros

if __name__ == "__main__":
    try:
        raw_input = sys.stdin.read().strip()
        data = json.loads(raw_input) if raw_input else {}
        results = rank_professionals(data)
        print(json.dumps(results, ensure_ascii=False))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
