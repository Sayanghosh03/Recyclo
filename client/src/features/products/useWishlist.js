import { useEffect, useState } from 'react';

function readFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem('recyclo-wishlist') || '[]');
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

export default function useWishlist() {
    const [favorites, setFavorites] = useState(readFavorites);

    useEffect(() => {
        try { localStorage.setItem('recyclo-wishlist', JSON.stringify(favorites)); } catch { /* The wishlist still works for this session. */ }
    }, [favorites]);

    function toggleFavorite(id) {
        setFavorites(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]);
    }

    return { favorites, toggleFavorite };
}
