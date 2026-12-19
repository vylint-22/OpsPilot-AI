import { useCallback, useEffect, useState } from 'react';
import {
  Workflow, Zap, Bell, Clock, ShieldCheck,
  Activity, ExternalLink, RefreshCw, CheckCircle2,
  AlertTriangle, Server
} from 'lucide-react';
import api from '../services/api';

const workflows = [
  {
    name: 'Incident Detection',
    description: 'Receives monitoring alerts, validates incidents and sends Slack notifications.',
    trigger: 'Webhook',
    status: 'CONFIGURED',
    icon: Zap
  },
  {
    name: 'Incident Escalation',
    description: 'Checks unresolved incidents and escalates based on severity thresholds.',
    trigger: 'Webhook',
    status: 'CONFIGURED',
    icon: ShieldCheck
  },
  {
    name: 'Incident Resolution',
    description: 'Processes incident resolution events and sends notifications.',
    trigger: 'Webhook',
    status: 'CONFIGURED',
    icon: Activity
  },
  {
    name: 'Daily Incident Summary',
    description: 'Generates a daily incident report for the operations team.',
    trigger: 'Scheduled',
    status: 'CONFIGURED',
    icon: Clock
  }
];

export default function Automations() {
  const [selected, setSelected] = useState(null);
  const [backendStatus, setBackendStatus] = useState('CHECKING');
  const [databaseStatus, setDatabaseStatus] = useState('CHECKING');
  const [lastChecked, setLastChecked] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const checkHealth = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true);

    try {
      const response = await api.get('/health');
      const data = response.data;

      setBackendStatus(data.success ? 'CONNECTED' : 'ERROR');
      setDatabaseStatus(data.database || 'UNKNOWN');
      setLastChecked(new Date());
    } catch {
      setBackendStatus('DISCONNECTED');
      setDatabaseStatus('UNKNOWN');
      setLastChecked(new Date());
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();

    const interval = setInterval(() => {
      checkHealth();
    }, 15000);

    return () => clearInterval(interval);
  }, [checkHealth]);

  const backendConnected = backendStatus === 'CONNECTED';
  const databaseConnected = databaseStatus === 'CONNECTED';

  return (
    <div className="min-h-screen bg-[#090909] text-[#F2F0EA] p-5 md:p-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <p className="text-sm text-white/45">Workspace / Automations</p>
          <h1 className="text-3xl font-bold text-[#F2F0EA] mt-2">
            Automation Center
          </h1>
          <p className="text-white/65 mt-2">
            Monitor backend connectivity and manage incident response workflows.
          </p>
          <p className="text-xs text-white/45 mt-2">
            {lastChecked
              ? `Last checked: ${lastChecked.toLocaleTimeString()}`
              : 'Checking system health...'}
            {' · Auto-refresh every 15 seconds'}
          </p>
        </div>

        <button
          onClick={() => checkHealth(true)}
          disabled={refreshing}
          className="flex items-center gap-2 bg-[#F2F0EA] text-[#090909] px-4 py-3 rounded-xl hover:bg-white transition disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={refreshing ? 'animate-spin' : ''}
          />
          {refreshing ? 'Checking...' : 'Refresh'}
        </button>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-7">
        <div className="bg-[#111111] border border-white/10 rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Server className="text-[#F2F0EA]" size={23}/>
              <p className="text-white/80 font-medium">Backend API</p>
            </div>
            {backendConnected
              ? <CheckCircle2 className="text-emerald-400"/>
              : <AlertTriangle className="text-yellow-400"/>}
          </div>
          <p className={`text-xl font-bold mt-5 ${
            backendConnected ? 'text-emerald-400' : 'text-yellow-400'
          }`}>
            {backendStatus}
          </p>
          <p className="text-xs text-white/45 mt-2">
            Express API health endpoint
          </p>
        </div>

        <div className="bg-[#111111] border border-white/10 rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Activity className="text-[#F2F0EA]" size={23}/>
              <p className="text-white/80 font-medium">Database</p>
            </div>
            {databaseConnected
              ? <CheckCircle2 className="text-emerald-400"/>
              : <AlertTriangle className="text-yellow-400"/>}
          </div>
          <p className={`text-xl font-bold mt-5 ${
            databaseConnected ? 'text-emerald-400' : 'text-yellow-400'
          }`}>
            {databaseStatus}
          </p>
          <p className="text-xs text-white/45 mt-2">
            MongoDB connection status reported by backend
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
        {[
          ['Total Workflows', workflows.length, Workflow],
          ['Webhook Workflows', workflows.filter(w => w.trigger === 'Webhook').length, Zap],
          ['Scheduled Workflows', workflows.filter(w => w.trigger === 'Scheduled').length, Clock]
        ].map(([title, value, Icon]) => (
          <div key={title} className="bg-[#111111] border border-white/10 rounded-2xl p-5">
            <div className="flex justify-between text-white/65">
              {title}<Icon size={21} className="text-[#F2F0EA]"/>
            </div>
            <p className="text-3xl font-bold text-[#F2F0EA] mt-4">{value}</p>
          </div>
        ))}
      </section>

      <div className="mb-5">
        <h2 className="text-xl font-semibold text-[#F2F0EA]">
          Configured Workflows
        </h2>
        <p className="text-sm text-white/45 mt-1">
          These workflows are configured in n8n. Their live execution status is not checked by this page.
        </p>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {workflows.map(workflow => {
          const Icon = workflow.icon;

          return (
            <div key={workflow.name} className="bg-[#111111] border border-white/10 rounded-2xl p-6">
              <div className="flex justify-between items-start">
                <div className="bg-white/[0.07] text-[#F2F0EA] p-3 rounded-xl">
                  <Icon size={24}/>
                </div>
                <span className="px-3 py-1 rounded-lg text-xs bg-white/[0.07] text-white/80 border border-white/10">
                  CONFIGURED
                </span>
              </div>

              <h2 className="text-lg font-semibold text-[#F2F0EA] mt-5">
                {workflow.name}
              </h2>
              <p className="text-sm text-white/65 mt-2 min-h-12">
                {workflow.description}
              </p>

              <div className="flex justify-between items-center border-t border-white/10 mt-5 pt-4">
                <span className="text-xs text-white/45">
                  Trigger: {workflow.trigger}
                </span>
                <button
                  onClick={() => setSelected(workflow)}
                  className="text-[#F2F0EA] text-sm hover:text-white underline-offset-4 hover:underline"
                >
                  View Details
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-white/15 rounded-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-[#F2F0EA]">
                {selected.name}
              </h2>
              <button
                onClick={() => setSelected(null)}
                className="text-white/65 hover:text-[#F2F0EA]"
              >
                ✕
              </button>
            </div>

            <p className="text-white/65 mt-4">
              {selected.description}
            </p>
            <p className="text-sm mt-5">
              Trigger: {selected.trigger}
            </p>
            <p className="text-sm mt-2">
              Configuration: {selected.status}
            </p>
            <p className="text-xs text-white/45 mt-3">
              Live execution status is not available through this dashboard yet.
            </p>

            <a
              href="https://iyzi18.app.n8n.cloud"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 bg-[#F2F0EA] text-[#090909] px-4 py-3 rounded-xl hover:bg-white transition"
            >
              Open n8n <ExternalLink size={16}/>
            </a>
          </div>
        </div>
      )}

      <div className="mt-7 bg-[#111111] border border-white/10 rounded-2xl p-5 flex items-center gap-3">
        <Bell className="text-emerald-400"/>
        <div>
          <p className="text-[#F2F0EA] font-medium">Slack Notifications</p>
          <p className="text-sm text-white/65">
            Incident notifications are integrated with #ops-alerts.
          </p>
        </div>
      </div>
    </div>
  );
}
