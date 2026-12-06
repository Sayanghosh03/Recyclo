import { useRef, useState } from 'react';
import { detailGallery } from '../../features/products/productDetailContent';
import Icon from '../common/Icon';

export function ProductPhotoDialog({ dialogRef, photos, index, onChange, label }) {
    function step(delta) {
        onChange((index + delta + photos.length) % photos.length);
    }

    return <dialog ref={dialogRef} className="pd-photo-dialog" aria-label={label}
        onClick={event => { if (event.target === dialogRef.current) dialogRef.current.close(); }}
        onKeyDown={event => {
            const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
            if (direction && photos.length > 1) {
                event.preventDefault();
                step(direction);
            }
        }}>
        {photos[index] && <img src={photos[index]} alt={`${label}, ${index + 1} of ${photos.length}`} />}
        <button type="button" className="pd-round pd-photo-close" aria-label="Close photos" onClick={() => dialogRef.current.close()}>
            <Icon name="close" size={19} />
        </button>
        {photos.length > 1 && <div className="pd-photo-navigation">
            <button type="button" className="pd-round pd-previous" aria-label="Previous photo" onClick={() => step(-1)}><Icon name="arrow" size={18} /></button>
            <span aria-live="polite">{index + 1} / {photos.length}</span>
            <button type="button" className="pd-round" aria-label="Next photo" onClick={() => step(1)}><Icon name="arrow" size={18} /></button>
        </div>}
    </dialog>;
}

export default function ProductGallery({ item, theme, favorite, onFavorite }) {
    const [selected, setSelected] = useState(0);
    const [shareStatus, setShareStatus] = useState('');
    const [unavailable, setUnavailable] = useState([]);
    const dialogRef = useRef(null);
    const photos = detailGallery(item).filter(src => !unavailable.includes(src));
    const index = Math.min(selected, Math.max(0, photos.length - 1));

    async function share() {
        try {
            if (navigator.share) await navigator.share({ title: item.name, url: location.href });
            else {
                await navigator.clipboard.writeText(location.href);
                setShareStatus('Link copied');
            }
        } catch (error) {
            if (error.name !== 'AbortError') setShareStatus('Copy the page address to share this product.');
        }
    }

    return <div className="pd-gallery">
        {photos.length > 1 && <div className="pd-thumbnails" role="group" aria-label="Product photos">
            {photos.map((src, position) => <button type="button" key={src} aria-label={`Show photo ${position + 1} of ${photos.length}`}
                aria-pressed={position === index} onClick={() => setSelected(position)}>
                <img src={src} alt="" decoding="async" onError={() => setUnavailable(photos => [...photos, src])} />
            </button>)}
        </div>}
        <div className="pd-photo-stage">
            {photos.length > 0 ? <button type="button" className="pd-hero-photo" aria-label={`Enlarge photo of ${item.name}`}
                onClick={() => dialogRef.current.showModal()}>
                <img src={photos[index]} alt={item.name} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async"
                    onError={() => setUnavailable(paths => [...paths, photos[index]])} />
                <span className="pd-round pd-photo-zoom"><Icon name="search" size={17} /></span>
            </button> : <div className="pd-gallery-empty"><Icon name="boxes" size={32} /><p>Photos are currently unavailable</p></div>}
            <span className="pd-gallery-label"><Icon name={theme.icon} size={17} />{theme.badge}</span>
            <div className="pd-photo-actions">
                <button className="pd-round" type="button" aria-pressed={favorite} aria-label={favorite ? 'Remove from wishlist' : 'Save to wishlist'}
                    onClick={onFavorite}><Icon name="heart" size={18} /></button>
                <button className="pd-round" type="button" aria-label="Share product" onClick={share}><Icon name="share" size={18} /></button>
            </div>
            <p className="pd-share-status" role="status">{shareStatus}</p>
        </div>
        <ProductPhotoDialog dialogRef={dialogRef} photos={photos} index={index} onChange={setSelected} label={item.name} />
    </div>;
}
