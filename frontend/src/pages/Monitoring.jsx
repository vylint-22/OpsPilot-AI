import { useCallback, useEffect, useState } from 'react';
import {
  Activity, AlertTriangle, TrendingUp, RefreshCw,
  Server, CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, PieChart, Pie, Cell
} from 'recharts';
import api from '../services/api';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#F2F0EA'];

export default function Monitoring() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = useCallback(async (showLoader = false) => {
    if (showLoader) {
      setRefreshing(true);
    }

    setError('');

    try {
      const response = await api.get('/incidents');
      const data = response.data;
      const incidentList = Array.isArray(data)
        ? data
        : data.data || data.incidents || [];

      setIncidents(incidentList);
      setLastUpdated(new Date());
    } catch {
      setError('Unable to retrieve monitoring data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();

    const interval = setInterval(() => {
      fetchData();
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchData]);

  const services = Object.values(
    incidents.reduce((result, incident) => {
      const name = incident.serviceName;

      if (!result[name]) {
        result[name] = {
          name,
          errorRate: 0,
          threshold: incident.threshold || 0,
          active: 0,
          total: 0
        };
      }

      const service = result[name];
      service.total += 1;

      if (incident.status !== 'RESOLVED') {
        service.active += 1;
        service.errorRate = Math.max(
          service.errorRate,
          incident.errorRate || 0
        );
      }

      return result;
    }, {})
  );

  const activeIncidents = incidents.filter(
    incident => incident.status !== 'RESOLVED'
  );

  const criticalCount = activeIncidents.filter(
    incident => incident.severity === 'CRITICAL'
  ).length;

  const breachedServices = services.filter(
    service => service.active > 0 &&
      service.errorRate > service.threshold
  ).length;

  const severityData = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(level => ({
    name: level,
    value: activeIncidents.filter(i => i.severity === level).length
  }));

  const getStatus = service => {
    if (service.active === 0) return 'HEALTHY';
    if (service.errorRate > service.threshold) return 'BREACHED';
    return 'NORMAL';
  };

  return (
    <div className="min-h-screen bg-[#090909] text-[#F2F0EA] p-5 md:p-8">
      <div className="flex flex-wrap justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-white/45">Workspace / Monitoring</p>
          <h1 className="text-3xl font-bold text-[#F2F0EA] mt-2">
            Infrastructure Monitoring
          </h1>
          <p className="text-white/65 mt-2">
            Monitor service error rates and incident severity.
          </p>
          <p className="text-xs text-white/45 mt-2">
            {lastUpdated
              ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
              : 'Waiting for monitoring data...'}
            {' · Auto-refresh every 15 seconds'}
          </p>
        </div>

        <button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          className="flex items-center gap-2 bg-[#F2F0EA] text-[#090909] px-4 py-3 rounded-xl hover:bg-white transition disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={refreshing ? 'animate-spin' : ''}
          />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-5">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        {[
          ['Monitored Services', services.length, Server],
          ['Active Incidents', activeIncidents.length, Activity],
          ['Critical Incidents', criticalCount, AlertTriangle],
          ['Threshold Breaches', breachedServices, TrendingUp]
        ].map(([title, value, Icon]) => (
          <div key={title} className="bg-[#111111] border border-white/10 rounded-2xl p-5">
            <div className="flex justify-between text-white/65">
              {title}<Icon size={21} className="text-[#F2F0EA]"/>
            </div>
            <p className="text-3xl font-bold text-[#F2F0EA] mt-4">
              {loading ? '—' : value}
            </p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-7">
        <div className="xl:col-span-2 bg-[#111111] border border-white/10 rounded-2xl p-5">
          <h2 className="font-semibold text-[#F2F0EA] mb-5">
            Service Error Rate
          </h2>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={services}>
                <CartesianGrid stroke="#FFFFFF20" strokeDasharray="3 3"/>
                <XAxis dataKey="name" stroke="#FFFFFF70" tick={{ fill: '#F2F0EA99', fontSize: 11 }}/>
                <YAxis stroke="#FFFFFF70" tick={{ fill: '#F2F0EA99', fontSize: 11 }} unit="%"/>
                <Tooltip contentStyle={{
                  background: '#111111',
                  border: '1px solid #FFFFFF25',
                  borderRadius: '12px',
                  color: '#F2F0EA'
                }}/>
                <Bar dataKey="errorRate" name="Error Rate" fill="#F2F0EA" radius={[5,5,0,0]}/>
                <Bar dataKey="threshold" name="Threshold" fill="#777777" radius={[5,5,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#111111] border border-white/10 rounded-2xl p-5">
          <h2 className="font-semibold text-[#F2F0EA] mb-5">
            Active Incident Severity
          </h2>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={severityData} dataKey="value"
                  nameKey="name" outerRadius={90} label>
                  {severityData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index]}/>
                  ))}
                </Pie>
                <Tooltip contentStyle={{
                  background: '#111111',
                  border: '1px solid #FFFFFF25',
                  borderRadius: '12px',
                  color: '#F2F0EA'
                }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="bg-[#111111] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-white/10">
          <h2 className="font-semibold text-[#F2F0EA]">
            Service Monitoring Status
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#151515] text-white/65">
              <tr>
                <th className="p-4">Service</th>
                <th className="p-4">Error Rate</th>
                <th className="p-4">Threshold</th>
                <th className="p-4">Active Incidents</th>
                <th className="p-4">Monitoring Status</th>
              </tr>
            </thead>

            <tbody>
              {services.map(service => {
                const status = getStatus(service);

                return (
                  <tr key={service.name} className="border-t border-white/10 hover:bg-white/[0.04]">
                    <td className="p-4 text-[#F2F0EA]">{service.name}</td>
                    <td className="p-4">{service.errorRate}%</td>
                    <td className="p-4 text-white/65">{service.threshold}%</td>
                    <td className="p-4">{service.active}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-lg text-xs ${
                        status === 'BREACHED'
                          ? 'bg-red-400/10 text-red-400'
                          : status === 'NORMAL'
                          ? 'bg-white/[0.08] text-white/80'
                          : 'bg-emerald-400/10 text-emerald-400'
                      }`}>
                        {status === 'HEALTHY' && <CheckCircle2 size={12} className="inline mr-1"/>}
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {!loading && services.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-white/45">
                    No monitoring data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-xs text-white/45 mt-5">
        Metrics are derived from recorded incident alerts, not continuous infrastructure telemetry.
      </p>
    </div>
  );
}
