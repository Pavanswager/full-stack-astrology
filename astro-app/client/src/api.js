const API_URL = "http://localhost:5000";

export async function api(path, method = "GET", body) {
  const token = localStorage.getItem("token");

  const res = await fetch(API_URL + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch (err) {
    throw new Error("Server sent an invalid reply. Calling: " + API_URL + path);
  }

  if (!res.ok) throw new Error(data.error || "Cannot reach server. Calling: " + API_URL + path);

  return data;
}