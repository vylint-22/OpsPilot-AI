
const sendWebhookToN8n = async (webhookUrl, payload) => {
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET;

  if (!webhookUrl || !webhookSecret) {
    throw new Error('n8n webhook configuration is missing');
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-opspilot-secret': webhookSecret
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000)
  });

  const responseText = await response.text();

  if (!response.ok) {
    console.error('n8n response status:', response.status);
    console.error('n8n response body:', responseText);
    throw new Error(`n8n webhook failed with status ${response.status}`);
  }

  try {
    return responseText ? JSON.parse(responseText) : {};
  } catch {
    return { success: true, response: responseText };
  }
};

const sendIncidentToN8n = async (incident) => {
  return sendWebhookToN8n(
    process.env.N8N_INCIDENT_WEBHOOK_URL,
    incident
  );
};

const sendEscalationToN8n = async (incident, escalation) => {
  const elapsedMinutes = Math.max(
    0,
    Math.floor(
      (Date.now() - new Date(incident.createdAt).getTime()) / 60000
    )
  );

  return sendWebhookToN8n(
    process.env.N8N_ESCALATION_WEBHOOK_URL,
    {
      event: 'INCIDENT_ESCALATED',
      incidentId: incident.incidentId,
      serviceName: incident.serviceName,
      environment: incident.environment,
      severity: incident.severity,
      status: incident.status,
      assignedTeam: incident.assignedTeam || 'Platform Team',
      elapsedMinutes,
      escalationLevel: escalation.level,
      escalatedBy: escalation.escalatedBy,
      reason: escalation.reason,
      escalatedAt: escalation.escalatedAt
    }
  );
};

const sendResolutionToN8n = async (incident) => {
  return sendWebhookToN8n(
    process.env.N8N_RESOLUTION_WEBHOOK_URL,
    {
      event: 'INCIDENT_RESOLVED',
      incidentId: incident.incidentId,
      serviceName: incident.serviceName,
      environment: incident.environment,
      severity: incident.severity,
      status: incident.status,
      resolvedBy: incident.resolvedBy,
      resolutionSummary: incident.resolutionSummary,
      resolutionTimeMinutes: incident.resolutionTimeMinutes,
      resolvedAt: incident.resolvedAt
    }
  );
};

module.exports = {
  sendIncidentToN8n,
  sendEscalationToN8n,
  sendResolutionToN8n
};
