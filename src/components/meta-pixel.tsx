"use client";

import {useEffect, useRef} from "react";
import {usePathname} from "next/navigation";

const pixelId = "1148297664779290";

type PixelCommand =
  | ["set", "autoConfig", false, string]
  | ["init", string]
  | ["trackSingle", string, "PageView" | "Lead"]
  | ["trackSingleCustom", string, "WhatsAppClick"];

type Pixel = {
  (...command: PixelCommand): void;
  callMethod?: (...command: PixelCommand) => void;
  push?: Pixel;
  queue: PixelCommand[];
  loaded: boolean;
  version: string;
  disablePushState: boolean;
};

function loadPixel() {
  const browser = window as Window & {fbq?: Pixel; _fbq?: Pixel};
  if (browser.fbq) return browser.fbq;

  const pixel: Pixel = Object.assign((...command: PixelCommand) => {
    if (pixel.callMethod) pixel.callMethod(...command);
    else pixel.queue.push(command);
  }, {
    queue: [] as PixelCommand[],
    loaded: true,
    version: "2.0",
    // The public layout tracks navigation explicitly.
    disablePushState: true,
  });
  pixel.push = pixel;
  browser.fbq = pixel;
  browser._fbq ??= pixel;
  pixel("set", "autoConfig", false, pixelId);
  pixel("init", pixelId);

  const script = document.createElement("script");
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  script.async = true;
  document.head.append(script);
  return pixel;
}

export function trackMetaEvent(event: "PageView" | "Lead" | "WhatsAppClick") {
  const pixel = loadPixel();
  if (event === "WhatsAppClick") pixel("trackSingleCustom", pixelId, event);
  else pixel("trackSingle", pixelId, event);
}

export function MetaPixel() {
  const pathname = usePathname();
  const lastPathname = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastPathname.current === pathname) return;
    trackMetaEvent("PageView");
    lastPathname.current = pathname;
  }, [pathname]);

  return <noscript>
    {/* eslint-disable-next-line @next/next/no-img-element -- Meta's direct PageView beacon for browsers without JavaScript. */}
    <img src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`} alt="" width={1} height={1} style={{display: "none"}}/>
  </noscript>;
}
