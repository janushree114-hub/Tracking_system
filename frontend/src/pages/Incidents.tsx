import { useEffect, useState, FormEvent } from "react";
import { Plus, Search } from "lucide-react";
import DataTable, { Column } from "../components/DataTable";
import Badge from "../components/Badge";
import Modal from "../components/Modal";
import { listIncidents, createIncident, listAssets } from "../api/resources";
import type { Incident, Asset } from "../types";
import { useNavigate } from "react-router-dom";

const SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const STATUSES = ["OPEN", "IN_PROGRESS", "PENDING_APPROVAL", "RESOLVED", "CLOSED"];
const CATEGORIES = ["MALWARE", "PHISHING", "DATA_BREACH", "UNAUTHORIZED_ACCESS", "DOS", "INSIDER_THREAT", "OTHER"];

export default function Incidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "", description: "", category: "OTHER", severity: "MEDIUM",
    asset: "", detected_at: "",
  });

  const fetchIncidents = () => {
    setIsLoading(true);
    listIncidents({
      search: search || undefined,
      severity: severityFilter || undefined,
      status: statusFilter || undefined,
    })
      .then((res) => setIncidents(res.data.results))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchIncidents();
    listAssets().then((res) => setAssets(res.data.results));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, severityFilter, statusFilter]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await createIncident({
      ...form,
      asset: form.asset ? Number(form.asset) : null,
      detected_at: form.detected_at || new Date().toISOString(),
    } as any);
    setIsModalOpen(false);
    setForm({ title: "", description: "", category: "OTHER", severity: "MEDIUM", asset: "", detected_at: "" });
    fetchIncidents();
  };

  const columns: Column<Incident>[] = [
    { header: "Title", accessor: (r) => <span className="font-medium text-gray-900">{r.title}</span> },
    { header: "Category", accessor: (r) => r.category.replace(/_/g, " ") },
    { header: "Severity", accessor: (r) => <Badge value={r.severity} /> },
    { header: "Status", accessor: (r) => <Badge value={r.status} /> },
    { header: "Asset", accessor: (r) => r.asset_name || "—" },
    { header: "Assigned To", accessor: (r) => r.assigned_to_name || "Unassigned" },
    { header: "Reported", accessor: (r) => new Date(r.created_at).toLocaleDateString() },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Incidents</h1>
          <p className="text-sm text-gray-500">Track and respond to security incidents</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> New Incident
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            className="input pl-9"
            placeholder="Search incidents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input w-auto" value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
          <option value="">All Severities</option>
          {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={incidents}
        keyField={(r) => r.id}
        isLoading={isLoading}
        onRowClick={(r) => navigate(`/incidents/${r.id}`)}
        emptyMessage="No incidents found."
      />

      <Modal title="Report New Incident" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <input className="input" placeholder="Title" required
            value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea className="input" placeholder="Description" rows={3} required
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}
            </select>
            <select className="input" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
              {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <select className="input" value={form.asset} onChange={(e) => setForm({ ...form, asset: e.target.value })}>
            <option value="">No related asset</option>
            {assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Detected at</label>
            <input type="datetime-local" className="input"
              value={form.detected_at} onChange={(e) => setForm({ ...form, detected_at: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary w-full">Create Incident</button>
        </form>
      </Modal>
    </div>
  );
}
