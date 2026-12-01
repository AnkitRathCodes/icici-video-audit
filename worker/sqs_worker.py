import json
import os
import tempfile
import time
from datetime import datetime, timezone
from urllib.parse import unquote_plus

import boto3
import requests
from botocore.exceptions import ClientError

REGION = os.getenv("AWS_REGION", "ap-southeast-2")
BUCKET_NAME = os.getenv("BUCKET_NAME", "icici-kyc-audit-ankit-2026")
TABLE_NAME = os.getenv("TABLE_NAME", "KYC_Audit_Jobs")
UPLOAD_PREFIX = os.getenv("UPLOAD_PREFIX", "videos/")
REPORT_PREFIX = os.getenv("REPORT_PREFIX", "reports/")
SQS_QUEUE_NAME = os.getenv("SQS_QUEUE_NAME", "kyc-audit-queue")
LOCAL_AUDIT_URL = os.getenv("LOCAL_ENDPOINT", "http://localhost:8000/audit")

s3 = boto3.client("s3", region_name=REGION)
ddb = boto3.resource("dynamodb", region_name=REGION)
sqs = boto3.client("sqs", region_name=REGION)
TABLE = ddb.Table(TABLE_NAME)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _resolve_queue_url() -> str:
    queue_url = os.getenv("SQS_QUEUE_URL")
    if queue_url:
        return queue_url
    resp = sqs.get_queue_url(QueueName=SQS_QUEUE_NAME)
    return resp["QueueUrl"]


def process_message(message: dict) -> bool:
    """Process one SQS message. Returns True when the message should be deleted."""
    body = json.loads(message["Body"])

    # Ignore S3 bucket notification test events
    if body.get("Event") == "s3:TestEvent":
        print("[SQS] Ignoring s3:TestEvent")
        return True

    records = body.get("Records", [])
    if not records:
        print("[SQS] Message has no S3 records; deleting.")
        return True

    for record in records:
        s3_info = record.get("s3", {})
        raw_key = s3_info.get("object", {}).get("key")
        if not raw_key:
            continue

        obj_key = unquote_plus(raw_key)
        if not obj_key.startswith(UPLOAD_PREFIX):
            print(f"[SQS] Skipping non-upload key: {obj_key}")
            continue

        # Expected key format: videos/{job_id}/{filename}
        parts = obj_key[len(UPLOAD_PREFIX):].split("/", 1)
        if len(parts) < 2 or not parts[0]:
            print(f"[SQS] Invalid key structure: {obj_key}")
            continue

        job_id = parts[0]
        filename = os.path.basename(parts[1]) or "video.mp4"

        # Idempotency check: skip if already COMPLETED
        existing = TABLE.get_item(Key={"job_id": job_id}).get("Item", {})
        if existing.get("status") == "COMPLETED":
            print(f"[JOB {job_id}] Already COMPLETED; skipping duplicate message.")
            continue

        print(f"[JOB {job_id}] Marking PROCESSING for {obj_key}")
        TABLE.update_item(
            Key={"job_id": job_id},
            UpdateExpression="SET #s = :s, updated_at = :u",
            ExpressionAttributeNames={"#s": "status"},
            ExpressionAttributeValues={":s": "PROCESSING", ":u": _now_iso()},
        )

        suffix = os.path.splitext(filename)[1] or ".mp4"
        tmp_path = None
        try:
            with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp_file:
                tmp_path = tmp_file.name
                s3.download_fileobj(BUCKET_NAME, obj_key, tmp_file)

            print(f"[JOB {job_id}] Sending {filename} to {LOCAL_AUDIT_URL} ...")
            with open(tmp_path, "rb") as video_file:
                resp = requests.post(
                    LOCAL_AUDIT_URL,
                    files={"video": (filename, video_file)},
                    timeout=1500,
                )
            resp.raise_for_status()
            report_json = resp.json()

            report_key = f"{REPORT_PREFIX}{job_id}/audit_result.json"
            s3.put_object(
                Bucket=BUCKET_NAME,
                Key=report_key,
                Body=json.dumps(report_json),
                ContentType="application/json",
            )

            TABLE.update_item(
                Key={"job_id": job_id},
                UpdateExpression="SET #s = :s, report_s3_key = :r, updated_at = :u REMOVE #e",
                ExpressionAttributeNames={"#s": "status", "#e": "error"},
                ExpressionAttributeValues={
                    ":s": "COMPLETED",
                    ":r": report_key,
                    ":u": _now_iso(),
                },
            )
            print(f"[JOB {job_id}] COMPLETED -> s3://{BUCKET_NAME}/{report_key}")
        except Exception as exc:
            print(f"[JOB {job_id}] Processing failed: {exc}")
            try:
                TABLE.update_item(
                    Key={"job_id": job_id},
                    UpdateExpression="SET #e = :e, updated_at = :u",
                    ExpressionAttributeNames={"#e": "error"},
                    ExpressionAttributeValues={":e": str(exc), ":u": _now_iso()},
                )
            except Exception as ddb_exc:
                print(f"[JOB {job_id}] Failed to record error in DynamoDB: {ddb_exc}")
            return False
        finally:
            if tmp_path and os.path.exists(tmp_path):
                os.remove(tmp_path)

    return True


def main():
    queue_url = _resolve_queue_url()
    print(f"[WORKER] Listening on {queue_url} (region={REGION}, audit_url={LOCAL_AUDIT_URL})")

    while True:
        try:
            msgs = sqs.receive_message(
                QueueUrl=queue_url,
                MaxNumberOfMessages=1,
                WaitTimeSeconds=20,
                VisibilityTimeout=1800,
            )
        except ClientError as exc:
            print(f"[SQS] Error receiving messages: {exc}")
            time.sleep(5)
            continue

        for msg in msgs.get("Messages", []):
            try:
                should_delete = process_message(msg)
                if should_delete:
                    sqs.delete_message(
                        QueueUrl=queue_url,
                        ReceiptHandle=msg["ReceiptHandle"],
                    )
            except Exception as exc:
                print(f"[WORKER] Unhandled message error: {exc}")


if __name__ == "__main__":
    main()
