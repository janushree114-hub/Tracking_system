import { useEffect, useState, FormEvent } from "react";
import { Plus, Search } from "lucide-react";
import DataTable, { Column } from "../components/DataTable";
import Badge from "../components/Badge";
import Modal from "../components/Modal";
import { listVulnerabilities, createVulnerability, listAssets } from "../api/resources";
import type { Vulnerability, Asset } from "../types";

const SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const STATUSES = ["OPEN", "IN_REMEDIATION", "MITIGATED", "RESOLVED", "ACCEPTED_RISK"];

export default function Vulnerabilities() {
  const [vulns, setVulns] = useState<Vulnerability[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: "", cve_id: "", description: "", asset: "", severity: "MEDIUM",
    cvss_score: "", discovered_at: "", due_date: "",
  });

  const fetchVulns = () => {
    setIsLoading(true);
    listVulnerabilities({ search: search || undefined, severity: severityFilter || undefined })
      .then((res) => setVulns(res.data.results))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchVulns();
    listAssets().then((res) => setAssets(res.data.results));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, severityFilter]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await createVulnerability({
      ...form,
      asset: Number(form.asset),
      cvss_score: form.cvss_score ? Number(form.cvss_score) : null,
      discovered_at: form.discovered_at || new Date().toISOString(),
      due_date: form.due_date || null,
    } as any);
    setIsModalOpen(false);
    setForm({ title: "", cve_id: "", description: "", asset: "", severity: "MEDIUM", cvss_score: "", discovered_at: "", due_date: "" });
    fetchVulns();
  };

  const columns: Column<Vulnerability>[] = [
    { header: "Title", accessor: (r) => <span className="font-medium text-gray-900">{r.title}</span> },
    { header: "CVE ID", accessor: (r) => r.cve_id || "—" },
    { header: "Asset", accessor: (r) => r.asset_name },
    { header: "Severity", accessor: (r) => <Badge value={r.severity} /> },
    { header: "CVSS", accessor: (r) => r.cvss_score ?? "—" },
    { header: "Status", accessor: (r) => <Badge value={r.status} /> },
    {
      header: "Remediation",
      accessor: (r) => (
        <div className="w-24 bg-gray-100 rounded-full h-2">
          <div className="bg-brand-600 h-2 rounded-full" style={{ width: `${r.steps_progress}%` }} />
        </div>
      ),
    },
    { header: "Due", accessor: (r) => r.due_date ? new Date(r.due_date).toLocaleDateString() : "—" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vulnerabilities</h1>
          <p className="text-sm text-gray-500">Track and remediate discovered vulnerabilities</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Log Vulnerability
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input className="input pl-9" placeholder="Search by title or CVE..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
          <option value="">All Severities</option>
          {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={vulns} keyField={(r) => r.id} isLoading={isLoading} emptyMessage="No vulnerabilities found." />

      <Modal title="Log New Vulnerability" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <input className="input" placeholder="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input" placeholder="CVE ID (optional, e.g. CVE-2024-12345)" value={form.cve_id} onChange={(e) => setForm({ ...form, cve_id: e.target.value })} />
          <textarea className="input" placeholder="Description" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <select className="input" required value={form.asset} onChange={(e) => setForm({ ...form, asset: e.target.value })}>
            <option value="">Select affected asset</option>
            {assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select className="input" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
              {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input className="input" type="number" step="0.1" min="0" max="10" placeholder="CVSS score" value={form.cvss_score} onChange={(e) => setForm({ ...form, cvss_score: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Due date</label>
            <input type="date" className="input" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary w-full">Log Vulnerability</button>
        </form>
      </Modal>
    </div>
  );
}
