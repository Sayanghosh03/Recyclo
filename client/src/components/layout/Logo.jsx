import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';

export default function Logo() {
    return (
        <Link className="brand" to="/" aria-label="Recyclo home">
            <BrandMark />
            <span>
                Recyclo<small>WASTE TO RESOURCES</small>
            </span>
        </Link>
    );
}
