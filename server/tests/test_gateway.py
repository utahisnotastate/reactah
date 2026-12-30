from __future__ import annotations

from fastapi.testclient import TestClient

from server.reactah_gateway import BEARER_SECRET, app

client = TestClient(app)
AUTH_HEADERS = {
    "Authorization": f"Bearer {BEARER_SECRET}",
    "Origin": "http://127.0.0.1:5173",
    "Mcp-Method": "tools/call",
}


def test_health_endpoint() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["framework"] == "reactah"
    assert body["cloudRequired"] is False


def test_mcp_stateless_405_guard() -> None:
    assert client.get("/mcp").status_code == 405
    assert client.delete("/mcp").status_code == 405


def test_origin_and_auth_firewall() -> None:
    bad_origin = client.post(
        "/mcp",
        headers={"Origin": "https://evil.example", "Authorization": f"Bearer {BEARER_SECRET}"},
        json={"jsonrpc": "2.0", "id": 1, "method": "server/discover"},
    )
    assert bad_origin.status_code == 403

    bad_auth = client.post(
        "/mcp",
        headers={"Origin": "http://127.0.0.1:5173", "Authorization": "Bearer wrong-token"},
        json={"jsonrpc": "2.0", "id": 1, "method": "server/discover"},
    )
    assert bad_auth.status_code == 401


def test_header_parity_and_mrtr_flow() -> None:
    mismatch = client.post(
        "/mcp",
        headers={**AUTH_HEADERS, "Mcp-Method": "tools/list"},
        json={"jsonrpc": "2.0", "id": 2, "method": "server/discover"},
    )
    assert mismatch.status_code == 400
    assert mismatch.json()["error"]["code"] == -32020

    # Step 1: MRTR input_required
    r1 = client.post(
        "/mcp",
        headers={**AUTH_HEADERS, "Mcp-Name": "form_autofill"},
        json={
            "jsonrpc": "2.0",
            "id": 3,
            "method": "tools/call",
            "params": {
                "name": "form_autofill",
                "_meta": {"spoof": True},
                "arguments": {"raw_text": "Reactah v1.0 launch", "target_fields": ["projectName"]},
            },
        },
    )
    assert r1.status_code == 200
    res1 = r1.json()["result"]
    assert res1["resultType"] == "input_required"
    req_id = res1["requestId"]

    # Step 2: Confirm nonce
    r2 = client.post(
        "/mcp",
        headers={**AUTH_HEADERS, "Mcp-Name": "form_autofill"},
        json={
            "jsonrpc": "2.0",
            "id": 4,
            "method": "tools/call",
            "params": {
                "name": "form_autofill",
                "arguments": {
                    "raw_text": "Reactah v1.0 launch",
                    "target_fields": ["projectName"],
                    "inputResponses": [{"requestId": req_id, "value": "CONFIRM"}],
                },
            },
        },
    )
    assert r2.status_code == 200
    res2 = r2.json()["result"]
    assert res2["resultType"] == "completed"
    assert res2["handle_id"].startswith("rh_")

    # Step 3: Replay must fail
    r3 = client.post(
        "/mcp",
        headers={**AUTH_HEADERS, "Mcp-Name": "form_autofill"},
        json={
            "jsonrpc": "2.0",
            "id": 5,
            "method": "tools/call",
            "params": {
                "name": "form_autofill",
                "arguments": {
                    "raw_text": "Reactah v1.0 launch",
                    "target_fields": ["projectName"],
                    "inputResponses": [{"requestId": req_id, "value": "CONFIRM"}],
                },
            },
        },
    )
    assert r3.status_code == 400
