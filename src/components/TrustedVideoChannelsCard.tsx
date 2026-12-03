import { ExternalLink, PlayCircle } from 'lucide-react';
import { buildYoutubeSearchUrl, TRUSTED_VIDEO_CHANNELS } from '../data/videoResources';

interface TrustedVideoChannelsCardProps {
  compact?: boolean;
}

export function TrustedVideoChannelsCard({ compact = false }: TrustedVideoChannelsCardProps) {
  return (
    <section
      aria-labelledby="trusted-video-channels-title"
      className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5"
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#2563EB]">
          <PlayCircle className="w-4 h-4" />
          <span>Découvrir les métiers en images</span>
        </div>
        <h2
          id="trusted-video-channels-title"
          className="font-display text-xl sm:text-2xl font-bold text-slate-900"
        >
          Les chaînes vidéo les plus fiables en France
        </h2>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Pour voir l’ambiance réelle d’un métier avant de choisir une formation, clique sur un
          métier pour accéder aux recherches vidéo conseillées ou explore directement ces chaînes de
          référence :
        </p>
      </div>

      <div
        className={`grid grid-cols-1 ${
          compact ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
        } gap-3.5`}
      >
        {TRUSTED_VIDEO_CHANNELS.map((channel) => (
          <a
            key={channel.id}
            href={buildYoutubeSearchUrl(channel.searchQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl bg-[#F7F8FA] hover:bg-blue-50/60 border border-slate-200/80 hover:border-blue-200 p-4 flex flex-col justify-between gap-2.5 transition-colors"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#1D4ED8] transition-colors">
                  {channel.name}
                </h3>
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] shrink-0" />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {channel.whyWatch}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#2563EB]">
              Voir les vidéos sur YouTube
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
