export default function HomeFooterIllustration() {
    return <div className="home-footer-art" aria-hidden="true">
        <svg className="home-footer-water" viewBox="0 0 1440 96" preserveAspectRatio="none">
            <path fill="var(--home-water)" d="M0 41C218 21 405 68 671 53s504-29 769-12v55H0Z" />
            <path fill="var(--theme-footer)" d="M0 67c257-12 476 17 739 8s466-22 701-6v27H0Z" />
        </svg>
        <svg className="home-footer-plant" viewBox="0 0 92 82">
            <path fill="none" stroke="var(--home-leaf)" strokeWidth="2" strokeLinecap="round"
                d="M39 80c1-25 11-44 22-60" />
            <path fill="var(--home-leaf)"
                d="M44 57C28 55 17 43 12 28c18 2 33 14 32 29ZM51 41c3-17 14-29 31-33-3 17-14 29-31 33Z" />
        </svg>
    </div>;
}
