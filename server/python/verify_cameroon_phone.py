#!/usr/bin/env python3
"""
PAGE_237 — Cameroon Phone & Operator Validator (+237)
Compliant with ART (Agence de Régulation des Télécommunications) Cameroun specifications.
"""
import sys
import json
import re

def analyze_cameroon_phone(raw_phone: str):
    # Clean string
    cleaned = re.sub(r'[\s\-\(\)\.]', '', raw_phone)
    
    # Handle local 9-digit format or international +237 format
    if cleaned.startswith('+237'):
        national_number = cleaned[4:]
    elif cleaned.startswith('00237'):
        national_number = cleaned[5:]
    elif cleaned.startswith('237') and len(cleaned) == 12:
        national_number = cleaned[3:]
    else:
        national_number = cleaned

    if not national_number.isdigit() or len(national_number) != 9:
        return {
            "valid": False,
            "error": "Le numéro camerounais doit comporter 9 chiffres (ex: 699123456 ou 670123456).",
            "raw": raw_phone
        }

    prefix2 = national_number[:2]
    prefix3 = national_number[:3]
    
    operator = "Inconnu"
    momo_supported = False
    wallet_type = None

    # Mobile Operators in Cameroon (+237)
    # MTN Cameroon: 67x, 650-654, 680-683
    if prefix2 == '67' or (int(prefix3) >= 650 and int(prefix3) <= 654) or (int(prefix3) >= 680 and int(prefix3) <= 683):
        operator = "MTN Cameroon"
        momo_supported = True
        wallet_type = "MTN Mobile Money"
    # Orange Cameroun: 69x, 655-659
    elif prefix2 == '69' or (int(prefix3) >= 655 and int(prefix3) <= 659):
        operator = "Orange Cameroun"
        momo_supported = True
        wallet_type = "Orange Money"
    # Camtel (Nexttel / Camtel Mobile / Blue)
    elif prefix2 == '66':
        operator = "Nexttel Cameroun"
        momo_supported = False
        wallet_type = "Possa Nexttel"
    elif prefix2 == '62' or prefix2 == '22' or prefix2 == '23' or prefix2 == '24':
        operator = "Camtel (Blue / Fixe)"
        momo_supported = False
        wallet_type = "Blue Money"

    formatted_international = f"+237 {national_number[0]} {national_number[1:3]} {national_number[3:5]} {national_number[5:7]} {national_number[7:9]}"
    formatted_local = f"{national_number[0]} {national_number[1:3]} {national_number[3:5]} {national_number[5:7]} {national_number[7:9]}"

    return {
        "valid": True,
        "raw": raw_phone,
        "national_number": national_number,
        "formatted_international": formatted_international,
        "formatted_local": formatted_local,
        "operator": operator,
        "momo_supported": momo_supported,
        "wallet_type": wallet_type,
        "country": "Cameroun",
        "calling_code": "+237"
    }

if __name__ == "__main__":
    if len(sys.argv) > 1:
        phone_input = sys.argv[1]
    else:
        phone_input = sys.stdin.read().strip()
    
    result = analyze_cameroon_phone(phone_input)
    print(json.dumps(result, ensure_ascii=False))
