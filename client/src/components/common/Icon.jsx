import { paths } from '../../assets/icons/paths';

export default function Icon({ name, size = 22 }) {
    const filled = name === 'recycleSolid';
    return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'}
        stroke={filled ? 'none' : 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={paths[name] || paths.arrow} />
    </svg>;
}
