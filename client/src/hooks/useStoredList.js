import { useEffect, useState } from 'react';

function readItems(key, isValid) {
    if (!key) return [];
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (!Array.isArray(saved)) return [];
        return isValid ? saved.filter(isValid) : saved;
    } catch {
        return [];
    }
}

export default function useStoredList(key, isValid) {
    const [list, setList] = useState(() => ({ key, items: readItems(key, isValid) }));

    if (list.key !== key) {
        setList({ key, items: readItems(key, isValid) });
    }

    useEffect(() => {
        if (!list.key) return;
        try {
            localStorage.setItem(list.key, JSON.stringify(list.items));
        } catch {
            // The list remains usable in this tab when storage is unavailable.
        }
    }, [list]);

    function setItems(update) {
        if (!key) return;
        setList(current => {
            if (current.key !== key) return current;
            const items = typeof update === 'function' ? update(current.items) : update;
            return items === current.items ? current : { key, items };
        });
    }

    return [list.key === key ? list.items : [], setItems];
}
