import React, { useState } from 'react';
import NoteItem from './NoteItem';
import {
  BookmarkPlus,
  Clock,
  Download,
  Search,
  Sparkles,
  Tag,
  AlertCircle
} from 'lucide-react';

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '00:00';
  const sec = Math.floor(seconds);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const NotesPanel = ({
  notes = [],
  currentTime = 0,
  videoTitle = '',
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onJumpToTimestamp,
  isAuthenticated
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const currentFormatted = formatTime(currentTime);

  const handleSubmitNote = async (e) => {
    e.preventDefault();
    if (!noteContent.trim()) return;

    const tags = tagInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    await onAddNote({
      timestamp: Math.floor(currentTime),
      title: noteTitle.trim() || `Lecture note at ${currentFormatted}`,
      content: noteContent.trim(),
      tags
    });

    setNoteTitle('');
    setNoteContent('');
    setTagInput('');
    setIsAdding(false);
  };

  // Filter notes by search
  const filteredNotes = notes.filter((n) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      n.title?.toLowerCase().includes(q) ||
      n.content?.toLowerCase().includes(q) ||
      n.tags?.some((t) => t.toLowerCase().includes(q))
    );
  });

  // Export notes as Markdown file
  const handleExportNotes = () => {
    if (notes.length === 0) return;

    let md = `# SmartStream Notes — ${videoTitle}\n`;
    md += `*Exported on ${new Date().toLocaleDateString()}*\n\n---\n\n`;

    notes.forEach((n, idx) => {
      md += `### [${n.timestampFormatted}] ${n.title || `Note #${idx + 1}`}\n`;
      md += `${n.content}\n\n`;
      if (n.tags && n.tags.length > 0) {
        md += `**Tags:** ${n.tags.map((t) => `#${t}`).join(' ')}\n\n`;
      }
      md += `---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${videoTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_notes.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
            <BookmarkPlus className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Smart Notes</h3>
            <p className="text-[11px] text-slate-500">
              {notes.length} {notes.length === 1 ? 'note' : 'notes'} synced with video
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {notes.length > 0 && (
            <button
              onClick={handleExportNotes}
              className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-white rounded-lg border border-slate-200 text-xs font-medium transition-colors flex items-center gap-1"
              title="Export as Markdown (.md)"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">Export</span>
            </button>
          )}

          <button
            onClick={() => setIsAdding(!isAdding)}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span>Add Note</span>
          </button>
        </div>
      </div>

      {/* Note Creation Card (when expanded) */}
      {isAdding && (
        <div className="p-4 bg-blue-50/50 border-b border-blue-100 animate-in fade-in slide-in-from-top-2 duration-150">
          {!isAuthenticated ? (
            <div className="text-xs text-blue-900 p-2.5 rounded-xl bg-blue-100/70 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-blue-600" />
              <span>Please sign in to save your personal timestamp notes.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmitNote} className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  Recording at <span className="font-mono font-bold text-blue-600">{currentFormatted}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs"
                >
                  Close
                </button>
              </div>

              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note Title (e.g. Core Principle / Formula)"
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
              />

              <textarea
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Type your notes here... What key concept was just explained?"
                rows={3}
                required
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
              />

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Tags separated by commas (e.g. Exam, Formula, Concept)"
                    className="w-full pl-8 pr-2.5 py-1 text-[11px] bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors shrink-0"
                >
                  Save Note
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Filter / Search Bar inside Notes */}
      {notes.length > 3 && (
        <div className="px-4 py-2 border-b border-slate-100 bg-white">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search through notes..."
              className="w-full pl-8 pr-3 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      )}

      {/* Notes List */}
      <div className="p-4 flex-1 overflow-y-auto space-y-3 max-h-[500px]">
        {filteredNotes.length > 0 ? (
          filteredNotes.map((note) => (
            <NoteItem
              key={note._id}
              note={note}
              onJumpToTimestamp={onJumpToTimestamp}
              onUpdateNote={onUpdateNote}
              onDeleteNote={onDeleteNote}
            />
          ))
        ) : (
          <div className="text-center py-10 px-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800">No notes yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Click <span className="font-bold text-blue-600">Add Note</span> while watching to capture timestamps and key insights.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesPanel;
