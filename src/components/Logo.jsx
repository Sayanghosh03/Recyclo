import { Link } from 'react-router-dom';

export default function Logo() {
    return (
        <Link className="brand" to="/" aria-label="Recyclo home">
            <img src="/images/logo.svg" alt="" />
            <span>
                Recyclo<small>WASTE TO RESOURCES</small>
            </span>
        </Link>
    );
}
