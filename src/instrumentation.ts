export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { initErrorTracking } = await import("@/lib/errors/error-tracking");
    await initErrorTracking();
    const { telemetryService } = await import("@/services/telemetry.service");
    telemetryService.init();
    const { cloudService } = await import("@/services/cloud.service");
    await cloudService.bootstrap().catch(() => undefined);
  }
}