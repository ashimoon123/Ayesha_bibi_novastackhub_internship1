import React, { useState } from 'react';
import { Clock, Pin, Edit3, Trash2, Check, X, Tag } from 'lucide-react';

const NoteItem = ({ note, onJumpToTimestamp, onUpdateNote, onDeleteNote }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(note.title || '');
  const [editContent, setEditContent] = useState(note.content || '');

  const handleSave = async () => {
    if (!editContent.trim()) return;
    await onUpdateNote(note._id, {
      title: editTitle,
      content: editContent
    });
    setIsEditing(false);
  };

  const handleTogglePin = async () => {
    await onUpdateNote(note._id, {
      isPinned: !note.isPinned
    });
  };

  return (
    <div
      className={`p-3.5 rounded-xl border transition-all ${
        note.isPinned
          ? 'bg-amber-50/50 border-amber-200/80 shadow-xs'
          : 'bg-white border-slate-200/80 hover:border-blue-200 hover:shadow-xs'
      }`}
    >
      {/* Header: Timestamp pill, Title, and Action Buttons */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <button
          onClick={() => onJumpToTimestamp(note.timestamp)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white text-xs font-mono font-bold transition-colors group cursor-pointer shadow-xs"
          title="Click to jump to this video moment"
        >
          <Clock className="w-3.5 h-3.5 text-blue-500 group-hover:text-white transition-colors" />
          <span>{note.timestampFormatted || '00:00'}</span>
        </button>

        <div className="flex items-center gap-1">
          {/* Pin Button */}
          <button
            onClick={handleTogglePin}
            className={`p-1.5 rounded-lg transition-colors ${
              note.isPinned
                ? 'text-amber-500 hover:text-amber-600 bg-amber-100/50'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
            title={note.isPinned ? 'Unpin note' : 'Pin to top'}
          >
            <Pin className={`w-3.5 h-3.5 ${note.isPinned ? 'fill-amber-500' : ''}`} />
          </button>

          {/* Edit Button */}
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
            title="Edit note"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>

          {/* Delete Button */}
          <button
            onClick={() => onDeleteNote(note._id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-slate-100 transition-colors"
            title="Delete note"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Editing State */}
      {isEditing ? (
        <div className="space-y-2 mt-2">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Note heading"
            className="w-full px-2.5 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={3}
            className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <X className="w-3 h-3" />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              <Check className="w-3 h-3" />
              <span>Save</span>
            </button>
          </div>
        </div>
      ) : (
        <div>
          {note.title && (
            <h4 className="text-xs font-bold text-slate-900 mb-1 leading-snug">
              {note.title}
            </h4>
          )}
          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
            {note.content}
          </p>

          {note.tags && note.tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1">
              {note.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                >
                  <Tag className="w-2.5 h-2.5 text-slate-400" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NoteItem;
