import React from 'react';
import { Link } from 'react-router-dom';
import {
  PlaySquare,
  Sparkles,
  Bookmark,
  TrendingUp,
  Award,
  Search,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  Layers,
  Clock,
  ShieldCheck
} from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: Bookmark,
      title: 'Smart Timestamp Notes',
      description: 'Capture lecture insights synced to the exact second. Click any saved note to jump immediately to that video timestamp.',
      badge: 'Interactive'
    },
    {
      icon: TrendingUp,
      title: 'Adaptive Learning Progress',
      description: 'Never lose your place. Automatic playback position tracking with resume banners and visual completion analytics.',
      badge: 'Automated'
    },
    {
      icon: Award,
      title: 'Interactive Knowledge Quizzes',
      description: 'Reinforce conceptual mastery with embedded multiple-choice quizzes, instant scoring, and detailed pedagogical explanations.',
      badge: 'Assessment'
    },
    {
      icon: Search,
      title: 'Smart Topic & Concept Search',
      description: 'Find exact concepts, algorithms, frameworks, or lecture topics instantly with multi-tag filtering.',
      badge: 'AI-Enhanced'
    }
  ];

  const categories = [
    { name: 'Web Development', count: 'React, Node.js, REST APIs', color: 'from-blue-500 to-indigo-600' },
    { name: 'Computer Science', count: 'Graphs, Trees, Dijkstra', color: 'from-purple-500 to-pink-600' },
    { name: 'Data Science & AI', count: 'Neural Networks, ML', color: 'from-emerald-500 to-teal-600' },
    { name: 'Cloud & DevOps', count: 'Docker, Kubernetes, CI/CD', color: 'from-cyan-500 to-blue-600' }
  ];

  return (
    <div className="space-y-16 py-4">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 text-white p-8 sm:p-12 lg:p-16 shadow-2xl border border-slate-800">
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Advanced Web Technology Lab Demonstration</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Intelligent Video Learning & Streaming for{' '}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              University Students
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            SmartStream unites high-definition educational video streaming with synchronized timestamp notes, smart concept search, auto-resuming progress tracking, and interactive quizzes.
          </p>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <Link
              to="/library"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white shadow-lg shadow-blue-500/25 flex items-center gap-2 transition-all hover:scale-105"
            >
              <span>Explore Video Library</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/register"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-xs transition-colors flex items-center gap-2"
            >
              <GraduationCap className="w-4 h-4 text-blue-300" />
              <span>Student Registration</span>
            </Link>
          </div>
        </div>

        {/* Decorative background glow circles */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-600/30 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 -mb-20 w-80 h-80 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />
      </section>

      {/* Metrics Row */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Educational Lectures', value: '100+', sub: 'Peer-reviewed curriculum' },
          { label: 'Smart Notes Created', value: '4,500+', sub: 'Indexed by timestamp' },
          { label: 'Quiz Completion Rate', value: '94%', sub: 'Concept mastery' },
          { label: 'Active Students', value: '1,200+', sub: 'University network' }
        ].map((m, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-blue-300 transition-colors"
          >
            <p className="text-2xl sm:text-3xl font-extrabold text-blue-700 tracking-tight">{m.value}</p>
            <p className="text-xs font-bold text-slate-800 mt-1">{m.label}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{m.sub}</p>
          </div>
        ))}
      </section>

      {/* Feature Grid */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Intelligent Features
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Engineered for Academic Excellence
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Unlike standard video platforms, every feature on SmartStream is optimized for university learning and retention.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-blue-300 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Academic Modules */}
      <section className="p-8 rounded-3xl bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border border-blue-100 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Curated University Course Modules</h3>
            <p className="text-xs text-slate-600">Jump right into high-demand engineering topics</p>
          </div>
          <Link
            to="/library"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-800"
          >
            <span>View All Lectures</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat, i) => (
            <Link
              key={i}
              to={`/library?category=${encodeURIComponent(cat.name)}`}
              className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all group"
            >
              <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white mb-3 shadow-xs`}>
                <Layers className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                {cat.name}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">{cat.count}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
