import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthDialog from '../../features/auth/AuthDialog';
import { productPhoto } from '../../features/products/shopCatalogue';
import { apiRequest } from '../../services/api';
import encodePhoto from '../../utils/encodePhoto';
import Icon from '../common/Icon';
import StarRating from '../common/StarRating';
import { ProductPhotoDialog } from './ProductGallery';
import './product-reviews.css';

const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

export function ReviewStars({ value }) {
    return <span className="pd-stars" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
        <span aria-hidden="true">☆☆☆☆☆</span><span aria-hidden="true" style={{ width: `${value / 5 * 100}%` }}>★★★★★</span>
    </span>;
}

export function useProductReviews(productKey) {
    const { token } = useAuth();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [query, setQuery] = useState({ page: 1, stars: 0, photos: 0, sort: 'latest' });
    const endpoint = `/products/${encodeURIComponent(productKey)}/reviews`;

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        apiRequest(`${endpoint}?${new URLSearchParams(query)}`, {
            signal: controller.signal, headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }).then(data => {
            if (!controller.signal.aborted) setResult(data);
        }).catch(() => {
            if (!controller.signal.aborted) setError('Reviews are temporarily unavailable.');
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [endpoint, query, token]);

    function updateVote(reviewId, vote) {
        setResult(current => current && {
            ...current,
            reviews: current.reviews.map(review => review.id === reviewId ? { ...review, ...vote } : review),
        });
    }

    return { endpoint, result, loading, error, query, setQuery, updateVote };
}

function ReviewComposer({ item, endpoint, dialogRef, onSave }) {
    const { user, token, checking, signIn } = useAuth();
    const [showLogin, setShowLogin] = useState(false);
    const [pending, setPending] = useState(false);
    const [preparingPhotos, setPreparingPhotos] = useState(false);
    const [photos, setPhotos] = useState([]);
    const [error, setError] = useState('');
    const [rating, setRating] = useState(0);
    const [writingTitle, setWritingTitle] = useState(false);
    const titleInputRef = useRef(null);
    const resumeAfterSignIn = useRef(false);
    const photo = productPhoto(item, 'listing');

    useEffect(() => {
        if (writingTitle) titleInputRef.current?.focus();
    }, [writingTitle]);
    useEffect(() => {
        if (user && token && resumeAfterSignIn.current) {
            resumeAfterSignIn.current = false;
            dialogRef.current.showModal();
        }
    }, [dialogRef, token, user]);

    function signInToReview() {
        dialogRef.current.close();
        setShowLogin(true);
    }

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
            const encoded = await Promise.all(files.map(file => encodePhoto(file)));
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
        if (!rating) return;
        setPending(true);
        setError('');
        try {
            await apiRequest(endpoint, { method: 'PUT', headers: { Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...fields, stars: rating, photos }) });
            form.reset();
            setPhotos([]);
            setRating(0);
            setWritingTitle(false);
            dialogRef.current.close();
            onSave();
        } catch (failure) {
            setError(failure.message);
        } finally {
            setPending(false);
        }
    }

    return <>
        <dialog ref={dialogRef} id="pd-review-composer" className="pd-review-form" aria-labelledby="pd-review-dialog-title"
            onCancel={event => { if (pending || preparingPhotos) event.preventDefault(); }}
            onClick={event => { if (event.target === event.currentTarget && !pending && !preparingPhotos) event.currentTarget.close(); }}>
            <div className="pd-review-panel">
                <header className="pd-review-dialog-head">
                    {photo && <img className="pd-review-product-photo" src={photo} alt="" />}
                    <div><h3 id="pd-review-dialog-title">How was the item?</h3><p>{item.name}</p></div>
                    <button className="pd-round" type="button" aria-label="Close review" disabled={pending || preparingPhotos}
                        onClick={() => dialogRef.current.close()}><Icon name="close" size={19} /></button>
                </header>
                {user && token ? <form onSubmit={publish}>
                    <StarRating name="stars" label="Rating (required)" value={rating} onChange={setRating} disabled={pending} />
                    <label>Write a review<textarea name="body" placeholder="What should other customers know?"
                        required minLength={10} maxLength={1500} rows={4} /></label>
                    <div className="pd-review-upload">
                        <label htmlFor="pd-review-photos">Share photos <span className="pd-muted">(optional, up to 3)</span></label>
                        <label className="pd-review-photo-picker">
                            <input className="sr-only" id="pd-review-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple
                                disabled={photos.length >= 3 || preparingPhotos || pending} onChange={selectPhotos} />
                            <Icon name="camera" size={24} />
                            <span>{photos.length === 3 ? '3 photos added' : 'Add photos'}</span>
                        </label>
                    </div>
                    {photos.length > 0 && <div className="pd-review-thumbnails">{photos.map((src, index) => <div key={src}>
                        <img src={src} alt={`Photo ${index + 1} to upload`} />
                        <button type="button" className="pd-round" aria-label={`Remove photo ${index + 1}`} disabled={pending}
                            onClick={() => setPhotos(current => current.filter(value => value !== src))}><Icon name="close" size={14} /></button>
                    </div>)}</div>}
                    <div className="pd-review-title">
                        <div className="pd-review-title-bar">
                            <span id="pd-review-title-label">
                                Title your review <span className="pd-muted">(optional)</span>
                            </span>
                            {!writingTitle && <button className="pd-text-button" type="button" onClick={() => setWritingTitle(true)}>
                                Add your own
                            </button>}
                        </div>
                        {writingTitle && <input ref={titleInputRef} aria-labelledby="pd-review-title-label" name="title" maxLength={100}
                            placeholder="What's most important to know?" />}
                        <p className="pd-muted">AI-suggested titles are planned for a future update.</p>
                    </div>
                    <button className="pd-button pd-primary pd-review-submit" type="submit" disabled={pending || preparingPhotos}>
                        {pending ? 'Publishing…' : preparingPhotos ? 'Preparing photos…' : 'Submit'}
                    </button>
                </form> : <><p>Sign in to share your experience and photos.</p>
                    <button className="pd-button pd-outline" type="button" disabled={checking} onClick={signInToReview}>Sign in to review</button>
                </>}
                {error && <p className="pd-form-error" role="alert">{error}</p>}
            </div>
        </dialog>
        {!user && showLogin && <AuthDialog initialMode="login" onDismiss={() => setShowLogin(false)}
            onSignIn={result => { resumeAfterSignIn.current = true; signIn(result); setShowLogin(false); }} />}
    </>;
}

