"""Run with python -m tests.test_workflows. Uses only disposable synthetic data."""

import base64
import json
import os
import secrets
import socket
import tempfile
import threading
import time
import unittest
from datetime import date, timedelta
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen


class WorkflowTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import uvicorn

        cls.workspace = tempfile.TemporaryDirectory()
        root = Path(cls.workspace.name)
        os.environ.update(
            APP_ENV="test",
            JWT_SECRET=secrets.token_hex(40),
            DATA_DIR=str(root),
            DATABASE_URL="sqlite:///" + (root / "test.db").as_posix(),
            DATABASE_URL_SESSION_POOLER="",
        )
        from app.main import app
        from app.database.schema_maintenance import ensure_schema
        from app.database.session import SessionLocal
        from app.core.security import hash_password
        from app.models.models import Partner, User

        ensure_schema()
        cls.password = secrets.token_urlsafe(22)
        with SessionLocal.begin() as db:
            for index in (1, 2):
                partner = Partner(code=f"PAT000{index}", name=f"Test partner {index}")
                db.add(partner)
                db.flush()
                db.add(
                    User(
                        role="PARTNER",
                        partner_id=partner.id,
                        email=f"p{index}@example.test",
                        password_hash=hash_password(cls.password),
                    )
                )
            db.add(
                User(
                    role="ADMIN",
                    email="admin@example.test",
                    password_hash=hash_password(cls.password),
                )
            )
        configuration = uvicorn.Config(
            app, host="127.0.0.1", port=0, log_level="warning"
        )
        cls.listener = configuration.bind_socket()
        cls.host = "http://127.0.0.1:" + str(cls.listener.getsockname()[1])
        cls.server = uvicorn.Server(configuration)
        cls.thread = threading.Thread(
            target=cls.server.run, kwargs={"sockets": [cls.listener]}, daemon=True
        )
        cls.thread.start()
        for _ in range(100):
            if cls.server.started:
                break
            time.sleep(0.05)
        if not cls.server.started:
            raise RuntimeError("The test server did not start")

    @classmethod
    def tearDownClass(cls):
        cls.server.should_exit = True
        cls.thread.join(10)
        cls.listener.close()
        cls.workspace.cleanup()

    def call(self, path, token=None, data=None, *, status=200, form=False):
        headers = {"Authorization": "Bearer " + token} if token else {}
        body = None
        if data is not None:
            body = (urlencode(data) if form else json.dumps(data)).encode()
            headers["Content-Type"] = (
                "application/x-www-form-urlencoded" if form else "application/json"
            )
        request = Request(self.host + path, data=body, headers=headers)
        try:
            response = urlopen(request, timeout=10)
        except HTTPError as error:
            response = error
        with response:
            payload = response.read()
            self.assertEqual(response.status, status, payload[:160])
            if "application/json" in response.headers.get("content-type", ""):
                return json.loads(payload)
            return payload

    def login(self, username, password=None):
        return self.call(
            "/api/auth/login",
            data={"username": username, "password": password or self.password},
            form=True,
        )["access_token"]

    def test_intake_kyc_and_request_isolation(self):
        admin, partner, other = [
            self.login(email + "@example.test") for email in ("admin", "p1", "p2")
        ]
        blank = self.call("/api/clients/create", admin, {})
        from app.schemas.client import ClientCreateRequest

        all_null = dict.fromkeys(ClientCreateRequest.model_fields)
        another = self.call("/api/clients/create", admin, all_null)
        self.assertNotEqual(another["code"], blank["code"])
        self.assertIsNone(blank["login_username"])
        self.assertIsNone(blank["account_code"])
        self.assertIn(
            blank["client_id"],
            [i["client_id"] for i in self.call("/api/clients/pending-accounts", admin)],
        )
        terms = dict(
            partner_id=1,
            category="finance",
            principal_amount=1000,
            roi=0.2,
            start_date=date.today().isoformat(),
        )
        finish = f"/api/clients/{blank['client_id']}/pending-account"
        self.call(finish, other, terms, status=403)
        details = self.call(
            finish, admin, {"name": "New client", "phone": "9000000036"}
        )
        late_login = self.login(
            details["login_username"], details["temporary_password"]
        )
        self.assertEqual(self.call("/api/auth/me", late_login)["role"], "CLIENT")
        request_id = self.call(
            "/api/application-requests",
            late_login,
            {"request_type": "loan", "amount": 250},
        )["request_id"]
        review = f"/api/application-requests/{request_id}"
        self.call(review, partner, status=403)
        self.call(review + "/approve", admin, {}, status=409)
        activated = self.call(finish, admin, terms)
        self.assertTrue(activated["account_code"])
        self.assertEqual(self.call(review, partner)["request"]["id"], request_id)
        self.call(review, other, status=403)
        self.call(finish, admin, terms, status=404)
        self.call("/api/clients/create", admin, {"phone": "invalid"}, status=422)
        pdf = b"%PDF-1.4\n%%EOF\n"
        document = dict(
            file_name="test.pdf",
            content_type="application/pdf",
            size=len(pdf),
            data_url="data:application/pdf;base64," + base64.b64encode(pdf).decode(),
        )
        new = self.call(
            "/api/clients/create",
            partner,
            {**terms, "phone": "9000000001", "supporting_documents": [document]},
        )
        client = self.login(new["login_username"], new["temporary_password"])
        profile = f"/api/clients/{new['client_id']}/kyc"
        self.assertEqual(self.call(profile, client)["kyc_status"], "Submitted")
        self.call(profile, other, status=403)
        self.call(
            profile + "/status",
            admin,
            {"kyc_status": "Verified", "verified_by": "Reviewer"},
        )
        kyc = self.call(profile, client)
        self.assertEqual(kyc["kyc_status"], "Verified")
        url = kyc["documents"][0]["data_url"]
        self.call(url, status=401)
        self.call(url, other, status=403)
        self.assertEqual(self.call(url, client), pdf)
        for product in ("loan", "finance", "chitfund"):
            self.call(
                "/api/application-requests",
                client,
                {"request_type": product, "amount": 500},
            )
            items = self.call("/api/application-requests", partner)["requests"]
            item = max(items, key=lambda i: i["id"])
            self.assertEqual(item["cibil"]["score"], 650)
            self.assertIn(
                item["id"],
                [
                    r["id"]
                    for r in self.call("/api/application-requests", admin)["requests"]
                ],
            )
            self.assertNotIn(
                item["id"],
                [
                    r["id"]
                    for r in self.call("/api/application-requests", other)["requests"]
                ],
            )
            url = f"/api/application-requests/{item['id']}"
            self.call(url, other, status=403)
            if product == "loan":
                self.call(url + "/approve", admin, {})
                self.call(url + "/approve", admin, {}, status=400)
            else:
                self.call(url + "/reject", partner, {"reason": "Test review"})
        self.assertTrue(self.call("/api/notifications", client)["notifications"])
        self.assertEqual(self.call("/auth/me", admin)["role"], "ADMIN")

    def test_custom_installments_and_amount_editing(self):
        from app.database.session import SessionLocal
        from app.models.models import Partner
        from app.services.due_generation_service import generate_shipfund_dues

        admin = self.login("admin@example.test")
        start = (date.today().replace(day=1) - timedelta(days=35)).replace(day=1).isoformat()
        created = self.call(
            "/api/clients/create",
            admin,
            {
                "name": "Chit Client",
                "phone": "9000000099",
                "partner_id": 1,
                "category": "chitfund",
                "principal_amount": 50000,
                "roi": 0,
                "tenure_months": 10,
                "start_date": start,
            },
        )
        client_id = created["client_id"]
        profile = self.call(f"/api/reports/clients/{client_id}", admin)
        account_id = profile["account"]["account_id"]
        self.assertEqual(profile["account"]["tenure_months"], 10)
        self.assertEqual(float(profile["account"]["due_amount"]), 5000.0)
        self.assertEqual(float(profile["dues"][0]["due_amount"]), 5000.0)

        # Update installment / due amount from 5000 to 6000 and tenure from 10 to 12
        self.call(
            "/api/clients/edit",
            admin,
            {
                "client_id": client_id,
                "acc_id": account_id,
                "name": "Chit Client Updated",
                "phone": "9000000099",
                "principal_amount": 60000,
                "due_amount": 6000,
                "tenure_months": 12,
            },
        )
        updated = self.call(f"/api/reports/clients/{client_id}", admin)
        self.assertEqual(updated["client"]["client_name"], "Chit Client Updated")
        self.assertEqual(float(updated["account"]["principal_amount"]), 60000.0)
        self.assertEqual(float(updated["account"]["due_amount"]), 6000.0)
        self.assertEqual(updated["account"]["tenure_months"], 12)
        self.assertEqual(float(updated["dues"][0]["due_amount"]), 6000.0)

        # Verify partner outstanding balance adjusted by delta (+1000) and future dues use 6000
        with SessionLocal.begin() as db:
            partner = db.get(Partner, 1)
            self.assertGreaterEqual(float(partner.outstanding_balance or 0), 6000.0)
            res = generate_shipfund_dues(db)
            self.assertGreaterEqual(res["created_count"], 1)

        after_gen = self.call(f"/api/reports/clients/{client_id}", admin)
        self.assertTrue(len(after_gen["dues"]) >= 2)
        self.assertEqual(float(after_gen["dues"][-1]["due_amount"]), 6000.0)


if __name__ == "__main__":
    unittest.main()
