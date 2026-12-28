const API_PREFIX = '/api/v1';

function readCookie(name) {
    if (typeof document === 'undefined') return '';
    const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
}

function requestId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return `req_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    }
    return `req_${Date.now()}`;
}

export class ApiError extends Error {
    constructor(message, { status, code, fields, requestId: id } = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        this.fields = fields || {};
        this.requestId = id;
    }
}

export async function ensureCsrf() {
    const existing = readCookie('inkbase_csrf');
    if (existing) return existing;
    const response = await fetch(`${API_PREFIX}/auth/csrf/`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'X-Request-Id': requestId() },
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new ApiError(payload?.error?.message || 'Unable to start a secure session.', {
            status: response.status,
            code: payload?.error?.code,
            fields: payload?.error?.fields,
            requestId: payload?.requestId,
        });
    }
    return payload?.data?.csrfToken || readCookie('inkbase_csrf');
}

export async function apiRequest(path, { method = 'GET', body, headers } = {}) {
    const unsafe = !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase());
    const csrfToken = unsafe ? await ensureCsrf() : readCookie('inkbase_csrf');
    const response = await fetch(`${API_PREFIX}${path}`, {
        method,
        credentials: 'include',
        headers: {
            Accept: 'application/json',
            'X-Request-Id': requestId(),
            ...(body ? { 'Content-Type': 'application/json' } : {}),
            ...(csrfToken ? { 'X-CSRFToken': csrfToken } : {}),
            ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new ApiError(payload?.error?.message || 'The request could not be completed.', {
            status: response.status,
            code: payload?.error?.code,
            fields: payload?.error?.fields,
            requestId: payload?.requestId,
        });
    }
    return payload;
}

export const authApi = {
    me: () => apiRequest('/auth/me/'),
    register: (body) => apiRequest('/auth/register/', { method: 'POST', body }),
    login: (body) => apiRequest('/auth/login/', { method: 'POST', body }),
    logout: () => apiRequest('/auth/logout/', { method: 'POST', body: {} }),
    verifyEmail: (token) => apiRequest('/auth/verify-email/', { method: 'POST', body: { token } }),
    resendVerification: (email) => apiRequest('/auth/resend-verification/', { method: 'POST', body: { email } }),
    requestPasswordReset: (email) => apiRequest('/auth/password-reset/', { method: 'POST', body: { email } }),
    confirmPasswordReset: (body) => apiRequest('/auth/password-reset/confirm/', { method: 'POST', body }),
    setupMfa: (body) => apiRequest('/auth/mfa/setup/', { method: 'POST', body: body || {} }),
    verifyMfa: (body) => apiRequest('/auth/mfa/verify/', { method: 'POST', body }),
};

export const tenancyApi = {
    listOrganizations: () => apiRequest('/organizations/'),
    createOrganization: (body) => apiRequest('/organizations/', { method: 'POST', body }),
    getOrganization: (id) => apiRequest(`/organizations/${id}/`),
    switchOrganization: (organizationId) => apiRequest('/organizations/switch/', { method: 'POST', body: { organizationId } }),
    listBranches: (id) => apiRequest(`/organizations/${id}/branches/`),
    createBranch: (id, body) => apiRequest(`/organizations/${id}/branches/`, { method: 'POST', body }),
};

export const platformApi = {
    login: (body) => apiRequest('/platform/auth/login/', { method: 'POST', body }),
    setupMfa: (body) => apiRequest('/platform/auth/mfa/setup/', { method: 'POST', body: body || {} }),
    dashboard: () => apiRequest('/platform/dashboard/'),
    listStudios: ({ q = '', status = '', page = 1 } = {}) => {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (status) params.set('status', status);
        if (page) params.set('page', String(page));
        const query = params.toString();
        return apiRequest(`/platform/studios/${query ? `?${query}` : ''}`);
    },
    getStudio: (id) => apiRequest(`/platform/studios/${id}/`),
    changeStudioStatus: (id, body) => apiRequest(`/platform/studios/${id}/status/`, { method: 'POST', body }),
    subscriptions: () => apiRequest('/platform/subscriptions/'),
    listPlans: () => apiRequest('/platform/plans/'),
    createPlan: (body) => apiRequest('/platform/plans/', { method: 'POST', body }),
    updatePlan: (id, body) => apiRequest(`/platform/plans/${id}/`, { method: 'PATCH', body }),
    listSubscriptionRecords: ({ q = '', status = '', page = 1 } = {}) => {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (status) params.set('status', status);
        if (page) params.set('page', String(page));
        const query = params.toString();
        return apiRequest(`/platform/subscriptions/records/${query ? `?${query}` : ''}`);
    },
    startTrial: (body) => apiRequest('/platform/subscriptions/records/', { method: 'POST', body }),
    getSubscription: (id) => apiRequest(`/platform/subscriptions/records/${id}/`),
    changeSubscriptionStatus: (id, body) => apiRequest(`/platform/subscriptions/records/${id}/status/`, { method: 'POST', body }),
    changeSubscriptionPlan: (id, body) => apiRequest(`/platform/subscriptions/records/${id}/plan/`, { method: 'POST', body }),
    listInvoices: ({ page = 1 } = {}) => apiRequest(`/platform/billing/invoices/?page=${page}`),
    support: () => apiRequest('/platform/support/'),
    listTickets: ({ q = '', status = '', page = 1 } = {}) => {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (status) params.set('status', status);
        if (page) params.set('page', String(page));
        const query = params.toString();
        return apiRequest(`/platform/support/tickets/${query ? `?${query}` : ''}`);
    },
    createTicket: (body) => apiRequest('/platform/support/tickets/', { method: 'POST', body }),
    updateTicket: (id, body) => apiRequest(`/platform/support/tickets/${id}/status/`, { method: 'POST', body }),
    listFlags: ({ page = 1, active = false } = {}) => apiRequest(`/platform/support/flags/?page=${page}${active ? '&active=1' : ''}`),
    createFlag: (body) => apiRequest('/platform/support/flags/', { method: 'POST', body }),
    clearFlag: (id, body) => apiRequest(`/platform/support/flags/${id}/clear/`, { method: 'POST', body }),
    startImpersonation: (body) => apiRequest('/platform/support/impersonation/', { method: 'POST', body }),
    endImpersonation: (body) => apiRequest('/platform/support/impersonation/end/', { method: 'POST', body }),
    flags: () => apiRequest('/platform/flags/'),
    health: () => apiRequest('/platform/health/'),
    incidents: () => apiRequest('/platform/incidents/'),
    listIncidents: ({ q = '', status = '', category = '', page = 1 } = {}) => {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (status) params.set('status', status);
        if (category) params.set('category', category);
        if (page) params.set('page', String(page));
        const query = params.toString();
        return apiRequest(`/platform/incidents/records/${query ? `?${query}` : ''}`);
    },
    createIncident: (body) => apiRequest('/platform/incidents/records/', { method: 'POST', body }),
    updateIncident: (id, body) => apiRequest(`/platform/incidents/records/${id}/status/`, { method: 'POST', body }),
    updateRecovery: (id, body) => apiRequest(`/platform/incidents/recovery/${id}/`, { method: 'POST', body }),
    connect: () => apiRequest('/platform/connect/'),
    audit: () => apiRequest('/platform/audit/'),
    listAuditEvents: ({ q = '', action = '', organizationId = '', page = 1 } = {}) => {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (action) params.set('action', action);
        if (organizationId) params.set('organizationId', organizationId);
        if (page) params.set('page', String(page));
        const query = params.toString();
        return apiRequest(`/platform/audit/events/${query ? `?${query}` : ''}`);
    },
    updateFlag: (id, body) => apiRequest(`/platform/flags/${id}/`, { method: 'POST', body }),
    settings: () => apiRequest('/platform/settings/'),
    reports: () => apiRequest('/platform/reports/'),
};
