const API_BASE = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      typeof data?.detail === "string"
        ? data.detail
        : data?.detail?.message || "Request failed";
    const err = new Error(msg);
    err.status = res.status;
    err.payload = data;
    throw err;
  }
  return data;
}

export const api = {
  health: () => request("/api/health"),

  getProfile: () => request("/api/profile"),

  loadDemoProfile: () => request("/api/profile/demo", { method: "POST" }),

  uploadCv: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/api/profile/upload-cv", { method: "POST", body: form });
  },

  saveProfile: (payload) =>
    request("/api/profile/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  getMatches: () => request("/api/matches"),

  getPersonDetail: (founderId, checkDns = false, signal) =>
    request(`/api/matches/${encodeURIComponent(founderId)}?check_dns=${checkDns}`, { signal }),

  draftEmail: (founderId, step = "day0", signal) =>
    request("/api/outreach/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ founder_id: founderId, step }),
      signal,
    }),

  validateEmail: (founderId, subject, body, signal) =>
    request("/api/outreach/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ founder_id: founderId, subject, body }),
      signal,
    }),

  sendTestEmail: (payload) =>
    request("/api/outreach/send-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  getTracker: () => request("/api/outreach/tracker"),

  updateTrackerStatus: (trackId, status) =>
    request(`/api/outreach/tracker/${encodeURIComponent(trackId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }),

  addStartupFounder: (payload) =>
    request("/api/startups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  importStartupsCsv: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/api/startups/import-csv", { method: "POST", body: form });
  },
};
