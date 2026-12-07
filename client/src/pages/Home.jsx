import { useNavigate, useSearchParams } from 'react-router-dom';
import BusinessBanner from '../components/home/BusinessBanner';
import FeaturedProducts from '../components/home/FeaturedProducts';
import Hero from '../components/home/Hero';
import HomeFaq from '../components/home/HomeFaq';
import HomeFooterIllustration from '../components/home/HomeFooterIllustration';
import HomeNewsletter from '../components/home/HomeNewsletter';
import HomeSections from '../components/home/HomeSections';
import OffersCarousel from '../components/home/OffersCarousel';
import RecoveryActions from '../components/home/RecoveryActions';
import SellBanner from '../components/home/SellBanner';
import TrustedBrands from '../components/home/TrustedBrands';
import { filterCatalogue } from '../features/products/catalogue';
import useSectionReveal from '../hooks/useSectionReveal';

export default function Home({ products, accountType = 'individual', onOpenCart, ...actions }) {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const query = params.get('q') || '';
    const category = params.get('category') || '';
    const homeRef = useSectionReveal(products, params.toString());
    const results = filterCatalogue(products, query, category, accountType);

    return <div className="home-page" ref={homeRef}>
        <div className="shell">
            <Hero />
            <OffersCarousel products={products} />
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
        <HomeNewsletter onOpenCart={onOpenCart} />
        <HomeFooterIllustration />
    </div>;
}
