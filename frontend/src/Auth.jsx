import { useState } from "react";
import { api } from "./api";
import Camera from "./Camera";

export default function Auth({ onLogin }) {
  const [isNew, setNew] = useState(false);
  const [f, setF] = useState({ name: "", email: "", password: "", consent: false });
  const [msg, setMsg] = useState("");
  const set = e => setF({ ...f, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function send(image) {
    try {
      const s = await api(isNew ? "/register" : "/login", { ...f, image });
      sessionStorage.setItem("token", s.token);
      onLogin(s.name);
    } catch (e) { setMsg(e.message); }
  }

  return (
    <section>
      <h2>{isNew ? "Create account" : "Log in"}</h2>
      {isNew && <input name="name" placeholder="Full name" onChange={set} />}
      <input name="email" type="email" placeholder="Email" onChange={set} />
      <input name="password" type="password" placeholder="Password (8+ characters)" onChange={set} />
      {isNew ? (
        <>
          <label><input name="consent" type="checkbox" onChange={set} /> I agree that SecureMeet stores an encrypted face template to verify me.</label>
          <Camera label="Capture face and register" onCapture={send} />
        </>
      ) : <button onClick={() => send()}>Log in</button>}
      {msg && <p className="msg">{msg}</p>}
      <button className="link" onClick={() => { setNew(!isNew); setMsg(""); }}>
        {isNew ? "I already have an account" : "Create an account"}
      </button>
    </section>
  );
}
