import { useState } from 'react';
import './star-rating.css';

const stars = [1, 2, 3, 4, 5];

export default function StarRating({ name, label, value, onChange, disabled = false }) {
    const [hovered, setHovered] = useState(0);
    const visibleRating = disabled ? value : hovered || value;

    return <fieldset className="star-rating" disabled={disabled}>
        <legend>{label}</legend>
        <div className="star-rating-options" onPointerLeave={() => setHovered(0)}>
            {stars.map(rating => (
                <label key={rating} className="star-rating-option" data-filled={rating <= visibleRating}
                    onPointerEnter={event => { if (!disabled && event.pointerType === 'mouse') setHovered(rating); }}>
                    <input className="sr-only" type="radio" name={name} value={rating} required checked={value === rating}
                        onChange={() => { setHovered(0); onChange(rating); }}
                        aria-label={rating + (rating === 1 ? ' star' : ' stars')} />
                    <span aria-hidden="true">{rating <= visibleRating ? '★' : '☆'}</span>
                </label>
            ))}
        </div>
    </fieldset>;
}
