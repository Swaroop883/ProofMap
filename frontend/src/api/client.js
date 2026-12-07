
import {
  addLocalStartupFounder,
  draftLocalEmail,
  getLocalHealth,
  getLocalMatches,
  getLocalPersonDetail,
  getLocalProfile,
  getLocalTracker,
  importLocalStartupsCsv,
  loadLocalDemoProfile,
  saveLocalProfile,
  sendLocalTestEmail,
  syncProfileToLocalState,
  updateLocalTrackerStatus,
  uploadLocalCv,
  validateLocalEmail,
} from "../data/fallbackEngine.js";

// Production backend URL is used when deploying to Render.
// Local development continues to use localhost.
const ENV_API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  "";

const DEFAULT_API_BASE =
  typeof import.meta !== "undefined" && import.meta.env?.PROD
    ? "https://proofmap.onrender.com"
    : "http://127.0.0.1:8000";

function getCandidateBases() {
  const configuredBase = (ENV_API_BASE || DEFAULT_API_BASE).replace(
    /\/+$/,
    ""
  );

  // Never try localhost or the frontend's own domain in production.
  return [configuredBase];
}

let preferredBase = null;
let backendOnline = false;
let pendingLocalProfileSync = false;

async function tryFetchFromBase(base, path, options = {}) {
  const res = await fetch(`${base}${path}`, options);

  const contentType = (
    res.headers.get("content-type") || ""
  ).toLowerCase();

  if (res.status >= 500) {
    const proxyErr = new Error("Backend gateway unavailable");
    proxyErr.isUnreachable = true;
    throw proxyErr;
  }

  if (!contentType.includes("application/json")) {
    const nonJsonErr = new Error(
      "Endpoint returned non-JSON response"
    );
    nonJsonErr.isUnreachable = true;
    throw nonJsonErr;
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg =
      typeof data?.detail === "string"
        ? data.detail
        : data?.detail?.message || "Request failed";

    if (
      res.status === 405 ||
      (res.status === 404 &&
        (msg.toLowerCase() === "not found" ||
          msg === "Request failed"))
    ) {
      const routeMissingErr = new Error(
        `Backend route not found: ${path}`
      );
      routeMissingErr.isUnreachable = true;
      throw routeMissingErr;
    }

    const err = new Error(msg);
    err.status = res.status;
    err.payload = data;
    err.isBackendHttpError = true;
    throw err;
  }

  if (
    path === "/api/health" &&
    data?.app &&
    data.app !== "ProofMap"
  ) {
    const wrongAppErr = new Error(
      "Target server is not ProofMap"
    );
    wrongAppErr.isUnreachable = true;
    throw wrongAppErr;
  }

  return data;
}

async function requestBackend(path, options = {}) {
  const candidates = getCandidateBases();

  const ordered =
    preferredBase !== null && candidates.includes(preferredBase)
      ? [
          preferredBase,
          ...candidates.filter((b) => b !== preferredBase),
        ]
      : candidates;

  let lastErr = null;

  for (const base of ordered) {
    try {
      const data = await tryFetchFromBase(base, path, options);

      preferredBase = base;
      backendOnline = true;

      return data;
    } catch (err) {
      if (err?.name === "AbortError") {
        throw err;
      }

      if (err?.isBackendHttpError) {
        preferredBase = base;
        backendOnline = true;
        throw err;
      }

      if (preferredBase === base) {
        preferredBase = null;
      }

      lastErr = err;
    }
  }

  backendOnline = false;

  const unreachableErr =
    lastErr || new Error("Backend unreachable");

  unreachableErr.isUnreachable = true;

  throw unreachableErr;
}

async function syncPendingLocalProfileIfNeeded() {
  if (!pendingLocalProfileSync) return;

  const localProf = getLocalProfile().profile;

  if (!localProf || !localProf.email) {
    pendingLocalProfileSync = false;
    return;
  }

  try {
    await requestBackend("/api/profile/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(localProf),
    });

    pendingLocalProfileSync = false;
  } catch {
    // Keep pending flag if backend is still unavailable.
  }
}

