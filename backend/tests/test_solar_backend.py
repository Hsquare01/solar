"""
End-to-end pytest suite for the Solar Referral backend.
Covers:
- Health check
- Auth: register / login / forgot-password / reset-password
- Payments: /upi (UPI deep-link + QR), /send-invoice-email crash check
- Regression: queries (submit alias, list), user (dashboard), referrals/my-stats
"""
import time
import uuid
import jwt
import pytest
import requests
from urllib.parse import urlparse, parse_qs


# ── Module-level test data ─────────────────────────────────────────────────────
ADMIN_EMAIL = "admin@solar.com"
ADMIN_PASSWORD = "admin123"

UNIQUE = uuid.uuid4().hex[:8]
TEST_USER = {
    "name": f"TEST User {UNIQUE}",
    "email": f"test_user_{UNIQUE}@example.com",
    "phone": f"99999{UNIQUE[:5]}",
    "password": "OrigPass123",
    "role": "user",
}
NEW_PASSWORD = "BrandNewPass456"


# =============================================================================
# Health
# =============================================================================
class TestHealth:
    def test_root_health(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/")
        assert r.status_code == 200, r.text
        data = r.json()
        assert "status" in data
        assert "Solar Referral API" in data["status"]


# =============================================================================
# Auth: register + login (regression)
# =============================================================================
class TestAuthRegisterLogin:
    def test_register_new_user(self, api_client, base_url):
        r = api_client.post(f"{base_url}/api/auth/register", json=TEST_USER)
        assert r.status_code == 201, r.text
        d = r.json()
        assert "token" in d and isinstance(d["token"], str) and len(d["token"]) > 10
        assert d["user"]["email"] == TEST_USER["email"]
        assert d["user"]["name"] == TEST_USER["name"]
        assert d["user"]["referralCode"]
        # save id for later tests
        pytest.test_user_id = d["user"]["id"]
        pytest.test_user_token = d["token"]

    def test_register_duplicate_returns_400(self, api_client, base_url):
        r = api_client.post(f"{base_url}/api/auth/register", json=TEST_USER)
        assert r.status_code == 400
        assert "already registered" in r.json().get("message", "").lower()

    def test_register_short_password_400(self, api_client, base_url):
        bad = {**TEST_USER, "email": f"short_{UNIQUE}@x.com", "password": "123"}
        r = api_client.post(f"{base_url}/api/auth/register", json=bad)
        assert r.status_code == 400
        assert "6 characters" in r.json().get("message", "")

    def test_login_admin_success(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
        )
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["user"]["email"] == ADMIN_EMAIL
        assert d["user"]["role"] == "admin"
        pytest.admin_token = d["token"]

    def test_login_wrong_password_400(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": "wrongpass"},
        )
        assert r.status_code == 400
        assert "Invalid" in r.json().get("message", "")


# =============================================================================
# Auth: forgot-password (no email enumeration)
# =============================================================================
class TestForgotPassword:
    GENERIC_MSG = "If an account with that email exists"

    def test_forgot_password_existing_user(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/auth/forgot-password",
            json={"email": TEST_USER["email"]},
        )
        assert r.status_code == 200, r.text
        assert self.GENERIC_MSG in r.json().get("message", "")

    def test_forgot_password_nonexistent_user_same_response(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/auth/forgot-password",
            json={"email": f"definitely_not_a_user_{uuid.uuid4().hex}@nope.com"},
        )
        # Must return same generic 200 — NO email enumeration
        assert r.status_code == 200, r.text
        assert self.GENERIC_MSG in r.json().get("message", "")

    def test_forgot_password_missing_email_400(self, api_client, base_url):
        r = api_client.post(f"{base_url}/api/auth/forgot-password", json={})
        assert r.status_code == 400
        assert "Email is required" in r.json().get("message", "")


# =============================================================================
# Auth: reset-password (mint JWT directly with JWT_SECRET)
# =============================================================================
class TestResetPassword:
    def _mint_reset_token(self, user_id, jwt_secret, expires_in=3600, purpose="password_reset"):
        payload = {
            "id": str(user_id),
            "purpose": purpose,
            "iat": int(time.time()),
            "exp": int(time.time()) + expires_in,
        }
        return jwt.encode(payload, jwt_secret, algorithm="HS256")

    def test_reset_missing_fields_400(self, api_client, base_url):
        r = api_client.post(f"{base_url}/api/auth/reset-password", json={})
        assert r.status_code == 400
        assert "required" in r.json().get("message", "").lower()

    def test_reset_short_password_400(self, api_client, base_url, jwt_secret):
        token = self._mint_reset_token(getattr(pytest, "test_user_id", "x"), jwt_secret)
        r = api_client.post(
            f"{base_url}/api/auth/reset-password",
            json={"token": token, "password": "abc"},
        )
        assert r.status_code == 400
        assert "6 characters" in r.json().get("message", "")

    def test_reset_invalid_token_400(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/auth/reset-password",
            json={"token": "not.a.real.jwt", "password": "longenough"},
        )
        assert r.status_code == 400
        assert "invalid" in r.json().get("message", "").lower()

    def test_reset_wrong_purpose_400(self, api_client, base_url, jwt_secret):
        token = self._mint_reset_token(
            getattr(pytest, "test_user_id", "x"), jwt_secret, purpose="login"
        )
        r = api_client.post(
            f"{base_url}/api/auth/reset-password",
            json={"token": token, "password": "longenough"},
        )
        assert r.status_code == 400
        msg = r.json().get("message", "")
        assert "Invalid reset token" in msg or "invalid" in msg.lower()

    def test_reset_expired_token_400(self, api_client, base_url, jwt_secret):
        # negative expiry → already expired
        token = self._mint_reset_token(
            getattr(pytest, "test_user_id", "x"), jwt_secret, expires_in=-10
        )
        r = api_client.post(
            f"{base_url}/api/auth/reset-password",
            json={"token": token, "password": "longenough"},
        )
        assert r.status_code == 400
        assert "expired" in r.json().get("message", "").lower() or "invalid" in r.json().get("message", "").lower()

    def test_reset_password_e2e_flow(self, api_client, base_url, jwt_secret):
        """Full happy-path: mint token → reset → login w/ new pw works, old pw fails."""
        assert hasattr(pytest, "test_user_id"), "register test must run first"
        token = self._mint_reset_token(pytest.test_user_id, jwt_secret)

        # Reset
        r = api_client.post(
            f"{base_url}/api/auth/reset-password",
            json={"token": token, "password": NEW_PASSWORD},
        )
        assert r.status_code == 200, r.text
        assert "Password updated successfully" in r.json().get("message", "")

        # New password works
        r2 = api_client.post(
            f"{base_url}/api/auth/login",
            json={"email": TEST_USER["email"], "password": NEW_PASSWORD},
        )
        assert r2.status_code == 200, r2.text
        assert r2.json()["user"]["email"] == TEST_USER["email"]
        pytest.test_user_token = r2.json()["token"]

        # Old password rejected
        r3 = api_client.post(
            f"{base_url}/api/auth/login",
            json={"email": TEST_USER["email"], "password": TEST_USER["password"]},
        )
        assert r3.status_code == 400
        assert "Invalid" in r3.json().get("message", "")


# =============================================================================
# Payments: /upi
# =============================================================================
class TestPaymentsUPI:
    def test_upi_basic_success(self, api_client, base_url):
        body = {"amount": 1234.5, "invoiceNo": "INV-001", "customerName": "Test Customer"}
        r = api_client.post(f"{base_url}/api/payments/upi", json=body)
        assert r.status_code == 200, r.text
        d = r.json()

        # Response shape
        assert "upiUri" in d and "qrDataUrl" in d
        assert "payeeId" in d and "payeeName" in d and "amount" in d
        assert d["amount"] == 1234.5
        assert d["payeeId"] == "ratandeeptraders1@okicici"
        assert d["payeeName"] == "Ratandeep Traders"

        # UPI URI format
        upi = d["upiUri"]
        assert upi.startswith("upi://pay?")
        parsed = urlparse(upi)
        # query string parsing
        qs = parse_qs(parsed.query)
        assert qs["pa"][0] == "ratandeeptraders1@okicici"
        assert qs["pn"][0] == "Ratandeep Traders"
        assert qs["am"][0] == "1234.50"  # amount.toFixed(2)
        assert qs["cu"][0] == "INR"
        assert "Invoice" in qs["tn"][0]
        assert "INV-001" in qs["tn"][0]

        # QR data URL
        assert d["qrDataUrl"].startswith("data:image/png;base64,")
        assert len(d["qrDataUrl"]) > 200  # non-trivial payload

    def test_upi_amount_to_fixed_2(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/payments/upi",
            json={"amount": 100, "invoiceNo": "INV-002", "customerName": "X"},
        )
        assert r.status_code == 200
        qs = parse_qs(urlparse(r.json()["upiUri"]).query)
        assert qs["am"][0] == "100.00"

    def test_upi_zero_amount_rejected(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/payments/upi",
            json={"amount": 0, "invoiceNo": "INV-003", "customerName": "X"},
        )
        assert r.status_code == 400
        assert "positive" in r.json().get("error", "").lower()

    def test_upi_negative_amount_rejected(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/payments/upi",
            json={"amount": -5, "invoiceNo": "INV-004", "customerName": "X"},
        )
        assert r.status_code == 400
        assert "positive" in r.json().get("error", "").lower()

    def test_upi_missing_amount_rejected(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/payments/upi",
            json={"invoiceNo": "INV-005"},
        )
        assert r.status_code == 400


# =============================================================================
# Payments: send-invoice-email — must NOT crash; should fail gracefully
# =============================================================================
class TestSendInvoiceEmail:
    def test_missing_required_fields_400(self, api_client, base_url):
        r = api_client.post(f"{base_url}/api/payments/send-invoice-email", json={})
        assert r.status_code == 400
        assert "Missing required fields" in r.json().get("error", "")

    def test_send_invoice_email_does_not_crash(self, api_client, base_url):
        """We don't verify delivery; we only verify the endpoint responds (no 5xx
        connection-reset). Gmail SMTP may legitimately succeed or fail."""
        # tiny dummy 1-pixel PDF base64 (just a placeholder)
        dummy_pdf_b64 = "JVBERi0xLjEKJcKlwrHDqwoxIDAgb2JqCjw8IC9UeXBlIC9DYXRhbG9nID4+CmVuZG9iagp0cmFpbGVyCjw8IC9Sb290IDEgMCBSID4+CiUlRU9G"
        body = {
            "to": "test_recipient@example.com",
            "customerName": "Test",
            "invoiceNo": "INV-999",
            "amount": 1000,
            "gstRate": 8.9,
            "note": "test",
            "pdfBase64": dummy_pdf_b64,
        }
        try:
            r = api_client.post(
                f"{base_url}/api/payments/send-invoice-email",
                json=body,
                timeout=60,
            )
        except requests.exceptions.RequestException as e:
            pytest.fail(f"send-invoice-email caused connection-level failure: {e}")
        # Acceptable: 200 (sent) or 500 (Gmail blocked) — must NOT be a crash
        assert r.status_code in (200, 500), f"unexpected status {r.status_code}: {r.text}"


# =============================================================================
# Regression: queries / user / referrals
# =============================================================================
class TestRegressionQueries:
    def test_query_submit_alias(self, api_client, base_url):
        body = {
            "name": f"TEST Q {UNIQUE}",
            "email": f"q_{UNIQUE}@x.com",
            "phone": "9999999999",
            "city": "Patiala",
            "message": "Need solar quote",
        }
        r = api_client.post(f"{base_url}/api/queries/submit", json=body)
        # accept 200/201 (controller behaviour)
        assert r.status_code in (200, 201), r.text

    def test_query_list_returns_array(self, api_client, base_url):
        # GET /api/queries — currently un-protected per route file
        r = api_client.get(f"{base_url}/api/queries")
        assert r.status_code in (200, 401), r.text
        if r.status_code == 200:
            data = r.json()
            assert isinstance(data, list) or isinstance(data, dict)


class TestRegressionUserReferrals:
    def _admin_headers(self):
        token = getattr(pytest, "admin_token", None)
        if not token:
            pytest.skip("admin_token not set — login test must run first")
        return {"Authorization": f"Bearer {token}"}

    def test_user_dashboard_requires_auth(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/user/dashboard")
        assert r.status_code in (401, 403), r.text

    def test_user_dashboard_with_admin_token(self, api_client, base_url):
        h = self._admin_headers()
        r = api_client.get(f"{base_url}/api/user/dashboard", headers=h)
        assert r.status_code == 200, r.text

    def test_referrals_my_stats(self, api_client, base_url):
        h = self._admin_headers()
        r = api_client.get(f"{base_url}/api/referrals/my-stats", headers=h)
        assert r.status_code == 200, r.text
        # The endpoint should return some object
        d = r.json()
        assert isinstance(d, dict) or isinstance(d, list)

    def test_referrals_my_stats_unauth(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/referrals/my-stats")
        assert r.status_code in (401, 403)


# =============================================================================
# Cleanup: restore admin password if it was changed (we did NOT touch admin pw)
# Our reset flow only touches TEST_USER (test_user_<uniq>@example.com).
# =============================================================================
def test_zz_admin_login_still_works(api_client, base_url):
    """Final guard — ensure we did not break the seeded admin account."""
    r = api_client.post(
        f"{base_url}/api/auth/login",
        json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
    )
    assert r.status_code == 200, "Seeded admin login broken!"
