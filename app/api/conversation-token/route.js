export async function GET() {
  const agentId = process.env.AGENT_ID;
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!agentId || !apiKey) {
    return new Response("Missing AGENT_ID or ELEVENLABS_API_KEY", { status: 500 });
  }

  const r = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/token?agent_id=${agentId}`,
    { headers: { "xi-api-key": apiKey } }
  );

  if (!r.ok) {
    const txt = await r.text();
    return new Response(`Failed to get token: ${txt}`, { status: 500 });
  }

  const body = await r.json();
  return new Response(body.token, { status: 200 });
}
