import { useEffect, useRef, useState } from "react";

export default function Camera({ label, onCapture }) {
  const video = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stream, closed = false;
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      .then(s => {
        if (closed) return s.getTracks().forEach(t => t.stop());
        stream = s;
        video.current.srcObject = s;
      })
      .catch(() => setError("Allow camera access, then reload the page."));
    return () => { closed = true; stream?.getTracks().forEach(t => t.stop()); };
  }, []);

  function capture() {
    const v = video.current;
    if (!v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    onCapture(c.toDataURL("image/jpeg", 0.9));
  }

  return (
    <div>
      <video ref={video} autoPlay playsInline muted />
      {error && <p className="msg">{error}</p>}
      <button type="button" onClick={capture}>{label}</button>
    </div>
  );
}