async function withFallback(backendCall, localFallbackCall) {
  try {
    await syncPendingLocalProfileIfNeeded();
    return await backendCall();
  } catch (err) {
    if (
      err?.name === "AbortError" ||
      err?.isBackendHttpError
    ) {
      throw err;
    }

    return await localFallbackCall();
  }
}

export const api = {
  isBackendConnected: () => backendOnline,

  health: () =>
    withFallback(
      () => requestBackend("/api/health"),
      () => getLocalHealth()
    ),

  getProfile: () =>
    withFallback(
      async () => {
        const res = await requestBackend("/api/profile");

        if (res?.profile) {
          syncProfileToLocalState(res.profile);
        } else {
          const localProf = getLocalProfile().profile;

          if (localProf && localProf.email) {
            const saved = await requestBackend(
              "/api/profile/save",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(localProf),
              }
            );

            return { profile: saved.profile };
          }
        }

        return res;
      },
      () => getLocalProfile()
    ),

  loadDemoProfile: () =>
    withFallback(
      async () => {
        const res = await requestBackend(
          "/api/profile/demo",
          { method: "POST" }
        );

        if (res?.profile) {
          syncProfileToLocalState(res.profile);
        }

        return res;
      },
      () => {
        pendingLocalProfileSync = true;
        return loadLocalDemoProfile();
      }
    ),

  uploadCv: async (file) => {
    try {
      await syncPendingLocalProfileIfNeeded();

      const form = new FormData();
      form.append("file", file, file?.name || "resume.txt");

      return await requestBackend(
        "/api/profile/upload-cv",
        {
          method: "POST",
          body: form,
        }
      );
    } catch (err) {
      if (
        err?.isBackendHttpError &&
        err?.status === 400
      ) {
        throw err;
      }

      return await uploadLocalCv(file);
    }
  },

  saveProfile: (payload) =>
    withFallback(
      async () => {
        const res = await requestBackend(
          "/api/profile/save",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          }
        );

        if (res?.profile) {
          syncProfileToLocalState(res.profile);
        }

        return res;
      },
      () => {
        pendingLocalProfileSync = true;
        return saveLocalProfile(payload);
      }
    ),

  getMatches: () =>
    withFallback(
      () => requestBackend("/api/matches"),
      () => getLocalMatches()
    ),

  getPersonDetail: (founderId, checkDns = false, signal) =>
    withFallback(
      () =>
        requestBackend(
          `/api/matches/${encodeURIComponent(
            founderId
          )}?check_dns=${checkDns}`,
          { signal }
        ),
      () => getLocalPersonDetail(founderId, checkDns, signal)
    ),

  draftEmail: (founderId, step = "day0", signal) =>
    withFallback(
      () =>
        requestBackend("/api/outreach/draft", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            founder_id: founderId,
            step,
          }),
          signal,
        }),
      () => draftLocalEmail(founderId, step)
    ),

  validateEmail: (founderId, subject, body, signal) =>
    withFallback(
      () =>
        requestBackend("/api/outreach/validate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            founder_id: founderId,
            subject,
            body,
          }),
          signal,
        }),
      () => validateLocalEmail(founderId, subject, body)
    ),

  sendTestEmail: (payload) =>
    withFallback(
      () =>
        requestBackend("/api/outreach/send-test", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }),
      () => sendLocalTestEmail(payload)
    ),

  getTracker: () =>
    withFallback(
      () => requestBackend("/api/outreach/tracker"),
      () => getLocalTracker()
    ),

  updateTrackerStatus: (trackId, status) =>
    withFallback(
      () =>
        requestBackend(
          `/api/outreach/tracker/${encodeURIComponent(trackId)}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ status }),
          }
        ),
      () => updateLocalTrackerStatus(trackId, status)
    ),

  addStartupFounder: (payload) =>
    withFallback(
      () =>
        requestBackend("/api/startups", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }),
      () => addLocalStartupFounder(payload)
    ),

  importStartupsCsv: (file) =>
    withFallback(
      () => {
        const form = new FormData();
        form.append("file", file, file?.name || "startups.csv");

        return requestBackend(
          "/api/startups/import-csv",
          {
            method: "POST",
            body: form,
          }
        );
      },
      () => importLocalStartupsCsv(file)
    ),
};
