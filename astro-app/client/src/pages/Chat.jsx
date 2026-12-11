import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api.js";
import Avatar from "../pages/Avatar.jsx";
import { shortId } from "../pages/AstrologerCard.jsx";

// Ideas a client can tap to start the conversation
const CLIENT_STARTERS = [
  "What does my career look like this year?",
  "When is a good time for marriage?",
  "I'm worried about my health. What do my stars say?",
  "Is this a good time to invest or start a business?",
];

// Quick replies for the astrologer
const ASTRO_REPLIES = [
  "Namaste! Please share your date, time and place of birth.",
  "Thank you. Let me study your chart and reply shortly.",
  "Could you tell me more about what is worrying you?",
];

const timeOf = (d) => new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function dayLabel(d) {
  const x = new Date(d);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (x.toDateString() === today.toDateString()) return "Today";
  if (x.toDateString() === yesterday.toDateString()) return "Yesterday";
  return x.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
}

export default function Chat() {
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem("user"));
  const isClient = user.role !== "astrologer";

  const [other, setOther] = useState(null); // the person we are talking to
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [showBirth, setShowBirth] = useState(false);
  const [birth, setBirth] = useState(() => JSON.parse(localStorage.getItem("birth") || '{"date":"","time":"","place":""}'));
  const [atBottom, setAtBottom] = useState(true);

  const bottomRef = useRef(null); // points to an empty div at the bottom of the chat
  const boxRef = useRef(null);

  async function loadMessages() {
    try {
      const data = await api("/api/messages/" + id);
      setMessages(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  // Find the name and details of the person we are chatting with
  useEffect(() => {
    api("/api/users")
      .then((list) => setOther(list.find((p) => p._id === id) || null))
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    loadMessages();
    const timer = setInterval(loadMessages, 3000);
    return () => clearInterval(timer);
  }, [id]);

  // Scroll down on new messages, but only if the person is already near the bottom
  useEffect(() => {
    if (atBottom) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  function handleScroll() {
    const el = boxRef.current;
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 80);
  }

  async function send(message) {
    const clean = message.trim();
    if (!clean || sending) return false;
    setSending(true);
    try {
      await api("/api/messages", "POST", { receiver: id, text: clean });
      setAtBottom(true);
      await loadMessages();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSending(false);
    }
  }

  async function handleSend(e) {
    e.preventDefault();
    const ok = await send(text);
    if (ok) setText("");
  }

  // Enter sends, Shift+Enter makes a new line
  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  }

  async function sendBirth(e) {
    e.preventDefault();
    localStorage.setItem("birth", JSON.stringify(birth));
    const msg =
      "My birth details\n" +
      "Date: " + birth.date + "\n" +
      "Time: " + birth.time + "\n" +
      "Place: " + birth.place;
    if (await send(msg)) setShowBirth(false);
  }

  const mineId = String(user.id);
  const isMine = (m) => String(m.sender?._id || m.sender) === mineId;
  const name = other?.name || (isClient ? "Astrologer" : "Client");

  // Put a day label before the first message of each day (needs createdAt on messages)
  let lastDay = "";

  return (
    <div className="mt-2 max-w-3xl mx-auto">
      <div className="card shadow-lg overflow-hidden flex flex-col" style={{ height: "calc(100vh - 8.5rem)", minHeight: 420 }}>
        {/* Header */}
        <div className="sky text-white px-4 py-3 flex items-center gap-3">
          <Link to="/" className="text-white/80 hover:text-white text-sm" aria-label="Back to list">← Back</Link>
          <Avatar name={name} size={40} />
          <div className="leading-tight min-w-0">
            <h1 className="font-display text-xl font-semibold truncate">{name}</h1>
            {other?.speciality && (
              <p className="text-xs text-white/70 truncate">
                {other.speciality}
                {other.experience ? " · " + other.experience + " yrs" : ""}
              </p>
            )}
            {isClient && other && (
              <p className="text-[11px] text-[var(--gold)] font-mono">ID: {shortId(other._id)}</p>
            )}
          </div>
          {isClient && (
            <button className="btn-ghost text-sm ml-auto whitespace-nowrap" onClick={() => setShowBirth(!showBirth)} aria-expanded={showBirth}>
              Birth details
            </button>
          )}
        </div>

        {/* Birth details form */}
        {isClient && showBirth && (
          <form onSubmit={sendBirth} className="bg-[#fff8ec] border-b border-[var(--line)] p-4 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-sm font-medium block mb-1" htmlFor="b-date">Date of birth</label>
              <input id="b-date" type="date" required value={birth.date} onChange={(e) => setBirth({ ...birth, date: e.target.value })} className="input" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1" htmlFor="b-time">Time of birth</label>
              <input id="b-time" type="time" required value={birth.time} onChange={(e) => setBirth({ ...birth, time: e.target.value })} className="input" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1" htmlFor="b-place">Place of birth</label>
              <input id="b-place" required placeholder="City, State" value={birth.place} onChange={(e) => setBirth({ ...birth, place: e.target.value })} className="input" />
            </div>
            <div className="sm:col-span-3 flex items-center justify-between gap-3">
              <p className="text-xs text-[var(--muted)]">An accurate birth time gives a more accurate reading.</p>
              <button className="btn-gold" disabled={sending}>Send to {name.split(" ")[0]}</button>
            </div>
          </form>
        )}

        {/* Messages */}
        <div ref={boxRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 bg-[#faf8fe] relative" aria-live="polite">
          {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}

          {messages.length === 0 && !error && (
            <div className="m-auto text-center max-w-sm">
              <p className="font-display text-2xl">Start the conversation</p>
              <p className="text-[var(--muted)] text-sm mt-1 mb-4">
                {isClient
                  ? "Share your birth details, then ask your question. Tap an idea to begin."
                  : "No messages yet. Send a greeting to begin."}
              </p>
              {isClient && (
                <div className="flex flex-col gap-2">
                  {CLIENT_STARTERS.map((s) => (
                    <button key={s} className="chip text-left" onClick={() => setText(s)}>{s}</button>
                  ))}
                </div>
              )}
            </div>
          )}

          {messages.map((m) => {
            const day = m.createdAt ? dayLabel(m.createdAt) : "";
            const showDay = day && day !== lastDay;
            if (day) lastDay = day;
            const mine = isMine(m);

            return (
              <div key={m._id} className="flex flex-col gap-2">
                {showDay && (
                  <p className="self-center text-xs text-[var(--muted)] bg-white border border-[var(--line)] rounded-full px-3 py-0.5 my-1">{day}</p>
                )}
                <div className={"bubble " + (mine ? "bubble-mine" : "bubble-theirs")}>
                  {m.text}
                  {m.createdAt && (
                    <span className={"block text-[10px] mt-1 text-right " + (mine ? "text-white/60" : "text-[var(--muted)]")}>
                      {timeOf(m.createdAt)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          <div ref={bottomRef}></div>
        </div>

        {/* Jump to latest */}
        {!atBottom && messages.length > 0 && (
          <button
            onClick={() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); setAtBottom(true); }}
            className="btn-gold self-center -mt-12 mb-2 shadow-md text-sm relative z-10"
          >
            Jump to latest
          </button>
        )}

        {/* Quick replies for astrologers */}
        {!isClient && (
          <div className="px-4 pt-2 flex gap-2 overflow-x-auto border-t border-[var(--line)]">
            {ASTRO_REPLIES.map((r) => (
              <button key={r} className="chip whitespace-nowrap" onClick={() => setText(r)}>{r}</button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSend} className="flex gap-2 p-3 border-t border-[var(--line)] bg-white items-end">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            maxLength={1000}
            placeholder="Type a message. Enter to send, Shift+Enter for a new line"
            className="input flex-1 resize-none max-h-32"
            aria-label="Message"
          />
          <button className="btn-gold" disabled={sending || !text.trim()}>
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}