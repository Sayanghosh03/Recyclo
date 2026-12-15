import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import BusinessBanner from '../components/home/BusinessBanner';
import FeaturedProducts from '../components/home/FeaturedProducts';
import Hero from '../components/home/Hero';
import HomeFaq from '../components/home/HomeFaq';
import HomeFeedback from '../components/home/HomeFeedback';
import { HomeAboutBanner, HomeCategories, HomeInsights, HomeOffers } from '../components/home/HomeHighlights';
import { HomeReviews, WhyRecyclo } from '../components/home/HomeSections';
import SellBanner from '../components/home/SellBanner';
import TrustedBrands from '../components/home/TrustedBrands';
import { filterCatalogue } from '../features/products/catalogue';
import useSectionReveal from '../hooks/useSectionReveal';
import '../components/home/home-reference.css';

export default function Home({ products, accountType = 'individual', ...actions }) {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { hash } = useLocation();
    const [reviewRevision, setReviewRevision] = useState(0);
    const query = params.get('q') || '';
    const category = params.get('category') || '';
    const homeRef = useSectionReveal(products, params.toString());
    const showCatalogue = query || category || hash === '#refurbished-materials';

    return <div className="home-page" ref={homeRef}>
        <Hero />
        <div className="shell home-reference-sections">
            {showCatalogue && <FeaturedProducts {...filterCatalogue(products, query, category, accountType)} {...actions}
                category={category} query={query} featured onClear={() => navigate('/#materials')} />}
            <HomeOffers />
            <BusinessBanner />
            <SellBanner />
            {!showCatalogue && <HomeCategories />}
            <WhyRecyclo />
            <HomeReviews audience="customer" />
            <HomeReviews audience="business" refreshKey={reviewRevision} />
            <TrustedBrands />
            <HomeInsights />
            <HomeAboutBanner />
            <div className="home-reference-feedback">
                <HomeFeedback onBusinessReviewPublished={() => setReviewRevision(value => value + 1)} /><HomeFaq />
            </div>
        </div>
    </div>;
}
