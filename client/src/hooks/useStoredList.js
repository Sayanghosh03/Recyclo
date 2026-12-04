import { useEffect, useState } from 'react';

export default function useStoredList(key, isValid) {
    const [items, setItems] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            if (!Array.isArray(saved)) return [];
            return isValid ? saved.filter(isValid) : saved;
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(items));
        } catch {
            // The list remains usable in this tab when storage is unavailable.
        }
    }, [key, items]);

    return [items, setItems];
}
