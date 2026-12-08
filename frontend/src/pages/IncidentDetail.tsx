import { useEffect, useState, FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import Badge from "../components/Badge";
import { getIncident, updateIncident, addIncidentComment } from "../api/resources";
import type { Incident } from "../types";

const STATUSES = ["OPEN", "IN_PROGRESS", "PENDING_APPROVAL", "RESOLVED", "CLOSED"];

export default function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState<Incident | null>(null);
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchIncident = () => {
    if (!id) return;
    getIncident(Number(id)).then((res) => setIncident(res.data)).finally(() => setIsLoading(false));
  };

  useEffect(fetchIncident, [id]);

  const handleStatusChange = async (status: string) => {
    if (!incident) return;
    await updateIncident(incident.id, { status: status as any });
    fetchIncident();
  };

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!incident || !comment.trim()) return;
    await addIncidentComment(incident.id, comment);
    setComment("");
    fetchIncident();
  };

  if (isLoading) return <div className="text-gray-400 text-sm">Loading...</div>;
  if (!incident) return <div className="text-gray-400 text-sm">Incident not found.</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="card space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{incident.title}</h1>
            <p className="text-sm text-gray-500 mt-1">
              Reported by {incident.reported_by_name} · {new Date(incident.created_at).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-2">
            <Badge value={incident.severity} />
            <Badge value={incident.status} />
          </div>
        </div>
        <p className="text-gray-700 text-sm">{incident.description}</p>

        <div className="grid grid-cols-2 gap-4 pt-2 text-sm">
          <div>
            <p className="text-gray-500">Category</p>
            <p className="font-medium text-gray-900">{incident.category.replace(/_/g, " ")}</p>
          </div>
          <div>
            <p className="text-gray-500">Related Asset</p>
            <p className="font-medium text-gray-900">{incident.asset_name || "—"}</p>
          </div>
          <div>
            <p className="text-gray-500">Assigned To</p>
            <p className="font-medium text-gray-900">{incident.assigned_to_name || "Unassigned"}</p>
          </div>
          <div>
            <p className="text-gray-500">Detected At</p>
            <p className="font-medium text-gray-900">{new Date(incident.detected_at).toLocaleString()}</p>
          </div>
        </div>

        <div className="pt-2">
          <label className="block text-xs text-gray-500 mb-1">Update Status</label>
          <select
            className="input w-auto"
            value={incident.status}
            onChange={(e) => handleStatusChange(e.target.value)}
          >
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-3">Activity & Comments</h2>
        <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
          {incident.comments?.length ? (
            incident.comments.map((c) => (
              <div key={c.id} className="bg-gray-50 rounded-lg p-3 text-sm">
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-gray-900">{c.author_name}</span>
                  <span className="text-gray-400 text-xs">{new Date(c.created_at).toLocaleString()}</span>
                </div>
                <p className="text-gray-700">{c.body}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400">No comments yet.</p>
          )}
        </div>
        <form onSubmit={handleAddComment} className="flex gap-2">
          <input
            className="input"
            placeholder="Add a comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button type="submit" className="btn btn-primary shrink-0">
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
