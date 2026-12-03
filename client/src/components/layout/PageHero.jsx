export default function PageHero({ eyebrow, title, children }) {
    return (
        <section className="shell page-hero" data-parallax="66">
            <div className="page-hero-depth" aria-hidden="true">
                <span /><span /><span />
            </div>
            <div className="page-hero-content">
                <span className="eyebrow">{eyebrow}</span>
                <h1>{title}</h1>
                {children}
            </div>
        </section>
    );
}
