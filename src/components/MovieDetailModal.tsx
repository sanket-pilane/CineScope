'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { X, Star, Clock, Wallet, Users, User, Clapperboard } from 'lucide-react';
import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_BACKDROP_BASE_URL, TMDB_IMAGE_BASE_URL } from '@/lib/tmdb';
import type { MovieDetails, Credits, CastMember, CrewMember } from '@/app/types';

interface MovieDetailModalProps {
  movieId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

interface CombinedDetails extends MovieDetails {
  director: string | null;
  cast: CastMember[];
}

const formatCurrency = (amount: number) => {
  if (!amount) return "Not available";
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatRuntime = (minutes: number | null) => {
  if (!minutes) return "Not available";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
};

export function MovieDetailModal({ movieId, isOpen, onClose }: MovieDetailModalProps) {
  const [details, setDetails] = useState<CombinedDetails | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!movieId || !isOpen) return;

    const fetchDetails = async () => {
      setLoading(true);
      setDetails(null);
      try {
        const [detailsRes, creditsRes] = await Promise.all([
          fetch(`${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}`),
          fetch(`${TMDB_BASE_URL}/movie/${movieId}/credits?api_key=${TMDB_API_KEY}`),
        ]);
        
        if (!detailsRes.ok || !creditsRes.ok) throw new Error('Failed to fetch movie details');

        const movieDetails: MovieDetails = await detailsRes.json();
        const credits: Credits = await creditsRes.json();
        const director = credits.crew.find((m: CrewMember) => m.job === 'Director')?.name || null;
        const cast = credits.cast.slice(0, 5);

        setDetails({ ...movieDetails, director, cast });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [movieId, isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full p-0 !rounded-lg overflow-hidden max-h-[90vh] flex flex-col bg-card">
        {loading && <ModalSkeleton />}
        {!loading && details && (
          <div className="overflow-y-auto">
            <div className="relative h-64 md:h-96">
              {details.backdrop_path && (
                <Image
                  src={`${TMDB_BACKDROP_BASE_URL}${details.backdrop_path}`}
                  alt={`${details.title} backdrop`}
                  fill
                  className="object-cover object-top"
                  priority
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/80 to-transparent" />
              <div className="absolute top-0 left-0 p-4 md:p-8 flex gap-4 md:gap-8 items-end text-white" style={{textShadow: '0 2px 4px rgba(0,0,0,0.8)'}}>
                <h2 className="text-2xl md:text-4xl font-bold">{details.title}</h2>
              </div>
            </div>
            
            <div className="p-4 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 -mt-24">
              <div className="md:col-span-4 lg:col-span-3">
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden shadow-2xl flex-shrink-0 z-10">
                  <Image src={`${TMDB_IMAGE_BASE_URL}${details.poster_path}`} alt={details.title} fill className="object-cover"/>
                </div>
              </div>

              <div className="md:col-span-8 lg:col-span-9 space-y-8 pt-24">
                <div>
                  <h3 className="font-semibold text-xl mb-2 text-primary">Overview</h3>
                  <p className="text-muted-foreground leading-relaxed">{details.overview}</p>
                   <div className="flex flex-wrap items-center gap-2 mt-4">
                    {details.genres.map(genre => <Badge key={genre.id} variant="secondary">{genre.name}</Badge>)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 text-sm">
                  <InfoItem icon={Star} label="Rating" value={`${details.vote_average.toFixed(1)} / 10`} />
                  <InfoItem icon={Clock} label="Runtime" value={formatRuntime(details.runtime)} />
                  <InfoItem icon={Clapperboard} label="Year" value={details.release_date.substring(0, 4)} />
                  {details.director && <InfoItem icon={User} label="Director" value={details.director} />}
                </div>

                <div>
                  <h3 className="font-semibold text-xl mb-4 text-primary">Top Cast</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    {details.cast.map(actor => (
                      <div key={actor.id} className="text-center">
                        <div className="relative w-20 h-20 mx-auto rounded-full overflow-hidden bg-secondary mb-2">
                          {actor.profile_path ? (
                            <Image src={`${TMDB_IMAGE_BASE_URL}${actor.profile_path}`} alt={actor.name} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><Users className="w-10 h-10 text-muted-foreground" /></div>
                          )}
                        </div>
                        <p className="font-semibold text-sm">{actor.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{actor.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6 pt-4">
                  <InfoItem icon={Wallet} label="Budget" value={formatCurrency(details.budget)} />
                  <InfoItem icon={Wallet} label="Revenue" value={formatCurrency(details.revenue)} />
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string }) => (
  <div className="flex items-center gap-3">
    <Icon className="w-5 h-5 text-primary flex-shrink-0" />
    <div>
      <p className="font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  </div>
);

function ModalSkeleton() {
  return (
    <div className="w-full">
      <Skeleton className="h-64 md:h-96 w-full rounded-t-lg" />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 -mt-24">
          <Skeleton className="md:col-span-1 aspect-[2/3] rounded-lg" />
          <div className="md:col-span-2 space-y-4 pt-24">
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-20" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
