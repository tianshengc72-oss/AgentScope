import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const requestUrl = new URL(request.url);
  const originHeader = request.headers.get("origin");

  if (
    process.env.NODE_ENV === "production" &&
    originHeader &&
    new URL(originHeader).host !== requestUrl.host
  ) {
    return NextResponse.json(
      { status: "failed", errorMessage: "不允许跨站触发同步" },
      { status: 403 }
    );
  }

  const secret = process.env.CRON_SECRET;
  if (process.env.NODE_ENV === "production" && !secret) {
    return NextResponse.json(
      { status: "failed", errorMessage: "CRON_SECRET 未配置" },
      { status: 503 }
    );
  }

  const response = await fetch(`${requestUrl.origin}/api/cron/collect`, {
    cache: "no-store",
    headers: secret ? { authorization: `Bearer ${secret}` } : undefined,
    signal: AbortSignal.timeout(55_000)
  });
  const payload = await response.json().catch(() => ({
    status: "failed",
    errorMessage: "同步接口返回了无效响应"
  }));

  return NextResponse.json(payload, { status: response.status });
}
