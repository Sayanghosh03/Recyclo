export default function BrandMark({ standalone = false }) {
    return <svg className="brand-mark" viewBox={standalone ? '0 0 128 128' : '0 0 144 144'} aria-hidden="true">
        <use href={standalone ? '/logo.svg#monogram' : '/logo.svg#mark'} />
    </svg>;
}
