import { Film } from 'lucide-react';
import MediaCatalogPage from '../components/MediaCatalogPage';

export default function MoviesPage() {
  return (
    <MediaCatalogPage
      mediaType="movie"
      title="Explore Movies"
      subtitle="Filter by genre, sort by popularity, rating, or release date."
      icon={Film}
    />
  );
}
