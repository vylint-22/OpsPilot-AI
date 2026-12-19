
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  Server,
  Zap,
  ShieldCheck,
  Search,
  RefreshCw,
  Menu,
  X,
  ChevronRight,
  CircleHelp,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUpRight,
  CircleDot,
  Wifi,
  WifiOff
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

import api from './services/api';
import Incidents from './pages/Incidents';
import Services from './pages/Services';
import Monitoring from './pages/Monitoring';
import Automations from './pages/Automations';

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Incidents', icon: AlertTriangle },
  { name: 'Services', icon: Server },
  { name: 'Monitoring', icon: Activity },
  { name: 'Automations', icon: Zap }
];

function getIncidentDate(incident) {
  const value = incident.createdAt || incident.timestamp;
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatTime(date) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

function App() {
  const [currentPage, setCurrentPage] = useState('Overview');
  const [incidents, setIncidents] = useState([]);
  const [backendStatus, setBackendStatus] = useState('CHECKING');
  const [databaseStatus, setDatabaseStatus] = useState('CHECKING');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    setError('');

    const [incidentResult, healthResult] = await Promise.allSettled([
      api.get('/incidents'),
      api.get('/health')
    ]);

    if (incidentResult.status === 'fulfilled') {
      const data = incidentResult.value.data;
      const list = Array.isArray(data)
        ? data
        : data?.data || data?.incidents || [];

      setIncidents(Array.isArray(list) ? list : []);
    } else {
      setError('Unable to retrieve incident records. Check your backend connection.');
    }

    if (healthResult.status === 'fulfilled') {
      const data = healthResult.value.data;
      setBackendStatus(data?.success ? 'CONNECTED' : 'ERROR');
      setDatabaseStatus(data?.database || 'UNKNOWN');
    } else {
      setBackendStatus('DISCONNECTED');
      setDatabaseStatus('UNKNOWN');
    }

    if (incidentResult.status === 'fulfilled' || healthResult.status === 'fulfilled') {
      setLastUpdated(new Date());
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchData();

    const interval = setInterval(() => {
      fetchData();
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchData]);

  const openCount = incidents.filter(
    incident => incident.status === 'OPEN'
  ).length;

  const criticalCount = incidents.filter(
    incident => incident.severity === 'CRITICAL' &&
      incident.status !== 'RESOLVED'
  ).length;

  const resolvedCount = incidents.filter(
    incident => incident.status === 'RESOLVED'
  ).length;

  const chartData = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getTime() - 23 * 60 * 60 * 1000);

    const buckets = Array.from({ length: 24 }, (_, index) => {
      const time = new Date(start.getTime() + index * 60 * 60 * 1000);

      return {
        hour: time.getHours(),
        label: formatTime(time),
        incidents: 0
      };
    });

    incidents.forEach(incident => {
      const date = getIncidentDate(incident);
      if (!date || date < start || date > now) return;

      const index = Math.floor(
        (date.getTime() - start.getTime()) / (60 * 60 * 1000)
      );

      if (buckets[index]) buckets[index].incidents += 1;
    });

    return buckets;
  }, [incidents]);

  const stats = [
    {
      title: 'Total incidents',
      value: incidents.length,
      icon: Activity,
      tone: 'blue',
      detail: 'All recorded incidents'
    },
    {
      title: 'Open incidents',
      value: openCount,
      icon: AlertTriangle,
      tone: 'orange',
      detail: 'Awaiting action'
    },
    {
      title: 'Critical incidents',
      value: criticalCount,
      icon: Zap,
      tone: 'red',
      detail: 'Unresolved critical alerts'
    },
    {
      title: 'Resolved incidents',
      value: resolvedCount,
      icon: CheckCircle2,
      tone: 'green',
      detail: 'Successfully resolved'
    }
  ];

  const visibleIncidents = useMemo(() => {
    const term = search.trim().toLowerCase();

    return [...incidents]
      .sort((a, b) => {
        const dateA = getIncidentDate(a)?.getTime() || 0;
        const dateB = getIncidentDate(b)?.getTime() || 0;
        return dateB - dateA;
      })
      .filter(incident => {
        if (!term) return true;

        return [
          incident.serviceName,
          incident.incidentId,
          incident.assignedTeam,
          incident.severity,
          incident.status
        ].some(value => String(value || '').toLowerCase().includes(term));
      })
      .slice(0, 7);
  }, [incidents, search]);

  const navigate = page => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    setSearch('');
  };

  const severityClass = severity => {
    const styles = {
      CRITICAL: 'bg-red-500/10 text-red-400 ring-red-500/20',
      HIGH: 'bg-orange-500/10 text-orange-400 ring-orange-500/20',
      MEDIUM: 'bg-yellow-500/10 text-yellow-300 ring-yellow-500/20',
      LOW: 'bg-white/[0.07] text-[#F2F0EA] ring-white/15'
    };

    return styles[severity] || 'bg-slate-500/10 text-white/65 ring-slate-500/20';
  };

  const statusClass = status => {
    const styles = {
      OPEN: 'bg-orange-500/10 text-orange-300',
      IN_PROGRESS: 'bg-white/[0.07] text-[#F2F0EA]',
      RESOLVED: 'bg-emerald-500/10 text-emerald-300'
    };

    return styles[status] || 'bg-slate-500/10 text-white/65';
  };

  const renderPage = () => {
    if (currentPage === 'Incidents') return <Incidents />;
    if (currentPage === 'Services') return <Services />;
    if (currentPage === 'Monitoring') return <Monitoring />;
    if (currentPage === 'Automations') return <Automations />;

    return (
      <div className="space-y-7">
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#111111] via-[#090909] to-[#090909] p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/[0.07] blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-[#F2F0EA]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F2F0EA]" />
                OPERATIONS OVERVIEW
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#F2F0EA] sm:text-3xl">
                Welcome to OpsPilot
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
                Your incident response workspace. Track alerts, review service health and keep your operations organized.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-white/65">
                <span className="inline-flex items-center gap-2">
                  <Clock3 size={14} />
                  {lastUpdated
                    ? `Updated ${lastUpdated.toLocaleTimeString()}`
                    : 'Waiting for data'}
                </span>
                <span className="hidden text-white/35 sm:inline">•</span>
                <span>Automatic refresh every 15 seconds</span>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <button
                onClick={() => navigate('Incidents')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F2F0EA] px-5 py-3 text-sm font-semibold text-[#090909] shadow-lg shadow-black/30 transition hover:bg-white"
              >
                View incidents
                <ArrowUpRight size={16} />
              </button>
              <button
                onClick={() => fetchData(true)}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-[#F2F0EA] transition hover:bg-white/10 disabled:opacity-50"
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
            <span>{error}</span>
            <button
              onClick={() => fetchData(true)}
              className="font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          {stats.map(({ title, value, icon: Icon, tone, detail }) => {
            const tones = {
              blue: 'bg-white/[0.07] text-[#F2F0EA] ring-white/10',
              orange: 'bg-white/[0.07] text-[#F2F0EA] ring-white/10',
              red: 'bg-white/[0.07] text-[#F2F0EA] ring-white/10',
              green: 'bg-white/[0.07] text-[#F2F0EA] ring-white/10'
            };

            return (
              <button
                key={title}
                onClick={() => navigate('Incidents')}
                className="group rounded-2xl border border-white/10 bg-[#111111] p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-[#171717]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white/65">{title}</p>
                    <p className="mt-4 text-3xl font-semibold tracking-tight text-[#F2F0EA]">
                      {loading ? '—' : value}
                    </p>
                    <p className="mt-2 text-xs text-white/45">{detail}</p>
                  </div>
                  <div className={`rounded-xl p-3 ring-1 ${tones[tone]}`}>
                    <Icon size={21} />
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-white/45">
                  <span>View incident records</span>
                  <ArrowUpRight size={15} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F2F0EA]" />
                </div>
              </button>
            );
          })}
        </section>

        <section className="grid grid-cols-1 gap-5 2xl:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#111111] p-5 sm:p-6 2xl:col-span-2">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-[#F2F0EA]">Incident activity</h3>
                <p className="mt-1 text-xs text-white/45">
                  Recorded incidents over the last 24 hours
                </p>
              </div>
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/65">
                Last 24 hours
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="opsIncidentGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F2F0EA" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#F2F0EA" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#FFFFFF20" strokeDasharray="3 5" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#FFFFFF40"
                    tick={{ fill: '#F2F0EA99', fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    interval={5}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="#FFFFFF40"
                    tick={{ fill: '#F2F0EA99', fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#111111',
                      border: '1px solid #FFFFFF25',
                      borderRadius: '12px',
                      color: '#F2F0EA',
                      fontSize: '12px'
                    }}
                    labelStyle={{ color: '#F2F0EA' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="incidents"
                    name="Incidents"
                    stroke="#F2F0EA"
                    strokeWidth={2.5}
                    fill="url(#opsIncidentGradient)"
                    activeDot={{ r: 5, fill: '#F2F0EA', stroke: '#090909', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <p className="mt-3 text-xs text-white/45">
              Based on incident creation timestamps. This is not continuous infrastructure telemetry.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111111] p-5 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-[#F2F0EA]">System connectivity</h3>
                <p className="mt-1 text-xs text-white/45">Reported by backend health check</p>
              </div>
              <ShieldCheck className="text-[#F2F0EA]" size={21} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white/[0.07] p-2 text-[#F2F0EA]">
                    <Server size={17} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#F2F0EA]">Backend API</p>
                    <p className="text-xs text-white/45">Express server</p>
                  </div>
                </div>
                <StatusIndicator status={backendStatus} />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white/[0.07] p-2 text-[#F2F0EA]">
                    <Activity size={17} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#F2F0EA]">MongoDB Atlas</p>
                    <p className="text-xs text-white/45">Database connection</p>
                  </div>
                </div>
                <StatusIndicator status={databaseStatus} />
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-[#F2F0EA]">
                <CircleHelp size={16} />
                Health check information
              </div>
              <p className="mt-2 text-xs leading-5 text-white/65">
                Workflow execution and incident engine status are not independently checked here.
              </p>
            </div>

            <button
              onClick={() => navigate('Automations')}
              className="mt-5 flex w-full items-center justify-between rounded-xl border border-white/10 px-4 py-3 text-sm text-white/80 transition hover:border-white/25 hover:bg-white/[0.04]"
            >
              Open automation center
              <ChevronRight size={16} />
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
          <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h3 className="font-semibold text-[#F2F0EA]">Recent incidents</h3>
              <p className="mt-1 text-xs text-white/45">
                Latest records received from your backend
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/45" size={16} />
                <input
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search incidents..."
                  className="w-full rounded-xl border border-white/15 bg-[#111111] py-2.5 pl-9 pr-3 text-sm text-[#F2F0EA] outline-none placeholder:text-white/35 focus:border-white/40 sm:w-56"
                />
              </div>
              <button
                onClick={() => navigate('Incidents')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm text-white/80 transition hover:bg-white/[0.06]"
              >
                All incidents
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#151515] text-xs uppercase tracking-wide text-white/45">
                <tr>
                  <th className="px-5 py-4 font-medium">Service</th>
                  <th className="px-5 py-4 font-medium">Incident ID</th>
                  <th className="px-5 py-4 font-medium">Severity</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Assigned team</th>
                  <th className="px-5 py-4 font-medium">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {loading && (
                  <tr>
                    <td colSpan="6" className="px-5 py-12 text-center text-white/45">
                      Loading incident records...
                    </td>
                  </tr>
                )}

                {!loading && visibleIncidents.map((incident, index) => {
                  const date = getIncidentDate(incident);

                  return (
                    <tr key={incident._id || incident.incidentId || index} className="transition hover:bg-white/[0.035]">
                      <td className="px-5 py-4 font-medium text-[#F2F0EA]">
                        {incident.serviceName || 'Unknown service'}
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-white/65">
                        {incident.incidentId || '—'}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-lg px-2.5 py-1 text-[11px] font-semibold ring-1 ${severityClass(incident.severity)}`}>
                          {incident.severity || 'UNKNOWN'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-lg px-2.5 py-1 text-[11px] font-medium ${statusClass(incident.status)}`}>
                          {(incident.status || 'UNKNOWN').replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-white/65">
                        {incident.assignedTeam || 'Unassigned'}
                      </td>
                      <td className="px-5 py-4 text-xs text-white/45">
                        {date ? date.toLocaleString() : '—'}
                      </td>
                    </tr>
                  );
                })}

                {!loading && visibleIncidents.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-5 py-12 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center">
                        <div className="rounded-2xl bg-slate-800/70 p-3 text-white/45">
                          <Search size={22} />
                        </div>
                        <p className="mt-3 text-sm font-medium text-white/80">
                          {search ? 'No matching incidents' : 'No incidents recorded yet'}
                        </p>
                        <p className="mt-1 text-xs text-white/45">
                          {search
                            ? 'Try a different service name, ID or status.'
                            : 'New incident records will appear here.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-4 text-xs text-white/45">
            <span>Showing {visibleIncidents.length} recent records</span>
            <span>Refreshes automatically every 15 seconds</span>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 pb-2 text-xs text-white/35">
          <span>OpsPilot AI · DevOps Monitoring Platform</span>
          <span className="inline-flex items-center gap-2">
            <CircleDot size={12} />
            Incident data from backend
          </span>
        </footer>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#090909] text-[#F2F0EA]">
      <div className="flex min-h-screen">
        {mobileMenuOpen && (
          <button
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          />
        )}

        <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/10 bg-[#090909] transition-all duration-200 md:sticky md:top-0 md:z-30 md:h-screen md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${collapsed ? 'w-[76px]' : 'w-[260px]'}`}>
          <div className={`flex h-[82px] shrink-0 items-center border-b border-white/10 ${collapsed ? 'justify-center px-3' : 'justify-between px-5'}`}>
            <button
              onClick={() => navigate('Overview')}
              className="flex min-w-0 items-center gap-3 text-left"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F2F0EA] to-[#D9D7D0] text-[#F2F0EA] shadow-lg shadow-black/30">
                <Activity size={22} />
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-lg font-bold tracking-tight text-[#F2F0EA]">OpsPilot</p>
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/45">
                    AI DevOps Platform
                  </p>
                </div>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-2 text-white/45 hover:bg-white/5 hover:text-[#F2F0EA] md:hidden"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-7">
            {!collapsed && (
              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                Workspace
              </p>
            )}

            <nav className="space-y-1.5">
              {navigation.map(({ name, icon: Icon }) => {
                const active = currentPage === name;

                return (
                  <button
                    key={name}
                    onClick={() => navigate(name)}
                    title={collapsed ? name : undefined}
                    className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      active
                        ? 'bg-white/[0.07] text-[#F2F0EA] ring-1 ring-white/10'
                        : 'text-white/65 hover:bg-white/[0.06] hover:text-[#F2F0EA]'
                    } ${collapsed ? 'justify-center' : ''}`}
                  >
                    {active && (
                      <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#F2F0EA]" />
                    )}
                    <Icon size={19} className={active ? 'text-[#F2F0EA]' : 'text-white/45 group-hover:text-white/80'} />
                    {!collapsed && <span>{name}</span>}
                    {!collapsed && active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#F2F0EA]" />
                    )}
                  </button>
                );
              })}
            </nav>

            {!collapsed && (
              <div className="mt-9">
                <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                  System
                </p>
                <div className="rounded-xl border border-white/10 bg-white/[0.035] p-3">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${
                      backendStatus === 'CONNECTED'
                        ? 'bg-emerald-400'
                        : backendStatus === 'CHECKING'
                        ? 'bg-yellow-400'
                        : 'bg-red-400'
                    }`} />
                    <span className="text-xs font-medium text-white/80">Backend API</span>
                  </div>
                  <p className="mt-2 text-[11px] text-white/45">
                    {backendStatus === 'CONNECTED' ? 'Connection healthy' : backendStatus}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-white/10 p-3">
            <button
              onClick={() => setCollapsed(value => !value)}
              className="hidden w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/45 transition hover:bg-white/[0.06] hover:text-[#F2F0EA] md:flex"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
              {!collapsed && <span>Collapse sidebar</span>}
            </button>
            <div className={`flex items-center gap-3 rounded-xl p-2 ${collapsed ? 'justify-center' : ''}`}>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-sm font-semibold text-[#F2F0EA]">
                O
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#F2F0EA]">OpsPilot Admin</p>
                  <p className="text-[10px] text-white/45">Workspace user</p>
                </div>
              )}
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between border-b border-white/10 bg-[#090909]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-white/15 p-2 text-white/80 hover:bg-white/[0.06] md:hidden"
                aria-label="Open navigation"
              >
                <Menu size={19} />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-white/45">
                  <span>Workspace</span>
                  <ChevronRight size={12} />
                  <span className="truncate text-white/80">{currentPage}</span>
                </div>
                <h1 className="mt-0.5 truncate text-sm font-semibold text-[#F2F0EA] sm:text-base">
                  {currentPage === 'Overview' ? 'Dashboard' : currentPage}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-2 sm:flex">
                {backendStatus === 'CONNECTED'
                  ? <Wifi size={14} className="text-emerald-400" />
                  : <WifiOff size={14} className="text-white/45" />}
                <span className="text-xs text-white/65">
                  {backendStatus === 'CONNECTED' ? 'API connected' : 'API ' + backendStatus.toLowerCase()}
                </span>
              </div>
              <button
                onClick={() => fetchData(true)}
                disabled={refreshing}
                title="Refresh dashboard data"
                className="rounded-xl border border-white/15 bg-white/[0.035] p-2.5 text-white/65 transition hover:bg-white/[0.07] hover:text-[#F2F0EA] disabled:opacity-50"
              >
                <RefreshCw size={17} className={refreshing ? 'animate-spin' : ''} />
              </button>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-sm font-semibold text-[#F2F0EA]">
                O
              </div>
            </div>
          </header>

          <div className="mx-auto w-full max-w-[1700px] p-4 sm:p-6 lg:p-8">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  );
}

function StatusIndicator({ status }) {
  const connected = status === 'CONNECTED';
  const checking = status === 'CHECKING';

  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
      connected
        ? 'bg-emerald-500/10 text-emerald-300'
        : checking
        ? 'bg-yellow-500/10 text-yellow-300'
        : 'bg-red-500/10 text-red-300'
    }`}>
      <span className={`h-1.5 w-1.5 rounded-full ${
        connected ? 'bg-emerald-400' : checking ? 'bg-yellow-400' : 'bg-red-400'
      }`} />
      {status}
    </span>
  );
}

export default App;
