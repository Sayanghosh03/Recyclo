import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import PageHero from '../components/layout/PageHero';

export default function Business({ materials }) {
    return <>
        <PageHero eyebrow="For businesses and institutions" title="Bulk collection and raw material supply">
            <p>Arrange waste collection for your sites or source recovered metals and recycled plastics in bulk.</p>
            <div className="hero-actions">
                <Link className="lime" to="/businesses/bulk-order">Request a bulk quote <Icon name="arrow" size={18} /></Link>
                <Link className="outline-green" to="/businesses#business-collection">Arrange collection</Link>
            </div>
        </PageHero>
        <section id="business-collection" className="shell page-section business-collection" aria-labelledby="business-collection-title">
            <div className="depth-media" data-parallax="21">
                <img src="/images/business/collection-loading.webp" alt="A collection worker bringing electronics to a truck"
                    width="1440" height="960" />
            </div>
            <div>
                <h2 id="business-collection-title">Collection for your site</h2>
                <p>Book a one-time collection online. For recurring or multi-site pickups, contact our team to discuss an agreement and schedules.</p>
                <div className="hero-actions">
                    <Link className="lime" to="/pickup?type=bulk">Request bulk collection</Link>
                    <Link className="outline-green" to="/contact?topic=Collection+agreement">Discuss an agreement</Link>
                </div>
            </div>
        </section>
        <section className="shell page-section business-materials" aria-labelledby="business-materials-title">
            <div className="section-head">
                <h2 id="business-materials-title">Raw materials for bulk supply</h2>
                <Link className="text-button" to="/process">How materials are recovered <Icon name="arrow" size={18} /></Link>
            </div>
            {materials.length ? <div className="business-material-grid">
                {materials.map(item => {
                    const id = item.id ?? item._id;
                    return <article className="business-material" key={id}>
                        <h3>{item.name}</h3>
                        <p>{item.description}</p>
                        <Link className="text-button" to={`/businesses/bulk-order?material=${encodeURIComponent(id)}`}>Request a quote <Icon name="arrow" size={18} /></Link>
                    </article>;
                })}
            </div> : <p>No bulk materials are currently listed.</p>}
        </section>
    </>;
}
