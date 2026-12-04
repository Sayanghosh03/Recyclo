const bankLogos = [
    ['axis-bank', 'Axis Bank'],
    ['mastercard', 'Mastercard'],
    ['jk-bank', 'J&K Bank'],
    ['indusind-bank', 'IndusInd Bank'],
    ['kotak-bank', 'Kotak Mahindra Bank'],
];

export default function OfferBankLogos() {
    return <div className="offer-bank-logos">
        {bankLogos.map(([slug, name]) => (
            <img key={slug} src={`/images/banks/${slug}.png`} alt={name} loading="lazy" draggable="false" />
        ))}
    </div>;
}
