import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import VideoCard from '../components/VideoCard';
import {
  Clock,
  CheckCircle2,
  Bookmark,
  Award,
  Play,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Compass,
  Layers,
  BookOpen
} from 'lucide-react';

const DashboardPage = () => {
  const { user, userStats } = useAuth();

  const [continueWatching, setContinueWatching] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationReason, setRecommendationReason] = useState('');
  const [recentNotes, setRecentNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // 1. Fetch continue watching (in-progress history)
        const historyRes = await api.get('/history?limit=4&status=in-progress');
        if (historyRes.data.success) {
          setContinueWatching(historyRes.data.history);
        }

        // 2. Fetch personalized recommendations
        const recRes = await api.get('/recommendations');
        if (recRes.data.success) {
          setRecommendations(recRes.data.recommendations);
          setRecommendationReason(recRes.data.reason);
        }

        // 3. Fetch recent notes
        const notesRes = await api.get('/notes?limit=4');
        if (notesRes.data.success) {
          setRecentNotes(notesRes.data.notes.slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/10 backdrop-blur-xs text-blue-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome back, {user?.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Continue Your Learning Journey
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            Track your lectures, review timestamped smart notes, and master concepts with university-grade assessments.
          </p>
        </div>

        {/* Decorative backdrop shapes */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-blue-500/20 blur-2xl pointer-events-none" />
      </div>

      {/* Top Academic Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Completed</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {userStats?.completedCount || 0}
            </h3>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Full lectures</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">In Progress</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {userStats?.inProgressCount || continueWatching.length}
            </h3>
            <p className="text-[11px] text-blue-600 font-semibold mt-0.5 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Active videos</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Smart Notes</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {userStats?.notesCount || recentNotes.length}
            </h3>
            <p className="text-[11px] text-indigo-600 font-semibold mt-0.5 flex items-center gap-1">
              <Bookmark className="w-3 h-3" />
              <span>Timestamp synced</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Bookmark className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Quiz Score Avg</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {userStats?.averageScore || 100}%
            </h3>
            <p className="text-[11px] text-purple-600 font-semibold mt-0.5 flex items-center gap-1">
              <Award className="w-3 h-3" />
              <span>{userStats?.quizAttempts || 1} assessments</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Section: Continue Watching (Resume feature) */}
      {continueWatching.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                <Clock className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Continue Watching</h2>
            </div>
            <Link
              to="/progress"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {continueWatching.map((item) => (
              <div
                key={item._id}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video w-full bg-slate-900">
                    <img
                      src={item.video?.thumbnailUrl}
                      alt={item.video?.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link
                        to={`/watch/${item.video?._id}`}
                        className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                      >
                        <Play className="w-4 h-4 ml-0.5 fill-white" />
                      </Link>
                    </div>
                    {/* Progress Bar */}
                    <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-700/80">
                      <div
                        className="h-full bg-blue-600"
                        style={{ width: `${item.watchPercentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3.5">
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                      {item.video?.category}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1 mt-0.5">
                      {item.video?.title}
                    </h4>
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Resume from <strong className="text-slate-800">{item.lastPositionFormatted}</strong></span>
                  <Link
                    to={`/watch/${item.video?._id}`}
                    className="font-bold text-blue-600 hover:text-blue-700"
                  >
                    Play
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Grid: Personalized Recommendations & Recent Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Personalized Recommendations */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Recommended For You</h2>
                <p className="text-[11px] text-slate-500">{recommendationReason}</p>
              </div>
            </div>
            <Link
              to="/library"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Explore Library</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recommendations.slice(0, 4).map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        </div>

        {/* Right 1 Col: Recent Smart Notes */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                <Bookmark className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Recent Smart Notes</h2>
            </div>
            <Link
              to="/notes"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>All Notes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 space-y-3">
            {recentNotes.length > 0 ? (
              recentNotes.map((note) => (
                <div
                  key={note._id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-blue-300 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <Link
                      to={`/watch/${note.video?._id}`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 text-[10px] font-mono font-bold hover:bg-blue-600 hover:text-white transition-colors"
                      title="Jump to video timestamp"
                    >
                      <Clock className="w-3 h-3" />
                      <span>{note.timestampFormatted}</span>
                    </Link>
                    <span className="text-[10px] text-slate-400 truncate max-w-[120px]">
                      {note.video?.title}
                    </span>
                  </div>

                  <h5 className="text-xs font-bold text-slate-900 line-clamp-1">{note.title}</h5>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {note.content}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Bookmark className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-700">No notes created yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Start watching any video and click "Add Note" to pin timestamps!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
