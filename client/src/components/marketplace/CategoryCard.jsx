import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

export default function CategoryCard({ label, description, image, to, index }) {
    return <Link className="home-category" to={to} data-parallax="16" data-home-reveal style={{ '--reveal-delay': `${index * 55}ms` }}>
        <img src={image} alt="" width="320" height="200" loading="lazy" />
        <div className="home-category-copy">
            <strong>{label}</strong>
            <span>{description}</span>
        </div>
        <span className="home-category-arrow"><Icon name="arrow" size={18} /></span>
    </Link>;
}
