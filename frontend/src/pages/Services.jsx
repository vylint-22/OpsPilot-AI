import { useEffect, useState, useCallback } from 'react';
import {
  Server, Activity, AlertTriangle, CheckCircle2,
  RefreshCw, Search
} from 'lucide-react';
import api from '../services/api';

export default function Services() {
  const [incidents, setIncidents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchServices = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    setError('');

    try {
      const response = await api.get('/incidents');
      const data = response.data;

      setIncidents(
        Array.isArray(data) ? data : data.data || data.incidents || []
      );

      setLastUpdated(new Date());
    } catch {
      setError('Unable to load service data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices(true);

    const refreshInterval = setInterval(() => {
      fetchServices();
    }, 15000);

    return () => clearInterval(refreshInterval);
  }, [fetchServices]);

  const services = Object.values(
    incidents.reduce((result, incident) => {
      const name = incident.serviceName;

      if (!result[name]) {
        result[name] = {
          name,
          environment: incident.environment,
          total: 0,
          open: 0,
          critical: 0,
          errorRate: incident.errorRate || 0,
          threshold: incident.threshold || 0,
          assignedTeam: incident.assignedTeam || 'Unassigned'
        };
      }

      const service = result[name];
      service.total += 1;

      if (incident.status !== 'RESOLVED') {
        service.open += 1;
        service.errorRate = Math.max(
          service.errorRate,
          incident.errorRate || 0
        );
      }

      if (
        incident.status !== 'RESOLVED' &&
        incident.severity === 'CRITICAL'
      ) {
        service.critical += 1;
      }

      return result;
    }, {})
  );

  const healthyCount = services.filter(
    service => service.open === 0
  ).length;

  const criticalCount = services.filter(
    service => service.critical > 0
  ).length;

  const getHealth = service => {
    if (service.critical > 0) return 'CRITICAL';
    if (service.open > 0) return 'WARNING';
    return 'HEALTHY';
  };

  const healthStyle = {
    CRITICAL: 'text-red-400 bg-red-400/10',
    WARNING: 'text-orange-400 bg-orange-400/10',
    HEALTHY: 'text-emerald-400 bg-emerald-400/10'
  };

  const filtered = services.filter(service =>
    service.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#090909] text-[#F2F0EA] p-5 md:p-8">
      <div className="flex flex-wrap justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-white/45">Workspace / Services</p>
          <h1 className="text-3xl font-bold text-[#F2F0EA] mt-2">
            Service Management
          </h1>
          <p className="text-white/65 mt-2">
            Monitor services and their associated incidents.
          </p>
          {lastUpdated && (
            <p className="text-xs text-white/45 mt-2">
              Last updated: {lastUpdated.toLocaleTimeString()}
              {' · '}Auto-refresh every 15 seconds
            </p>
          )}
        </div>

        <button
          onClick={() => fetchServices(true)}
          disabled={loading}
          className="flex items-center gap-2 bg-[#F2F0EA] text-[#090909] px-4 py-3 rounded-xl hover:bg-white transition disabled:opacity-50"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''}/>
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-5">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
        {[
          ['Total Services', services.length, Server],
          ['Healthy Services', healthyCount, CheckCircle2],
          ['Critical Services', criticalCount, AlertTriangle]
        ].map(([label, value, Icon]) => (
          <div key={label} className="bg-[#111111] border border-white/10 p-5 rounded-2xl">
            <div className="flex justify-between text-white/65">
              {label}
              <Icon size={21} className="text-[#F2F0EA]"/>
            </div>
            <p className="text-3xl font-bold text-[#F2F0EA] mt-3">
              {loading ? '—' : value}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-[#111111] border border-white/10 rounded-2xl p-5 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-3 text-white/45" size={19}/>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search services..."
            className="w-full bg-[#090909] text-[#F2F0EA] border border-white/15 rounded-xl py-3 pl-10 pr-3 outline-none placeholder:text-white/35 focus:border-white/50"
          />
        </div>
      </div>

      <div className="bg-[#111111] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-white/10">
          <h2 className="font-semibold text-[#F2F0EA]">
            Infrastructure Services ({filtered.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#151515] text-white/65">
              <tr>
                <th className="p-4">Service</th>
                <th className="p-4">Environment</th>
                <th className="p-4">Error Rate</th>
                <th className="p-4">Threshold</th>
                <th className="p-4">Incidents</th>
                <th className="p-4">Assigned Team</th>
                <th className="p-4">Health</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(service => {
                const health = getHealth(service);

                return (
                  <tr key={service.name} className="border-t border-white/10 hover:bg-white/[0.04]">
                    <td className="p-4 text-[#F2F0EA] font-medium">
                      <div className="flex items-center gap-2">
                        <Server size={17} className="text-[#F2F0EA]"/>
                        {service.name}
                      </div>
                    </td>
                    <td className="p-4 text-white/65">{service.environment || '—'}</td>
                    <td className="p-4 text-[#F2F0EA]">{service.errorRate}%</td>
                    <td className="p-4 text-white/65">{service.threshold}%</td>
                    <td className="p-4 text-white/80">
                      {service.open} active / {service.total} total
                    </td>
                    <td className="p-4 text-white/65">{service.assignedTeam}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${healthStyle[health]}`}>
                        {health}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-white/45">
                    No services found
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-white/65">
                    Loading services...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-white/45 mt-5">
        <Activity size={15}/>
        Service health is derived from recorded incident data, not independent infrastructure probes.
      </div>
    </div>
  );
}
