import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import AuthDialog from '../../features/auth/AuthDialog';
import { apiRequest } from '../../services/api';
import Icon from '../common/Icon';
import { ProductPhotoDialog } from './ProductGallery';

const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

export function ReviewStars({ value }) {
    return <span className="pd-stars" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
        <span aria-hidden="true">★★★★★</span><span aria-hidden="true" style={{ width: `${value / 5 * 100}%` }}>★★★★★</span>
    </span>;
}

export function useProductReviews(productKey) {
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [query, setQuery] = useState({ page: 1, stars: 0 });
    const endpoint = `/products/${encodeURIComponent(productKey)}/reviews`;

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        apiRequest(`${endpoint}?${new URLSearchParams(query)}`, { signal: controller.signal }).then(data => {
            if (!controller.signal.aborted) setResult(data);
        }).catch(() => {
            if (!controller.signal.aborted) setError('Reviews are temporarily unavailable.');
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [endpoint, query]);

    return { endpoint, result, loading, error, query, setQuery };
}

async function encodeReviewPhoto(file) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8_000_000) {
        throw new Error('Choose JPEG, PNG or WebP photos under 8 MB each.');
    }
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 760 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    for (const quality of [.84, .68, .48, .25]) {
        const url = canvas.toDataURL('image/webp', quality);
        if (url.startsWith('data:image/webp;') && url.length < 173_000) return url;
    }
    throw new Error('This photo is too detailed to upload. Choose a smaller image.');
}

function ReviewComposer({ endpoint, onSave }) {
    const { user, token, checking, signIn } = useAuth();
    const [showLogin, setShowLogin] = useState(false);
    const [pending, setPending] = useState(false);
    const [preparingPhotos, setPreparingPhotos] = useState(false);
    const [photos, setPhotos] = useState([]);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    async function selectPhotos(event) {
        const files = [...event.currentTarget.files];
        event.currentTarget.value = '';
        if (files.length + photos.length > 3) {
            setError('You can attach up to three photos.');
            return;
        }
        setPreparingPhotos(true);
        setError('');
        try {
            const encoded = await Promise.all(files.map(encodeReviewPhoto));
            setPhotos(previous => [...new Set([...previous, ...encoded])]);
        } catch (failure) {
            setError(failure instanceof DOMException ? 'One of the selected photos could not be opened.' : failure.message);
        } finally {
            setPreparingPhotos(false);
        }
    }

    async function publish(event) {
        event.preventDefault();
        if (pending || preparingPhotos) return;
        const form = event.currentTarget;
        const fields = Object.fromEntries(new FormData(form));
        setPending(true);
        setNotice('');
        setError('');
        try {
            await apiRequest(endpoint, { method: 'PUT', headers: { Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...fields, stars: Number(fields.stars), photos }) });
            form.reset();
            setPhotos([]);
            setNotice('Your review is published.');
            onSave();
        } catch (failure) {
            setError(failure.message);
        } finally {
            setPending(false);
        }
    }

    return <div className="pd-review-form">
        {user && token ? <form onSubmit={publish}>
            <label>Rating<select name="stars" required defaultValue=""><option value="" disabled>Select a rating</option>
                {[5, 4, 3, 2, 1].map(stars => <option key={stars} value={stars}>{stars} {stars === 1 ? 'star' : 'stars'}</option>)}
            </select></label>
            <label>Review title<input name="title" maxLength={100} required /></label>
            <label>Your experience<textarea name="body" required minLength={10} maxLength={1500} rows={4} /></label>
            <label>Photos <span className="pd-muted">(optional, up to 3)</span>
                <input className="pd-photo-input" type="file" accept="image/jpeg,image/png,image/webp" multiple
                    disabled={photos.length >= 3 || preparingPhotos || pending} onChange={selectPhotos} />
            </label>
            {photos.length > 0 && <div className="pd-review-thumbnails">{photos.map((src, index) => <div key={src}>
                <img src={src} alt={`Photo ${index + 1} to upload`} />
                <button type="button" className="pd-round" aria-label={`Remove photo ${index + 1}`} disabled={pending}
                    onClick={() => setPhotos(current => current.filter(value => value !== src))}><Icon name="close" size={14} /></button>
            </div>)}</div>}
            <button className="pd-button pd-primary" type="submit" disabled={pending || preparingPhotos}>
                {pending ? 'Publishing…' : preparingPhotos ? 'Preparing photos…' : 'Publish review'}
            </button>
            {notice && <p role="status">{notice}</p>}
        </form> : <><p>Sign in to share your experience and photos.</p>
            <button className="pd-button pd-outline" type="button" disabled={checking} onClick={() => setShowLogin(true)}>Sign in to review</button>
        </>}
        {error && <p className="pd-form-error" role="alert">{error}</p>}
        {!user && showLogin && <AuthDialog initialMode="login" onDismiss={() => setShowLogin(false)}
            onSignIn={result => { signIn(result); setShowLogin(false); }} />}
    </div>;
}

const editorialCopy = {
    'raw-materials': ['“I’d confirm the grade and packaging before ordering a full production lot.”',
        '“For recurring orders, I’d ask whether the same specifications can be supplied across lots.”'],
    refurbished: ['“For everyday use, I’d compare the listed features with the work I need the device to handle.”',
        '“I’d confirm the condition and included accessories so I know what I need for setup.”'],
    'recycled-products': ['“I’d use the gallery to see the finish and check the dimensions for my space.”',
        '“For several pieces, I’d ask about colour and finish variation before ordering.”'],
};

