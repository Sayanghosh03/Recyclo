import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

const brandRows = [
    [
        ['Raspberry Pi', 'chip', '#c51a4a'],
        ['Radiomaster', 'radio', '#263238'],
        ['SpeedyBee', 'chip', '#6b9d45'],
        ['FlySky', 'layers', '#171717'],
        ['Arduino', 'chip', '#00979d'],
        ['T-MOTOR', 'recycle', '#1f5b75'],
        ['DFRobot', 'robot', '#ef6c2d'],
        ['YIHUA', 'metal', '#087b96'],
    ],
    [
        ['BetaFPV', 'chip', '#1676be'],
        ['RadioLink', 'radio', '#b91f27'],
        ['Unitree', 'robot', '#303030'],
        ['Pine64', 'chip', '#2d9cdb'],
        ['VISHAY', 'metal', '#9c1c20'],
        ['STMicroelectronics', 'chip', '#153e87'],
        ['Xiaomi', 'boxes', '#f56a00'],
        ['Dell Technologies', 'layers', '#007db8'],
    ],
];

export default function TrustedBrands() {
    return <section className="trusted-brands" aria-labelledby="trusted-brands-title">
        <div className="shell trusted-brands-heading">
            <h2 id="trusted-brands-title" className="home-section-title">Our Featured Brands</h2>
            <Link className="trusted-brands-view-all" to="/businesses">View All</Link>
        </div>
        <div className="trusted-brands-rows">
            {brandRows.map((brands, rowIndex) => <div className="trusted-brands-row" key={brands[0][0]}>
                <div className="trusted-brands-track">
                    {[0, 1].map(copy => <ul className="trusted-brands-list" key={copy} aria-hidden={copy === 1 || undefined}>
                        {brands.map(([name, icon, color]) => <li className="trusted-brand-card" key={name}>
                            <span className="trusted-brand-mark" style={{ '--brand-color': color }} aria-hidden="true">
                                <Icon name={icon} size={24} />
                            </span>
                            <span className="trusted-brand-name">{name}</span>
                        </li>)}
                    </ul>)}
                </div>
            </div>)}
        </div>
    </section>;
}
