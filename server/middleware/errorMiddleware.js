export default function handleError(error, req, res, next) {
    if (res.headersSent) return next(error);

    if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'The request could not be read.' });
    const status = error.status >= 400 && error.status <= 599 ? error.status : 500;
    if (status === 500) {
        console.error('Request failed', { method: req.method, error: error.name, code: error.code });
        return res.status(500).json({ message: 'Something went wrong. Please try again.' });
    }
    return res.status(status).json({ message: error.message || 'The request could not be completed.' });
}
