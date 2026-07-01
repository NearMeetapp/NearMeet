import type { BrowserSupportInfo } from "@/types/experience.types";

export function detectBrowserSupport(): BrowserSupportInfo {
  if (typeof navigator === "undefined") {
    return { supported: false, browser: "unknown", warnings: ["Server environment"] };
  }

  const ua = navigator.userAgent;
  const warnings: string[] = [];
  let browser = "unknown";

  if (ua.includes("Edg/")) browser = "Edge";
  else if (ua.includes("Chrome/")) browser = "Chrome";
  else if (ua.includes("Firefox/")) browser = "Firefox";
  else if (ua.includes("Safari/") && !ua.includes("Chrome")) browser = "Safari";

  if (browser === "Safari") {
    warnings.push("Safari has limited screen share and PiP support.");
  }
  if (browser === "Firefox") {
    warnings.push("Firefox may require manual permission for some devices.");
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    warnings.push("Media devices API unavailable.");
  }
  if (!window.RTCPeerConnection) {
    warnings.push("WebRTC is not supported in this browser.");
  }

  const supported = warnings.length === 0 || browser !== "unknown";
  return { supported, browser, warnings };
}

export function isPictureInPictureSupported(): boolean {
  return typeof document !== "undefined" && "pictureInPictureEnabled" in document;
}

export function isFullscreenSupported(): boolean {
  return typeof document !== "undefined" && !!document.documentElement.requestFullscreen;
}
