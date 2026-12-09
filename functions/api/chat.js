export async function onRequestGet({ request, env }) {
  try {
    const url = new URL(request.url);
    const channel = url.searchParams.get("channel") || "world";
    const { results } = await env.DB.prepare(
      "SELECT id, channel, player_name, message, strftime('%H:%M', created_at, '+8 hours') as time FROM amah2_chat WHERE channel = ? ORDER BY id DESC LIMIT 30"
    ).bind(channel).all();
    return Response.json({ success: true, messages: results.reverse() });
  } catch (e) {
    return Response.json({ success: false, error: e.message }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const { channel, player_name, message } = await request.json();
    if (!player_name || !message || !message.trim()) {
      return Response.json({ success: false, error: "請輸入名字與訊息" }, { status: 400 });
    }
    const cleanMsg = message.trim().slice(0, 100);
    await env.DB.prepare(
      "INSERT INTO amah2_chat (channel, player_name, message) VALUES (?, ?, ?)"
    ).bind(channel || "world", player_name.trim(), cleanMsg).run();
    return Response.json({ success: true });
  } catch (e) {
    return Response.json({ success: false, error: e.message }, { status: 500 });
  }
}
