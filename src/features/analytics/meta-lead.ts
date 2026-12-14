import "server-only";

import {createHash} from "node:crypto";
import {metaPixelId} from "./meta-pixel-id";

type WebsiteLead = {
  eventId: string;
  eventTime: number;
  sourceUrl: string;
  email: string;
  userAgent?: string;
  clientIp?: string;
  fbc?: string;
  fbp?: string;
};

export async function sendMetaWebsiteLead(lead: WebsiteLead) {
  const token = process.env.META_SYSTEM_USER_TOKEN?.trim();
  if (!token || !lead.userAgent) return;

  const endpoint = new URL(`https://graph.facebook.com/v27.0/${metaPixelId}/events`);
  endpoint.searchParams.set("access_token", token);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      redirect: "error",
      signal: AbortSignal.timeout(5_000),
      body: JSON.stringify({data: [{
        event_name: "Lead",
        event_id: lead.eventId,
        event_time: lead.eventTime,
        action_source: "website",
        event_source_url: lead.sourceUrl,
        user_data: {
          em: [createHash("sha256").update(lead.email.trim().toLowerCase()).digest("hex")],
          client_ip_address: lead.clientIp,
          client_user_agent: lead.userAgent,
          fbc: lead.fbc,
          fbp: lead.fbp,
        },
      }]}),
    });
    const result = await response.json().catch(() => null) as {events_received?: number; error?: {code?: number; error_subcode?: number}} | null;
    if (!response.ok || result?.events_received !== 1) {
      console.error("Meta did not accept the Contact quote Lead", {
        status: response.status,
        code: result?.error?.code,
        subcode: result?.error?.error_subcode,
      });
    }
  } catch {
    console.error("Could not reach Meta for the Contact quote Lead");
  }
}
