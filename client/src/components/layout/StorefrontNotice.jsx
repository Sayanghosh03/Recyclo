import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';
import Icon from '../common/Icon';
import './storefront-notice.css';

export default function StorefrontNotice({ page }) {
    const [notice, setNotice] = useState(null);
    useEffect(() => {
        const controller = new AbortController();
        apiRequest('/content/' + page, { signal: controller.signal })
            .then(result => { if (!controller.signal.aborted) setNotice(result.notice); })
            .catch(() => {});
        return () => controller.abort();
    }, [page]);
    if (!notice) return null;
    return <aside className="shell storefront-notice" aria-label={notice.title}>
        <Icon name="megaphone" size={19} />
        <div><strong>{notice.title}</strong><p>{notice.body}</p></div>
    </aside>;
}
