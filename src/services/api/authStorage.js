const ADMIN_ROLES = [
  "super-admin",
  "user-administrator",
  "role-administrator",
  "permission-administrator",
];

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

export function getPostLoginPath(user) {
  const roles = (user?.roles || []).map((role) =>
    (typeof role === "string" ? role : role.name).toLowerCase(),
  );

  if (roles.some((role) => ADMIN_ROLES.includes(role))) {
    return "/admin/dashboard";
  }

  const isCompanyOwner = (user?.companies || []).some(
    (company) => company.role?.toLowerCase() === "owner",
  );

  return isCompanyOwner ? "/company/dashboard" : "/";
}
