export function createBirdSender(apiKey: string, from: string) {
  const region = /^bk_(us1|eu1)_\S+$/.exec(apiKey)?.[1];
  if (!region) throw new Error("BIRD_API_KEY must be a Bird workspace key for us1 or eu1");

  return async (to: string, subject: string, html: string, idempotencyKey: string): Promise<void> => {
    const response = await fetch(`https://${region}.platform.bird.com/v1/email/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({ from, to: [to], subject, html, category: "transactional" }),
      signal: AbortSignal.timeout(30_000),
      redirect: "error",
    });
    await response.body?.cancel();
    if (response.status !== 202) throw new Error(`Bird email request failed (HTTP ${response.status})`);
  };
}
