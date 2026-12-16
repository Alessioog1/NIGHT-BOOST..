"use client";

import { useMemo, useState } from "react";

const RANKS = [
  "Bronze I",
  "Bronze II",
  "Bronze III",
  "Silver I",
  "Silver II",
  "Silver III",
  "Gold I",
  "Gold II",
  "Gold III",
  "Platinum I",
  "Platinum II",
  "Platinum III",
  "Diamond I",
  "Diamond II",
  "Diamond III",
  "Champion I",
  "Champion II",
  "Champion III",
  "Grand Champion I",
];

const INITIAL_REVIEWS = [
  {
    id: 1,
    author: "Lukas_RL",
    mode: "2v2",
    rankRange: "Diamond II → Champion I",
    rating: 5,
    comment: "Schnell, entspannt und super zuverlässig. Direkt am selben Abend erledigt.",
  },
  {
    id: 2,
    author: "Vortex99",
    mode: "1v1",
    rankRange: "Platinum III → Diamond II",
    rating: 5,
    comment: "Saubere Kommunikation über Discord und fairer Preis mit Paysafecard.",
  },
];

export default function NightBoostPage() {
  const [mode, setMode] = useState("2v2");
  const [currentIdx, setCurrentIdx] = useState(12);
  const [targetIdx, setTargetIdx] = useState(15);
  const [gcReward, setGcReward] = useState(false);
  const [gcRewardPrice, setGcRewardPrice] = useState(15);

  const [discordTag, setDiscordTag] = useState("");
  const [pscCode, setPscCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);

  const [adminOpen, setAdminOpen] = useState(false);
  const [orders, setOrders] = useState([]);

  const baseStepPrice = mode === "2v2" ? 2.5 : 3.0;

  const totalPrice = useMemo(() => {
    if (targetIdx <= currentIdx) return 0;
    const steps = targetIdx - currentIdx;
    const rankSum = steps * baseStepPrice;
    const rewardSum = gcReward ? Number(gcRewardPrice || 0) : 0;
    return Number((rankSum + rewardSum).toFixed(2));
  }, [currentIdx, targetIdx, baseStepPrice, gcReward, gcRewardPrice]);

  async function handleOrderSubmit(e) {
    e.preventDefault();
    setStatusMessage("");
    setErrorMessage("");

    if (!discordTag.trim()) {
      setErrorMessage("Bitte gib deinen Discord-Namen ein.");
      return;
    }
    if (targetIdx <= currentIdx) {
      setErrorMessage("Der Zielrang muss höher als dein aktueller Rang sein.");
      return;
    }
    if (pscCode.trim().length < 8) {
      setErrorMessage("Bitte gib einen gültigen Paysafecard-Code ein.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        discord_tag: discordTag.trim(),
        mode,
        current_rank: RANKS[currentIdx],
        target_rank: RANKS[targetIdx],
        gc_reward: gcReward,
        total_price: totalPrice,
        psc_code: pscCode.trim(),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Bestellung fehlgeschlagen.");
      }

      setOrders((prev) => [
        {
          id: data.order?.id ?? Date.now(),
          discord_tag: discordTag.trim(),
          mode,
          current_rank: RANKS[currentIdx],
          target_rank: RANKS[targetIdx],
          gc_reward: gcReward,
          total_price: totalPrice,
        },
        ...prev,
      ]);

      setStatusMessage(
        `Bestellung #${data.order?.id ?? "neu"} wurde gespeichert! Paysafecard-Code wird geprüft.`
      );
      setDiscordTag("");
      setPscCode("");
    } catch (err) {
      setErrorMessage(err.message || "Fehler beim Senden der Bestellung.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleAddReview(e) {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;

    setReviews((prev) => [
      {
        id: Date.now(),
        author: reviewAuthor.trim(),
        mode,
        rankRange: `${RANKS[currentIdx]} → ${RANKS[targetIdx]}`,
        rating: Number(reviewRating),
        comment: reviewComment.trim(),
      },
      ...prev,
    ]);
    setReviewAuthor("");
    setReviewComment("");
  }

  return (
    <main style={{ maxWidth: "960px", margin: "0 auto", padding: "32px 16px 80px" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
          borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
          paddingBottom: "20px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "28px", letterSpacing: "0.04em" }}>
            NIGHT BOOST
          </h1>
          <p style={{ margin: "6px 0 0", color: "#94a3b8" }}>
            Reach your next rank. Your rank. Your goal. Our boost.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <a
            href="https://discord.com"
            target="_blank"
            rel="noreferrer"
            style={{
              background: "#5865F2",
              color: "#ffffff",
              padding: "10px 16px",
              borderRadius: "8px",
              fontWeight: 600,
            }}
          >
            Discord öffnen
          </a>
          <button
            type="button"
            onClick={() => setAdminOpen((v) => !v)}
            style={{
              background: "#1e293b",
              color: "#f8fafc",
              border: "1px solid #334155",
              padding: "10px 14px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            {adminOpen ? "Admin schließen" : "Admin"}
          </button>
        </div>
      </header>

      {adminOpen && (
        <section
          style={{
            marginTop: "24px",
            background: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: "12px",
            padding: "20px",
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: "20px" }}>Admin-Bereich</h2>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#cbd5e1" }}>
              GC Reward Aufpreis (€)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={gcRewardPrice}
              onChange={(e) => setGcRewardPrice(e.target.value)}
              style={{
                width: "140px",
                padding: "8px 10px",
                borderRadius: "6px",
                border: "1px solid #334155",
                background: "#020617",
                color: "#f8fafc",
              }}
            />
          </div>

          <h3 style={{ fontSize: "16px", marginBottom: "8px" }}>
            Aktuelle Bestellungen (Session)
          </h3>
          {orders.length === 0 ? (
            <p style={{ color: "#94a3b8", margin: 0 }}>
              Noch keine neuen Bestellungen in dieser Sitzung erfasst.
            </p>
          ) : (
            <ul style={{ paddingLeft: "18px", margin: 0 }}>
              {orders.map((order) => (
                <li key={order.id} style={{ marginBottom: "6px" }}>
                  #{order.id} · {order.discord_tag} · {order.mode} ·{" "}
                  {order.current_rank} → {order.target_rank} ·{" "}
                  <strong>{Number(order.total_price).toFixed(2)} €</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section
        style={{
          marginTop: "28px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "24px",
        }}
      >
        <div
          style={{
            background: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: "12px",
            padding: "22px",
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: "20px" }}>Boost-Rechner</h2>

          <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
            {["2v2", "1v1"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item)}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: 600,
                  background: mode === item ? "#38bdf8" : "#020617",
                  color: mode === item ? "#020617" : "#e2e8f0",
                  border: "1px solid #334155",
                }}
              >
                {item} ({item === "2v2" ? "2,50 € / Rang" : "3,00 € / Rang"})
              </button>
            ))}
          </div>

          <div style={{ marginBottom: "14px" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#cbd5e1" }}>
              Aktueller Rang
            </label>
            <select
              value={currentIdx}
              onChange={(e) => setCurrentIdx(Number(e.target.value))}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                background: "#020617",
                color: "#f8fafc",
                border: "1px solid #334155",
              }}
            >
              {RANKS.map((rank, idx) => (
                <option key={rank} value={idx}>
                  {rank}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: "14px" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#cbd5e1" }}>
              Zielrang
            </label>
            <select
              value={targetIdx}
              onChange={(e) => setTargetIdx(Number(e.target.value))}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                background: "#020617",
                color: "#f8fafc",
                border: "1px solid #334155",
              }}
            >
              {RANKS.map((rank, idx) => (
                <option key={rank} value={idx}>
                  {rank}
                </option>
              ))}
            </select>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "18px",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={gcReward}
              onChange={(e) => setGcReward(e.target.checked)}
            />
            <span>GC Season Reward hinzufügen (+{Number(gcRewardPrice).toFixed(2)} €)</span>
          </label>

          <div
            style={{
              padding: "14px",
              borderRadius: "8px",
              background: "#020617",
              border: "1px solid #1e293b",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ color: "#94a3b8" }}>Gesamtpreis</span>
            <strong style={{ fontSize: "22px", color: "#38bdf8" }}>
              {totalPrice.toFixed(2)} €
            </strong>
          </div>
        </div>

        <form
          onSubmit={handleOrderSubmit}
          style={{
            background: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: "12px",
            padding: "22px",
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: "20px" }}>Bestellung & Paysafecard</h2>

          <div style={{ marginBottom: "14px" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#cbd5e1" }}>
              Discord-Name / Tag
            </label>
            <input
              type="text"
              placeholder="z. B. nightplayer"
              value={discordTag}
              onChange={(e) => setDiscordTag(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                background: "#020617",
                color: "#f8fafc",
                border: "1px solid #334155",
              }}
            />
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#cbd5e1" }}>
              Paysafecard-Code
            </label>
            <input
              type="text"
              placeholder="0000-0000-0000-0000"
              value={pscCode}
              onChange={(e) => setPscCode(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                background: "#020617",
                color: "#f8fafc",
                border: "1px solid #334155",
              }}
            />
          </div>

          {errorMessage && (
            <p style={{ color: "#f87171", marginTop: 0, marginBottom: "12px" }}>
              {errorMessage}
            </p>
          )}
          {statusMessage && (
            <p style={{ color: "#4ade80", marginTop: 0, marginBottom: "12px" }}>
              {statusMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "8px",
              border: "none",
              background: "#38bdf8",
              color: "#020617",
              fontWeight: 700,
              cursor: submitting ? "wait" : "pointer",
            }}
          >
            {submitting ? "Wird gesendet..." : `Bestellung absenden (${totalPrice.toFixed(2)} €)`}
          </button>
        </form>
      </section>

      <section
        style={{
          marginTop: "32px",
          background: "#0f172a",
          border: "1px solid #1e293b",
          borderRadius: "12px",
          padding: "22px",
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: "20px" }}>Kundenbewertungen</h2>

        <form
          onSubmit={handleAddReview}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "10px",
            marginBottom: "20px",
          }}
        >
          <input
            type="text"
            placeholder="Dein Name"
            value={reviewAuthor}
            onChange={(e) => setReviewAuthor(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              background: "#020617",
              color: "#f8fafc",
              border: "1px solid #334155",
            }}
          />
          <select
            value={reviewRating}
            onChange={(e) => setReviewRating(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              background: "#020617",
              color: "#f8fafc",
              border: "1px solid #334155",
            }}
          >
            <option value={5}>5 Sterne</option>
            <option value={4}>4 Sterne</option>
            <option value={3}>3 Sterne</option>
          </select>
          <input
            type="text"
            placeholder="Kurze Bewertung..."
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              background: "#020617",
              color: "#f8fafc",
              border: "1px solid #334155",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid #334155",
              background: "#1e293b",
              color: "#f8fafc",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Bewertung posten
          </button>
        </form>

        <div style={{ display: "grid", gap: "12px" }}>
          {reviews.map((rev) => (
            <article
              key={rev.id}
              style={{
                padding: "14px",
                borderRadius: "8px",
                background: "#020617",
                border: "1px solid #1e293b",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{rev.author}</strong>
                <span style={{ color: "#facc15" }}>{"★".repeat(rev.rating)}</span>
              </div>
              <div style={{ fontSize: "13px", color: "#94a3b8", margin: "4px 0 6px" }}>
                {rev.mode} · {rev.rankRange}
              </div>
              <p style={{ margin: 0, color: "#e2e8f0" }}>{rev.comment}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
