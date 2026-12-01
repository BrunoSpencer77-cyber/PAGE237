"""Local frontend hosting and adapters for PAGE237's existing Python scripts."""
import json
import mimetypes
import subprocess
import sys
from pathlib import Path

from django.http import FileResponse, Http404, HttpResponse, JsonResponse
from django.views.decorators.http import require_GET, require_POST


BASE_DIR = Path(__file__).resolve().parent.parent
DIST_DIR = BASE_DIR / "dist"
PYTHON_DIR = BASE_DIR / "server" / "python"


def _json_body(request):
    try:
        return json.loads(request.body or b"{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None


def _run_script(script_name, payload, *, raw_text=False):
    script = PYTHON_DIR / script_name
    if not script.is_file():
        return JsonResponse({"error": "Service Python introuvable."}, status=500)

    input_text = str(payload) if raw_text else json.dumps(payload, ensure_ascii=False)
    try:
        result = subprocess.run(
            [sys.executable, str(script)],
            input=input_text,
            text=True,
            capture_output=True,
            check=True,
            timeout=15,
            cwd=BASE_DIR,
        )
        parsed = json.loads(result.stdout)
        return JsonResponse(parsed, safe=isinstance(parsed, dict))
    except subprocess.TimeoutExpired:
        return JsonResponse({"error": "Le service Python a dépassé le délai autorisé."}, status=504)
    except (subprocess.CalledProcessError, json.JSONDecodeError):
        return JsonResponse({"error": "Le service Python n'a pas pu traiter la demande."}, status=500)


@require_GET
def health(_request):
    return JsonResponse({
        "status": "ok",
        "service": "PAGE_237 Django local",
        "pythonRuntime": sys.version.split()[0],
        "country": "Cameroun (+237)",
        "currency": "XAF",
    })


@require_POST
def verify_phone(request):
    payload = _json_body(request)
    if not isinstance(payload, dict) or not payload.get("phone"):
        return JsonResponse({"valid": False, "error": "Numéro de téléphone requis."}, status=400)
    return _run_script("verify_cameroon_phone.py", payload["phone"], raw_text=True)


@require_POST
def anti_fraud(request):
    payload = _json_body(request)
    if not isinstance(payload, dict):
        return JsonResponse({"error": "Corps JSON invalide."}, status=400)
    payload["user_agent"] = request.headers.get("User-Agent", payload.get("user_agent", ""))
    return _run_script("fraud_detector.py", payload)


@require_POST
def search_rank(request):
    payload = _json_body(request)
    if not isinstance(payload, dict):
        return JsonResponse({"error": "Corps JSON invalide."}, status=400)
    return _run_script("search_ranking.py", payload)


@require_POST
def analytics(request):
    payload = _json_body(request)
    if not isinstance(payload, dict):
        return JsonResponse({"error": "Corps JSON invalide."}, status=400)
    return _run_script("analytics_engine.py", payload)


@require_POST
def momo_unavailable(_request):
    return JsonResponse({
        "success": False,
        "status": "UNAVAILABLE",
        "error": "Paiement Mobile Money temporairement indisponible. Aucun montant ne sera débité.",
    }, status=503)


@require_GET
def frontend(request, path=""):
    """Serve built assets and let React handle client-side routes."""
    root = DIST_DIR.resolve()
    if path:
        candidate = (root / path).resolve()
        try:
            candidate.relative_to(root)
        except ValueError as exc:
            raise Http404 from exc
        if candidate.is_file():
            content_type, _ = mimetypes.guess_type(candidate.name)
            return FileResponse(candidate.open("rb"), content_type=content_type or "application/octet-stream")

    index_file = root / "index.html"
    if not index_file.is_file():
        return HttpResponse(
            "Le build du frontend est introuvable. Lancez `npm run build` puis redémarrez Django.",
            status=503,
            content_type="text/plain; charset=utf-8",
        )
    return FileResponse(index_file.open("rb"), content_type="text/html; charset=utf-8")
