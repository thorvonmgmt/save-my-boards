import React, { useEffect, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Send,
  Users,
} from 'lucide-react';
import { BoardClass, SubjectData } from '../types/board';

export interface CommunityReply {
  id: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
}

export interface CommunityPost {
  id: string;
  classLevel: BoardClass;
  category: 'Doubt' | 'Tip' | 'Resource';
  subject: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
  likes: number;
  likedByMe?: boolean;
  replies: CommunityReply[];
}

interface CommunityViewProps {
  classLevel: BoardClass;
  userSubjects: SubjectData[];
  username: string;
  avatar: string;
  theme: {
    primaryBg: string;
    primaryHover: string;
    primaryText: string;
    softBg: string;
    softBorder: string;
    softText: string;
  };
}

const COMMUNITY_KEY = 'save_my_boards_community_v1';

const SEED_POSTS: CommunityPost[] = [
  {
    id: 'seed-1',
    classLevel: '12',
    category: 'Tip',
    subject: 'Physics',
    author: 'aarav_12',
    avatar: '⚡',
    text: 'For Physics derivations (Gauss Law, Lens Maker, Compound Microscope), practice drawing the ray/field diagrams neatly with pencil—step marking is super generous if the diagram is labeled.',
    time: '2h ago',
    likes: 18,
    replies: [
      {
        id: 'rep-1',
        author: 'diya_sci',
        avatar: '🎓',
        text: 'True! Also revise the 5-mark Optics & Electrostatics questions first.',
        time: '1h ago',
      },
    ],
  },
  {
    id: 'seed-2',
    classLevel: '12',
    category: 'Doubt',
    subject: 'Chemistry',
    author: 'rohan_k',
    avatar: '🧪',
    text: 'In Salt Analysis viva, do external examiners ask confirmatory test equations for both cation and anion?',
    time: '4h ago',
    likes: 9,
    replies: [
      {
        id: 'rep-2',
        author: 'meera_chem',
        avatar: '📚',
        text: 'Yes, mainly group reagents and the confirmatory test for whichever salt you got.',
        time: '3h ago',
      },
    ],
  },
  {
    id: 'seed-3',
    classLevel: '10',
    category: 'Tip',
    subject: 'Mathematics',
    author: 'kabir_10',
    avatar: '🎯',
    text: 'NCERT Exemplar + last 3 CBSE Sample Papers are more than enough for Basic & Standard Maths competency questions.',
    time: '3h ago',
    likes: 14,
    replies: [],
  },
];

export default function CommunityView({
  classLevel,
  userSubjects,
  username,
  avatar,
  theme,
}: CommunityViewProps) {
  const [posts, setPosts] = useState<CommunityPost[]>(() => {
    try {
      const raw = localStorage.getItem(COMMUNITY_KEY);
      return raw ? JSON.parse(raw) : SEED_POSTS;
    } catch {
      return SEED_POSTS;
    }
  });

  const [categoryFilter, setCategoryFilter] = useState<
    'All' | 'Doubt' | 'Tip' | 'Resource'
  >('All');
  const [newText, setNewText] = useState('');
  const [newCategory, setNewCategory] = useState<'Doubt' | 'Tip' | 'Resource'>('Doubt');
  const [newSubject, setNewSubject] = useState(userSubjects[0]?.name || 'General');
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(COMMUNITY_KEY, JSON.stringify(posts));
    } catch {
      // ignore
    }
  }, [posts]);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    const post: CommunityPost = {
      id: `${Date.now()}`,
      classLevel,
      category: newCategory,
      subject: newSubject,
      author: username,
      avatar,
      text: newText.trim(),
      time: 'Just now',
      likes: 0,
      likedByMe: false,
      replies: [],
    };
    setPosts((prev) => [post, ...prev]);
    setNewText('');
  };

  const toggleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const liked = !p.likedByMe;
        return {
          ...p,
          likedByMe: liked,
          likes: liked ? p.likes + 1 : Math.max(0, p.likes - 1),
        };
      })
    );
  };

  const handleAddReply = (postId: string) => {
    if (!replyText.trim()) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          replies: [
            ...p.replies,
            {
              id: `${Date.now()}`,
              author: username,
              avatar,
              text: replyText.trim(),
              time: 'Just now',
            },
          ],
        };
      })
    );
    setReplyText('');
    setReplyOpenId(null);
  };

  const visiblePosts = posts.filter(
    (p) =>
      p.classLevel === classLevel &&
      (categoryFilter === 'All' || p.category === categoryFilter)
  );

  return (
    <section className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Users className={`w-5 h-5 ${theme.primaryText}`} />
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Community
          </h1>
        </div>
        <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
          Class {classLevel}
        </span>
      </div>

      {/* New Post Composer */}
      <form
        onSubmit={handleCreatePost}
        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3"
      >
        <textarea
          rows={2}
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Ask a doubt, share a tip, or post a resource..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white resize-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={newCategory}
              onChange={(e) =>
                setNewCategory(e.target.value as 'Doubt' | 'Tip' | 'Resource')
              }
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <option value="Doubt">Doubt</option>
              <option value="Tip">Tip</option>
              <option value="Resource">Resource</option>
            </select>

            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <option value="General">General</option>
              {userSubjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ${theme.primaryBg} ${theme.primaryHover} text-white text-xs font-semibold transition-colors`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Post</span>
          </button>
        </div>
      </form>

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['All', 'Doubt', 'Tip', 'Resource'] as const).map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                active
                  ? `${theme.primaryBg} text-white border-transparent`
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Posts Feed */}
      <div className="space-y-3.5">
        {visiblePosts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs font-medium text-slate-400">
            No posts in this category yet
          </div>
        ) : (
          visiblePosts.map((post) => (
            <div
              key={post.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden text-sm">
                    {post.avatar?.startsWith('data:') ? (
                      <img
                        src={post.avatar}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      post.avatar || '🎓'
                    )}
                  </span>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      @{post.author}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {post.time}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${theme.softBg} ${theme.softText}`}
                  >
                    {post.category}
                  </span>
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {post.subject}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-800 leading-relaxed">{post.text}</p>

              <div className="flex items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => toggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                    post.likedByMe ? 'text-rose-600' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${post.likedByMe ? 'fill-rose-600' : ''}`}
                  />
                  <span className="font-mono">{post.likes}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setReplyOpenId(replyOpenId === post.id ? null : post.id)
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span className="font-mono">{post.replies.length}</span>
                </button>
              </div>

              {/* Replies */}
              {post.replies.length > 0 && (
                <div className="pl-3 sm:pl-4 border-l-2 border-slate-100 space-y-2 pt-1">
                  {post.replies.map((rep) => (
                    <div
                      key={rep.id}
                      className="bg-slate-50 rounded-xl p-2.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">
                          @{rep.author}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {rep.time}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{rep.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Input */}
              {replyOpenId === post.id && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddReply(post.id)}
                    className={`px-3.5 py-2 rounded-xl ${theme.primaryBg} text-white text-xs font-semibold`}
                  >
                    Reply
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
