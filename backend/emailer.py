import os
import re
import ipaddress
import logging
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlparse

import httpx

logger = logging.getLogger(__name__)

EMAIL_BASE_URL = "https://integrations.emergentagent.com"
EMAIL_KEY = os.environ["EMERGENT_EMAIL_KEY"]
EMAIL_FROM_NAME = os.environ["EMAIL_FROM_NAME"]
EMAIL_REPLY_TO = os.environ.get("EMAIL_REPLY_TO")

_SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly")
_CRED_ASK = ("reply with your password", "reply with the code", "send your password", "cvv",
             "send us your password", "enter your password below", "confirm your card number",
             "your full card number", "seed phrase", "recovery phrase", "verify your card",
             "social security number", "confirm your bank details")
_HOSTISH = re.compile(r"\b(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})", re.I)


def _host_ok(host: str) -> bool:
    if not host or "xn--" in host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    return not any(host == s or host.endswith("." + s) for s in _SHORTENERS)


def _same_site(shown: str, real: str) -> bool:
    return shown == real or real.endswith("." + shown) or shown.endswith("." + real)


class _EmailScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.urls, self.anchors = set(), [], []
        self._href, self._text = None, []

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag.lower())
        self.urls += [v for k, v in attrs if k.lower() in ("href", "src") and v]
        if tag.lower() == "a":
            self._href = dict((k.lower(), v) for k, v in attrs).get("href")
            self._text = []

    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._href is not None:
            self.anchors.append((self._href, "".join(self._text)))
            self._href, self._text = None, []


def _assert_safe_email(subject: str, html: str) -> None:
    scan = _EmailScan()
    scan.feed(html)
    if scan.tags & {"form", "input", "textarea", "select"}:
        raise ValueError("No forms or input fields in email (G2)")
    body = f"{subject}\n{html}".lower()
    for p in _CRED_ASK:
        if p in body:
            raise ValueError(f"Email asks the recipient for credentials: {p!r} (G2)")
    for url in scan.urls:
        low = url.strip().lower()
        if low.startswith(("mailto:", "tel:", "cid:", "#")):
            continue
        if not low.startswith("https://"):
            raise ValueError(f"Email links/assets must be absolute https: {url!r} (G3)")
        host = urlparse(low).hostname or ""
        if not _host_ok(host) or urlparse(low).username is not None:
            raise ValueError(f"Shortened, numeric-host or credential-bearing URL: {url!r} (G3)")
    for href, text in scan.anchors:
        real = urlparse(href.strip().lower()).hostname or ""
        if not real:
            continue
        for m in _HOSTISH.finditer(text):
            if not _same_site(m.group(1).lower(), real):
                raise ValueError(f"Anchor text {m.group(1)!r} ≠ real link host {real!r} (G3)")


async def send_email(*, to: str, subject: str, html: str) -> str | None:
    _assert_safe_email(subject, html)
    payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if EMAIL_REPLY_TO:
        payload["contact_email"] = EMAIL_REPLY_TO
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(f"{EMAIL_BASE_URL}/api/v1/email/send",
                                     headers={"X-Email-Key": EMAIL_KEY}, json=payload)
        resp.raise_for_status()
        return resp.json().get("id")
    except httpx.HTTPStatusError as e:
        try:
            body = e.response.json()
        except ValueError:
            body = {}
        if body.get("code") in ("insufficient_credits", "integration_disabled", "daily_limit_reached"):
            logger.warning("Email paused: %s (%s): %s", body.get("code"), e.response.status_code, body.get("message", ""))
        else:
            logger.error("Email send failed: %s %s", e.response.status_code, e.response.text)
    except Exception as e:
        logger.error("Email send error: %s", e)
    return None


async def send_hello_email(*, to: str, recipient_name: str, sender_name: str, app_url: str) -> str | None:
    subject = f"{sender_name} said hi on {EMAIL_FROM_NAME}"
    link = escape(app_url.rstrip("/") + "/inbox")
    html = (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F9F6F0">'
        '<tr><td style="padding:32px 16px"><table role="presentation" width="100%" style="max-width:480px;margin:0 auto;'
        'background:#ffffff;border:2px solid #1E1E24;border-radius:16px">'
        '<tr><td style="padding:28px;font-family:Arial,Helvetica,sans-serif;color:#1E1E24">'
        f'<p style="font-size:22px;font-weight:bold;margin:0 0 12px">&#10035; {escape(EMAIL_FROM_NAME)}</p>'
        f'<p style="font-size:16px;line-height:1.5;margin:0 0 12px">Hi {escape(recipient_name)},</p>'
        f'<p style="font-size:16px;line-height:1.5;margin:0 0 20px"><strong>{escape(sender_name)}</strong> matched with you '
        'and sent a hello. Open the app to read it and accept or decline.</p>'
        f'<a href="{link}" style="display:inline-block;background:#FF5A5F;color:#ffffff;text-decoration:none;'
        'font-weight:bold;padding:12px 20px;border-radius:999px;border:2px solid #1E1E24">Open peer-ly beloved</a>'
        f'<p style="font-size:12px;color:#5C5C66;margin:24px 0 0">Sent by {escape(EMAIL_FROM_NAME)}, the just-for-fun '
        'coworker quiz. We never ask for your password by email.</p>'
        '</td></tr></table></td></tr></table>'
    )
    return await send_email(to=to, subject=subject, html=html)



async def send_match_email(*, to: str, name: str, match_email: str, match_phone: str | None, app_url: str) -> str | None:
    subject = f"You made a connection on {EMAIL_FROM_NAME}"
    inbox = escape(app_url.rstrip("/") + "/inbox")
    address = escape(match_email)
    phone = escape(match_phone) if match_phone else None
    phone_line = f'<p>Phone: <a href="tel:{phone}">{phone}</a></p>' if phone else ""
    html = (
        '<div style="font:16px/1.5 Arial,sans-serif;color:#1E1E24;max-width:480px;margin:24px auto;padding:16px">'
        f"<h1>You and {escape(name)} are connected!</h1>"
        f'<p>Work email: <a href="mailto:{address}">{address}</a></p>'
        f"{phone_line}"
        f'<p><a href="{inbox}">Open your Peer-ly Beloved inbox</a></p></div>'
    )
    return await send_email(to=to, subject=subject, html=html)
