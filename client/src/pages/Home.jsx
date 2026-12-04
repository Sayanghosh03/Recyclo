import { useNavigate, useSearchParams } from 'react-router-dom';
import BusinessBanner from '../components/home/BusinessBanner';
import Categories from '../components/home/Categories';
import FeaturedProducts from '../components/home/FeaturedProducts';
import Hero from '../components/home/Hero';
import HomeFaq from '../components/home/HomeFaq';
import HomeFooterIllustration from '../components/home/HomeFooterIllustration';
import HomeSections from '../components/home/HomeSections';
import OffersCarousel from '../components/home/OffersCarousel';
import RecoveryActions from '../components/home/RecoveryActions';
import SellBanner from '../components/home/SellBanner';
import TrustedBrands from '../components/home/TrustedBrands';
import { filterCatalogue } from '../features/products/catalogue';
import useHomeMotion from '../hooks/useHomeMotion';

export default function Home({ products,accountType = 'individual', ...actions }) {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const query = params.get('q') || '';
    const category = params.get('category') || '';
    const homeRef = useHomeMotion(products, query, category);
    const results = filterCatalogue(products, query, category, accountType);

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
        <div className="shell home-end">
            <RecoveryActions />
            <HomeFaq />
        </div>
        <HomeFooterIllustration />
    </div>;
}
