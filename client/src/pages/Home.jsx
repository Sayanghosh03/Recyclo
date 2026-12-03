import { useNavigate, useSearchParams } from 'react-router-dom';
import BusinessBanner from '../components/home/BusinessBanner';
import CatalogueStats from '../components/home/CatalogueStats';
import Categories from '../components/home/Categories';
import FeaturedProducts from '../components/home/FeaturedProducts';
import Hero from '../components/home/Hero';
import HomeSections from '../components/home/HomeSections';
import OffersCarousel from '../components/home/OffersCarousel';
import SellBanner from '../components/home/SellBanner';
import TrustedBrands from '../components/home/TrustedBrands';
import { filterCatalogue, refurbishedProducts } from '../features/products/catalogue';
import useHomeMotion from '../hooks/useHomeMotion';

export default function Home({ products, ...actions }) {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const query = params.get('q') || '';
    const category = params.get('category') || '';
    const homeRef = useHomeMotion(products, query, category);
    const results = filterCatalogue(products, query, category);

    return <div className="home-page" ref={homeRef}>
        <div className="shell">
            <Hero />
            <OffersCarousel />
            <Categories />
            <FeaturedProducts {...results} {...actions} category={category} query={query}
                featured onClear={() => navigate('/#materials')} />
            <BusinessBanner />
            <SellBanner />
            <HomeSections />
        </div>
        <TrustedBrands />
        <CatalogueStats products={products} refurbishedCount={refurbishedProducts.length} />
    </div>;
}
