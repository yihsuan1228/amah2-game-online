export async function onRequestGet({ env }) {
  try {
    const { results: rank } = await env.DB.prepare(
      "SELECT player_name, age, money, health, happy, talent, log FROM amah2_saves ORDER BY (money + talent * 500 + happy * 100) DESC LIMIT 20"
    ).all();
    const { results: online } = await env.DB.prepare(
      "SELECT player_name, age, log FROM amah2_saves WHERE updated_at >= datetime('now', '-10 minutes') ORDER BY updated_at DESC LIMIT 15"
    ).all();
    return Response.json({ success: true, list: rank, online });
  } catch (e) {
    return Response.json({ success: false, error: e.message }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const { player_name, age, money, health, happy, talent, log } = await request.json();
    if (!player_name) return Response.json({ success: false, error: "請輸入阿嬤稱號" }, { status: 400 });
    await env.DB.prepare(`
      INSERT INTO amah2_saves (player_name, age, money, health, happy, talent, log, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(player_name) DO UPDATE SET
        age = excluded.age, money = excluded.money, health = excluded.health,
        happy = excluded.happy, talent = excluded.talent, log = excluded.log,
        updated_at = CURRENT_TIMESTAMP
    `).bind(player_name, age, money, health, happy, talent, log).run();
    return Response.json({ success: true });
  } catch (e) {
    return Response.json({ success: false, error: e.message }, { status: 500 });
  }
}
