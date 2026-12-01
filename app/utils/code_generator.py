from app.models.models import Partner
from app.models.models import Client
from app.models.models import CustomAccount


def _extract_code_number(code, prefixes):
    if not code:
        return None
    normalized = str(code).strip().upper()
    for prefix in prefixes:
        if not normalized.startswith(prefix):
            continue
        suffix = normalized[len(prefix) :]
        if not suffix.isdigit():
            continue
        return int(suffix)


def _next_code(db, model, prefix, width, legacy_prefixes=()):
    prefixes = (prefix, *legacy_prefixes)
    max_num = 0
    for (code,) in db.query(model.code).all():
        code_num = _extract_code_number(code, prefixes)
        if code_num is not None:
            max_num = max(max_num, code_num)
    return f"{prefix}{max_num + 1:0{width}d}"


def generate_partner_code(db):
    return _next_code(db, Partner, "PAT", 4, legacy_prefixes=("P",))


def generate_client_code(db):
    return _next_code(db, Client, "CLNT", 4, legacy_prefixes=("CCLNT",))


def generate_account_code(db):
    return _next_code(db, CustomAccount, "AACC", 4)
