import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';

import { gatewayMethods as hostedMethods } from '../../../../shared/checkout.mjs';
let scriptLoading;

function loadRazorpay() {
    if (window.Razorpay) return Promise.resolve(window.Razorpay);
    scriptLoading ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => window.Razorpay ? resolve(window.Razorpay) : reject(new Error('Secure checkout could not load.'));
        script.onerror = () => reject(new Error('Secure checkout could not load. Please try again.'));
        document.head.append(script);
    }).catch(error => {
        scriptLoading = undefined;
        throw error;
    });
    return scriptLoading;
}

function paymentRequest(path, body, signal, token) {
    return apiRequest('/payments/' + path, { method: 'POST', body: JSON.stringify(body), signal, token });
}

export function newOrderKey() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function savedPayment(storageKey) {
    try {
        const session = JSON.parse(sessionStorage.getItem(storageKey));
        return /^[a-f0-9]{32}$/.test(session?.key ?? '') && Object.hasOwn(hostedMethods, session.method) ? session : null;
    } catch {
        return null;
    }
}

function rememberPayment(storageKey, session) {
    try {
        if (session) sessionStorage.setItem(storageKey, JSON.stringify(session));
        else sessionStorage.removeItem(storageKey);
    } catch {
        // The current checkout still works when browser storage is unavailable.
    }
}

export default function useCheckoutPayment(storageKey, resume) {
    const { token } = useAuth();
    const key = useRef(resume?.key);
    const busy = useRef(false);
    const [session, setSession] = useState(() => resume ? { state: 'restoring' } : null);
    const [problem, setProblem] = useState('');
    const [opening, setOpening] = useState(false);
    const waiting = ['pending', 'processing', 'restoring'].includes(session?.state);
    const checkDelay = session?.state === 'restoring' ? 0 : 5000;
    const locked = opening || ['starting', 'restoring', 'processing'].includes(session?.state) ||
        (waiting && session.channel === 'qr');

    useEffect(() => {
        if (!waiting) return;
        const controller = new AbortController();
        const orderKey = key.current;
        let timer;

        async function check() {
            try {
                const result = await paymentRequest('status', { orderKey }, controller.signal);
                if (controller.signal.aborted || key.current !== orderKey) return;
                if (result.state === 'placed' || result.state === 'expired') {
                    rememberPayment(storageKey, null);
                    setSession(result);
                    setProblem('');
                    return;
                }
                if (result.state !== 'starting') {
                    setSession(current => {
                        if (current?.state === 'placed') return current;
                        return current?.state === 'processing' && result.state === 'pending' && !result.checked ? current : result;
                    });
                }
            } catch (error) {
                if (controller.signal.aborted || key.current !== orderKey) return;
                if (error.status === 404) {
                    rememberPayment(storageKey, null);
                    setSession({ state: 'expired' });
                    return;
                }
            }
            timer = window.setTimeout(check, 5000);
        }

        timer = window.setTimeout(check, checkDelay);
        return () => {
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [waiting, storageKey, checkDelay]);

    function reset() {
        key.current = undefined;
        rememberPayment(storageKey, null);
        setSession(null);
        setProblem('');
    }

    async function start(checkout) {
        if (busy.current) return;
        busy.current = true;
        key.current ??= newOrderKey();
        setSession({ state: 'starting' });
        setProblem('');
        try {
            const result = await paymentRequest('start', { ...checkout, orderKey: key.current }, undefined, token);
            if (result.state === 'starting') throw new Error('Payment is still being prepared. Please try again in a moment.');
            if (result.state !== 'placed') rememberPayment(storageKey, { key: key.current, method: checkout.paymentMethod });
            setSession(result);
            if (result.state === 'pending' && result.channel === 'hosted') {
                busy.current = false;
                await open(checkout, result);
            }
        } catch (error) {
            setSession(null);
            setProblem(error.message);
        } finally {
            busy.current = false;
        }
    }

    async function open(address, attempt = session) {
        if (busy.current || attempt?.state !== 'pending') return;
        busy.current = true;
        setOpening(true);
        setProblem('');
        try {
            const Razorpay = await loadRazorpay();
            const method = hostedMethods[attempt.paymentMethod];
            const response = await new Promise(resolve => {
                const checkout = new Razorpay({
                    key: attempt.keyId,
                    order_id: attempt.gatewayId,
                    amount: attempt.totalPaise,
                    currency: 'INR',
                    name: 'Recyclo',
                    prefill: { name: address.name, email: address.email, contact: address.phone },
                    config: { display: {
                        blocks: { selected: { name: 'Selected payment method', instruments: [{ method }] } },
                        sequence: ['block.selected'],
                        preferences: { show_default_blocks: false },
                    } },
                    handler: resolve,
                    modal: { ondismiss: () => resolve(null) },
                });
                checkout.open();
            });
            // A dismissed window can still be followed by a late authorization.
            setSession(current => current.state === 'placed' ? current : { ...current, state: 'processing' });
            if (response) {
                const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = response;
                const result = await paymentRequest('verify', { orderKey: key.current, razorpay_order_id, razorpay_payment_id, razorpay_signature });
                if (result.state === 'placed') rememberPayment(storageKey, null);
                setSession(current => current.state === 'placed' ? current : result);
            }
        } catch (error) {
            setProblem(error.message);
        } finally {
            setOpening(false);
            busy.current = false;
        }
    }

    return { session, problem, opening, locked, reset, start, open };
}
