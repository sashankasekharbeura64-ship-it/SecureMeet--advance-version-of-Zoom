import { useState } from "react";
import Auth from "./Auth";
import Dashboard from "./Dashboard";
import Join from "./Join";

export default function App() {
  const [name, setName] = useState("");
  const meeting = new URLSearchParams(location.search).get("meeting");
  return (
    <main>
      <h1>SecureMeet</h1>
      {!name ? <Auth onLogin={setName} /> : meeting ? <Join id={meeting} name={name} /> : <Dashboard />}
    </main>
  );
}