function ReviewEntry({ review, item, showPhoto, onVote }) {
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const date = review.createdAt || review.updatedAt;
    const initials = review.displayName.trim().split(/\s+/).slice(0, 2).map(name => name[0]).join('');

    async function vote() {
        setPending(true);
        setError('');
        try {
            await onVote(review);
        } catch (failure) {
            setError(failure.message);
        } finally {
            setPending(false);
        }
    }

    return <article className="pd-review-entry">
        <div className="pd-review-author">
            <span className="pd-review-avatar" aria-hidden="true">{initials}</span>
            <strong>{review.displayName}</strong>
        </div>
        <div className="pd-review-headline"><ReviewStars value={review.stars} />{review.title && <h4>{review.title}</h4>}</div>
        <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
        <p>{review.body}</p>
        {review.photos.length > 0 && <div className="pd-review-thumbnails pd-review-attachments">
            {review.photos.map((src, index) => <button type="button" key={src} aria-label={'Open photo ' + (index + 1) + ' from ' + review.displayName}
                onClick={() => showPhoto(src)}><img src={src} alt="" loading="lazy" decoding="async" /></button>)}
        </div>}
        <div className="pd-review-actions">
            <button type="button" aria-pressed={Boolean(review.helpful)} disabled={pending} onClick={vote}>
                {review.helpful ? 'Marked helpful' : 'Helpful'}{review.helpfulCount > 0 && ' (' + review.helpfulCount.toLocaleString('en-IN') + ')'}
            </button>
            <Link to="/contact#support-contact-form"
                state={{ message: 'I would like to report review ' + review.id + ' for ' + item.name + '. Reason: ' }}>Report</Link>
        </div>
        {error && <p role="alert">{error}</p>}
    </article>;
}

