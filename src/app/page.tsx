'use client';

import { useState, useEffect, FormEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MovieCard } from '@/components/MovieCard';
import { MovieCardSkeleton } from '@/components/MovieCardSkeleton';
import { MovieDetailModal } from '@/components/MovieDetailModal';
import { Search, Film, Tv, TrendingUp, Calendar } from 'lucide-react';
import { TMDB_API_KEY, TMDB_BASE_URL } from '@/lib/tmdb';
import type { Movie } from './types';

type ViewMode = 'popular' | 'top_rated' | 'now_playing';

const viewModeConfig = {
  popular: { label: 'Popular', path: '/movie/popular', icon: TrendingUp },
  top_rated: { label: 'Top Rated', path: '/movie/top_rated', icon: Tv },
  now_playing: { label: 'Now Playing', path: '/movie/now_playing', icon: Calendar },
};

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);
  const [currentView, setCurrentView] = useState<ViewMode>('popular');

  const fetchMovies = async (url: string) => {
    setLoading(true);
    try {
      const response = await fetch(url);
      const data = await response.json();
      const filteredMovies = data.results.filter((movie: Movie) => movie.poster_path);
      setMovies(filteredMovies);
    } catch (error) {
      console.error("Failed to fetch movies:", error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // This effect runs when the component mounts or when currentView changes,
    // as long as there is no active search query.
    if (!searchQuery.trim()) {
      const url = `${TMDB_BASE_URL}${viewModeConfig[currentView].path}?api_key=${TMDB_API_KEY}`;
      fetchMovies(url);
    }
  }, [currentView, searchQuery]);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const searchUrl = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(searchQuery)}`;
      fetchMovies(searchUrl);
    } else {
      // If search is cleared, fetch based on the current view
      const url = `${TMDB_BASE_URL}${viewModeConfig[currentView].path}?api_key=${TMDB_API_KEY}`;
      fetchMovies(url);
    }
  };
  
  const handleSelectMovie = (id: number) => {
    setSelectedMovieId(id);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setSelectedMovieId(null);
    }, 300);
  };

  const handleViewChange = (view: ViewMode) => {
    setSearchQuery(''); // Clear search when changing view
    setCurrentView(view);
  };

  return (
    <>
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-primary mb-2 font-headline">CineScope</h1>
          <p className="text-lg text-muted-foreground">Your modern guide to the world of cinema.</p>
        </header>

        <div className="max-w-3xl mx-auto mb-8 flex flex-col sm:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-grow flex gap-2">
            <Input
              type="search"
              placeholder="Search for a movie..."
              className="h-12 text-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button type="submit" size="lg" className="h-12 px-4">
              <Search className="w-6 h-6" />
              <span className="sr-only">Search</span>
            </Button>
          </form>
        </div>

        <div className="flex justify-center mb-12">
          <div className="bg-card p-1 rounded-lg flex items-center gap-1 border">
            {(Object.keys(viewModeConfig) as ViewMode[]).map((view) => {
              const { label, icon: Icon } = viewModeConfig[view];
              return (
                <Button
                  key={view}
                  variant={currentView === view ? 'secondary' : 'ghost'}
                  onClick={() => handleViewChange(view)}
                  className="px-4 py-2 text-sm sm:text-base"
                >
                  <Icon className="mr-2 h-4 w-4" />
                  {label}
                </Button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {Array.from({ length: 10 }).map((_, index) => <MovieCardSkeleton key={index} />)}
          </div>
        ) : movies.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 animate-in fade-in-0 duration-500">
            {movies.map(movie => (
              <MovieCard key={movie.id} movie={movie} onSelectMovie={handleSelectMovie} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 animate-in fade-in-0 duration-500">
            <Film className="mx-auto w-24 h-24 text-muted-foreground/50 mb-4" />
            <h2 className="text-2xl font-semibold">No movies found</h2>
            <p className="text-muted-foreground mt-2">Try a different search or check back for popular movies.</p>
          </div>
        )}
      </main>

      <MovieDetailModal 
        movieId={selectedMovieId}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
}
