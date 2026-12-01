function accessToken() {
  return localStorage.getItem("access_token") || localStorage.getItem("token");
}
export function setAccessToken(value) { localStorage.setItem("access_token", value); }
export function clearAccessToken() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("token");
  fetch("/api/auth/logout", { method: "POST", keepalive: true }).catch(() => {});
}
async function request(path, { method, body, query, headers = {}, auth = true }) {
  const url = new URL("/api/" + (path.startsWith("/") ? path.slice(1) : path), window.location.origin);
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value != null && value !== "") url.searchParams.set(key, String(value));
  });
  const options = {method, headers:{...headers}};
  if (body !== undefined) { options.headers["Content-Type"] = "application/json"; options.body=JSON.stringify(body); }
  const token = auth && accessToken();
  if (token) options.headers.Authorization = "Bearer " + token;
  const response = await fetch(url, options);
  const data = (response.headers.get("content-type") || "").includes("application/json") ? await response.json() : await response.text();
  if (!response.ok) {
    const detail = data?.detail || data?.message;
    const message = Array.isArray(detail) ? detail.map(error => [error.loc?.slice(1).join("."),error.msg].filter(Boolean).join(" — ")).join("; ") : detail;
    throw new Error(message || "Request failed (" + response.status + ")");
  }
  return data;
}
export function apiGet(path,query,options={}) {return request(path,{...options,method:"GET",query});}
export function apiPost(path,body,options={}) {return request(path,{...options,method:"POST",body});}
export function assetUrl(value) {
  if (!value) return "";
  if (["https:", "http:"].some(protocol => value.toLowerCase().startsWith(protocol + "//")) || value.startsWith("data:")) return value;
  return new URL(value.startsWith("/") ? value : "/"+value, window.location.origin).toString();
}