function ReviewPhotos({ photos, showPhoto }) {
    const trackRef = useRef(null);
    const [edges, setEdges] = useState({ start: true, end: true });

    useEffect(() => {
        const track = trackRef.current;
        function updateEdges() {
            setEdges({ start: track.scrollLeft <= 1, end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 1 });
        }
        const observer = new ResizeObserver(updateEdges);
        observer.observe(track);
        track.addEventListener('scroll', updateEdges, { passive: true });
        updateEdges();
        return () => {
            observer.disconnect();
            track.removeEventListener('scroll', updateEdges);
        };
    }, [photos.length]);

    function move(direction) {
        trackRef.current.scrollBy({ left: direction * trackRef.current.clientWidth * .8, behavior: 'auto' });
    }

    return <section className="pd-customer-photos" aria-labelledby="pd-photo-reviews-title">
        <div className="pd-review-section-heading">
            <h3 id="pd-photo-reviews-title">Reviews with images</h3>
            {(!edges.start || !edges.end) && <div className="pd-review-photo-controls">
                <button type="button" aria-label="Previous customer photos" disabled={edges.start} onClick={() => move(-1)}><Icon name="chevronRight" size={16} /></button>
                <button type="button" aria-label="Next customer photos" disabled={edges.end} onClick={() => move(1)}><Icon name="chevronRight" size={16} /></button>
            </div>}
        </div>
        <div className="pd-review-thumbnails pd-review-photo-strip" ref={trackRef}>{photos.map((src, index) => <button type="button" key={src}
            aria-label={'Open customer photo ' + (index + 1)} onClick={() => showPhoto(src)}><img src={src} alt="" loading="lazy" decoding="async" /></button>)}</div>
    </section>;
}

