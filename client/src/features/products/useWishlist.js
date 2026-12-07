import useStoredList from '../../hooks/useStoredList';

export default function useWishlist() {
    const [favorites, setFavorites] = useStoredList('recyclo-wishlist');

    function toggleFavorite(id, alias) {
        const matches = value => String(value) === String(id) || (alias && String(value) === String(alias));
        setFavorites(previous => previous.some(matches) ? previous.filter(value => !matches(value)) : [...previous, id]);
    }

    return { favorites, toggleFavorite };
}
