import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../../services/api';
import Icon from '../common/Icon';
import './storefront-notice.css';

export function NoticeStrip({ notices }) {
    const [paused, setPaused] = useState(false);
    const track = useRef(null);
    useEffect(() => {
        const node = track.current;
        const observer = new ResizeObserver(() => {
            node.style.setProperty('--notice-duration', Math.max(10, node.offsetWidth / 2 / 58) + 's');
        });
        observer.observe(node);
        return () => observer.disconnect();
    }, []);
    return <aside className="storefront-notice" aria-label="Store announcements" data-paused={paused}>
        <Icon name="megaphone" size={19} />
        <div className="notice-window">
            <div className="notice-track" ref={track}>
                {[0, 1].map(copy => <div className="notice-copy" key={copy} aria-hidden={copy === 1}>
                    {notices.map(({ title, body }, index) => <span key={index}>
                        {title && <strong>{title} · </strong>}{body}
                    </span>)}
                </div>)}
            </div>
        </div>
        <button type="button" aria-label={paused ? 'Resume announcements' : 'Pause announcements'} onClick={() => setPaused(!paused)}>
            <Icon name={paused ? 'play' : 'pause'} size={18} />
        </button>
    </aside>;
}

export default function StorefrontNotice({ page }) {
    const [notices, setNotices] = useState([]);
    useEffect(() => {
        let controller;
        function refresh() {
            if (document.hidden) return;
            controller?.abort();
            controller = new AbortController();
            const { signal } = controller;
            apiRequest('/content/' + page, { signal }).then(result => {
                if (!signal.aborted) setNotices(result.notices || []);
            }).catch(() => {});
        }
        const channel = window.BroadcastChannel && new BroadcastChannel('recyclo-notices');
        if (channel) channel.onmessage = refresh;
        document.addEventListener('visibilitychange', refresh);
        const timer = window.setInterval(refresh, 60000);
        refresh();
        return () => {
            controller?.abort();
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', refresh);
            channel?.close();
        };
    }, [page]);
    return notices.length ? <NoticeStrip notices={notices} /> : null;
}
