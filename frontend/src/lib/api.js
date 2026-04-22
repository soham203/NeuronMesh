"use client";

/**
 * API helper – centralized fetch wrapper with auth headers
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem("auth_token");

    const headers = {
        "Content-Type": "application/json",
        ...options.headers,
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(error.error || `HTTP ${res.status}`);
    }

    return res.json();
}

// ─── API Methods ────────────────────────────────────────

export const api = {
    // Auth
    getMe: () => apiFetch("/auth/me"),
    updateRole: (role) =>
        apiFetch("/auth/role", { method: "PATCH", body: JSON.stringify({ role }) }),

    // Training Jobs
    getJobs: (params = "") => apiFetch(`/jobs${params ? `?${params}` : ""}`),
    getJob: (id) => apiFetch(`/jobs/${id}`),
    createJob: (data) =>
        apiFetch("/jobs", { method: "POST", body: JSON.stringify(data) }),
    startJob: (id) =>
        apiFetch(`/jobs/${id}/start`, { method: "PATCH" }),

    // Nodes
    getNodes: () => apiFetch("/nodes"),
    registerNode: (data) =>
        apiFetch("/nodes", { method: "POST", body: JSON.stringify(data) }),
    updateNodeStatus: (status) =>
        apiFetch("/nodes/status", { method: "PATCH", body: JSON.stringify({ status }) }),

    // Contributions
    getContributions: (jobId) => apiFetch(`/contributions/job/${jobId}`),
    submitContribution: (data) =>
        apiFetch("/contributions", { method: "POST", body: JSON.stringify(data) }),

    // Rewards
    getRewards: () => apiFetch("/rewards"),
    getRewardStats: () => apiFetch("/rewards/stats"),

    // Health
    health: () => apiFetch("/health"),
};
