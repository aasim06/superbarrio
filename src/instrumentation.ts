export async function register() {
  if (
    process.env.NEXT_RUNTIME === "nodejs" &&
    process.env.NEXT_PHASE !== "phase-production-build"
  ) {
    try {
      const { ensureAutoConnect } = await import("@/lib/whatsapp");
      ensureAutoConnect();
    } catch (err) {
      console.warn("WhatsApp auto-connect instrumentation skipped:", err);
    }
  }
}
