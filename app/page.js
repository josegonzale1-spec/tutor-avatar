"use client";

import { useRef, useState } from "react";
import { Conversation } from "@elevenlabs/client";

export default function Home() {
  const convoRef = useRef(null);

  const [status, setStatus] = useState("disconnected"); // disconnected | connecting | connected
  const [mode, setMode] = useState("idle"); // idle | listening | speaking
  const [lastMsg, setLastMsg] = useState("");

  async function start() {
    try {
      // Pedimos permiso de micro
      await navigator.mediaDevices.getUserMedia({ audio: true });

      setStatus("connecting");

      // Pedimos token al servidor (NO expone API key)
      const tokenRes = await fetch("/api/conversation-token");
      if (!tokenRes.ok) throw new Error("No se pudo obtener el token");
      const conversationToken = await tokenRes.text();

      const conversation = await Conversation.startSession({
        conversationToken,
        connectionType: "webrtc",
        onStatusChange: (s) => setStatus(s),
        onModeChange: (m) => setMode(m),
        onMessage: (msg) => {
          if (typeof msg?.text === "string" && msg.text.trim()) {
            setLastMsg(msg.text);
          }
        },
        onError: (e) => {
          console.error(e);
          setStatus("disconnected");
        },
      });

      convoRef.current = conversation;
    } catch (e) {
      console.error(e);
      alert("No se pudo iniciar. Revisa permisos de micrófono y que el servidor esté arrancado.");
      setStatus("disconnected");
    }
  }

  async function stop() {
    try {
      if (convoRef.current) {
        await convoRef.current.endSession();
        convoRef.current = null;
      }
    } finally {
      setStatus("disconnected");
      setMode("idle");
    }
  }

  const pill =
    status === "connected"
      ? mode === "speaking"
        ? "Hablando"
        : mode === "listening"
        ? "Escuchando"
        : "Conectado"
      : status === "connecting"
      ? "Conectando…"
      : "Desconectado";

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div style={{ width: "min(560px, 92vw)", textAlign: "center", border: "1px solid #ddd", borderRadius: 16, padding: 20 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Tutor de Matemáticas (Avatar + Voz)</h1>
        <p style={{ marginTop: 6, opacity: 0.8 }}>
          Pulsa “Empezar”, permite el micrófono y habla.
        </p>

        <div style={{ display: "grid", placeItems: "center", margin: "18px 0" }}>
          <img
            src="/avatar.jpg"
            alt="Avatar"
            style={{
              width: 220,
              height: 220,
              borderRadius: "50%",
              objectFit: "cover",
              border: "4px solid #eee",
            }}
          />
          <div style={{ marginTop: 12, display: "inline-block", padding: "6px 12px", borderRadius: 999, border: "1px solid #ddd" }}>
            {pill}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button
            onClick={start}
            disabled={status !== "disconnected"}
            style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid #ddd", cursor: "pointer" }}
          >
            🎤 Empezar
          </button>

          <button
            onClick={stop}
            disabled={status === "disconnected"}
            style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid #ddd", cursor: "pointer" }}
          >
            ⛔ Colgar
          </button>
        </div>

        <div style={{ marginTop: 16, textAlign: "left", fontSize: 14, opacity: 0.9 }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Último mensaje:</div>
          <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 10, minHeight: 44 }}>
            {lastMsg || "…"}
          </div>
        </div>
      </div>
    </main>
  );
}

