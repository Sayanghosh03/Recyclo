import { useState } from 'react';
import Icon from '../common/Icon';
import { detailEditorialPhotos, detailKey } from '../../features/products/productDetailContent';
import './product-story.css';

const features = {
    copper: ['Specify your next copper lot', 'copper.webp', 'Recovered copper wire and offcuts on a sorting workbench'],
    laptop: ['A refurbished laptop for your everyday setup', 'laptop.webp', 'Refurbished laptop open on a daylit workspace'],
    planter: ['A closer look at the recycled planter', 'planter.webp', 'Speckled recycled plastic planter on a stone ledge'],
};

const guideLabels = {
    'raw-materials': 'Material guide',
    refurbished: 'Device guide',
    'recycled-products': 'Materials and use',
};

export default function ProductStory({ item, content, department, onSpecifications }) {
    const [photoIndex, setPhotoIndex] = useState(0);
    const [title = item.name, image, alt = item.name] = features[detailKey(item)] || [];
    const photos = [...new Set([image && `/images/shop/stories/${image}`, ...detailEditorialPhotos(item)].filter(Boolean))];
    const facts = content.rows.filter(([label, value]) => value && !['Category', 'Sold by'].includes(label)).slice(0, 3);
    const photo = photos[photoIndex];

    return <section className="pd-story" aria-labelledby="pd-story-title">
        <div className="pd-story-feature">
            <div className="pd-story-copy">
                <p className="pd-story-kicker"><Icon name={content.theme.icon} size={17} />{guideLabels[department] || 'Product guide'}</p>
                <h2 id="pd-story-title">{title}</h2>
                <p>{content.use || content.overview || content.theme.guide}</p>
                <button className="pd-story-link" type="button" onClick={onSpecifications}>
                    See all specifications <Icon name="arrow" size={17} />
                </button>
            </div>
            {photo && <figure className="pd-story-photo">
                <img src={photo} alt={photoIndex === 0 ? alt : item.name} loading="lazy" decoding="async"
                    onError={() => setPhotoIndex(index => index + 1)} />
            </figure>}
        </div>
        <div className="pd-story-details">
            <div><h3>Before you order</h3><p>{content.theme.guide}</p></div>
            {facts.length > 0 && <dl>
                {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>}
        </div>
    </section>;
}
