import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Eye, ThumbsUp, Clock, CheckCircle2 } from 'lucide-react';

const VideoCard = ({ video, watchProgress }) => {
  const isCompleted = watchProgress?.isCompleted;
  const progressPercent = watchProgress?.watchPercentage || 0;

  return (
    <Link
      to={`/watch/${video._id}`}
      className="group flex flex-col bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-300 transition-all duration-300"
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
        <img
          src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80'}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Hover Dark Overlay & Center Play Icon */}
        <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/40 transition-colors flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-white/90 text-blue-600 flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">
            <Play className="w-5 h-5 ml-0.5 fill-blue-600" />
          </div>
        </div>

        {/* Duration Badge */}
        <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-xs text-white text-[11px] font-mono font-medium flex items-center gap-1 shadow-xs">
          <Clock className="w-3 h-3 text-slate-300" />
          <span>{video.durationFormatted || '10:00'}</span>
        </div>

        {/* Category Pill */}
        <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-blue-600/90 backdrop-blur-xs text-white text-[10px] font-bold tracking-wide uppercase shadow-xs">
          {video.category}
        </div>

        {/* Level Tag */}
        <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-slate-200 text-[10px] font-semibold">
          {video.level || 'Beginner'}
        </div>

        {/* Watch Progress Indicator on Thumbnail */}
        {progressPercent > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-800/80">
            <div
              className={`h-full ${isCompleted ? 'bg-emerald-500' : 'bg-blue-600'}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Status badge if completed */}
          {isCompleted && (
            <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 mb-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Completed</span>
            </div>
          )}

          <h3 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
            {video.title}
          </h3>

          <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {video.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          {/* Instructor Info */}
          <div className="flex items-center gap-2 max-w-[180px]">
            <img
              src={video.instructor?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
              alt={video.instructor?.name}
              className="w-5 h-5 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
            />
            <span className="truncate font-medium text-slate-700 text-[11px]">
              {video.instructor?.name || 'Faculty Lecturer'}
            </span>
          </div>

          {/* Views & Likes */}
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1" title={`${video.views} views`}>
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>{video.views}</span>
            </span>
            <span className="flex items-center gap-1" title={`${video.likes} likes`}>
              <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
              <span>{video.likes}</span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default VideoCard;
