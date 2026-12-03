import { Link } from 'react-router-dom';
import PageHero from '../components/layout/PageHero';

export default function NotFound() {
    return <PageHero eyebrow="404" title="Page not found">
        <Link className="lime" to="/">Return to homepage</Link>
    </PageHero>;
}
