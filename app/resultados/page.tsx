import type { Metadata } from 'next';
import Results from './Results';
export const metadata: Metadata = { title: 'Mi Brand Compass — CODE Brand Compass by ANA CODE', robots: { index: false } };
export default function Page() { return <Results />; }