export default function ProductReviews({ item, department, content, feed }) {
    const { endpoint, result, loading, error, query, setQuery } = feed;
    const [photoIndex, setPhotoIndex] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const [composing, setComposing] = useState(false);
    const dialogRef = useRef(null);
    const entries = result?.reviews || [];
    const reviewPhotos = [...new Set(entries.flatMap(review => review.photos))];
    const count = result?.count || 0;
    const copy = editorialCopy[department] || editorialCopy['raw-materials'];
    const visibleEntries = expanded ? entries : entries.slice(0, 3);
    const hasMore = entries.length > 3 || result?.pages > 1;

    function showPhoto(index) {
        setPhotoIndex(index);
        dialogRef.current.showModal();
    }

    return <div className="pd-reviews">
        <div className="pd-review-header">
            <div><h2 id="pd-reviews-title">Ratings and reviews</h2>
                {count > 0 ? <><div className="pd-average"><strong>{result.rating.toFixed(1)}</strong><ReviewStars value={result.rating} /></div>
                    <p>{count.toLocaleString('en-IN')} {count === 1 ? 'review' : 'reviews'}</p>
                </> : <p>{loading ? 'Loading reviews…' : 'Be the first to review this product.'}</p>}
            </div>
            <button className="pd-button pd-outline" type="button" aria-expanded={composing} aria-controls="pd-review-composer"
                onClick={() => setComposing(value => !value)}>{composing ? 'Close review form' : 'Write a review'}</button>
        </div>
        <div id="pd-review-composer" hidden={!composing}>
            <ReviewComposer endpoint={endpoint} onSave={() => setQuery({ page: 1, stars: 0 })} />
        </div>
        {count > 0 && <details className="pd-review-filters">
            <summary>Filter by star rating <Icon name="down" size={16} /></summary>
            <div className="pd-ratings-breakdown" role="group" aria-label="Filter by star rating">
                    {[5, 4, 3, 2, 1].map(stars => <button key={stars} type="button" aria-pressed={query.stars === stars}
                        onClick={() => { setExpanded(true); setQuery({ page: 1, stars: query.stars === stars ? 0 : stars }); }}>
                        <span>{stars} star</span><span className="pd-rating-bar"><span style={{ width: `${100 * result.distribution[stars - 1] / count}%` }} /></span>
                        <span>{result.distribution[stars - 1]}</span>
                    </button>)}
            </div>
        </details>}
        <div className="pd-review-results" aria-busy={loading}>
            {error && <div className="pd-review-error"><p role="alert">{error}</p>
                <button className="pd-button pd-outline" type="button" onClick={() => setQuery({ ...query })}>Retry</button></div>}
            {reviewPhotos.length > 0 && <section className="pd-customer-photos">
                <h3>Customer photos</h3>
                <div className="pd-review-thumbnails">{reviewPhotos.map((src, index) => <button type="button" key={src}
                    aria-label={`Open customer photo ${index + 1}`} onClick={() => showPhoto(index)}><img src={src} alt="" loading="lazy" /></button>)}</div>
            </section>}
            {entries.length > 0 && <h3>{query.stars ? `${query.stars}-star reviews` : 'Latest reviews'}</h3>}
            {!error && !loading && !entries.length && query.stars > 0 && <p>There are no reviews with this rating yet.</p>}
            {visibleEntries.length > 0 && <div className="pd-review-cards" data-expanded={expanded}>
                {visibleEntries.map(review => <article className="pd-review-card" key={review.id}>
                    <div className="pd-review-title"><span className="pd-review-score" aria-label={`${review.stars} out of 5 stars`}>{review.stars} ★</span><h4>{review.title}</h4></div>
                    <p>{review.body}</p>
                    {review.photos.length > 0 && <button type="button" className="pd-text-button"
                        onClick={() => showPhoto(reviewPhotos.indexOf(review.photos[0]))}>View {review.photos.length} {review.photos.length === 1 ? 'photo' : 'photos'}</button>}
                    <div className="pd-review-by"><strong>{review.displayName}</strong><time dateTime={review.updatedAt}>{dateFormat.format(new Date(review.updatedAt))}</time></div>
                </article>)}
            </div>}
            {hasMore && <button className="pd-button pd-outline pd-show-reviews" type="button" aria-expanded={expanded} onClick={() => {
                if (expanded && query.page > 1) setQuery({ ...query, page: 1 });
                setExpanded(value => !value);
            }}>{expanded ? 'Show fewer reviews' : 'Show all reviews'} <Icon name="chevronRight" size={15} /></button>}
            {expanded && result?.pages > 1 && <nav className="pd-review-pagination" aria-label="Review pages">
                <button className="pd-button pd-outline" type="button" disabled={loading || result.page === 1}
                    onClick={() => setQuery({ ...query, page: result.page - 1 })}>Previous</button><span>{result.page} of {result.pages}</span>
                <button className="pd-button pd-outline" type="button" disabled={loading || result.page >= result.pages}
                    onClick={() => setQuery({ ...query, page: result.page + 1 })}>Next</button>
            </nav>}
            <details className="pd-editorial-reviews">
                <summary>Recyclo product guide <Icon name="down" size={16} /></summary>
                <p>Shopping scenarios for {item.name}.</p>
                <div>{copy.map((body, index) => <article key={body}><h4>{content.theme.angles[index]}</h4><p>{body}</p></article>)}</div>
            </details>
        </div>
        <ProductPhotoDialog dialogRef={dialogRef} photos={reviewPhotos} index={photoIndex} onChange={setPhotoIndex} label="Customer photos" />
    </div>;
}
