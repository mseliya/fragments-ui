const apiUrl = process.env.API_URL || "http://localhost:8080";

export async function getUserFragments(user) {
  console.log("Requesting user fragments data...");
  try {
    const fragmentsUrl = new URL("/v1/fragments?expand=1", apiUrl);
    const res = await fetch(fragmentsUrl, {
      headers: user.authorizationHeaders(),
    });
    if (!res.ok) {
      throw new Error(`${res.status} ${res.statusText}`);
    }
    const data = await res.json();
    console.log("Successfully got user fragments data", { data });
    return data;
  } catch (err) {
    console.error("Unable to call GET /v1/fragments", { err });
    throw err;
  }
}

export async function createFragment(user, content, type) {
  console.log("Creating fragment", { type });
  try {
    const fragmentsUrl = new URL("/v1/fragments", apiUrl);
    const res = await fetch(fragmentsUrl, {
      method: "POST",
      headers: user.authorizationHeaders(type),
      body: content,
    });
    if (!res.ok) {
      throw new Error(`${res.status} ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    console.error("Unable to call POST /v1/fragments", { err });
    throw err;
  }
}
