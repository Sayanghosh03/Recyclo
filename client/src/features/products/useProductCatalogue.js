import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';

export default function useProductCatalogue(navigationKey) {
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [catalogueError, setCatalogueError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        apiRequest('/products', { signal: controller.signal }).then(data => {
            if (controller.signal.aborted) return;
            if (Array.isArray(data.products)) setProducts(data.products);
            setCatalogueError('');
        }).catch(() => {
            if (!controller.signal.aborted) setCatalogueError('The catalogue is temporarily unavailable.');
        }).finally(() => {
            if (!controller.signal.aborted) setLoadingProducts(false);
        });
        return () => controller.abort();
    }, [navigationKey]);

    return { products, loadingProducts, catalogueError };
}
