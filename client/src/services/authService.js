import { apiRequest } from './api';

export function submitCredentials(mode, fields, signal) {
    return apiRequest('/auth/' + mode, {
        method: 'POST',
        body: JSON.stringify(fields),
        signal,
    });
}

export function fetchProfile(token, signal) {
    return apiRequest('/auth/me', { signal, headers: { Authorization: 'Bearer ' + token } });
}

export function updateAddress(token, address) {
    return apiRequest('/auth/address', {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + token },
        body: JSON.stringify({ address }),
    });
}
