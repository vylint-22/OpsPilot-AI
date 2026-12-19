
import { useEffect, useState } from 'react';
import {
  Search, RefreshCw, AlertTriangle, CheckCircle2,
  Clock, ArrowUpCircle, X, FileCheck
} from 'lucide-react';
import api from '../services/api';

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showResolution, setShowResolution] = useState(false);
  const [resolvedBy, setResolvedBy] = useState('OpsPilot Admin');
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [escalating, setEscalating] = useState(false);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/incidents');
      const data = response.data;
      setIncidents(Array.isArray(data) ? data : data.data || data.incidents || []);
    } catch {
      setMessage('Unable to load incidents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const updateStatus = async (id, nextStatus) => {
    try {
      await api.patch(`/incidents/${id}/status`, { status: nextStatus });
      setMessage(`Incident updated to ${nextStatus}`);
      setSelected(null);
      await fetchIncidents();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Status update failed');
    }
  };

  const escalateIncident = async (id) => {
    setEscalating(true);

    try {
      const response = await api.post(`/incidents/${id}/escalate`, {
        level: 'CRITICAL'
      });

      setMessage(response.data?.message || 'Incident escalation successful');
      setSelected(null);
      await fetchIncidents();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Escalation failed');
    } finally {
      setEscalating(false);
    }
  };

  const resolveIncident = async (event) => {
    event.preventDefault();

    if (resolutionSummary.trim().length < 10) {
      setMessage('Resolution summary must contain at least 10 characters');
      return;
    }

    setSubmitting(true);

    try {
      await api.patch(`/incidents/${selected._id}/resolve`, {
        resolvedBy: resolvedBy.trim(),
        resolutionSummary: resolutionSummary.trim()
      });

      setMessage('Incident successfully resolved');
      setSelected(null);
      setShowResolution(false);
      setResolutionSummary('');
      setResolvedBy('OpsPilot Admin');
      await fetchIncidents();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Incident resolution failed');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = incidents.filter(item => {
    const term = search.toLowerCase();

    const matchesSearch =
      item.serviceName?.toLowerCase().includes(term) ||
      item.incidentId?.toLowerCase().includes(term) ||
      item.assignedTeam?.toLowerCase().includes(term);

    return matchesSearch &&
      (severity === 'ALL' || item.severity === severity) &&
      (status === 'ALL' || item.status === status);
  });

  const severityColor = {
    CRITICAL: 'text-red-400 bg-red-400/10',
    HIGH: 'text-orange-400 bg-orange-400/10',
    MEDIUM: 'text-yellow-400 bg-yellow-400/10',
    LOW: 'text-[#F2F0EA] bg-white/10'
  };

  return (
    <div className="min-h-screen bg-[#090909] text-[#F2F0EA] p-5 md:p-8">
      <div className="flex flex-wrap justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-[#F2F0EA]/45">Workspace / Incidents</p>
          <h1 className="text-3xl font-bold text-[#F2F0EA] mt-2">Incident Management</h1>
          <p className="text-[#F2F0EA]/65 mt-2">
            Monitor, investigate and manage infrastructure incidents.
          </p>
        </div>
        <button onClick={fetchIncidents} className="flex items-center gap-2 bg-[#F2F0EA] text-[#090909] px-4 py-3 rounded-xl hover:bg-white">
          <RefreshCw size={18}/> Refresh
        </button>
      </div>

      {message && (
        <div className="flex justify-between bg-white/[0.07] border border-white/15 text-[#F2F0EA] p-4 rounded-xl mb-5">
          {message}
          <button onClick={() => setMessage('')}><X size={18}/></button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          ['Total', incidents.length, Clock],
          ['Open', incidents.filter(i => i.status === 'OPEN').length, AlertTriangle],
          ['Resolved', incidents.filter(i => i.status === 'RESOLVED').length, CheckCircle2]
        ].map(([label, value, Icon]) => (
          <div key={label} className="bg-[#111111] border border-white/10 p-5 rounded-2xl">
            <div className="flex justify-between text-[#F2F0EA]/65">
              {label}<Icon size={20}/>
            </div>
            <p className="text-3xl font-bold text-[#F2F0EA] mt-3">{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#111111] border border-white/10 rounded-2xl p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-[#F2F0EA]/45" size={19}/>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search incidents..."
              className="w-full bg-[#111111] border border-white/15 rounded-xl py-3 pl-10 pr-3 outline-none focus:border-white/50"/>
          </div>
          <select value={severity} onChange={e => setSeverity(e.target.value)}
            className="bg-[#111111] border border-white/15 rounded-xl p-3">
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="bg-[#111111] border border-white/15 rounded-xl p-3">
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      <div className="bg-[#111111] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-white/10">
          <h2 className="font-semibold text-[#F2F0EA]">Incident Records ({filtered.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#151515] text-[#F2F0EA]/65">
              <tr>
                <th className="p-4">Service</th>
                <th className="p-4">Incident ID</th>
                <th className="p-4">Severity</th>
                <th className="p-4">Status</th>
                <th className="p-4">Assigned Team</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item._id} className="border-t border-white/10 hover:bg-white/[0.04]">
                  <td className="p-4 text-[#F2F0EA]">{item.serviceName}</td>
                  <td className="p-4 text-[#F2F0EA]/65">{item.incidentId}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-lg text-xs ${severityColor[item.severity] || ''}`}>
                      {item.severity}
                    </span>
                  </td>
                  <td className="p-4">{item.status}</td>
                  <td className="p-4 text-[#F2F0EA]/65">{item.assignedTeam || 'Unassigned'}</td>
                  <td className="p-4">
                    <button onClick={() => {
                      setSelected(item);
                      setShowResolution(false);
                    }} className="text-[#F2F0EA] hover:text-[#F2F0EA]">
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan="6" className="p-8 text-center text-[#F2F0EA]/45">No incidents found</td></tr>
              )}
              {loading && (
                <tr><td colSpan="6" className="p-8 text-center text-[#F2F0EA]/65">Loading incidents...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-[#111111] border border-white/15 rounded-2xl p-6 w-full max-w-lg my-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-[#F2F0EA]">
                {showResolution ? 'Resolve Incident' : 'Manage Incident'}
              </h2>
              <button onClick={() => {
                setSelected(null);
                setShowResolution(false);
              }}><X/></button>
            </div>

            {!showResolution ? (
              <>
                <div className="space-y-3 text-sm mb-6">
                  <p>Service: <strong>{selected.serviceName}</strong></p>
                  <p>Incident ID: {selected.incidentId}</p>
                  <p>Severity: {selected.severity}</p>
                  <p>Status: {selected.status}</p>
                  <p>Assigned team: {selected.assignedTeam || 'Unassigned'}</p>
                  <p>Description: {selected.message}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  {selected.status === 'OPEN' && (
                    <>
                      <button onClick={() => updateStatus(selected._id, 'IN_PROGRESS')}
                        className="bg-[#F2F0EA] text-[#090909] px-4 py-3 rounded-xl hover:bg-white transition">
                        Start Progress
                      </button>
                      <button
                        onClick={() => escalateIncident(selected._id)}
                        disabled={escalating}
                        className="bg-orange-600 hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 rounded-xl flex items-center gap-2"
                      >
                        <ArrowUpCircle size={17}/>
                        {escalating ? 'Escalating...' : 'Escalate'}
                      </button>
                    </>
                  )}

                  {selected.status === 'IN_PROGRESS' && (
                    <button onClick={() => setShowResolution(true)}
                      className="bg-emerald-600 px-4 py-3 rounded-xl flex items-center gap-2">
                      <FileCheck size={17}/> Resolve Incident
                    </button>
                  )}

                  <button onClick={() => setSelected(null)}
                    className="bg-white/[0.10] text-[#F2F0EA] px-4 py-3 rounded-xl">
                    Close
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={resolveIncident} className="space-y-5">
                <div>
                  <label className="block text-sm text-[#F2F0EA]/65 mb-2">Resolved By</label>
                  <input
                    required
                    value={resolvedBy}
                    onChange={e => setResolvedBy(e.target.value)}
                    className="w-full bg-[#111111] border border-white/15 rounded-xl p-3 outline-none focus:border-white/50"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[#F2F0EA]/65 mb-2">Resolution Summary</label>
                  <textarea
                    required
                    minLength={10}
                    rows={5}
                    value={resolutionSummary}
                    onChange={e => setResolutionSummary(e.target.value)}
                    placeholder="Describe the issue, corrective action and resolution..."
                    className="w-full bg-[#111111] border border-white/15 rounded-xl p-3 outline-none focus:border-white/50 resize-none"
                  />
                  <p className="text-xs text-[#F2F0EA]/45 mt-2">Minimum 10 characters.</p>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-5 py-3 rounded-xl"
                  >
                    {submitting ? 'Resolving...' : 'Confirm Resolution'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResolution(false)}
                    className="bg-white/[0.10] text-[#F2F0EA] px-5 py-3 rounded-xl"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
