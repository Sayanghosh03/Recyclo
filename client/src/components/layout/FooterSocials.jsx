const socials = [
    ['Facebook', import.meta.env.VITE_FACEBOOK_URL, 'M12 2a10 10 0 1 0 0 20h.1v-7.6H9.5v-3.1h2.6V9c0-2.6 1.6-4 3.9-4 .8 0 1.5.1 1.9.2v2.7h-1.3c-1.2 0-1.4.6-1.4 1.4v2h2.6l-.4 3.1h-2.2v7.1A10 10 0 0 0 12 2Z'],
    ['Instagram', import.meta.env.VITE_INSTAGRAM_URL, 'M16.7 2H7.3A5.3 5.3 0 0 0 2 7.3v9.4A5.3 5.3 0 0 0 7.3 22h9.4a5.3 5.3 0 0 0 5.3-5.3V7.3A5.3 5.3 0 0 0 16.7 2Zm3.2 14.7a3.2 3.2 0 0 1-3.2 3.2H7.3a3.2 3.2 0 0 1-3.2-3.2V7.3a3.2 3.2 0 0 1 3.2-3.2h9.4a3.2 3.2 0 0 1 3.2 3.2ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 7.9a2.9 2.9 0 1 1 0-5.8 2.9 2.9 0 0 1 0 5.8Zm5.2-8.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z'],
    ['YouTube', import.meta.env.VITE_YOUTUBE_URL, 'M21.6 6.4a2.8 2.8 0 0 0-2-2C17.8 4 12 4 12 4s-5.8 0-7.6.4a2.8 2.8 0 0 0-2 2A28 28 0 0 0 2 12a28 28 0 0 0 .4 5.6 2.8 2.8 0 0 0 2 2c1.8.4 7.6.4 7.6.4s5.8 0 7.6-.4a2.8 2.8 0 0 0 2-2A28 28 0 0 0 22 12a28 28 0 0 0-.4-5.6ZM10 15.5v-7l6 3.5Z'],
    ['LinkedIn', import.meta.env.VITE_LINKEDIN_URL, 'M20.5 2h-17C2.7 2 2 2.7 2 3.5v17c0 .8.7 1.5 1.5 1.5h17c.8 0 1.5-.7 1.5-1.5v-17c0-.8-.7-1.5-1.5-1.5ZM8 19H5V9h3v10ZM6.5 7.7a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 19h-3v-5c0-1.2-.3-2-1.5-2s-1.8.9-1.8 2v5h-3V9h2.9v1.4c.4-.8 1.3-1.6 2.8-1.6 2.9 0 3.6 1.8 3.6 4.1Z'],
];

export default function FooterSocials() {
    return <ul className="footer-socials" aria-label="Recyclo social profiles">
        {socials.map(([name, url, path]) => {
            const icon = <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d={path} /></svg>;
            return <li key={name}>
                {url?.startsWith('https://') ? <a href={url} aria-label={`Recyclo on ${name}`}>{icon}</a> :
                    <span role="img" aria-label={name} title={`${name} profile link unavailable`}>{icon}</span>}
            </li>;
        })}
    </ul>;
}
