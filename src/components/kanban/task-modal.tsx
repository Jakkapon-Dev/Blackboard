'use client';

import React, { useState } from 'react';
import { TaskWithDetails, ActivityLogWithUser } from '@/lib/types';
import { updateTask, deleteTask, addComment } from '@/actions/task-actions';
import { User, Tag } from '@prisma/client';
import {
  X,
  Calendar,
  User as UserIcon,
  Tag as TagIcon,
  AlertCircle,
  MessageSquare,
  Trash2,
  Send,
  Clock,
  History,
  CheckCircle2,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useAppStore } from '@/lib/user-store';

interface TaskModalProps {
  task: TaskWithDetails | null;
  onClose: () => void;
  users: User[];
  allTags: Tag[];
  workspaceId: string;
  boardId: string;
  taskLogs?: ActivityLogWithUser[];
  onTaskUpdated?: () => void;
}

export function TaskModal({
  task,
  onClose,
  users,
  allTags,
  workspaceId,
  boardId,
  taskLogs = [],
  onTaskUpdated,
}: TaskModalProps) {
  const { currentUser } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState(task?.priority || 'MEDIUM');
  const [assigneeId, setAssigneeId] = useState<string | null>(task?.assigneeId || null);
  const [dueDate, setDueDate] = useState<string>(
    task?.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : ''
  );
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    task?.tags?.map((t) => t.tag.id) || []
  );
  const [commentContent, setCommentContent] = useState('');
  const [activeTab, setActiveTab] = useState<'comments' | 'history'>('comments');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!task) return null;

  const currentUserId = currentUser?.id || users[0]?.id;

  const handleSaveDetails = async () => {
    if (!title.trim()) return;
    setIsSubmitting(true);

    await updateTask({
      taskId: task.id,
      title,
      description,
      priority,
      dueDate: dueDate ? dueDate : null,
      assigneeId,
      tagIds: selectedTagIds,
      userId: currentUserId,
      workspaceId,
      boardId,
    });

    setIsSubmitting(false);
    setIsEditing(false);
    onTaskUpdated?.();
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    setIsSubmitting(true);
    await addComment({
      taskId: task.id,
      content: commentContent,
      userId: currentUserId,
      workspaceId,
      boardId,
    });

    setCommentContent('');
    setIsSubmitting(false);
    onTaskUpdated?.();
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${task.title}"?`)) return;

    setIsSubmitting(true);
    await deleteTask({
      taskId: task.id,
      userId: currentUserId,
      workspaceId,
      boardId,
    });

    setIsSubmitting(false);
    onClose();
    onTaskUpdated?.();
  };

  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      setSelectedTagIds(selectedTagIds.filter((id) => id !== tagId));
    } else {
      setSelectedTagIds([...selectedTagIds, tagId]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col z-10 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
              TASK-{task.id.slice(-4).toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDelete}
              disabled={isSubmitting}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              title="Delete task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Main Info vs Properties grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left 2 Cols: Title & Description */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg px-3.5 py-2 text-slate-100 font-medium text-base outline-none transition-all"
                  placeholder="Task title..."
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg px-3.5 py-2.5 text-slate-200 text-sm outline-none transition-all resize-none"
                  placeholder="Add a detailed description for this task..."
                />
              </div>

              {/* Save changes button */}
              <div className="flex justify-start">
                <button
                  onClick={handleSaveDetails}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Save Changes
                </button>
              </div>

              {/* Tabs: Comments vs Task History */}
              <div className="pt-4 border-t border-slate-800">
                <div className="flex items-center gap-4 mb-4 border-b border-slate-800/80">
                  <button
                    onClick={() => setActiveTab('comments')}
                    className={`pb-2.5 text-xs font-semibold transition-colors flex items-center gap-1.5 border-b-2 -mb-px ${
                      activeTab === 'comments'
                        ? 'border-blue-500 text-blue-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Comments ({task.comments?.length || 0})
                  </button>

                  <button
                    onClick={() => setActiveTab('history')}
                    className={`pb-2.5 text-xs font-semibold transition-colors flex items-center gap-1.5 border-b-2 -mb-px ${
                      activeTab === 'history'
                        ? 'border-blue-500 text-blue-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    Task History ({taskLogs.length})
                  </button>
                </div>

                {activeTab === 'comments' ? (
                  <div className="space-y-4">
                    {/* Add Comment Box */}
                    <form onSubmit={handleAddComment} className="flex gap-2">
                      <input
                        type="text"
                        value={commentContent}
                        onChange={(e) => setCommentContent(e.target.value)}
                        placeholder="Write a comment..."
                        className="flex-1 bg-slate-950/80 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:border-blue-500 outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isSubmitting || !commentContent.trim()}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center gap-1.5"
                      >
                        <Send className="w-3 h-3" />
                        Send
                      </button>
                    </form>

                    {/* Comments List */}
                    <div className="space-y-3 mt-4">
                      {task.comments && task.comments.length > 0 ? (
                        task.comments.map((comment) => (
                          <div
                            key={comment.id}
                            className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-3 text-xs"
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full overflow-hidden bg-slate-800 border border-slate-700">
                                  {comment.user.avatarUrl ? (
                                    <img
                                      src={comment.user.avatarUrl}
                                      alt={comment.user.name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <span className="text-[8px] flex items-center justify-center font-bold">
                                      {comment.user.name.charAt(0)}
                                    </span>
                                  )}
                                </div>
                                <span className="font-semibold text-slate-200">
                                  {comment.user.name}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-500">
                                {formatDistanceToNow(new Date(comment.createdAt), {
                                  addSuffix: true,
                                })}
                              </span>
                            </div>
                            <p className="text-slate-300 pl-6">{comment.content}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 py-2 text-center">
                          No comments yet. Start the conversation!
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Task Specific Audit Log */
                  <div className="space-y-2.5">
                    {taskLogs.length > 0 ? (
                      taskLogs.map((log) => (
                        <div
                          key={log.id}
                          className="text-xs bg-slate-950/40 border border-slate-800/80 rounded-lg p-2.5 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-200">{log.user.name}</span>
                            <span className="text-slate-400">
                              {log.action === 'MOVE_TASK' && 'moved task'}
                              {log.action === 'ASSIGN_TASK' && 'reassigned task'}
                              {log.action === 'CREATE_TASK' && 'created task'}
                              {log.action === 'UPDATE_TASK' && 'updated task'}
                              {log.action === 'ADD_COMMENT' && 'added a comment'}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 py-2 text-center">
                        No activity recorded for this task.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right 1 Col: Metadata / Properties */}
            <div className="space-y-5 bg-slate-950/40 p-4 rounded-xl border border-slate-800/80">
              {/* Priority */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>

              {/* Assignee */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                  Assignee
                </label>
                <select
                  value={assigneeId || ''}
                  onChange={(e) => setAssigneeId(e.target.value ? e.target.value : null)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500"
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>

              {/* Due Date */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <TagIcon className="w-3.5 h-3.5 text-slate-400" />
                  Tags / Labels
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {allTags.map((tag) => {
                    const isSelected = selectedTagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTag(tag.id)}
                        style={{
                          backgroundColor: isSelected ? `${tag.color}30` : 'transparent',
                          borderColor: isSelected ? tag.color : '#334155',
                          color: isSelected ? tag.color : '#94a3b8',
                        }}
                        className={`text-[11px] px-2 py-1 rounded-md border font-medium transition-colors ${
                          isSelected ? 'font-semibold' : 'hover:border-slate-600'
                        }`}
                      >
                        {tag.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
