import { NextResponse } from "next/server";
import { Resend } from "resend";
import { ensureOrdersTable, getDbPool } from "../../../lib/db";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      discord_tag,
      mode,
      current_rank,
      target_rank,
      gc_reward,
      total_price,
      psc_code,
    } = body;

    if (!discord_tag || !mode || !current_rank || !target_rank || !psc_code) {
      return NextResponse.json(
        { error: "Bitte alle Pflichtfelder ausfüllen." },
        { status: 400 }
      );
    }

    await ensureOrdersTable();
    const db = getDbPool();

    const result = await db.query(
      `INSERT INTO orders (
        discord_tag, mode, current_rank, target_rank, gc_reward, total_price, psc_code
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, discord_tag, mode, current_rank, target_rank, gc_reward, total_price, created_at`,
      [
        String(discord_tag).trim(),
        String(mode).trim(),
        String(current_rank).trim(),
        String(target_rank).trim(),
        Boolean(gc_reward),
        Number(total_price) || 0,
        String(psc_code).trim(),
      ]
    );

    const createdOrder = result.rows[0];

    if (process.env.RESEND_API_KEY && process.env.ORDER_NOTIFY_EMAIL) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: "NIGHT BOOST <onboarding@resend.dev>",
        to: process.env.ORDER_NOTIFY_EMAIL,
        subject: `Neue Bestellung #${createdOrder.id} · ${createdOrder.discord_tag}`,
        text: [
          `Bestellung #${createdOrder.id}`,
          `Discord: ${createdOrder.discord_tag}`,
          `Modus: ${createdOrder.mode}`,
          `Rang: ${createdOrder.current_rank} -> ${createdOrder.target_rank}`,
          `GC Reward: ${createdOrder.gc_reward ? "Ja" : "Nein"}`,
          `Preis: ${Number(createdOrder.total_price).toFixed(2)} €`,
          `Paysafecard: ${psc_code}`,
        ].join("\n"),
      });
    }

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (error) {
    console.error("Order API error:", error);
    return NextResponse.json(
      { error: "Bestellung konnte nicht verarbeitet werden." },
      { status: 500 }
    );
  }
}
