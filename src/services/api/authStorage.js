export function saveAuth(data) {
  if (data.token) localStorage.setItem("auth_token", data.token);
  if (data.user) localStorage.setItem("auth_user", JSON.stringify(data.user));
  window.dispatchEvent(
    new CustomEvent("auth-changed", { detail: data.user || null }),
  );
}

export function clearAuth() {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("auth_user");
  window.dispatchEvent(new CustomEvent("auth-changed", { detail: null }));
}

export function getAuthUser() {
  const user = localStorage.getItem("auth_user");
  return user ? JSON.parse(user) : null;
}
