import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid, Legend,
} from "recharts";
import { ShieldAlert, Bug, Server, AlertTriangle } from "lucide-react";
import StatCard from "../components/StatCard";
import {
  getDashboardSummary, getIncidentsBySeverity, getIncidentsByStatus,
  getVulnsBySeverity, getVulnsByAsset,
} from "../api/resources";
import type { DashboardSummary } from "../types";

const SEVERITY_COLORS: Record<string, string> = {
  LOW: "#16a34a", MEDIUM: "#d97706", HIGH: "#ea580c", CRITICAL: "#dc2626",
};

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [incidentsBySeverity, setIncidentsBySeverity] = useState<any[]>([]);
  const [incidentsByStatus, setIncidentsByStatus] = useState<any[]>([]);
  const [vulnsBySeverity, setVulnsBySeverity] = useState<any[]>([]);
  const [vulnsByAsset, setVulnsByAsset] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getDashboardSummary(), getIncidentsBySeverity(), getIncidentsByStatus(),
      getVulnsBySeverity(), getVulnsByAsset(),
    ])
      .then(([s, is, ist, vs, va]) => {
        setSummary(s.data);
        setIncidentsBySeverity(is.data);
        setIncidentsByStatus(ist.data);
        setVulnsBySeverity(vs.data);
        setVulnsByAsset(va.data);
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <div className="text-gray-400 text-sm">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Security Dashboard</h1>
        <p className="text-sm text-gray-500">Overview of incidents, vulnerabilities, and assets</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Open Incidents" value={summary?.open_incidents ?? 0} icon={ShieldAlert} tone="danger" />
        <StatCard label="Critical Incidents" value={summary?.critical_incidents ?? 0} icon={AlertTriangle} tone="warning" />
        <StatCard label="Open Vulnerabilities" value={summary?.open_vulnerabilities ?? 0} icon={Bug} tone="warning" />
        <StatCard label="Active Assets" value={summary?.total_assets ?? 0} icon={Server} tone="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Incidents by Severity</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={incidentsBySeverity} dataKey="count" nameKey="severity" outerRadius={90} label>
                {incidentsBySeverity.map((entry, i) => (
                  <Cell key={i} fill={SEVERITY_COLORS[entry.severity] || "#94a3b8"} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Incidents by Status</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={incidentsByStatus}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Vulnerabilities by Severity</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={vulnsBySeverity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="severity" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {vulnsBySeverity.map((entry, i) => (
                  <Cell key={i} fill={SEVERITY_COLORS[entry.severity] || "#94a3b8"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Top Assets by Open Vulnerabilities</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={vulnsByAsset} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" allowDecimals={false} />
              <YAxis dataKey="asset__name" type="category" width={100} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#dc2626" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
