import { useNavigate, useSearchParams } from 'react-router-dom';
import FeaturedProducts from '../components/home/FeaturedProducts';
import PageHero from '../components/layout/PageHero';
import FilterSidebar from '../components/marketplace/FilterSidebar';
import { filterCatalogue } from '../features/products/catalogue';

export default function Shop({ products, accountType = 'individual', ...actions }) {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const query = params.get('q') || '';
    const category = params.get('category') || '';
    const results = filterCatalogue(products, query, category, accountType);

    return <>
        <PageHero eyebrow="Customer marketplace" title="Shop materials and refurbished devices">
            <p>Browse recovered metals, plastics, reusable components and refurbished electronics.</p>
        </PageHero>
        <div className="shell page-section shop-layout">
            <FilterSidebar category={category} query={query} />
            <FeaturedProducts {...results} {...actions} category={category} query={query}
                onClear={() => navigate('/shop#materials')} />
        </div>
    </>;
}
