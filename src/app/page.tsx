'use client';

import { useState, useEffect, FormEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MovieCard } from '@/components/MovieCard';
import { MovieCardSkeleton } from '@/components/MovieCardSkeleton';
import { MovieDetailModal } from '@/components/MovieDetailModal';
import { Search, Film } from 'lucide-react';
import { TMDB_API_KEY, TMDB_BASE_URL } from '@/lib/tmdb';
import type { Movie } from './types';

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);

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
    const popularMoviesUrl = `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}`;
    fetchMovies(popularMoviesUrl);
  }, []);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const searchUrl = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(searchQuery)}`;
      fetchMovies(searchUrl);
    } else {
      const popularMoviesUrl = `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}`;
      fetchMovies(popularMoviesUrl);
    }
  };
  
  const handleSelectMovie = (id: number) => {
    setSelectedMovieId(id);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Delay resetting movie ID to allow for exit animation
    setTimeout(() => {
      setSelectedMovieId(null);
    }, 300);
  };

  return (
    <>
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-primary mb-2 font-headline">CineScope</h1>
          <p className="text-lg text-muted-foreground">Your modern guide to the world of cinema.</p>
        </header>

        <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-12 flex gap-2">
          <Input
            type="search"
            placeholder="Search for a movie..."
            className="h-12 text-lg"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button type="submit" size="lg" className="h-12">
            <Search className="w-6 h-6" />
            <span className="sr-only">Search</span>
          </Button>
        </form>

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
