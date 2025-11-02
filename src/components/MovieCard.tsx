'use client';

import type { Movie } from '@/app/types';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { TMDB_IMAGE_BASE_URL } from '@/lib/tmdb';
import { Film, Star } from 'lucide-react';

interface MovieCardProps {
  movie: Movie;
  onSelectMovie: (id: number) => void;
}

export function MovieCard({ movie, onSelectMovie }: MovieCardProps) {
  const year = movie.release_date ? movie.release_date.substring(0, 4) : 'N/A';
  
  return (
    <Card 
      className="overflow-hidden cursor-pointer group transition-all duration-300 hover:shadow-primary/20 hover:shadow-2xl hover:-translate-y-2"
      onClick={() => onSelectMovie(movie.id)}
      role="button"
      aria-label={`View details for ${movie.title}`}
    >
      <CardContent className="p-0">
        <div className="relative aspect-[2/3]">
          {movie.poster_path ? (
            <Image
              src={`${TMDB_IMAGE_BASE_URL}${movie.poster_path}`}
              alt={movie.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1280px) 25vw, 20vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-secondary">
              <Film className="w-16 h-16 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-bold text-lg truncate" title={movie.title}>{movie.title}</h3>
          <div className="flex justify-between items-center text-muted-foreground mt-2 text-sm">
            <span>{year}</span>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span>{movie.vote_average.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
