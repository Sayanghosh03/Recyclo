import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';

export default function Logo() {
    return (
        <Link className="brand" to="/" aria-label="Recyclo home">
            <BrandMark standalone />
            <span>
                Recyclo<small>Recycle · Recover · Reuse</small>
            </span>
        </Link>
    );
}
