import { Link } from 'react-router-dom';

const brandRows = [
    [
        ['Reliance Industries', 'reliance.png'],
        ['Tata', 'tata.png'],
        ['Adani Group', 'adani.png'],
        ['ONGC', 'ongc.png'],
        ['Aditya Birla Group', 'aditya-birla.png'],
        ['State Bank of India', 'sbi.png'],
        ['L&T Power', 'lt-power.png'],
        ['IndianOil', 'indianoil.png'],
        ['Torrent Power', 'torrent-power.png'],
        ['Intas Pharmaceuticals', 'intas.png'],
        ['Lenovo', 'lenovo.png'],
        ['Honda', 'honda.png'],
        ['GSFC', 'gsfc.jpg'],
        ['Amul', 'amul.png'],
        ['Zydus Cadila', 'zydus-cadila.jpg'],
        ['Sophos', 'sophos.png'],
        ['Coca-Cola', 'coca-cola.png'],
        ['Ford', 'ford.png'],
    ],
    [
        ['Ola', 'ola.png'],
        ['Apollo Tyres', 'apollo-tyres.png'],
        ['Asian Paints', 'asian-paints.png'],
        ['Novotel', 'novotel.png'],
        ['Nirma', 'nirma.png'],
        ['IIM Ahmedabad', 'iim-ahmedabad.png'],
        ['Doordarshan', 'doordarshan.png'],
        ['Punjab National Bank', 'pnb.png'],
        ['Arvind', 'arvind.png'],
        ['Milestone', 'milestone.png'],
        ['Bacancy Systems', 'bacancy.png'],
        ['Astral Pipes', 'astral-pipes.png'],
        ['Canara Bank', 'canara-bank.png'],
        ['Symphony', 'symphony.png'],
        ['Bandhan Bank', 'bandhan-bank.png'],
        ['McCain', 'mccain.png'],
        ['Vadilal', 'vadilal.png'],
    ],
];

export default function TrustedBrands() {
    return <section className="trusted-brands" aria-labelledby="trusted-brands-title">
        <div className="shell trusted-brands-heading">
            <div>
                <h2 id="trusted-brands-title" className="home-section-title">Our Trusted Brands</h2>
                <p className="trusted-brands-caption">Illustrative brand showcase</p>
            </div>
            <Link className="trusted-brands-view-all" to="/businesses">View All</Link>
        </div>
        <div className="trusted-brands-rows">
            {brandRows.map(brands => <div className="trusted-brands-row" key={brands[0][0]}>
                <div className="trusted-brands-track">
                    {[0, 1].map(copy => <ul className="trusted-brands-list" key={copy} aria-hidden={copy === 1 || undefined}>
                        {brands.map(([name, logo]) => <li className="trusted-brand-card" key={name}>
                            <img className="trusted-brand-mark" src={`/images/brands/${logo}`} alt="" loading="lazy" decoding="async" />
                            <span className="trusted-brand-name">{name}</span>
                        </li>)}
                    </ul>)}
                </div>
            </div>)}
        </div>
    </section>;
}
