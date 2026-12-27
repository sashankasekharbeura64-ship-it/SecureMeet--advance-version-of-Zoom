export async function api(path, body) {
  const r = await fetch("/api" + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + sessionStorage.getItem("token") },
    body: body && JSON.stringify(body)
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error);
  return data;
}
