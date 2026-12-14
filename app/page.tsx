import { Landing } from '@/components/landing/Landing';
import { diagnosticState } from '@/lib/server/settings';

export const revalidate = 60;

export default async function Page() {
  const { open } = await diagnosticState();
  return <Landing closed={!open} />;
}
