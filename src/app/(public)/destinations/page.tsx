import type { Metadata } from 'next';
import { destinationsSeed } from '@/data/destinations';
import { DestinationsClient } from './DestinationsClient';
import PageHero from '@/components/ui/PageHero';

export const metadata: Metadata = {
  title: 'Destinations',
  description: 'Explore top destinations across Sri Lanka, Thailand, Nepal, and India.',
};

import { connectDB } from '@/lib/mongodb';
import { Destination as DestinationModel } from '@/lib/models';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export default async function DestinationsPage() {
  let destinations = destinationsSeed;

  try {
    await connectDB();
    const dbDestinations = await DestinationModel.find().lean();
    if (dbDestinations && dbDestinations.length > 0) {
      destinations = JSON.parse(JSON.stringify(dbDestinations));
    }
  } catch (error) {
    console.error('MongoDB fetch failed, using seed data.', error);
  }

  const { mergeDestinationsWithStore } = await import('@/lib/dataStore');
  destinations = mergeDestinationsWithStore(destinations).filter(
    (d: any) => !/bahrain|saudi/i.test(`${d.id} ${d.tag || ''} ${d.name || ''}`)
  );

  return (
    <>
      <PageHero
        eyebrow="Destinations"
        title="Top Destinations Across Asia"
        description="Sri Lanka travel specialists with a growing regional network—explore Sri Lanka, Thailand (including Bangkok), Nepal, and India with tailor-made holidays and guided tours."
        image="https://cdn.magicpatterns.com/patterns/generated-images/cb3b6cb8-ff31-40c7-b69b-f853763e43dc.jpg"
      />
      <DestinationsClient destinations={destinations} />
    </>
  );
}