export default function ProductReviews({ item, feed }) {
    const { endpoint, result, loading, error, query, setQuery, updateVote } = feed;
    const { token, user, signIn } = useAuth();
    const [photoIndex, setPhotoIndex] = useState(0);
    const [reviewNotice, setReviewNotice] = useState('');
    const [showLogin, setShowLogin] = useState(false);
    const dialogRef = useRef(null);
    const composerRef = useRef(null);
    const listHeadingRef = useRef(null);
    const entries = result?.reviews || [];
    const photoGallery = [...new Set(result?.gallery || entries.flatMap(review => review.photos))];
    const allPhotos = [...new Set([...photoGallery, ...entries.flatMap(review => review.photos)])];
    const count = result?.count || 0;

    function showPhoto(src) {
        setPhotoIndex(allPhotos.indexOf(src));
        dialogRef.current.showModal();
    }

    function filter(changes) {
        setQuery({ ...query, ...changes, page: 1 });
    }

    function goToPage(page) {
        setQuery({ ...query, page });
        listHeadingRef.current?.focus({ preventScroll: true });
        listHeadingRef.current?.scrollIntoView({ block: 'start' });
    }

    async function vote(review) {
        if (!token || !user) {
            setShowLogin(true);
            return;
        }
        const updated = await apiRequest(endpoint + '/' + encodeURIComponent(review.id) + '/helpful', {
            method: 'PUT', headers: { Authorization: 'Bearer ' + token },
            body: JSON.stringify({ helpful: !review.helpful }),
        });
        updateVote(review.id, updated);
    }

    return <div className="pd-reviews">
        <aside className="pd-review-sidebar" aria-label="Rating summary">
            <h2 id="pd-reviews-title">Customer reviews</h2>
            {count > 0 ? <>
                <div className="pd-average"><ReviewStars value={result.rating} /><strong>{result.rating.toFixed(1)} out of 5</strong></div>
                <p>{count.toLocaleString('en-IN')} {count === 1 ? 'review' : 'reviews'}</p>
                <div className="pd-ratings-breakdown" role="group" aria-label="Filter by star rating">
                    {[5, 4, 3, 2, 1].map(stars => {
                        const share = 100 * result.distribution[stars - 1] / count;
                        const label = share > 0 && share < 1 ? '<1%' : Math.round(share) + '%';
                        return <button key={stars} type="button" aria-pressed={query.stars === stars}
                            aria-label={stars + ' stars, ' + result.distribution[stars - 1] + ' reviews'}
                            onClick={() => filter({ stars: query.stars === stars ? 0 : stars })}>
                            <span>{stars} star</span><span className="pd-rating-bar"><span style={{ width: share + '%' }} /></span>
                            <span>{label}</span>
                        </button>;
                    })}
                </div>
            </> : <p>{loading ? 'Loading reviews…' : !error ? 'No ratings yet' : 'Ratings unavailable'}</p>}
            <div className="pd-review-invitation">
                <h3>Review this product</h3>
                <button className="pd-button pd-outline" type="button" aria-haspopup="dialog" aria-controls="pd-review-composer"
                    onClick={() => { setReviewNotice(''); composerRef.current.showModal(); }}>Write a review</button>
                <span className="pd-review-notice" role="status">{reviewNotice}</span>
            </div>
        </aside>
        <div className="pd-review-results" aria-busy={loading}>
            <ReviewComposer item={item} endpoint={endpoint} dialogRef={composerRef}
                onSave={() => { setReviewNotice('Your review is published.'); filter({ stars: 0, photos: 0, sort: 'latest' }); }} />
            {error && <div className="pd-review-error"><p role="alert">{error}</p>
                <button className="pd-button pd-outline" type="button" onClick={() => setQuery({ ...query })}>Retry</button></div>}
            {photoGallery.length > 0 && <ReviewPhotos photos={photoGallery} showPhoto={showPhoto} />}
            {count > 0 ? <>
                <div className="pd-review-section-heading">
                    <h3 ref={listHeadingRef} tabIndex={-1}>{query.stars ? query.stars + '-star reviews' : 'Product reviews'}</h3>
                    <div className="pd-review-filters">
                        {query.stars > 0 && <button className="pd-text-button" type="button" onClick={() => filter({ stars: 0 })}>Clear rating</button>}
                        {result.photoReviewCount > 0 && <button type="button" aria-pressed={query.photos === 1}
                            onClick={() => filter({ photos: query.photos ? 0 : 1 })}>With photos</button>}
                        <label><span className="sr-only">Sort reviews</span><select value={query.sort} onChange={event => filter({ sort: event.target.value })}>
                            <option value="latest">Most recent</option><option value="helpful">Most helpful</option>
                            <option value="highest">Highest rated</option><option value="lowest">Lowest rated</option>
                        </select></label>
                    </div>
                </div>
                {entries.length ? <div className="pd-review-list">{entries.map(review =>
                    <ReviewEntry key={review.id} review={review} item={item} showPhoto={showPhoto} onVote={vote} />)}
                </div> : !loading && !error && <p className="pd-review-empty">No reviews match these filters.</p>}
            </> : !loading && !error && <div className="pd-review-empty">
                <Icon name="file" size={26} /><h3>Be the first to review {item.name}</h3>
                <p>Your review and photos can help others decide.</p>
            </div>}
            {result?.pages > 1 && <nav className="pd-review-pagination" aria-label="Review pages">
                <button className="pd-button pd-outline" type="button" disabled={loading || result.page === 1}
                    onClick={() => goToPage(result.page - 1)}>Previous</button><span>Page {result.page} of {result.pages}</span>
                <button className="pd-button pd-outline" type="button" disabled={loading || result.page >= result.pages}
                    onClick={() => goToPage(result.page + 1)}>Next</button>
            </nav>}
        </div>
        <ProductPhotoDialog dialogRef={dialogRef} photos={allPhotos} index={photoIndex} onChange={setPhotoIndex} label="Customer photos" />
        {showLogin && <AuthDialog initialMode="login" onDismiss={() => setShowLogin(false)}
            onSignIn={session => { signIn(session); setShowLogin(false); }} />}
    </div>;
}
