import base64
import json
import os
import uuid
from datetime import datetime, timezone

import boto3
from botocore.config import Config

REGION = os.getenv("AWS_REGION", "ap-southeast-2")
BUCKET_NAME = os.getenv("BUCKET_NAME", "icici-kyc-audit-ankit-2026")
TABLE_NAME = os.getenv("TABLE_NAME", "KYC_Audit_Jobs")
UPLOAD_PREFIX = os.getenv("UPLOAD_PREFIX", "videos/")
REPORT_PREFIX = os.getenv("REPORT_PREFIX", "reports/")

s3 = boto3.client(
    "s3",
    region_name=REGION,
    config=Config(signature_version="s3v4", s3={"addressing_style": "virtual"}),
)
ddb = boto3.resource("dynamodb", region_name=REGION)
TABLE = ddb.Table(TABLE_NAME)


def _response(status_code: int, payload: dict) -> dict:
    return {
        "statusCode": status_code,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(payload),
    }


def _parse_body(event: dict) -> dict:
    raw_body = event.get("body")
    if not raw_body:
        return {}
    if event.get("isBase64Encoded"):
        raw_body = base64.b64decode(raw_body).decode("utf-8")
    try:
        return json.loads(raw_body)
    except json.JSONDecodeError:
        return {}


def lambda_handler(event, context):
    # Support both Lambda Function URL (v2) and API Gateway proxy (v1) events
    http_ctx = event.get("requestContext", {}).get("http", {})
    method = (http_ctx.get("method") or event.get("httpMethod") or "").upper()
    raw_path = event.get("rawPath") or event.get("path") or "/"
    path = raw_path.rstrip("/") or "/"

    if method == "OPTIONS":
        return {"statusCode": 200, "body": ""}
    if method == "POST" and path == "/upload-url":
        return create_upload_url(event)
    if method == "GET" and path == "/status":
        return get_status(event)
    return _response(404, {"message": f"Not found: {method} {path}"})


def create_upload_url(event: dict) -> dict:
    body = _parse_body(event)
    raw_filename = body.get("filename") or "video.mp4"
    filename = os.path.basename(str(raw_filename)).strip() or "video.mp4"

    job_id = str(uuid.uuid4())
    key = f"{UPLOAD_PREFIX}{job_id}/{filename}"
    now_iso = datetime.now(timezone.utc).isoformat()

    upload_url = s3.generate_presigned_url(
        ClientMethod="put_object",
        Params={"Bucket": BUCKET_NAME, "Key": key},
        ExpiresIn=600,
        HttpMethod="PUT",
    )

    TABLE.put_item(
        Item={
            "job_id": job_id,
            "status": "PENDING_UPLOAD",
            "filename": filename,
            "s3_key": key,
            "created_at": now_iso,
            "updated_at": now_iso,
        }
    )

    return _response(
        200,
        {
            "job_id": job_id,
            "upload_url": upload_url,
            "s3_key": key,
            "expires_in": 600,
        },
    )


def get_status(event: dict) -> dict:
    params = event.get("queryStringParameters") or {}
    job_id = params.get("job_id")
    if not job_id:
        return _response(400, {"message": "job_id query parameter is required"})

    response = TABLE.get_item(Key={"job_id": job_id})
    item = response.get("Item")
    if not item:
        return _response(404, {"message": "Job not found"})

    status = item.get("status", "UNKNOWN")
    result = {
        "job_id": job_id,
        "status": status,
        "created_at": item.get("created_at"),
        "updated_at": item.get("updated_at"),
    }

    if item.get("error"):
        result["error"] = item["error"]

    if status == "COMPLETED":
        report_key = item.get("report_s3_key") or f"{REPORT_PREFIX}{job_id}/audit_result.json"
        result["report_url"] = s3.generate_presigned_url(
            ClientMethod="get_object",
            Params={"Bucket": BUCKET_NAME, "Key": report_key},
            ExpiresIn=600,
            HttpMethod="GET",
        )

    return _response(200, result)
