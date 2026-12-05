import { useEffect, useState } from "react";
import axios from "axios";
import "./comments_section.css";

/* ------------------------------------------------------------------
   1) AXIOS INSTANCE
   Instead of typing the full URL + token in every request, we set them
   once here. Every request made with `api` gets them automatically.
   - baseURL: the Vite dev server (5173) is NOT your backend (5000),
     so we must point at the backend explicitly.
   - interceptor: a function that runs before each request. We use it
     to attach the JWT, because your backend's `auth` middleware
     expects the header  "Authorization: Bearer <token>".
------------------------------------------------------------------- */
const api = axios.create({ baseURL: "http://localhost:5000/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // change if your login saves it under another key
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* Small helpers: plain functions, no React needed. */
const initials = (name = "?") =>
  name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

const formatTime = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit",
  });

/* ------------------------------------------------------------------
   2) THE COMPONENT
   PROPS = inputs from the parent (the card modal):
     cardId      -> which card's comments to show
     currentUser -> the logged-in user ({ _id, name }), from login's data.user
------------------------------------------------------------------- */
export default function CommentSection({ cardId, currentUser }) {
  /* STATE = data that, when it changes, makes React redraw the screen.
     Each useState gives [value, functionToChangeIt]. */
  const [comments, setComments] = useState([]); // the list from the server
  const [text, setText] = useState("");         // what is typed in the "new comment" box
  const [editingId, setEditingId] = useState(null); // which comment is being edited (null = none)
  const [editText, setEditText] = useState("");     // what is typed in the edit box
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");        // the AI's answer ("" = nothing to show)
  const [summarizing, setSummarizing] = useState(false); // true while we wait for the AI

  /* ----------------------------------------------------------------
     3) useEffect = "run this code AFTER the component shows up".
     We use it to fetch the comments once the card is known.
     The array at the end [cardId] means: run again only if cardId changes.
     (Fetching data is a "side effect", which is why it lives here and
     not in the main body that runs on every redraw.)
  ----------------------------------------------------------------- */
  useEffect(() => {
    api
      .get(`/cards/${cardId}/comments`)
      .then((res) => setComments(res.data.data)) // your backend replies { success, data }
      .catch(() => setError("Could not load comments."));
  }, [cardId]);

  /* ----------------------------------------------------------------
     4) ACTIONS. Pattern for every one:
        call the backend -> use its answer to update state -> React redraws.
     We update state from the SERVER's response (not before) so the screen
     always shows what is really saved in the database.

     STATE IS NEVER CHANGED DIRECTLY. We build a NEW array
     (spread, map, filter) and hand it to setComments. React only
     notices a change when it receives a new array, not a mutated one.
  ----------------------------------------------------------------- */
  const addComment = async () => {
    if (!text.trim()) return; // ignore empty comments (the backend also checks)
    try {
      const res = await api.post(`/cards/${cardId}/comments`, { text });
      setComments([...comments, res.data.data]); // copy the old list + add the new one
      setText("");                               // clear the box
    } catch {
      setError("Could not post your comment.");
    }
  };

  const toggleLike = async (id) => {
    try {
      const res = await api.post(`/comments/${id}/like`);
      // map = build a new list, swapping only the comment that changed
      setComments(comments.map((c) => (c._id === id ? res.data.data : c)));
    } catch {
      setError("Could not update the like.");
    }
  };

  const saveEdit = async () => {
    try {
      const res = await api.put(`/comments/${editingId}`, { text: editText });
      setComments(comments.map((c) => (c._id === editingId ? res.data.data : c)));
      setEditingId(null); // leave edit mode
    } catch {
      setError("Could not save your edit.");
    }
  };

  const removeComment = async (id) => {
    try {
      await api.delete(`/comments/${id}`);
      // filter = new list WITHOUT the deleted comment
      setComments(comments.filter((c) => c._id !== id));
    } catch {
      setError("Could not delete the comment.");
    }
  };

  /* AI SUMMARY: same pattern as the other actions (call backend -> save
     answer in state -> React redraws). `summarizing` disables the button
     while we wait, so the user can't click twice (Gemini takes a few seconds).
     Your backend sends a 400 with a message when there are fewer than 3
     comments, so we show that message instead of a generic one:
     e.response.data.message is where axios puts the server's error body. */
  const summarize = async () => {
    setSummarizing(true);
    setSummary("");
    setError("");
    try {
      const res = await api.post(`/cards/${cardId}/comments/summary`);
      setSummary(res.data.data.summary);
    } catch (e) {
      setError(e.response?.data?.message || "Could not generate a summary.");
    } finally {
      setSummarizing(false); // runs on success AND failure
    }
  };

  /* ----------------------------------------------------------------
     5) JSX = what to draw. It's JavaScript that looks like HTML.
        - {curly braces} insert JavaScript values
        - condition && <X/>  or  condition ? <A/> : <B/>
          = CONDITIONAL RENDERING (show something only if...)
        - list.map(...) with key = draws one element per item.
          `key` must be unique so React can tell items apart.
        - value + onChange on an input = CONTROLLED INPUT: React state is
          the single source of truth for what the box contains.
  ----------------------------------------------------------------- */
  return (
    <section className="cs">
      <div className="cs-header">
        {/* speech-bubble icon, like Trello's */}
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path fill="currentColor" d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8l-4 4V5a1 1 0 0 1 1-1zm1 2v10.2L7.2 15H19V6H5zm3 2h8v2H8V8zm0 3h5v2H8v-2z" />
        </svg>
        <h3>Comments and activity</h3>
        <button className="cs-btn" onClick={summarize} disabled={summarizing}>
          {summarizing ? "Summarizing…" : "Summarize"}
        </button>
      </div>

      {summary && (
        <div className="cs-summary">
          <strong>Summary</strong>
          <p>{summary}</p>
          <button className="cs-link" onClick={() => setSummary("")}>Dismiss</button>
        </div>
      )}

      {/* new comment box */}
      <textarea
        className="cs-input"
        placeholder="Write a comment…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={1}
      />
      {text.trim() && (
        <button className="cs-btn cs-save" onClick={addComment}>Save</button>
      )}

      {error && <p className="cs-error">{error}</p>}

      {/* the list: newest first, like Trello. [...comments] copies first
          because reverse() would otherwise change the state array itself */}
      {[...comments].reverse().map((c) => {
        const isMine = c.author?._id === currentUser._id;
        const liked = c.likes.includes(currentUser._id);

        return (
          <div className="cs-item" key={c._id}>
            <div className="cs-avatar">{initials(c.author?.name)}</div>

            <div className="cs-body">
              <strong>{c.author?.name}</strong>{" "}
              <span className="cs-time">{formatTime(c.createdAt)}</span>

              {editingId === c._id ? (
                /* edit mode */
                <>
                  <textarea
                    className="cs-input"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    rows={2}
                  />
                  <button className="cs-btn cs-save" onClick={saveEdit}>Save</button>
                  <button className="cs-btn" onClick={() => setEditingId(null)}>Cancel</button>
                </>
              ) : (
                /* normal mode */
                <>
                  <div className="cs-bubble">{c.text}</div>
                  <div className="cs-actions">
                    <button
                      className={liked ? "cs-like on" : "cs-like"}
                      onClick={() => toggleLike(c._id)}
                    >
                      👍 {c.likes.length > 0 && c.likes.length}
                    </button>

                    {/* only the author sees Edit / Delete (the backend enforces it too) */}
                    {isMine && (
                      <>
                        <button
                          className="cs-link"
                          onClick={() => { setEditingId(c._id); setEditText(c.text); }}
                        >
                          Edit
                        </button>
                        {" • "}
                        <button className="cs-link" onClick={() => removeComment(c._id)}>
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}