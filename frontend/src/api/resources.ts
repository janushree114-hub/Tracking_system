import api from "./client";
import type {
  Asset, Incident, Vulnerability, Paginated, DashboardSummary, User,
} from "../types";

// ---------- Auth ----------
export const login = (username: string, password: string) =>
  api.post("/auth/login/", { username, password });

export const register = (payload: Record<string, unknown>) =>
  api.post("/auth/register/", payload);

export const getMe = () => api.get<User>("/auth/me/");

// ---------- Assets ----------
export const listAssets = (params?: Record<string, unknown>) =>
  api.get<Paginated<Asset>>("/assets/", { params });

export const createAsset = (payload: Partial<Asset>) => api.post<Asset>("/assets/", payload);
export const updateAsset = (id: number, payload: Partial<Asset>) => api.patch<Asset>(`/assets/${id}/`, payload);
export const deleteAsset = (id: number) => api.delete(`/assets/${id}/`);

// ---------- Incidents ----------
export const listIncidents = (params?: Record<string, unknown>) =>
  api.get<Paginated<Incident>>("/incidents/", { params });

export const getIncident = (id: number) => api.get<Incident>(`/incidents/${id}/`);
export const createIncident = (payload: Partial<Incident>) => api.post<Incident>("/incidents/", payload);
export const updateIncident = (id: number, payload: Partial<Incident>) => api.patch<Incident>(`/incidents/${id}/`, payload);
export const deleteIncident = (id: number) => api.delete(`/incidents/${id}/`);
export const addIncidentComment = (id: number, body: string) =>
  api.post(`/incidents/${id}/add_comment/`, { body });
export const assignIncident = (id: number, assigned_to: number) =>
  api.post(`/incidents/${id}/assign/`, { assigned_to });
export const approveIncident = (id: number) => api.post(`/incidents/${id}/approve/`);

// ---------- Vulnerabilities ----------
export const listVulnerabilities = (params?: Record<string, unknown>) =>
  api.get<Paginated<Vulnerability>>("/vulnerabilities/", { params });

export const createVulnerability = (payload: Partial<Vulnerability>) =>
  api.post<Vulnerability>("/vulnerabilities/", payload);
export const updateVulnerability = (id: number, payload: Partial<Vulnerability>) =>
  api.patch<Vulnerability>(`/vulnerabilities/${id}/`, payload);
export const deleteVulnerability = (id: number) => api.delete(`/vulnerabilities/${id}/`);
export const addRemediationStep = (id: number, description: string) =>
  api.post(`/vulnerabilities/${id}/add_step/`, { description });
export const completeRemediationStep = (vulnId: number, stepId: number) =>
  api.post(`/vulnerabilities/${vulnId}/steps/${stepId}/complete/`);

// ---------- Reports / Dashboard ----------
export const getDashboardSummary = () => api.get<DashboardSummary>("/reports/summary/");
export const getIncidentsBySeverity = () => api.get<{ severity: string; count: number }[]>("/reports/incidents-by-severity/");
export const getIncidentsByStatus = () => api.get<{ status: string; count: number }[]>("/reports/incidents-by-status/");
export const getVulnsBySeverity = () => api.get<{ severity: string; count: number }[]>("/reports/vulnerabilities-by-severity/");
export const getVulnsByAsset = () => api.get<{ asset__name: string; count: number }[]>("/reports/vulnerabilities-by-asset/");

// ---------- Users (admin) ----------
export const listUsers = (params?: Record<string, unknown>) => api.get<Paginated<User>>("/auth/users/", { params });
