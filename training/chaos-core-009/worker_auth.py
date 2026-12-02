"""Per-launch message authentication for managed loopback workers."""
import hmac
import re

KEY_ENV = "CHAOS_LOCAL_WORKER_KEY"
NONCE = re.compile(r"[a-f0-9]{32}")
SIGNATURE = re.compile(r"[a-f0-9]{64}")


def check_key(key):
    if key is not None and (not isinstance(key, str) or not SIGNATURE.fullmatch(key)):
        raise ValueError("invalid managed worker key")


def sign(key, purpose, nonce, *fields):
    pieces = (purpose.encode(), nonce.encode(), *fields)
    message = b"".join(len(piece).to_bytes(4, "big")+piece for piece in pieces)
    return hmac.digest(bytes.fromhex(key), message, "sha256").hex()


def matches(value, expected):
    return isinstance(value, str) and bool(SIGNATURE.fullmatch(value)) and hmac.compare_digest(value, expected)
