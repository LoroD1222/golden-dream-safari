import {NextRequest, NextResponse} from "next/server";
import {formatMetaClickCookie, metaClickCookieMaxAge, metaClickCookieName, readMetaClickCookie, readMetaClickId} from "./features/analytics/meta-click";
import {previewAccess} from "./features/safari/preview-access";

function captureMetaClick(request: NextRequest) {
  const response = NextResponse.next();
  const clickId = readMetaClickId(request.nextUrl.searchParams.get("fbclid"));
  if (request.method !== "GET" || !clickId) return response;

  const existing = readMetaClickCookie(request.cookies.get(metaClickCookieName)?.value);
  if (existing?.split(".")[3] === clickId) return response;

  const {hostname, protocol} = request.nextUrl;
  const siteDomain = "golden-dream-safaris.com";
  const domain = hostname === siteDomain || hostname === `www.${siteDomain}` ? siteDomain : undefined;
  const subdomainIndex = domain ? 1 : hostname.split(".").length - 1;
  response.cookies.set(metaClickCookieName, formatMetaClickCookie(clickId, Date.now(), subdomainIndex), {
    domain, path: "/", maxAge: metaClickCookieMaxAge, sameSite: "lax", secure: protocol === "https:",
  });
  return response;
}

export function proxy(request: NextRequest) {
  const {pathname} = request.nextUrl;
  if (/^\/preview(?:\/|$)/i.test(pathname)) return previewAccess(request);
  if (!/^\/(?:admin|api)(?:\/|$)/i.test(pathname)) {
    return captureMetaClick(request);
  }

  const expectedUser = process.env.ITINERARY_ADMIN_USER;
  const expectedPassword = process.env.ITINERARY_ADMIN_PASSWORD;
  if (!expectedUser || !expectedPassword) {
    return process.env.VERCEL ? new NextResponse("Not found", {status: 404}) : NextResponse.next();
  }
  const [scheme, encoded] = (request.headers.get("authorization") || "").split(" ");
  let supplied = "";
  try { supplied = scheme === "Basic" && encoded ? atob(encoded) : ""; } catch { supplied = ""; }
  if (supplied === `${expectedUser}:${expectedPassword}`) return NextResponse.next();
  return new NextResponse("Authentication required", {status: 401, headers: {"WWW-Authenticate": 'Basic realm="Golden Dream itinerary editor"'}});
}

export const config = {matcher: [
  "/preview/:path*", "/admin/:path*", "/api/itineraries/:path*", "/api/reviews/:path*", "/api/review-categories/:path*", "/api/accommodations/:path*", "/api/site-settings/:path*",
  {source: "/((?!preview(?:/|$)|admin(?:/|$)|api(?:/|$)|_next(?:/|$)|.*\\.).*)", has: [{type: "query", key: "fbclid"}], missing: [
    {type: "header", key: "next-router-prefetch"}, {type: "header", key: "purpose", value: "prefetch"},
  ]},
]};
