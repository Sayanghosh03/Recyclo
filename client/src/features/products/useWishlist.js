import useStoredList from '../../hooks/useStoredList';

export default function useWishlist() {
    const [favorites, setFavorites] = useStoredList('recyclo-wishlist');

    function toggleFavorite(id) {
        setFavorites(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]);
    }

    return { favorites, toggleFavorite };
}
