import base64
import json
import os
import urllib.parse
import urllib.request


def _normalize_phone(phone: str) -> str:
    """Keep only digits for provider compatibility."""
    return "".join((ch for ch in phone or "" if ch.isdigit()))


def _as_e164(phone: str, default_country_code: str = "+91") -> str:
    if not phone:
        return ""
    phone = phone.strip()
    if phone.startswith("+"):
        return phone
    normalized = _normalize_phone(phone)
    if not normalized:
        return ""
    if normalized.startswith("0"):
        normalized = normalized.lstrip("0")
    return f"{default_country_code}{normalized}"


def _send_twilio_sms(to: str, message: str) -> bool:
    account_sid = os.getenv("TWILIO_ACCOUNT_SID", "")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN", "")
    from_number = os.getenv("TWILIO_FROM_NUMBER", "")
    default_cc = os.getenv("SMS_DEFAULT_COUNTRY_CODE", "+1")
    if not account_sid or not auth_token or (not from_number):
        raise RuntimeError(
            "TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER must be set"
        )
    to_e164 = _as_e164(to, default_country_code=default_cc)
    from_e164 = _as_e164(from_number, default_country_code=default_cc)
    if not to_e164 or not from_e164:
        raise ValueError("Invalid phone number format for SMS")
    data = urllib.parse.urlencode(
        {"To": to_e164, "From": from_e164, "Body": message}
    ).encode("utf-8")
    url = f"https://api.twilio.com/2010-04-01/Accounts/{account_sid}/Messages.json"
    request = urllib.request.Request(url=url, data=data, method="POST")
    basic = f"{account_sid}:{auth_token}".encode("utf-8")
    auth = base64.b64encode(basic).decode("ascii")
    request.add_header("Authorization", f"Basic {auth}")
    request.add_header("Content-Type", "application/x-www-form-urlencoded")
    with urllib.request.urlopen(request, timeout=20) as response:
        body = response.read().decode("utf-8")
        payload = json.loads(body)
        return bool(payload.get("sid"))


def _send_mock_sms(to: str, message: str) -> bool:
    normalized_to = _normalize_phone(to)
    if not normalized_to:
        return False
    # Simulation acknowledges delivery without recording personal details or credentials.
    return True


def send_sms(to: str, message: str) -> bool:
    """
    SMS sender.
    Set SMS_PROVIDER=TWILIO for actual SMS sending.
    Set SMS_PROVIDER=MOCK for console-only output.
    """
    provider = os.getenv("SMS_PROVIDER", "TWILIO").upper()
    if provider == "MOCK":
        return _send_mock_sms(to=to, message=message)
    if provider == "TWILIO":
        return _send_twilio_sms(to=to, message=message)
    raise RuntimeError(f"Unsupported SMS_PROVIDER: {provider}")


def build_client_credentials_message(username: str, password: str) -> str:
    return f"Finance App Login Details\nUsername: {username}\nPassword: {password}\nPlease update your password after first login."


def send_client_credentials_sms(to: str, username: str, password: str) -> bool:
    message = build_client_credentials_message(username=username, password=password)
    return send_sms(to=to, message=message)
