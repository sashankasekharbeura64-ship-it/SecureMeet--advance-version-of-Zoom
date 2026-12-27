import { useRef, useState } from "react";
import ZoomMtgEmbedded from "@zoom/meetingsdk/embedded";
import { api } from "./api";
import Camera from "./Camera";

const client = ZoomMtgEmbedded.createClient();

export default function Join({ id, name }) {
  const box = useRef(null);
  const ready = useRef(false);
  const [verified, setVerified] = useState(false);
  const [msg, setMsg] = useState("");

  async function verify(image) {
    try {
      const r = await api(`/meetings/${id}/verify`, { image });
      setVerified(true);
      setMsg(`Face verified. Host approval: ${r.status}.`);
    } catch (e) { setMsg(e.message); }
  }

  async function join() {
    try {
      const details = await api(`/meetings/${id}/join`, {});
      if (!ready.current) {
        await client.init({ zoomAppRoot: box.current, language: "en-US" });
        ready.current = true;
      }
      await client.join({ ...details, userName: name });
      setMsg("");
    } catch (e) { setMsg(e.message || e.reason || "Zoom could not join"); }
  }

  return (
    <section>
      <h2>Join meeting</h2>
      {verified ? <button onClick={join}>Join meeting</button> : <Camera label="Verify my face" onCapture={verify} />}
      {msg && <p className="msg">{msg}</p>}
      <div ref={box} />
    </section>
  );
}
