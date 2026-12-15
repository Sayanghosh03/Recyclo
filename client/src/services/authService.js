import { apiRequest } from './api';

const logoutRequests = new Map();
const sessionScope = admin => admin ? 'admin' : 'customer';
const sessionPath = admin => '/auth/session/' + sessionScope(admin);

async function requestCredentials(path, admin, fields, signal) {
    await logoutRequests.get(sessionScope(admin))?.catch(() => {});
    return apiRequest(path, { method: 'POST', body: JSON.stringify(fields), signal });
}

export function submitCredentials(mode, fields, signal) {
    return requestCredentials('/auth/' + mode, false, fields, signal);
}

export function submitAdminCredentials(fields) {
    return requestCredentials('/admin/login', true, fields);
}

export function restoreRememberedSession(admin, signal) {
    return apiRequest(sessionPath(admin), { method: 'POST', signal });
}

export function forgetRememberedSession(admin, token) {
    const scope = sessionScope(admin);
    const request = apiRequest(sessionPath(admin), { method: 'DELETE', token }).finally(() => {
        if (logoutRequests.get(scope) === request) logoutRequests.delete(scope);
    });
    logoutRequests.set(scope, request);
    return request;
}

export function fetchProfile(token, signal) {
    return apiRequest('/auth/me', { signal, headers: { Authorization: 'Bearer ' + token } });
}

export function updateAddress(token, details) {
    return apiRequest('/auth/address', {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + token },
        body: JSON.stringify(details),
    });
}
