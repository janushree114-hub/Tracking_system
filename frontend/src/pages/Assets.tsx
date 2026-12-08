import { useEffect, useState, FormEvent } from "react";
import { Plus, Search } from "lucide-react";
import DataTable, { Column } from "../components/DataTable";
import Badge from "../components/Badge";
import Modal from "../components/Modal";
import { listAssets, createAsset } from "../api/resources";
import type { Asset } from "../types";

const ASSET_TYPES = ["SERVER", "WORKSTATION", "APPLICATION", "NETWORK_DEVICE", "DATABASE", "CLOUD_RESOURCE"];
const CRITICALITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export default function Assets() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: "", asset_type: "SERVER", ip_address: "", criticality: "MEDIUM",
    location: "", description: "",
  });

  const fetchAssets = () => {
    setIsLoading(true);
    listAssets({ search: search || undefined, asset_type: typeFilter || undefined })
      .then((res) => setAssets(res.data.results))
      .finally(() => setIsLoading(false));
  };

  useEffect(fetchAssets, [search, typeFilter]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await createAsset({ ...form, ip_address: form.ip_address || null } as any);
    setIsModalOpen(false);
    setForm({ name: "", asset_type: "SERVER", ip_address: "", criticality: "MEDIUM", location: "", description: "" });
    fetchAssets();
  };

  const columns: Column<Asset>[] = [
    { header: "Name", accessor: (r) => <span className="font-medium text-gray-900">{r.name}</span> },
    { header: "Type", accessor: (r) => r.asset_type.replace(/_/g, " ") },
    { header: "IP Address", accessor: (r) => r.ip_address || "—" },
    { header: "Criticality", accessor: (r) => <Badge value={r.criticality} /> },
    { header: "Owner", accessor: (r) => r.owner_name || "Unassigned" },
    { header: "Open Vulns", accessor: (r) => r.vulnerability_count },
    { header: "Incidents", accessor: (r) => r.incident_count },
    { header: "Status", accessor: (r) => (
      <span className={r.is_active ? "text-green-600 text-xs font-medium" : "text-gray-400 text-xs font-medium"}>
        {r.is_active ? "Active" : "Inactive"}
      </span>
    ) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assets</h1>
          <p className="text-sm text-gray-500">Inventory of systems and applications under monitoring</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Add Asset
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input className="input pl-9" placeholder="Search assets..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          {ASSET_TYPES.map((t) => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={assets} keyField={(r) => r.id} isLoading={isLoading} emptyMessage="No assets found." />

      <Modal title="Add New Asset" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <input className="input" placeholder="Asset name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <select className="input" value={form.asset_type} onChange={(e) => setForm({ ...form, asset_type: e.target.value })}>
              {ASSET_TYPES.map((t) => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
            </select>
            <select className="input" value={form.criticality} onChange={(e) => setForm({ ...form, criticality: e.target.value })}>
              {CRITICALITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <input className="input" placeholder="IP address (optional)" value={form.ip_address} onChange={(e) => setForm({ ...form, ip_address: e.target.value })} />
          <input className="input" placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <textarea className="input" placeholder="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button type="submit" className="btn btn-primary w-full">Add Asset</button>
        </form>
      </Modal>
    </div>
  );
}
