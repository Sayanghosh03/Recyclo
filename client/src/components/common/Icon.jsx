import { paths } from '../../assets/icons/paths';

export default function Icon({name,size=22}) { return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] || paths.arrow}/></svg>; }
