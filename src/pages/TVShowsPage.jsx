import { Tv } from 'lucide-react';
import MediaCatalogPage from '../components/MediaCatalogPage';

export default function TVShowsPage() {
  return (
    <MediaCatalogPage
      mediaType="tv"
      title="Explore TV Shows"
      subtitle="Discover top-rated series, airing hits, and hidden gems."
      icon={Tv}
    />
  );
}
