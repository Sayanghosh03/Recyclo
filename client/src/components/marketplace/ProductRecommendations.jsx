import { Link } from 'react-router-dom';
import { formatBulkPrice } from '../../features/products/bulkPricing';
import { detailKey, productReviewKey } from '../../features/products/productDetailContent';
import { productPhoto, shopDepartment, shopUrl } from '../../features/products/shopCatalogue';
import Icon from '../common/Icon';

const copperRelatedKeys = ['copper-tube', 'cable-scrap', 'brass-scrap', 'aluminium'];

export default function ProductRecommendations({ item, products }) {
    const department = shopDepartment(item);
    const productId = item.id ?? item._id;
    const copper = productReviewKey(item) === 'material-copper';
    const related = products.filter(product => (product.id ?? product._id) !== productId && shopDepartment(product) === department);

    function relevance(product) {
        const copperRank = copper ? copperRelatedKeys.indexOf(detailKey(product)) : -1;
        if (copperRank >= 0) return 10 - copperRank;
        const categoryMatch = (product.type ?? product.category) === (item.type ?? item.category);
        return 2 * Number(categoryMatch) + Number(Boolean(item.material) && item.material === product.material);
    }

    related.sort((first, second) => relevance(second) - relevance(first));
    if (!related.length && !copper) return null;

    return <div className="pd-recommendations">
        {related.length > 0 && <section className="pd-related" aria-labelledby="pd-related-title">
            <div className="pd-related-heading">
                <h2 id="pd-related-title">{department === 'raw-materials' ? 'Related materials' : 'Related products'}</h2>
                <Link className="pd-text-button" to={shopUrl(department)}>Browse more <Icon name="arrow" size={16} /></Link>
            </div>
            <ul>
                {related.slice(0, 4).map(product => <li key={product.id ?? product._id}>
                    <Link className="pd-related-card" to={`/products/${encodeURIComponent(product.id ?? product._id)}`}>
                        <img src={productPhoto(product, 'listing')} alt="" loading="lazy" decoding="async" />
                        <div><h3>{product.name}</h3><span>{formatBulkPrice(product.price)} <small>/ {product.unit === 'each' ? 'unit' : product.unit ?? 'kg'}</small></span></div>
                    </Link>
                </li>)}
            </ul>
        </section>}
        {copper && <section className="pd-copper-story" aria-labelledby="pd-copper-story-title">
            <div className="pd-copper-story-copy">
                <h2 id="pd-copper-story-title">Planning a copper order?</h2>
                <p>Sorted copper wire and offcuts are suitable for material recovery and remelting. For a production run, confirm the lot against your intake specifications.</p>
                <dl>
                    <div><dt>Grade and form</dt><dd>Specify the copper grade, piece size and tolerance for attachments.</dd></div>
                    <div><dt>Quantity and packing</dt><dd>Include the weight, packing needs and delivery PIN code with your quote request.</dd></div>
                </dl>
                <Link className="pd-text-button" to="/process">See how Recyclo recovers materials <Icon name="arrow" size={16} /></Link>
            </div>
            <img src="/images/promo-copper.webp" alt="Coiled copper wire and copper offcuts" width="768" height="512" loading="lazy" decoding="async" />
        </section>}
    </div>;
}
