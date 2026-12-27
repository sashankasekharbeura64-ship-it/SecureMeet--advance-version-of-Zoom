import { useEffect, useState } from "react";
import { api } from "./api";

export default function Dashboard() {
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState("");
  const [f, setF] = useState({ title: "", number: "", passcode: "", limit: 10 });
  const run = async job => {
    try { setMsg(""); if (job) await job(); setList(await api("/meetings")); }
    catch (e) { setMsg(e.message); }
  };
  useEffect(() => { run(); }, []);

  return (
    <>
      <section>
        <h2>New meeting</h2>
        {[["title", "Title"], ["number", "Zoom meeting number"], ["passcode", "Zoom passcode"], ["limit", "Participant limit"]].map(([k, label]) => (
          <label key={k}>{label}<input value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>
        ))}
        <button onClick={() => run(() => api("/meetings", f))}>Create meeting</button>
        {msg && <p className="msg">{msg}</p>}
      </section>
      <section>
        <h2>Your meetings</h2>
        <button onClick={() => run()}>Refresh</button>
        {list.length === 0 && <p>No meetings yet. Create one above.</p>}
        {list.map(m => (
          <article key={m._id}>
            <h3>{m.title}</h3>
            <p>Invite link: <code>{`${location.origin}/?meeting=${m._id}`}</code></p>
            {m.participants.map(p => (
              <p key={p._id}>
                {p.user.name} ({p.user.email}), {p.status}{" "}
                <button onClick={() => run(() => api(`/meetings/${m._id}/decision`, { userId: p.user._id, approve: true }))}>Approve</button>{" "}
                <button onClick={() => run(() => api(`/meetings/${m._id}/decision`, { userId: p.user._id, approve: false }))}>Reject</button>
              </p>
            ))}
          </article>
        ))}
      </section>
    </>
  );
}
