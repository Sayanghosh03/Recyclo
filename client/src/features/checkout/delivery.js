import { apiRequest } from '../../services/api';

const pinKey = 'recyclo-delivery-pin';

export function readPin() {
    try {
        return sessionStorage.getItem(pinKey) || '';
    } catch {
        return '';
    }
}

export function rememberPin(pin) {
    try {
        sessionStorage.setItem(pinKey, pin);
    } catch {
        // The form still works when browser storage is disabled.
    }
}

export function checkDelivery(pin, signal) {
    if (!/^[1-9]\d{5}$/.test(pin)) return Promise.resolve({ available: false, message: 'Enter a six-digit Indian PIN code.' });
    return apiRequest('/delivery/' + pin, { signal });
}
