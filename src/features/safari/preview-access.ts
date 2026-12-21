import "server-only";

import {timingSafeEqual} from "node:crypto";
import {NextRequest, NextResponse} from "next/server";

const privacyHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

export function previewAuthorized(hostname: string, authorization: string) {
  if (process.env.VERCEL_ENV === "production" || !process.env.SANITY_API_READ_TOKEN) return false;
  if (!process.env.VERCEL && process.env.SANITY_PREVIEW_LOCAL === "1" &&
      (hostname === "127.0.0.1" || hostname === "localhost")) {
    return true;
  }

  const user = process.env.SAFARI_PREVIEW_USER;
  const password = process.env.SAFARI_PREVIEW_PASSWORD;
  if (!user || !password) return false;

  const expected = Buffer.from(`${user}:${password}`);
  const encoded = /^Basic ([A-Za-z0-9+/=]+)$/i.exec(authorization)?.[1] || "";
  const supplied = Buffer.from(encoded, "base64");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export function previewAccess(request: NextRequest) {
  if (previewAuthorized(request.nextUrl.hostname, request.headers.get("authorization") || "")) {
    return NextResponse.next({headers: privacyHeaders});
  }
  if (process.env.VERCEL_ENV === "production" || !process.env.SANITY_API_READ_TOKEN ||
      !process.env.SAFARI_PREVIEW_USER || !process.env.SAFARI_PREVIEW_PASSWORD) {
    return new NextResponse("Not found", {status: 404, headers: privacyHeaders});
  }
  return new NextResponse("Preview sign-in required", {
    status: 401,
    headers: {...privacyHeaders, "WWW-Authenticate": 'Basic realm="Golden Dream website preview", charset="UTF-8"'},
  });
}
