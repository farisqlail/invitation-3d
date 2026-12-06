import { redirect } from 'next/navigation';
import { getGuestBySlug } from '@/lib/guests';

export default async function LegacyGuestRedirectPage({ params }) {
  const { slug } = await params;
  const guest = getGuestBySlug(slug);

  if (!guest) {
    redirect('/');
  }

  redirect(`/${encodeURIComponent(guest.slug)}`);
}
