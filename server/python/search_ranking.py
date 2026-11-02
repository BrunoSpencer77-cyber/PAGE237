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

def normalize_text(text: str) -> str:
    if not text:
        return ""
    text = text.lower()
    # Simple accent normalization
    text = re.sub(r'[éèêë]', 'e', text)
    text = re.sub(r'[àâä]', 'a', text)
    text = re.sub(r'[îï]', 'i', text)
    text = re.sub(r'[ôö]', 'o', text)
    text = re.sub(r'[ùûü]', 'u', text)
    text = re.sub(r'[ç]', 'c', text)
    return text

def score_professional(pro: dict, query_terms: list, city_filter: str, category_filter: str) -> float:
    score = 0.0
    
    name = normalize_text(pro.get("name", ""))
    desc = normalize_text(pro.get("description", ""))
    cat = normalize_text(pro.get("category", ""))
    city = normalize_text(pro.get("city", ""))
    neighborhood = normalize_text(pro.get("neighborhood", ""))
    services_text = " ".join([normalize_text(s.get("title", "")) + " " + normalize_text(s.get("description", "")) for s in pro.get("services", [])])

    # 1. Category exact match
    if category_filter:
        norm_cat_filter = normalize_text(category_filter)
        if norm_cat_filter in cat:
            score += 40.0
        else:
            # If category filter doesn't match at all, filter out or heavily penalize
            return -1.0

    # 2. City filter match
    if city_filter and city_filter != "all":
        norm_city_filter = normalize_text(city_filter)
        if norm_city_filter in city:
            score += 35.0
        else:
            return -1.0

    # 3. Query term matching (e.g. Telephone, Voiture, Chambre, Clinique, Restaurant)
    if query_terms:
        has_match = False
        for term in query_terms:
            if not term:
                continue
            term_hit = False
            if term in name:
                score += 100.0
                term_hit = True
            if term in cat:
                score += 80.0
                term_hit = True
            if term in services_text:
                score += 70.0
                term_hit = True
            if term in neighborhood:
                score += 40.0
                term_hit = True
            if term in desc:
                score += 30.0
                term_hit = True

            if term_hit:
                has_match = True

        # If user searched specific terms but this business offers none of them, exclude it
        if not has_match:
            return -1.0

    # 4. Active Subscription Plan Tier Priority (Strict requirement: Élite 10 000 FCFA first, then Pro 5 000 FCFA, then Standard 3 000 FCFA)
    plan = pro.get("planTier", "free")
    if plan in ["plan_10000", "pro_annual"]:
        score += 1000.0  # Top tier: 10 000 FCFA/mois
    elif plan in ["plan_5000", "pro_quarterly"]:
        score += 500.0   # Mid tier: 5 000 FCFA/mois
    elif plan in ["plan_3000", "pro_monthly"]:
        score += 200.0   # Base tier: 3 000 FCFA/mois

    # 5. Verified badge priority (+2500 FCFA certification anti-fraude)
    if pro.get("verificationStatus") == "APPROVED" or pro.get("isVerified"):
        score += 150.0   # Verified vendors boosted in search priority

    # 6. Video presence boost (30-90s authentic vendor video like Alibaba)
    if pro.get("videoUrl"):
        score += 25.0

    # 7. Rating and reviews weight
    rating = pro.get("rating", 0)
    review_count = pro.get("reviewCount", 0)
    score += (rating * 2.0) + min(review_count * 0.5, 15.0)

    if pro.get("isSponsored"):
        score += 50.0

    return max(0.0, score)

def rank_professionals(payload: dict) -> list:
    query = payload.get("query", "")
    city_filter = payload.get("city", "")
    category_filter = payload.get("category", "")
    pros = payload.get("professionals", [])
    sort_by = payload.get("sortBy", "relevance")

    query_norm = normalize_text(query)
    query_terms = [t for t in query_norm.split() if len(t) > 1]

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
        scored_pros.sort(key=lambda x: x.get("name", "").lower())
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
