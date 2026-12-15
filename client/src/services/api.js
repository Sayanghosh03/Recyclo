export async function apiRequest(path, { token, ...options } = {}) {
    const response = await fetch(`/api${path}`, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }), ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(data.message || 'The request could not be completed.'), { status: response.status });
    return data;
}
