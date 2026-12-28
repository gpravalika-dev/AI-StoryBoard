import React, { useState, useEffect, useMemo } from 'react';
import { 
  PenTool, 
  Film, 
  Clapperboard,
  Upload, 
  Library, 
  Shirt, 
  UserCircle, 
  UserPlus,
  UserCheck,
  History as HistoryIcon, 
  Users, 
  MessageSquare,
  MessageCircle,
  Home,
  Share2,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  Mic,
  Send,
  Trash2,
  ExternalLink,
  Plus,
  Star,
  Copy,
  Check,
  Search,
  BookOpen,
  Youtube,
  GraduationCap,
  RotateCw,
  Layout,
  Bookmark,
  Image as ImageIcon,
  FileText,
  Camera,
  Key,
  Play,
  Video,
  Download,
  Moon,
  Sun,
  Settings,
  LogOut,
  User,
  Mail,
  Briefcase,
  TrendingUp,
  Activity,
  Paperclip,
  Clock,
  Ghost,
  Zap,
  Smile,
  Heart,
  Reply
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { 
  generateStory, 
  generateTrailer, 
  getFeedback, 
  searchLibraryResources,
} from './services/geminiService';
import {
  generateDesign,
  generateFilm,
  generateTrailerFrame,
  generateTrailerSlideshow,
  generateTrailerVideo,
  getOperationStatus,
  generateDesignVideo,
  generateFreeDesignSheet
} from './services/externalApis';
import { HistoryItem, LibraryItem, Freelancer } from './types';

// --- Components ---

const CinePilotLogo = ({ className = "w-8 h-8" }: { className?: string }) => (
  <div className={`relative ${className}`}>
    <div className="absolute inset-0 bg-indigo-600 rounded-lg rotate-12 opacity-20"></div>
    <div className="absolute inset-0 bg-indigo-600 rounded-lg -rotate-6"></div>
    <div className="relative flex items-center justify-center h-full text-white font-black text-xl italic">
      CP
    </div>
  </div>
);

const ClapperLoading = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-gray-950 z-50 flex flex-col items-center justify-center overflow-hidden film-grain">
      <div className="absolute inset-0 spotlight opacity-50"></div>
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 1.2, opacity: 0 }}
        transition={{ duration: 0.8, ease: "anticipate" }}
        className="relative z-10"
      >
        {/* Clapperboard Top */}
        <motion.div 
          animate={{ rotate: [0, -35, 0] }}
          transition={{ duration: 0.6, delay: 0.8, times: [0, 0.4, 1], ease: "easeInOut" }}
          className="w-64 h-16 bg-black border-b-8 border-white flex origin-bottom-left shadow-2xl"
          style={{ transformOrigin: 'left bottom' }}
        >
          <div className="flex-1 border-r-8 border-white skew-x-[-45deg] bg-white/10"></div>
          <div className="flex-1 border-r-8 border-white skew-x-[-45deg] bg-white/10"></div>
          <div className="flex-1 border-r-8 border-white skew-x-[-45deg] bg-white/10"></div>
          <div className="flex-1 border-r-8 border-white skew-x-[-45deg] bg-white/10"></div>
        </motion.div>
        {/* Clapperboard Bottom */}
        <div className="w-64 h-44 bg-black p-6 flex flex-col justify-between shadow-2xl border-t-4 border-white/20">
          <div className="text-white font-mono text-xs space-y-2">
            <div className="flex justify-between opacity-50"><span>SCENE</span><span>TAKE</span></div>
            <div className="flex justify-between border-t border-white/20 pt-2 font-black text-lg"><span>01</span><span>01</span></div>
          </div>
          <div className="text-center">
            <div className="text-white font-black italic text-2xl tracking-tighter drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">CinePilot</div>
            <div className="text-[10px] text-indigo-400 font-bold tracking-[0.3em] uppercase mt-1">Production</div>
          </div>
        </div>
      </motion.div>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-12 flex flex-col items-center gap-4"
      >
        <div className="text-white font-black tracking-[0.5em] text-xs uppercase opacity-50">
          Preparing Your Set
        </div>
        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: "0%" }}
            transition={{ duration: 2, ease: "linear" }}
            className="w-full h-full bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.8)]"
          />
        </div>
      </motion.div>
    </div>
  );
};

const AuthScreen = ({ onLogin }: { onLogin: (user: any) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('Film Maker');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const roles = ['Student', 'Film Maker', 'Influencer', 'Entertainment Coordinator', 'Other'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
    const body = isLogin ? { email } : { username, email, role };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) {
        onLogin(data);
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    onLogin({ id: 1, username: 'Demo User', email: 'demo@cinepilot.com', role: 'Film Maker', theme: 'light', theme_color: 'indigo' });
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 film-grain transition-colors duration-500 vignette scanlines">
      <div className="absolute inset-0 opacity-40 bg-[url('https://picsum.photos/seed/cinema-dark/1920/1080')] bg-cover bg-center"></div>
      <div className="max-w-md w-full bg-white dark:bg-gray-900 rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800 spotlight relative z-30">
        <div className="p-12 text-center bg-indigo-600 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30 bg-[url('https://picsum.photos/seed/hollywood/800/600')] bg-cover bg-center mix-blend-overlay"></div>
          <div className="relative z-10">
            <div className="flex justify-center mb-6">
              <CinePilotLogo className="w-20 h-20 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] neon-glow" />
            </div>
            <h1 className="text-5xl font-cine italic tracking-tighter drop-shadow-2xl uppercase">CinePilot</h1>
            <p className="text-indigo-100 text-[10px] mt-3 font-black opacity-90 tracking-[0.4em] uppercase">
              Piloting Your Vision
            </p>
          </div>
        </div>
        
        <div className="p-8 dark:bg-gray-900">
          <div className="flex gap-4 mb-8 bg-gray-100 p-1 rounded-xl">
            <button 
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Login
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${!isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    placeholder="Enter username"
                  />
                </div>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="Enter your email"
                />
              </div>
            </div>
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">What do you do?</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none"
                  >
                    {roles.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>
            )}

            {error && <div className="text-red-500 text-xs font-bold text-center bg-red-50 py-2 rounded-lg">{error}</div>}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : isLogin ? 'Launch Dashboard' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400 font-bold uppercase mb-4">Quick Access</p>
            <button 
              onClick={handleDemoLogin}
              className="w-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Sparkles size={18} /> Demo Login
            </button>
            <div className="mt-4 text-[10px] text-gray-400 font-mono">
              Demo Credentials: demo@cinepilot.ai
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ChatModal = ({ user, otherUser, onClose }: { user: any, otherUser: any, onClose: () => void }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<any[]>([]);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/messages/${otherUser.id}?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [otherUser.id, user.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setSelectedMedia(prev => [...prev, {
            name: file.name,
            type: file.type,
            data: ev.target!.result as string
          }]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() && selectedMedia.length === 0) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          senderId: user.id, 
          receiverId: otherUser.id, 
          content: newMessage,
          media: selectedMedia
        })
      });
      if (res.ok) {
        setNewMessage('');
        setSelectedMedia([]);
        fetchMessages();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to send message');
      }
    } catch (e) {
      console.error(e);
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[600px]"
      >
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-indigo-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
              {otherUser.avatar ? <img src={otherUser.avatar} className="w-full h-full object-cover" /> : <User size={20} />}
            </div>
            <div>
              <h3 className="font-bold">{otherUser.username}</h3>
              <p className="text-[10px] opacity-80">Online</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-all">
            <X size={20} />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.sender_id === user.id ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-none'}`}>
                {msg.content && <p>{msg.content}</p>}
                {msg.media && msg.media.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {msg.media.map((m: any, i: number) => (
                      <div key={i} className="rounded-lg overflow-hidden border border-white/10">
                        {m.type.startsWith('image') ? (
                          <img src={m.data} className="w-full h-auto" />
                        ) : m.type.startsWith('video') ? (
                          <video src={m.data} controls className="w-full h-auto" />
                        ) : (
                          <div className="p-2 bg-white/10 flex items-center gap-2">
                            <FileText size={16} />
                            <a href={m.data} download={m.name} className="truncate hover:underline">{m.name}</a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-[8px] opacity-50 mt-1 text-right">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          {error && (
            <div className="p-2 bg-red-50 text-red-600 text-[10px] text-center rounded-lg border border-red-100">
              {error}
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-2">
          {selectedMedia.length > 0 && (
            <div className="flex gap-2 mb-2 overflow-x-auto pb-2 no-scrollbar">
              {selectedMedia.map((m, idx) => (
                <div key={idx} className="relative group flex-shrink-0">
                  <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden border border-gray-200 dark:border-gray-700">
                    {m.type.startsWith('image') ? <img src={m.data} className="w-full h-full object-cover" /> : <FileText size={20} className="text-gray-400" />}
                  </div>
                  <button 
                    type="button"
                    onClick={() => setSelectedMedia(prev => prev.filter((_, i) => i !== idx))}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-lg"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <label className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl cursor-pointer transition-all text-gray-500">
              <Paperclip size={20} />
              <input type="file" multiple className="hidden" onChange={handleFileUpload} />
            </label>
            <input 
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <button 
              type="submit"
              disabled={loading || (!newMessage.trim() && selectedMedia.length === 0)}
              className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all"
            >
              <Send size={20} />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const UserProfileModal = ({ user, targetUserId, onClose, onMessage, onConnect, onComment, onDeleteComment }: { 
  user: any, 
  targetUserId: number, 
  onClose: () => void, 
  onMessage: (target: any) => void, 
  onConnect: (targetId: number) => void, 
  onComment: (postId: number, content: string) => void,
  onDeleteComment: (postId: number, commentId: number) => void
}) => {
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCommentsPost, setActiveCommentsPost] = useState<number | null>(null);

  const fetchProfile = async () => {
    try {
      const [pRes, postsRes] = await Promise.all([
        fetch(`/api/profile/${targetUserId}?userId=${user.id}`),
        fetch(`/api/posts?userId=${user.id}&targetUserId=${targetUserId}&limit=20`)
      ]);
      if (pRes.ok) setProfile(await pRes.json());
      if (postsRes.ok) setPosts(await postsRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [targetUserId]);

  useEffect(() => {
    const interval = setInterval(fetchProfile, 30000); // Polling for profile updates
    return () => clearInterval(interval);
  }, [targetUserId]);

  if (loading) return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-3xl p-12 text-center">
        <RotateCw className="animate-spin mx-auto text-indigo-600 mb-4" size={32} />
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading Profile...</p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden my-8"
      >
        <div className="relative h-32 bg-indigo-600">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-all">
            <X size={20} />
          </button>
        </div>
        <div className="px-8 pb-8">
          <div className="relative -mt-12 mb-6 flex items-end justify-between">
            <div className="flex items-end gap-4">
              <div className="w-24 h-24 rounded-3xl bg-white dark:bg-gray-800 p-1 shadow-xl">
                <div className="w-full h-full rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                  {profile?.avatar ? <img src={profile.avatar} className="w-full h-full object-cover" /> : <User size={40} className="text-gray-400" />}
                </div>
              </div>
              <div className="pb-2">
                <h2 className="text-2xl font-black italic text-gray-900 dark:text-white uppercase tracking-tighter">{profile?.username}</h2>
                <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{profile?.role}</p>
              </div>
            </div>
            <div className="flex gap-2 pb-2">
              <button 
                onClick={() => onMessage({ id: profile.id, username: profile.username, avatar: profile.avatar })}
                className="px-4 py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
              >
                <MessageSquare size={16} /> Message
              </button>
              {profile.id !== user.id && (
                <button 
                  onClick={() => {
                    if (!profile.connection_status) {
                      onConnect(profile.id);
                      setProfile({ ...profile, connection_status: 'pending' });
                    }
                  }}
                  disabled={!!profile.connection_status}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    profile.connection_status === 'accepted' 
                      ? 'bg-emerald-50 text-emerald-600 cursor-default' 
                      : profile.connection_status === 'pending'
                      ? 'bg-gray-100 text-gray-500 cursor-default'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {profile.connection_status === 'accepted' ? (
                    <><UserCheck size={16} /> Connected</>
                  ) : profile.connection_status === 'pending' ? (
                    <><Clock size={16} /> Pending</>
                  ) : (
                    <><UserPlus size={16} /> Connect</>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl text-center">
              <div className="text-xl font-black text-gray-900 dark:text-white">{profile?.historyCount || 0}</div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Stories</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl text-center">
              <div className="text-xl font-black text-gray-900 dark:text-white">{posts.length}</div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Posts</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl text-center">
              <div className="text-xl font-black text-gray-900 dark:text-white">{profile?.dailyVisits || 0}</div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Impact</div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-4">Recent Activity</h3>
            {posts.map(post => (
              <div key={post.id} className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
                <div className="p-6">
                  <p className="text-sm italic text-gray-800 dark:text-gray-200 mb-4">"{post.content}"</p>
                  <div className="flex items-center gap-4 text-[10px] font-bold text-gray-400 uppercase border-t border-gray-50 dark:border-gray-800 pt-4">
                    <span className="flex items-center gap-1"><Heart size={12} /> {post.likes_count}</span>
                    <span className="flex items-center gap-1"><MessageCircle size={12} /> {post.comments_count || 0}</span>
                    <span>{new Date(post.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                
                {/* Comments in Profile Modal */}
                <div className="bg-gray-50 dark:bg-gray-800/50 p-6 space-y-4 border-t border-gray-50 dark:border-gray-800">
                  {post.comments?.length > 3 && (
                    <button 
                      onClick={() => setActiveCommentsPost(post.id)}
                      className="text-[10px] font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-widest mb-2"
                    >
                      View all {post.comments_count} comments
                    </button>
                  )}
                  {post.comments?.slice(-3).map((comment: any) => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                        {comment.avatar ? <img src={comment.avatar} className="w-full h-full object-cover" /> : <User size={14} />}
                      </div>
                      <div className="bg-white dark:bg-gray-900 p-3 rounded-2xl rounded-tl-none shadow-sm flex-1">
                        <div className="flex justify-between mb-1">
                          <span className="text-[10px] font-bold">{comment.username}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[8px] text-gray-400">{new Date(comment.created_at).toLocaleDateString()}</span>
                            {comment.user_id === user.id && (
                              <button 
                                onClick={() => {
                                  if (window.confirm('Delete this comment?')) {
                                    onDeleteComment(post.id, comment.id);
                                    setPosts(prev => prev.map(p => p.id === post.id ? {
                                      ...p,
                                      comments_count: Math.max(0, (p.comments_count || 0) - 1),
                                      comments: p.comments.filter((c: any) => c.id !== comment.id)
                                    } : p));
                                  }
                                }}
                                className="text-red-500 hover:text-red-600 transition-all"
                              >
                                <Trash2 size={8} />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const input = (e.target as any).comment;
                      if (input.value.trim()) {
                        onComment(post.id, input.value);
                        input.value = '';
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input 
                      name="comment"
                      placeholder="Add a comment..."
                      className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button type="submit" className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all">
                      <Send size={16} />
                    </button>
                  </form>
                </div>
              </div>
            ))}
            {posts.length === 0 && <p className="text-center text-gray-400 py-8 italic">No public posts yet.</p>}
          </div>
        </div>
      </motion.div>

      {activeCommentsPost && (
        <FullCommentsModal 
          postId={activeCommentsPost}
          user={user}
          onClose={() => setActiveCommentsPost(null)}
          onComment={onComment}
          onDelete={onDeleteComment}
        />
      )}
    </div>
  );
};

const FullCommentsModal = ({ postId, user, onClose, onComment, onDelete }: { 
  postId: number, 
  user: any, 
  onClose: () => void, 
  onComment: (postId: number, content: string, parentId?: number) => void,
  onDelete: (postId: number, commentId: number) => void
}) => {
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<{ commentId: number, username: string } | null>(null);

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/posts/${postId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  useEffect(() => {
    const interval = setInterval(fetchComments, 10000); // Near real-time polling for discussion every 10s
    return () => clearInterval(interval);
  }, [postId]);

  const handleReply = (commentId: number, username: string) => {
    setReplyingTo({ commentId, username });
    const input = document.getElementById('modal-comment-input');
    if (input) input.focus();
  };

  const handleDelete = async (commentId: number) => {
    if (window.confirm('Delete this comment and its replies?')) {
      onDelete(postId, commentId);
      setComments(prev => prev.filter(c => c.id !== commentId && c.parent_id !== commentId));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 w-full max-w-2xl max-h-[80vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-gray-900 dark:text-white flex items-center gap-2">
              <MessageCircle className="text-indigo-600" /> Discussion
            </h3>
            <p className="text-xs text-gray-400">All comments and replies for this post</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-all">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="w-10 h-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Loading Discussion...</p>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-12">
              <MessageCircle size={48} className="mx-auto text-gray-200 mb-4" />
              <p className="text-gray-400 italic">No comments yet. Be the first to start the conversation!</p>
            </div>
          ) : (
            comments.map((comment: any) => (
              <div key={comment.id} className={`flex gap-4 ${comment.parent_id ? 'ml-12' : ''}`}>
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0 border-2 border-white dark:border-gray-800 shadow-sm">
                  {comment.avatar ? <img src={comment.avatar} className="w-full h-full object-cover" /> : <User size={18} />}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl rounded-tl-none">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-gray-900 dark:text-white">{comment.username}</span>
                        {comment.parent_username && (
                          <span className="text-[10px] text-gray-400 flex items-center gap-1">
                            <Reply size={10} /> replying to <span className="font-bold text-indigo-500">@{comment.parent_username}</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-400">{new Date(comment.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{comment.content}</p>
                  </div>
                  <div className="flex items-center gap-4 ml-2">
                    <button 
                      onClick={() => handleReply(comment.id, comment.username)}
                      className="text-[10px] font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-widest transition-all"
                    >
                      Reply
                    </button>
                    {comment.user_id === user.id && (
                      <button 
                        onClick={() => handleDelete(comment.id)}
                        className="text-[10px] font-black text-red-500 hover:text-red-600 uppercase tracking-widest transition-all flex items-center gap-1"
                      >
                        <Trash2 size={10} /> Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800">
          {replyingTo && (
            <div className="flex items-center justify-between bg-indigo-50 dark:bg-indigo-900/30 px-4 py-2 rounded-xl mb-3 border border-indigo-100 dark:border-indigo-800">
              <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                Replying to <span className="font-black">@{replyingTo.username}</span>
              </span>
              <button onClick={() => setReplyingTo(null)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700">
                <X size={14} />
              </button>
            </div>
          )}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              const input = (e.target as any).comment;
              if (input.value.trim()) {
                onComment(postId, input.value, replyingTo?.commentId);
                input.value = '';
                setReplyingTo(null);
                // Refresh local comments
                setTimeout(async () => {
                  const res = await fetch(`/api/posts/${postId}/comments`);
                  if (res.ok) setComments(await res.json());
                }, 500);
              }
            }}
            className="flex gap-3"
          >
            <input 
              id="modal-comment-input"
              name="comment"
              placeholder={replyingTo ? `Reply to @${replyingTo.username}...` : "Add to the discussion..."}
              className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl px-6 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm"
            />
            <button type="submit" className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95">
              <Send size={20} />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

const HomeView = ({ user, mode = 'feed', allPosts, setAllPosts, refreshPosts }: { 
  user: any, 
  mode?: 'feed' | 'my-posts',
  allPosts: any[],
  setAllPosts: React.Dispatch<React.SetStateAction<any[]>>,
  refreshPosts: (offset?: number, sort?: string) => Promise<void>
}) => {
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeChat, setActiveChat] = useState<any>(null);
  const [activeProfile, setActiveProfile] = useState<number | null>(null);
  const [subTab, setSubTab] = useState<'all' | 'saved' | 'connections' | 'requested' | 'got-requests'>('all');
  const [openComments, setOpenComments] = useState<number[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [activeShareMenu, setActiveShareMenu] = useState<number | null>(null);
  const [sort, setSort] = useState<'latest' | 'trending' | 'random'>('latest');
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [replyingTo, setReplyingTo] = useState<{ postId: number, commentId: number, username: string } | null>(null);
  const [activeCommentsPost, setActiveCommentsPost] = useState<number | null>(null);

  const posts = useMemo(() => {
    let filtered = allPosts;
    if (subTab === 'saved') {
      filtered = allPosts.filter((p: any) => p.is_saved);
    } else if (subTab === 'all') {
      if (mode === 'feed') {
        filtered = allPosts; 
      } else {
        filtered = allPosts.filter((p: any) => p.user_id === user.id);
      }
    }
    return filtered;
  }, [allPosts, subTab, mode, user.id]);

  const fetchConnections = async () => {
    try {
      const [connRes, pendRes] = await Promise.all([
        fetch(`/api/connections?userId=${user.id}`),
        fetch(`/api/connections/pending?userId=${user.id}`)
      ]);
      if (connRes.ok) setConnections(await connRes.json());
      if (pendRes.ok) setPendingRequests(await pendRes.json());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (subTab === 'connections' || subTab === 'requested' || subTab === 'got-requests') {
      fetchConnections();
    }
  }, [user.id, mode, subTab]);

  useEffect(() => {
    // Handle shared post URL
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('post');
    if (postId) {
      const element = document.getElementById(`post-${postId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('ring-4', 'ring-indigo-500', 'ring-offset-4');
        setTimeout(() => element.classList.remove('ring-4', 'ring-indigo-500', 'ring-offset-4'), 3000);
      }
    }
  }, [allPosts]);

  useEffect(() => {
    const interval = setInterval(() => {
      refreshPosts(0, sort);
    }, 30000); // Near real-time polling every 30s
    return () => clearInterval(interval);
  }, [sort]);

  const handleSortChange = (newSort: 'latest' | 'trending' | 'random') => {
    setSort(newSort);
    setOffset(0);
    setHasMore(true);
    refreshPosts(0, newSort);
  };

  const handleLoadMore = async () => {
    const newOffset = offset + 10;
    setOffset(newOffset);
    setLoading(true);
    try {
      const res = await fetch(`/api/posts?userId=${user.id}&limit=10&offset=${newOffset}&sort=${sort}`);
      if (res.ok) {
        const newPosts = await res.json();
        if (newPosts.length < 10) setHasMore(false);
        setAllPosts(prev => [...prev, ...newPosts]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setSelectedMedia(prev => [...prev, {
            name: file.name,
            type: file.type,
            data: ev.target!.result as string
          }]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() && selectedMedia.length === 0) return;
    
    // Optimistic update
    const tempId = Date.now();
    const newPost = {
      id: tempId,
      user_id: user.id,
      username: user.username,
      avatar: user.avatar,
      content: newPostContent,
      media: selectedMedia,
      created_at: new Date().toISOString(),
      likes_count: 0,
      is_liked: 0,
      is_saved: 0,
      comments: []
    };
    
    setAllPosts(prev => [newPost, ...prev]);
    setNewPostContent('');
    setSelectedMedia([]);
    
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, content: newPostContent, media: selectedMedia })
      });
      if (res.ok) {
        refreshPosts();
      } else {
        // Rollback on error
        setAllPosts(prev => prev.filter(p => p.id !== tempId));
      }
    } catch (e) {
      console.error(e);
      setAllPosts(prev => prev.filter(p => p.id !== tempId));
    }
  };

  const handleLike = async (postId: number) => {
    // Optimistic update
    setAllPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const liked = !p.is_liked;
        return {
          ...p,
          is_liked: liked ? 1 : 0,
          likes_count: liked ? p.likes_count + 1 : p.likes_count - 1
        };
      }
      return p;
    }));

    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (!res.ok) refreshPosts(); // Revert to server state on error
    } catch (e) {
      console.error(e);
      refreshPosts();
    }
  };

  const handleComment = async (postId: number, content: string, parentId?: number) => {
    if (!content.trim()) return;
    
    // Optimistic update
    const tempId = Date.now();
    setAllPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const parentComment = p.comments?.find((c: any) => c.id === parentId);
        return {
          ...p,
          comments_count: (p.comments_count || 0) + 1,
          comments: [...(p.comments || []), {
            id: tempId,
            user_id: user.id,
            username: user.username,
            avatar: user.avatar,
            content,
            parent_id: parentId || null,
            parent_username: parentComment?.username || null,
            created_at: new Date().toISOString()
          }]
        };
      }
      return p;
    }));

    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, content, parentId })
      });
      if (res.ok) {
        refreshPosts();
      } else {
        refreshPosts();
      }
    } catch (e) {
      console.error(e);
      refreshPosts();
    }
  };

  const handleDeleteComment = async (postId: number, commentId: number) => {
    // Optimistic update
    setAllPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const repliesCount = p.comments?.filter((c: any) => c.parent_id === commentId).length || 0;
        return {
          ...p,
          comments_count: Math.max(0, (p.comments_count || 0) - (1 + repliesCount)),
          comments: p.comments?.filter((c: any) => c.id !== commentId && c.parent_id !== commentId) || []
        };
      }
      return p;
    }));

    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (!res.ok) refreshPosts();
    } catch (e) {
      console.error(e);
      refreshPosts();
    }
  };

  const handleSave = async (postId: number) => {
    // Optimistic update
    setAllPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, is_saved: p.is_saved ? 0 : 1 };
      }
      return p;
    }));

    try {
      const res = await fetch(`/api/posts/${postId}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (!res.ok) refreshPosts();
    } catch (e) {
      console.error(e);
      refreshPosts();
    }
  };

  const handleConnect = async (targetUserId: number) => {
    try {
      const res = await fetch('/api/connections/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, targetUserId })
      });
      if (res.ok) {
        alert('Connection request sent!');
        refreshPosts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAcceptRequest = async (requesterId: number) => {
    try {
      const res = await fetch('/api/connections/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, requesterId })
      });
      if (res.ok) {
        fetchConnections();
        refreshPosts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const sharePost = (post: any, platform: 'whatsapp' | 'email' | 'copy') => {
    const text = `Check out this post on CinePilot: ${post.content}`;
    const url = `${window.location.origin}/?post=${post.id}`;
    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`);
    } else if (platform === 'email') {
      window.location.href = `mailto:?subject=CinePilot Post&body=${encodeURIComponent(text + '\n\n' + url)}`;
    } else if (platform === 'copy') {
      navigator.clipboard.writeText(url);
      alert('Link copied to clipboard!');
    }
    setActiveShareMenu(null);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 film-strip spotlight">
      <header className="mb-12">
        <h2 className="text-4xl font-black italic tracking-tighter text-gray-900 dark:text-white drop-shadow-sm">
          {mode === 'feed' ? 'Cinema Community Feed' : 'My Cinematic Journey'}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1 uppercase tracking-widest">
          {mode === 'feed' ? 'Discover what others are sharing in the world of film.' : 'A collection of your personal posts and cinematic updates.'}
        </p>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex gap-4 overflow-x-auto no-scrollbar">
            <button 
              onClick={() => setSubTab('all')}
              className={`pb-2 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${subTab === 'all' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
            >
              {mode === 'feed' ? 'Global Feed' : 'My Posts'}
            </button>
            <button 
              onClick={() => setSubTab('saved')}
              className={`pb-2 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${subTab === 'saved' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
            >
              Saved Posts
            </button>
            {mode === 'my-posts' && (
              <>
                <button 
                  onClick={() => setSubTab('connections')}
                  className={`pb-2 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${subTab === 'connections' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                >
                  Connections
                </button>
                <button 
                  onClick={() => setSubTab('got-requests')}
                  className={`pb-2 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${subTab === 'got-requests' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                >
                  Received Requests
                </button>
                <button 
                  onClick={() => setSubTab('requested')}
                  className={`pb-2 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${subTab === 'requested' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                >
                  Sent Requests
                </button>
              </>
            )}
          </div>

          {subTab === 'all' && mode === 'feed' && (
            <div className="flex gap-2 pb-2">
              {(['latest', 'trending', 'random'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => handleSortChange(s)}
                  className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border transition-all ${
                    sort === s 
                      ? 'bg-indigo-600 text-white border-indigo-600' 
                      : 'text-gray-400 border-gray-200 hover:border-indigo-200 hover:text-indigo-600'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {subTab === 'all' || subTab === 'saved' ? (
        <>
          {/* Create Post */}
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm mb-8">
        <div className="flex gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center overflow-hidden">
            {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <User className="text-indigo-600" />}
          </div>
          <textarea 
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="Share something about cinema..."
            className="flex-1 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none h-24"
          />
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex gap-2">
            <label className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl cursor-pointer transition-all text-gray-500 flex items-center gap-2 text-xs font-bold">
              <ImageIcon size={18} className="text-emerald-500" /> Photo/Video
              <input type="file" multiple accept="image/*,video/*" className="hidden" onChange={handleFileUpload} />
            </label>
            <label className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl cursor-pointer transition-all text-gray-500 flex items-center gap-2 text-xs font-bold">
              <FileText size={18} className="text-blue-500" /> Document
              <input type="file" multiple accept=".pdf,.doc,.docx,.txt" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
          <button 
            onClick={handleCreatePost}
            disabled={loading || (!newPostContent.trim() && selectedMedia.length === 0)}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold px-6 py-2 rounded-xl transition-all shadow-md shadow-indigo-100"
          >
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>
        {selectedMedia.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedMedia.map((m, idx) => (
              <div key={idx} className="relative group">
                {m.type.startsWith('image') ? (
                  <img src={m.data} className="w-16 h-16 object-cover rounded-lg border border-gray-200" />
                ) : (
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
                    <FileText size={20} className="text-gray-400" />
                  </div>
                )}
                <button 
                  onClick={() => setSelectedMedia(prev => prev.filter((_, i) => i !== idx))}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feed */}
      <div className="space-y-6">
        {posts.length === 0 && !loading && (
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-12 text-center">
            <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No posts found</h3>
            <p className="text-sm text-gray-500">
              {mode === 'feed' ? 'Be the first to share something with the community!' : 'You haven\'t posted anything yet. Start sharing your journey!'}
            </p>
          </div>
        )}
        {posts.map((post) => (
          <div key={post.id} id={`post-${post.id}`} className="cine-card group">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <button 
                  onClick={() => setActiveProfile(post.user_id)}
                  className="flex items-center gap-3 text-left hover:opacity-80 transition-opacity"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                    {post.avatar ? <img src={post.avatar} className="w-full h-full object-cover" /> : <User size={20} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{post.username}</h4>
                    <p className="text-[10px] text-gray-400">{new Date(post.created_at).toLocaleDateString()}</p>
                  </div>
                </button>
                {post.user_id !== user.id && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleConnect(post.user_id)}
                      disabled={post.connection_status === 'pending' || post.connection_status === 'accepted'}
                      className={`text-[10px] font-bold px-3 py-1 rounded-full border transition-all flex items-center gap-1 ${
                        post.connection_status === 'accepted' 
                          ? 'text-emerald-600 bg-emerald-50 border-emerald-100' 
                          : post.connection_status === 'pending'
                            ? 'text-amber-600 bg-amber-50 border-amber-100'
                            : 'text-indigo-600 hover:bg-indigo-50 border-indigo-100'
                      }`}
                    >
                      {post.connection_status === 'accepted' ? (
                        <><Check size={10} /> Connected</>
                      ) : post.connection_status === 'pending' ? (
                        <><Clock size={10} /> Pending</>
                      ) : (
                        <><Plus size={10} /> Connect</>
                      )}
                    </button>
                    <button 
                      onClick={() => setActiveChat({ id: post.user_id, username: post.username, avatar: post.avatar })}
                      className="text-[10px] font-bold text-gray-500 hover:bg-gray-50 px-3 py-1 rounded-full border border-gray-100 transition-all flex items-center gap-1"
                    >
                      <MessageSquare size={10} /> Message
                    </button>
                  </div>
                )}
              </div>
              <p className="text-lg text-gray-800 dark:text-gray-200 mb-6 whitespace-pre-wrap font-serif leading-relaxed italic">"{post.content}"</p>
              
              {post.media && post.media.length > 0 && (
                <div className={`grid gap-2 mb-4 ${post.media.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  {post.media.map((m: any, idx: number) => (
                    <div key={idx} className="relative rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800">
                      {m.type.startsWith('image') ? (
                        <img src={m.data || m.url} className="w-full h-full object-contain max-h-[400px]" referrerPolicy="no-referrer" />
                      ) : m.type.startsWith('video') ? (
                        <video src={m.data || m.url} controls className="w-full h-full object-contain max-h-[400px]" />
                      ) : (
                        <div className="p-8 flex flex-col items-center justify-center text-center">
                          <FileText size={48} className="text-indigo-400 mb-2" />
                          <p className="text-xs font-bold text-gray-600 dark:text-gray-400 truncate w-full">{m.name}</p>
                          <a href={m.data || m.url} download={m.name} className="mt-4 text-[10px] font-bold text-indigo-600 hover:underline">Download Document</a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-gray-800">
                <div className="flex gap-4">
                  <button 
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-1.5 text-xs font-bold transition-all ${post.is_liked ? 'text-pink-600' : 'text-gray-500 hover:text-pink-500'}`}
                  >
                    <Heart size={18} fill={post.is_liked ? 'currentColor' : 'none'} /> {post.likes_count}
                  </button>
                  <button 
                    onClick={() => setActiveCommentsPost(post.id)}
                    className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-indigo-600 transition-all"
                  >
                    <MessageCircle size={18} /> {post.comments_count || 0}
                  </button>
                  <div className="relative">
                    <button 
                      onClick={() => setActiveShareMenu(activeShareMenu === post.id ? null : post.id)}
                      className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-emerald-600 transition-all"
                    >
                      <Share2 size={18} /> Share
                    </button>
                    {activeShareMenu === post.id && (
                      <div className="absolute bottom-full left-0 mb-2 flex flex-col bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl p-2 z-10 w-32">
                        <button onClick={() => sharePost(post, 'whatsapp')} className="text-[10px] font-bold p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg text-left flex items-center gap-2">
                          <MessageSquare size={12} className="text-emerald-500" /> WhatsApp
                        </button>
                        <button onClick={() => sharePost(post, 'email')} className="text-[10px] font-bold p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg text-left flex items-center gap-2">
                          <Mail size={12} className="text-blue-500" /> Email
                        </button>
                        <button onClick={() => sharePost(post, 'copy')} className="text-[10px] font-bold p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg text-left flex items-center gap-2">
                          <Copy size={12} className="text-indigo-500" /> Copy Link
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <button 
                  onClick={() => handleSave(post.id)}
                  className={`flex items-center gap-1.5 text-xs font-bold transition-all ${post.is_saved ? 'text-amber-600' : 'text-gray-500 hover:text-amber-500'}`}
                >
                  <Bookmark size={18} fill={post.is_saved ? 'currentColor' : 'none'} /> {post.is_saved ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            {/* Comments Section */}
            <div className="bg-gray-50 dark:bg-gray-800/50 p-6 space-y-4 border-t border-gray-50 dark:border-gray-800">
              {post.comments?.length > 3 && (
                <button 
                  onClick={() => setActiveCommentsPost(post.id)}
                  className="text-[10px] font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-widest mb-2"
                >
                  View all {post.comments_count} comments
                </button>
              )}
              {post.comments?.slice(-3).map((comment: any) => (
                <div key={comment.id} className={`flex gap-3 ${comment.parent_id ? 'ml-8' : ''}`}>
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                    {comment.avatar ? <img src={comment.avatar} className="w-full h-full object-cover" /> : <User size={14} />}
                  </div>
                  <div className="bg-white dark:bg-gray-900 p-3 rounded-2xl rounded-tl-none shadow-sm flex-1">
                    <div className="flex justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold">{comment.username}</span>
                        {comment.parent_username && (
                          <span className="text-[8px] text-gray-400 flex items-center gap-1">
                            <Reply size={8} /> replying to <span className="font-bold text-indigo-500">@{comment.parent_username}</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[8px] text-gray-400">{new Date(comment.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-start">
                      <p className="text-xs text-gray-600 dark:text-gray-400 flex-1">{comment.content}</p>
                      <div className="flex items-center gap-2 ml-2">
                        <button 
                          onClick={() => {
                            setReplyingTo({ postId: post.id, commentId: comment.id, username: comment.username });
                            const input = document.getElementById(`comment-input-${post.id}`);
                            if (input) input.focus();
                          }}
                          className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 transition-all"
                        >
                          Reply
                        </button>
                        {comment.user_id === user.id && (
                          <button 
                            onClick={() => {
                              if (window.confirm('Delete this comment?')) {
                                handleDeleteComment(post.id, comment.id);
                              }
                            }}
                            className="text-[10px] font-bold text-red-500 hover:text-red-600 transition-all"
                          >
                            <Trash2 size={10} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {replyingTo && replyingTo.postId === post.id && (
                <div className="flex items-center justify-between bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-lg mb-2">
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                    Replying to <span className="font-bold">@{replyingTo.username}</span>
                  </span>
                  <button onClick={() => setReplyingTo(null)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700">
                    <X size={12} />
                  </button>
                </div>
              )}

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const input = (e.target as any).comment;
                  if (input.value.trim()) {
                    handleComment(post.id, input.value, replyingTo?.postId === post.id ? replyingTo.commentId : undefined);
                    input.value = '';
                    setReplyingTo(null);
                  }
                }}
                className="flex gap-2"
              >
                <input 
                  id={`comment-input-${post.id}`}
                  name="comment"
                  placeholder="Add a comment..."
                  className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button type="submit" className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all">
                  <Send size={16} />
                </button>
              </form>
            </div>
          </div>
        ))}
        {hasMore && subTab === 'all' && posts.length > 0 && (
          <div className="pt-8 text-center">
            <button 
              onClick={handleLoadMore}
              disabled={loading}
              className="px-8 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-xs font-black uppercase tracking-[0.3em] text-gray-500 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm disabled:opacity-50"
            >
              {loading ? 'Loading More...' : 'Load More Scenes'}
            </button>
          </div>
        )}
        </div>
        </>
      ) : (
        <div className="space-y-4">
          {subTab === 'connections' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {connections.length === 0 && <p className="text-center text-gray-500 py-8 col-span-full">No connections yet.</p>}
              {connections.map(conn => (
                <div key={conn.id} className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden">
                      {conn.avatar ? <img src={conn.avatar} className="w-full h-full object-cover" /> : <User size={20} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{conn.username}</h4>
                      <p className="text-[10px] text-gray-400">{conn.role}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setActiveChat({ id: conn.other_user_id, username: conn.username, avatar: conn.avatar })}
                    className="p-2 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-all"
                  >
                    <MessageSquare size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {subTab === 'got-requests' && (
            <div className="space-y-4">
              {pendingRequests.filter(r => r.direction === 'incoming').length === 0 && <p className="text-center text-gray-500 py-8">No received requests.</p>}
              {pendingRequests.filter(r => r.direction === 'incoming').map(req => (
                <div key={req.id} className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden">
                      {req.avatar ? <img src={req.avatar} className="w-full h-full object-cover" /> : <User size={20} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{req.username}</h4>
                      <p className="text-[10px] text-gray-400">{req.role}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleAcceptRequest(req.other_user_id)}
                    className="px-4 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-full hover:bg-indigo-700 transition-all"
                  >
                    Accept
                  </button>
                </div>
              ))}
            </div>
          )}
          {subTab === 'requested' && (
            <div className="space-y-4">
              {pendingRequests.filter(r => r.direction === 'outgoing').length === 0 && <p className="text-center text-gray-500 py-8">No sent requests.</p>}
              {pendingRequests.filter(r => r.direction === 'outgoing').map(req => (
                <div key={req.id} className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden">
                      {req.avatar ? <img src={req.avatar} className="w-full h-full object-cover" /> : <User size={20} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{req.username}</h4>
                      <p className="text-[10px] text-gray-400">{req.role}</p>
                    </div>
                  </div>
                  <span className="px-4 py-1.5 bg-gray-100 text-gray-500 text-xs font-bold rounded-full">
                    Pending
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeChat && (
        <ChatModal user={user} otherUser={activeChat} onClose={() => setActiveChat(null)} />
      )}

      {activeProfile && (
        <UserProfileModal 
          user={user} 
          targetUserId={activeProfile} 
          onClose={() => setActiveProfile(null)} 
          onMessage={(target) => {
            setActiveProfile(null);
            setActiveChat(target);
          }}
          onConnect={handleConnect}
          onComment={handleComment}
          onDeleteComment={handleDeleteComment}
        />
      )}

      {activeCommentsPost && (
        <FullCommentsModal 
          postId={activeCommentsPost}
          user={user}
          onClose={() => setActiveCommentsPost(null)}
          onComment={handleComment}
          onDelete={handleDeleteComment}
        />
      )}
    </div>
  );
};

const Sidebar = ({ activeTab, setActiveTab, user, onLogout, onToggleTheme }: { activeTab: string, setActiveTab: (tab: string) => void, user: any, onLogout: () => void, onToggleTheme: () => void }) => {
  const menuItems = [
    { id: 'home', label: 'Home Feed', icon: Home },
    { id: 'my-posts', label: 'My Posts', icon: Layout },
    { id: 'storywriting', label: 'Storywriting', icon: PenTool },
    { id: 'filmstudio', label: 'Film Studio', icon: Film },
    { id: 'trailermaker', label: 'Trailer Maker', icon: Clapperboard },
    { id: 'costume', label: 'Costume Studio', icon: Shirt },
    { id: 'character', label: 'Character Studio', icon: UserCircle },
    { id: 'saved-designs', label: 'Saved Designs', icon: Bookmark },
    { id: 'library', label: 'Library', icon: Library },
    { id: 'history', label: 'History', icon: HistoryIcon },
    { id: 'profile', label: 'Profile & Settings', icon: User },
  ];

  return (
    <div className="w-64 bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 h-screen flex flex-col sticky top-0 shadow-xl transition-all duration-500 z-50">
      <div className="p-8 border-b border-gray-100 dark:border-gray-800 spotlight relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl"></div>
        <div className="flex items-center gap-3 relative z-10">
          <CinePilotLogo className="w-10 h-10 drop-shadow-md neon-glow" />
          <h1 className="text-2xl font-cine italic tracking-tighter text-indigo-600 drop-shadow-sm uppercase">
            CinePilot
          </h1>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-6 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-4 px-8 py-4 text-sm font-bold transition-all relative group ${
              activeTab === item.id 
                ? 'text-indigo-600 dark:text-indigo-400' 
                : 'text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
          >
            {activeTab === item.id && (
              <motion.div 
                layoutId="activeTab"
                className="absolute left-0 top-0 bottom-0 w-1.5 bg-indigo-600 rounded-r-full shadow-[0_0_15px_rgba(79,70,229,0.5)]"
              />
            )}
            <item.icon size={20} className={`transition-transform duration-300 ${activeTab === item.id ? 'scale-110 neon-glow' : 'group-hover:scale-110'}`} />
            <span className="tracking-widest uppercase text-[10px] font-black">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-6 border-t border-gray-100 dark:border-gray-800 glass m-4 rounded-[2rem] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/5 to-transparent pointer-events-none"></div>
        <div className="flex items-center gap-3 mb-4 relative z-10">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-sm uppercase shadow-lg shadow-indigo-200 dark:shadow-none neon-border">
            {user?.username?.[0] || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-black text-gray-900 dark:text-white truncate uppercase tracking-tighter">{user?.username}</div>
            <div className="text-[9px] text-indigo-600 dark:text-indigo-400 truncate uppercase font-black tracking-[0.2em]">{user?.role}</div>
          </div>
        </div>
        <div className="flex gap-2 relative z-10">
          <button 
            onClick={onLogout}
            className="flex-1 flex items-center justify-center gap-2 py-2 text-[9px] font-black uppercase tracking-widest text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all border border-red-100 dark:border-red-900/30"
          >
            <LogOut size={10} /> Logout
          </button>
          <button 
            onClick={onToggleTheme}
            className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all"
            title="Toggle Theme"
          >
            <Zap size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

const StoryWriting = ({ user }: { user: any }) => {
  const [prompt, setPrompt] = useState('');
  const [emotion, setEmotion] = useState('Happy');
  const [genre, setGenre] = useState('Romantic');
  const [storyLength, setStoryLength] = useState('1000');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [lastId, setLastId] = useState<number | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [copied, setCopied] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<{ name: string, mimeType: string, data: string }[]>([]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => setSelectedImages(prev => [...prev, reader.result as string]);
        reader.readAsDataURL(file);
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          setSelectedFiles(prev => [...prev, {
            name: file.name,
            mimeType: file.type || 'text/plain',
            data: base64
          }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setPrompt(prev => prev + " " + transcript);
      };
      recognition.onerror = (err: any) => {
        console.error("SpeechRecognition error:", err);
      };
      recognition.start();
    } catch (err) {
      console.error("Failed to start SpeechRecognition:", err);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerate = async () => {
    if (!prompt && selectedImages.length === 0 && selectedFiles.length === 0) return;
    setLoading(true);
    setResult('');
    setRating(0);
    setComment('');
    setFeedbackSubmitted(false);
    try {
      // Fetch history for reinforcement learning context
      let history: HistoryItem[] = [];
      try {
        const historyRes = await fetch(`/api/history?userId=${user.id}`);
        if (historyRes.ok) {
          history = await historyRes.json();
        }
      } catch (e) {
        console.error("Failed to fetch history for context", e);
      }
      
      const likedStories = history
        .filter(h => h.type === 'story' && h.rating && h.rating >= 4)
        .slice(0, 3)
        .map(h => `- LIKED: "${h.input}" -> Result: ${h.output.substring(0, 150)}... ${h.comment ? `(User Comment: ${h.comment})` : ''}`)
        .join('\n');
        
      const dislikedStories = history
        .filter(h => h.type === 'story' && h.rating && h.rating > 0 && h.rating <= 2)
        .slice(0, 3)
        .map(h => `- DISLIKED: "${h.input}" -> Result: ${h.output.substring(0, 150)}... ${h.comment ? `(User Comment: ${h.comment})` : ''}`)
        .join('\n');

      const feedbackContext = (likedStories || dislikedStories) 
        ? `The user has provided feedback on previous stories:\n${likedStories}\n${dislikedStories}`
        : undefined;

      const story = await generateStory(
        prompt, 
        emotion, 
        genre, 
        storyLength, 
        feedbackContext, 
        selectedImages,
        selectedFiles
      );
      setResult(story || '');
      // Save to history
      try {
        const res = await fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            type: 'story',
            input: prompt || 'Multimodal story',
            output: story,
            emotion,
            genre
          })
        });
        if (res.ok) {
          const data = await res.json();
          setLastId(data.id);
        }
      } catch (e) {
        console.error("Failed to save story to history", e);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderFormattedStory = (text: string) => {
    if (!text) return null;
    
    return (
      <div className="markdown-body prose prose-indigo prose-lg max-w-none prose-headings:font-display prose-headings:tracking-tight prose-p:leading-relaxed prose-blockquote:border-indigo-500 prose-blockquote:bg-indigo-50/50 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg">
        <Markdown>{text}</Markdown>
      </div>
    );
  };

  const handleFeedback = async () => {
    if (!lastId) return;
    setFeedbackSubmitted(true);
    await fetch(`/api/history/${lastId}/feedback`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, comment })
    });
  };

  const handleRegenerateWithFeedback = async () => {
    if (!comment) return;
    setLoading(true);
    setResult('');
    try {
      const res = await generateStory(
        prompt, 
        emotion, 
        genre, 
        storyLength, 
        comment, // Use current feedback as context
        selectedImages,
        selectedFiles
      );
      setResult(res || '');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 film-strip spotlight">
      <header className="mb-12">
        <h2 className="text-4xl font-black italic tracking-tighter text-gray-900 dark:text-white drop-shadow-sm">Create Your Story</h2>
        <p className="text-gray-500 dark:text-gray-400 font-medium mt-1 uppercase tracking-widest text-xs">Turn your ideas into cinematic narratives with AI.</p>
      </header>

      <div className="space-y-6 cine-card p-8">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold text-gray-700">What's your idea?</label>
            <div className="flex gap-2">
              <label className="cursor-pointer p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Upload Image">
                <ImageIcon size={18} />
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
              </label>
              <label className="cursor-pointer p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Upload Text File">
                <FileText size={18} />
                <input type="file" accept=".txt,.pdf,.doc,.docx" multiple className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          </div>
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A lonely astronaut finds a mysterious signal from Earth..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none h-32 resize-none transition-all"
            />
            <button 
              onClick={handleVoiceInput}
              className="absolute bottom-4 right-4 p-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-full text-gray-400 transition-colors shadow-sm"
            >
              <Mic size={18} />
            </button>
          </div>
          <div className="flex flex-wrap gap-3 mt-3">
            {selectedImages.map((img, idx) => (
              <div key={idx} className="relative inline-block">
                <img src={img} alt={`Preview ${idx}`} className="h-20 w-20 object-cover rounded-lg border border-gray-200" referrerPolicy="no-referrer" />
                <button 
                  onClick={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {selectedFiles.map((file, idx) => (
              <div key={idx} className="relative inline-flex items-center gap-2 p-2 bg-gray-50 border border-gray-200 rounded-lg">
                <FileText size={18} className="text-indigo-600" />
                <span className="text-xs text-gray-600 font-medium truncate max-w-[150px]">{file.name}</span>
                <button 
                  onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== idx))}
                  className="bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600 transition-colors"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Emotion</label>
            <select 
              value={emotion}
              onChange={(e) => setEmotion(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            >
              <option>Happy</option>
              <option>Sad</option>
              <option>Love</option>
              <option>Fear</option>
              <option>Excitement</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Type / Genre</label>
            <select 
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            >
              <option>Romantic</option>
              <option>Horror</option>
              <option>Climax</option>
              <option>Comedy</option>
              <option>Sci-Fi</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Story Length</label>
            <select 
              value={storyLength}
              onChange={(e) => setStoryLength(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            >
              <option value="500">Short (~500 chars)</option>
              <option value="1000">Medium (~1000 chars)</option>
              <option value="2000">Long (~2000 chars)</option>
              <option value="4000">Epic (~4000 chars)</option>
            </select>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-200"
          >
            {loading ? 'Generating...' : <><Sparkles size={18} /> Generate Story</>}
          </button>
          {result && (
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="px-6 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
              title="Regenerate Story"
            >
              <HistoryIcon size={18} /> Regenerate
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 space-y-6"
          >
            <div className="relative group">
              <div className="p-8 bg-white border border-gray-200 rounded-2xl shadow-sm">
                {renderFormattedStory(result)}
              </div>
              <button 
                onClick={handleCopy}
                className="absolute top-4 right-4 p-2 bg-white border border-gray-200 rounded-lg text-gray-400 hover:text-indigo-600 hover:border-indigo-200 transition-all opacity-0 group-hover:opacity-100 shadow-sm"
                title="Copy to clipboard"
              >
                {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
              </button>
            </div>
            
            <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-indigo-900">How did you like this story?</div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      onClick={() => setRating(val)}
                      className={`p-1 transition-colors ${rating >= val ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-400'}`}
                    >
                      <Star size={24} fill={rating >= val ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Any specific feedback? (e.g., 'Make it more mysterious', 'I liked the ending')"
                  className="w-full bg-white border border-indigo-100 rounded-xl p-3 text-sm text-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none h-20 resize-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleFeedback}
                    disabled={feedbackSubmitted || (!rating && !comment)}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-bold py-2 rounded-lg transition-all"
                  >
                    {feedbackSubmitted ? 'Feedback Received!' : 'Submit Feedback'}
                  </button>
                  {comment && (
                    <button
                      onClick={handleRegenerateWithFeedback}
                      disabled={loading}
                      className="flex-1 bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-sm font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                    >
                      <Sparkles size={16} /> Regenerate with Feedback
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FilmStudio = ({ user }: { user: any }) => {
  const [story, setStory] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [style, setStyle] = useState('cinematic');
  const [maxScenes, setMaxScenes] = useState(8);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ pct: 0, label: '', status: '' });
  const [filmData, setFilmData] = useState<{ scenes: any[], characterDna: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setSelectedImages(prev => [...prev, ev.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleGenerateFilm = async () => {
    if (!story) return;
    setLoading(true);
    setError(null);
    setFilmData(null);
    setProgress({ pct: 10, label: 'Initializing...', status: 'Analyzing story and reference images' });
    
    try {
      const data = await generateFilm(story, selectedImages, style, maxScenes);
      setFilmData(data);
      setProgress({ pct: 100, label: 'Complete', status: 'Film scenes generated successfully' });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate film. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8 film-strip spotlight">
      <header className="mb-12">
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-none">
            <Film size={28} />
          </div>
          <h2 className="text-4xl font-black italic tracking-tighter text-gray-900 dark:text-white drop-shadow-sm">Film Studio</h2>
        </div>
        <p className="text-gray-500 dark:text-gray-400 font-medium mt-1 uppercase tracking-widest text-xs max-w-2xl">
          Upload character and costume photos to lock visual DNA, then generate character-consistent cinematic scenes.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Setup Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="cine-card p-8 space-y-6">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">1. Reference Photos</label>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <label className="cursor-pointer group">
                  <div className="aspect-square flex flex-col items-center justify-center bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl group-hover:border-indigo-300 transition-all">
                    <UserCircle size={24} className="text-gray-400 group-hover:text-indigo-500 mb-2" />
                    <span className="text-[10px] font-bold text-gray-400 group-hover:text-indigo-600 uppercase">Character</span>
                  </div>
                  <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
                <label className="cursor-pointer group">
                  <div className="aspect-square flex flex-col items-center justify-center bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl group-hover:border-emerald-300 transition-all">
                    <Shirt size={24} className="text-gray-400 group-hover:text-emerald-500 mb-2" />
                    <span className="text-[10px] font-bold text-gray-400 group-hover:text-emerald-600 uppercase">Costume</span>
                  </div>
                  <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedImages.map((img, idx) => (
                  <div key={idx} className="relative w-12 h-12">
                    <img src={img} className="w-full h-full object-cover rounded-lg border border-gray-200" referrerPolicy="no-referrer" />
                    <button 
                      onClick={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-sm"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">2. Your Story</label>
              <textarea
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Paste your screenplay or describe your film idea..."
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none h-40 resize-none transition-all text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Style</label>
                <select 
                  value={style} 
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="cinematic">Cinematic</option>
                  <option value="anime">Anime</option>
                  <option value="noir">Film Noir</option>
                  <option value="fantasy">Epic Fantasy</option>
                  <option value="realistic">Realistic</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Max Scenes</label>
                <select 
                  value={maxScenes} 
                  onChange={(e) => setMaxScenes(Number(e.target.value))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={4}>4 Scenes</option>
                  <option value={8}>8 Scenes</option>
                  <option value={12}>12 Scenes</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateFilm}
              disabled={loading || !story}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
            >
              {loading ? <><RotateCw className="animate-spin" size={18} /> Generating Film...</> : <><Clapperboard size={18} /> Generate Full Film</>}
            </button>
          </div>

          {loading && (
            <div className="p-6 bg-white rounded-3xl border border-indigo-100 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-indigo-600 uppercase">{progress.label}</span>
                <span className="text-xs font-mono text-indigo-400">{progress.pct}%</span>
              </div>
              <div className="h-2 bg-indigo-50 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-indigo-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.pct}%` }}
                />
              </div>
              <p className="text-[10px] text-gray-400 italic text-center">{progress.status}</p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs flex items-center gap-2">
              <X size={14} /> {error}
            </div>
          )}
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-8">
          {!filmData && !loading && (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-200 text-gray-400">
              <Film size={64} className="mb-6 opacity-10" />
              <p className="text-lg font-medium opacity-40">Your cinematic scenes will appear here</p>
              <p className="text-sm opacity-30 mt-2">Upload reference photos for character consistency</p>
            </div>
          )}

          {filmData && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="bg-indigo-900 text-white p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10">
                  <Sparkles size={120} />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-widest">Character DNA Locked</span>
                  </div>
                  <h3 className="text-2xl font-bold mb-4 italic tracking-tight">Visual Identity</h3>
                  <p className="text-indigo-100 text-sm leading-relaxed max-w-2xl bg-black/20 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
                    {typeof filmData.characterDna === 'object' ? JSON.stringify(filmData.characterDna) : filmData.characterDna}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {filmData.scenes.map((scene, idx) => (
                  <div key={idx} className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden group hover:border-indigo-300 transition-all">
                    <div className="grid grid-cols-1 md:grid-cols-5">
                      <div className="md:col-span-2 aspect-video bg-gray-100 relative overflow-hidden">
                        <div className="absolute inset-0 flex items-center justify-center text-gray-300">
                          <ImageIcon size={48} className="opacity-20" />
                        </div>
                        {/* In a real app, we would generate images here on demand or in background */}
                        <div className="absolute bottom-4 left-4">
                          <button className="bg-white/90 backdrop-blur-sm hover:bg-white text-indigo-600 text-[10px] font-bold px-3 py-1.5 rounded-full shadow-sm transition-all flex items-center gap-1.5">
                            <Sparkles size={12} /> Generate Scene Visual
                          </button>
                        </div>
                      </div>
                      <div className="md:col-span-3 p-6">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1 block">Scene {idx + 1}</span>
                            <h4 className="text-lg font-bold text-gray-900">{typeof scene.Title === 'object' ? JSON.stringify(scene.Title) : scene.Title}</h4>
                          </div>
                          <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-1 rounded-md font-mono">{typeof scene.Location === 'object' ? JSON.stringify(scene.Location) : scene.Location}</span>
                        </div>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">{typeof scene.Action === 'object' ? JSON.stringify(scene.Action) : scene.Action}</p>
                        {scene.Dialogue && (
                          <div className="bg-gray-50 p-3 rounded-xl border-l-4 border-indigo-400 italic text-sm text-gray-700">
                            {typeof scene.Dialogue === 'object' ? (
                              Object.entries(scene.Dialogue).map(([char, text]) => (
                                <div key={char} className="mb-2 last:mb-0">
                                  <span className="font-bold uppercase text-[10px] text-indigo-600 block tracking-widest mb-0.5">{char}</span>
                                  <span className="text-gray-800">{String(text)}</span>
                                </div>
                              ))
                            ) : (
                              scene.Dialogue
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TrailerMaker = ({ user }: { user: any }) => {
  const [story, setStory] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<{ name: string, mimeType: string, data: string }[]>([]);
  const [showSavedDesigns, setShowSavedDesigns] = useState(false);
  const [savedDesigns, setSavedDesigns] = useState<any[]>([]);
  
  // Video generation states
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<string>('');
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [storyboardFrame, setStoryboardFrame] = useState<string | null>(null);
  const [frameLoading, setFrameLoading] = useState(false);
  const [slideshow, setSlideshow] = useState<string[]>([]);
  const [slideshowLoading, setSlideshowLoading] = useState(false);

  useEffect(() => {
    const checkApiKey = async () => {
      try {
        if (window.aistudio) {
          const selected = await window.aistudio.hasSelectedApiKey();
          setHasApiKey(selected);
        }
      } catch (err) {
        console.error("Error checking API key in TrailerMaker:", err);
      }
    };
    checkApiKey();

    // Automatically fetch the latest story from history
    const fetchHistory = async () => {
      try {
        const res = await fetch(`/api/history?userId=${user.id}`);
        if (res.ok) {
          const history: HistoryItem[] = await res.json();
          const latestStory = history.find(h => h.type === 'story');
          if (latestStory) {
            setStory(latestStory.output);
          }
        }
      } catch (e) {
        console.error("Failed to fetch history in TrailerMaker", e);
      }
    };

    const fetchSavedDesigns = async () => {
      try {
        const res = await fetch(`/api/designs?userId=${user.id}`);
        if (res.ok) {
          const data = await res.json();
          setSavedDesigns(data);
        }
      } catch (e) {
        console.error("Failed to fetch saved designs", e);
      }
    };

    if (user?.id) {
      fetchHistory();
      fetchSavedDesigns();
    }
  }, [user?.id]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => setSelectedImages(prev => [...prev, reader.result as string]);
        reader.onerror = (err) => console.error("FileReader error (image):", err);
        reader.readAsDataURL(file);
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          try {
            const base64 = (reader.result as string).split(',')[1];
            setSelectedFiles(prev => [...prev, {
              name: file.name,
              mimeType: file.type || 'text/plain',
              data: base64
            }]);
          } catch (err) {
            console.error("Error processing text file:", err);
          }
        };
        reader.onerror = (err) => console.error("FileReader error (file):", err);
        reader.readAsDataURL(file);
      });
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setStory(prev => prev + " " + transcript);
      };
      recognition.onerror = (err: any) => {
        console.error("SpeechRecognition error:", err);
      };
      recognition.start();
    } catch (err) {
      console.error("Failed to start SpeechRecognition:", err);
    }
  };

  const handleGenerate = async () => {
    if (!story && selectedImages.length === 0 && selectedFiles.length === 0) return;
    setLoading(true);
    setResult('');
    setVideoUrl(null);
    setStoryboardFrame(null);
    setSlideshow([]);
    try {
      const trailer = await generateTrailer(
        story, 
        selectedImages,
        selectedFiles
      );
      setResult(trailer || '');
      await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'trailer', input: story.substring(0, 100) || 'Multimodal trailer', output: trailer })
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!result) return;
    
    if (!hasApiKey) {
      if (window.aistudio) {
        await window.aistudio.openSelectKey();
        setHasApiKey(true);
      }
      return;
    }

    setVideoLoading(true);
    setVideoStatus('Initializing AI Video Generation...');
    
    try {
      const videoPrompt = `A cinematic trailer scene based on this script: ${result.substring(0, 500)}`;
      
      let operation = await generateTrailerVideo(videoPrompt, story, selectedImages);
      
      while (!operation.done) {
        setVideoStatus('Generating cinematic video... this may take a few minutes.');
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await getOperationStatus(operation);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        setVideoUrl(downloadLink);
      }
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || "";
      if (errorMessage.includes("Requested entity was not found") || 
          errorMessage.includes("permission") || 
          errorMessage.includes("403")) {
        setHasApiKey(false);
        alert("API Key permission error. Please ensure you have selected a valid API key from a paid Google Cloud project.");
        if (window.aistudio) {
          await window.aistudio.openSelectKey();
          setHasApiKey(true);
        }
      } else {
        alert(`Error: ${errorMessage}`);
      }
      setVideoStatus('Error generating video.');
    } finally {
      setVideoLoading(false);
    }
  };

  const handleGenerateFrame = async () => {
    if (!result) return;
    setFrameLoading(true);
    try {
      const prompt = `A cinematic trailer shot for: ${result.substring(0, 300)}`;
      const frame = await generateTrailerFrame(prompt, story, selectedImages);
      setStoryboardFrame(frame);
    } catch (error) {
      console.error(error);
    } finally {
      setFrameLoading(false);
    }
  };

  const handleGenerateSlideshow = async () => {
    if (!result) return;
    setSlideshowLoading(true);
    try {
      const frames = await generateTrailerSlideshow(result, story, selectedImages);
      setSlideshow(frames);
    } catch (error) {
      console.error(error);
    } finally {
      setSlideshowLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 film-strip spotlight">
      <header className="mb-12">
        <h2 className="text-4xl font-black italic tracking-tighter text-gray-900 dark:text-white drop-shadow-sm">Trailer Writer</h2>
        <p className="text-gray-500 dark:text-gray-400 font-medium mt-1 uppercase tracking-widest text-xs">Transform your story into a high-impact cinematic trailer script.</p>
      </header>

      <div className="space-y-6 cine-card p-8">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold text-gray-700">Paste your story or logline</label>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowSavedDesigns(!showSavedDesigns)}
                className={`p-1.5 rounded-lg transition-all ${showSavedDesigns ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                title="Select from Saved Designs"
              >
                <Library size={18} />
              </button>
              <label className="cursor-pointer p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Upload Image">
                <ImageIcon size={18} />
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
              </label>
              <label className="cursor-pointer p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Upload Text File">
                <FileText size={18} />
                <input type="file" accept=".txt,.pdf,.doc,.docx" multiple className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          </div>
          
          {showSavedDesigns && (
            <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Your Saved Designs</h4>
              {savedDesigns.length === 0 ? (
                <p className="text-xs text-gray-400">No saved designs found.</p>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                  {savedDesigns.map((design) => (
                    <button
                      key={design.id}
                      onClick={() => {
                        if (!selectedImages.includes(design.conceptArt)) {
                          setSelectedImages(prev => [...prev, design.conceptArt]);
                        }
                      }}
                      className="relative group aspect-square rounded-lg overflow-hidden border-2 border-transparent hover:border-indigo-600 transition-all"
                    >
                      <img src={design.conceptArt} alt="Saved Design" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Plus size={16} className="text-white" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="relative">
            <textarea
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Paste your story here..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none h-48 resize-none transition-all"
            />
            <button 
              onClick={handleVoiceInput}
              className="absolute bottom-4 right-4 p-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-full text-gray-400 transition-colors shadow-sm"
            >
              <Mic size={18} />
            </button>
          </div>
          <div className="flex flex-wrap gap-3 mt-3">
            {selectedImages.map((img, idx) => (
              <div key={idx} className="relative inline-block">
                <img src={img} alt={`Preview ${idx}`} className="h-20 w-20 object-cover rounded-lg border border-gray-200" referrerPolicy="no-referrer" />
                <button 
                  onClick={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {selectedFiles.map((file, idx) => (
              <div key={idx} className="relative inline-flex items-center gap-2 p-2 bg-gray-50 border border-gray-200 rounded-lg">
                <FileText size={18} className="text-indigo-600" />
                <span className="text-xs text-gray-600 font-medium truncate max-w-[150px]">{file.name}</span>
                <button 
                  onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== idx))}
                  className="bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600 transition-colors"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleGenerate}
            disabled={loading || !story}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-200"
          >
            {loading ? 'Writing Trailer...' : <><Film size={18} /> Generate Trailer Script</>}
          </button>
          {result && (
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="px-6 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
              title="Regenerate Trailer"
            >
              <HistoryIcon size={18} /> Regenerate
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 space-y-6"
          >
            <div className="p-8 bg-white border border-gray-200 rounded-2xl shadow-sm relative">
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={() => navigator.clipboard.writeText(result)}
                  className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                  title="Copy Script"
                >
                  <Copy size={18} />
                </button>
              </div>
              <div className="markdown-body prose prose-indigo prose-lg max-w-none prose-headings:font-display prose-headings:tracking-tight prose-p:leading-relaxed prose-blockquote:border-indigo-500 prose-blockquote:bg-indigo-50/50 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg">
                <Markdown>{result}</Markdown>
              </div>
            </div>

            <div className="bg-indigo-900 rounded-2xl p-8 text-white shadow-xl overflow-hidden relative">
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                  <Video size={20} /> Cinematic Visuals
                </h3>
                <p className="text-indigo-200 text-sm mb-6">
                  Bring your trailer to life with AI-generated visuals. Generate free cinematic storyboards, slideshows, or a full AI video.
                </p>

                <div className="flex flex-col gap-6 mb-8">
                  <div className="flex flex-wrap gap-4">
                    <button
                      onClick={handleGenerateFrame}
                      disabled={frameLoading}
                      className="bg-indigo-800 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center gap-2 border border-indigo-700"
                    >
                      <Sparkles size={18} /> {frameLoading ? 'Generating...' : (storyboardFrame ? 'Regenerate Frame' : 'Generate Free Frame')}
                    </button>

                    <button
                      onClick={handleGenerateSlideshow}
                      disabled={slideshowLoading}
                      className="bg-indigo-800 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center gap-2 border border-indigo-700"
                    >
                      <Library size={18} /> {slideshowLoading ? 'Generating...' : (slideshow.length > 0 ? 'Regenerate Slideshow' : 'Generate Free Slideshow')}
                    </button>

                    <button
                      onClick={handleGenerateVideo}
                      disabled={videoLoading}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center gap-2 shadow-lg"
                    >
                      <Play size={18} /> {videoLoading ? 'Processing...' : (videoUrl ? 'Regenerate Video' : 'Generate AI Video')}
                    </button>
                  </div>
                  
                  {videoStatus && (
                    <p className="text-xs text-indigo-300 animate-pulse">{videoStatus}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {storyboardFrame && (
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-indigo-300 uppercase">Storyboard Frame</span>
                      <img src={storyboardFrame} alt="Storyboard" className="w-full aspect-video object-contain bg-indigo-950/50 rounded-xl border-2 border-indigo-700 shadow-lg" referrerPolicy="no-referrer" />
                    </div>
                  )}
                  {videoUrl && (
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-indigo-300 uppercase">Generated Video</span>
                      <video src={videoUrl} controls className="w-full aspect-video object-contain bg-indigo-950/50 rounded-xl border-2 border-indigo-700 shadow-lg" />
                    </div>
                  )}
                </div>

                {slideshow.length > 0 && (
                  <div className="mt-8 space-y-4">
                    <span className="text-xs font-bold text-indigo-300 uppercase">Trailer Slideshow</span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {slideshow.map((frame, idx) => (
                        <img key={idx} src={frame} alt={`Slide ${idx}`} className="w-full aspect-video object-contain bg-indigo-950/50 rounded-xl border border-indigo-700 shadow-md" referrerPolicy="no-referrer" />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const UploadFeedback = ({ user }: { user: any }) => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleGetFeedback = async () => {
    if (!content) return;
    setLoading(true);
    try {
      const res = await getFeedback(content);
      setFeedback(res || '');
      // Save to history
      try {
        await fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            type: 'feedback',
            input: content,
            output: res
          })
        });
      } catch (e) {
        console.error("Failed to save feedback to history", e);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Upload & Feedback</h2>
        <p className="text-gray-500">Get professional feedback on your scripts and stories.</p>
      </header>
      <div className="space-y-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste your script or story here..."
          className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none h-64 resize-none transition-all"
        />
        <div className="flex gap-4">
          <button
            onClick={handleGetFeedback}
            disabled={loading || !content}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'Analyzing...' : <><MessageSquare size={18} /> Get AI Feedback</>}
          </button>
          {feedback && (
            <button
              onClick={handleGetFeedback}
              disabled={loading}
              className="px-6 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
              title="Regenerate Feedback"
            >
              <HistoryIcon size={18} /> Regenerate
            </button>
          )}
        </div>
      </div>
      {feedback && (
        <div className="mt-8 p-8 bg-white border border-gray-200 rounded-2xl shadow-sm">
          <h3 className="text-lg font-bold text-indigo-600 mb-4">AI Feedback:</h3>
          <div className="markdown-body prose prose-indigo prose-lg max-w-none prose-headings:font-display prose-headings:tracking-tight prose-p:leading-relaxed prose-blockquote:border-indigo-500 prose-blockquote:bg-indigo-50/50 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg">
            <Markdown>{feedback}</Markdown>
          </div>
        </div>
      )}
    </div>
  );
};

const LibraryView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('all');
  const [resources, setResources] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchLibrary = async () => {
      try {
        const res = await fetch('/api/library');
        if (res.ok) {
          const data = await res.json();
          setResources(data);
        }
      } catch (e) {
        console.error("Failed to fetch library", e);
      }
    };
    fetchLibrary();
  }, []);

  const handleSearch = async (e?: React.FormEvent, query?: string) => {
    if (e) e.preventDefault();
    const q = query || searchQuery;
    if (!q.trim()) return;
    
    setLoading(true);
    if (query) setSearchQuery(query);

    try {
      const externalResources = await searchLibraryResources(q, searchType);
      const formattedExternal = externalResources.map((res: any, idx: number) => ({
        id: `ext-${idx}-${Date.now()}`,
        ...res
      }));
      setResources(prev => [...formattedExternal, ...prev]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const trendingTags = [
    'Cinematography', 'Screenwriting', 'Color Grading', 'Directing', 'Film Score', 'AI Filmmaking', 'VFX'
  ];

  const groupedResources = resources.reduce((acc, item) => {
    const category = item.category.toLowerCase();
    let group = 'Other';
    if (category.includes('video') || category.includes('youtube')) group = 'Videos';
    else if (category.includes('blog') || category.includes('article')) group = 'Blogs';
    else if (category.includes('paper') || category.includes('research')) group = 'Research Papers';
    
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {} as Record<string, LibraryItem[]>);

  const visibleGroups = (Object.entries(groupedResources) as [string, LibraryItem[]][]).filter(([group]) => {
    if (searchType === 'all') return true;
    if (searchType === 'blogs' && group === 'Blogs') return true;
    if (searchType === 'research papers' && group === 'Research Papers') return true;
    if (searchType === 'youtube videos' && group === 'Videos') return true;
    return false;
  });

  const getCategoryIcon = (group: string) => {
    switch (group) {
      case 'Videos': return <Youtube size={20} className="text-red-500" />;
      case 'Blogs': return <BookOpen size={20} className="text-blue-500" />;
      case 'Research Papers': return <GraduationCap size={20} className="text-emerald-500" />;
      default: return <Library size={20} className="text-indigo-500" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8 film-strip spotlight">
      <div className="relative mb-16 p-12 rounded-[3rem] bg-gradient-to-br from-indigo-900 via-indigo-800 to-indigo-950 text-white overflow-hidden shadow-2xl spotlight">
        <div className="absolute top-0 right-0 p-12 opacity-10">
          <Library size={200} />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-indigo-300 mb-4 block">Film Research Library</span>
          <h2 className="text-5xl font-black italic tracking-tighter mb-6 drop-shadow-lg">Discover Cinema.</h2>
          <p className="text-indigo-100 text-lg mb-8 leading-relaxed opacity-80">
            Search research papers, blogs, tutorials & YouTube videos across the film universe to master your craft.
          </p>
          
          <form onSubmit={(e) => handleSearch(e)} className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-indigo-400 group-focus-within:text-indigo-300 transition-colors" size={24} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="cinematography, screenwriting, color grading..."
              className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl py-5 pl-14 pr-32 text-white placeholder:text-indigo-300/50 focus:ring-4 focus:ring-indigo-500/30 outline-none transition-all text-lg shadow-inner"
            />
            <button
              type="submit"
              disabled={loading || !searchQuery.trim()}
              className="absolute right-2 top-2 bottom-2 bg-white text-indigo-900 hover:bg-indigo-50 disabled:opacity-50 font-bold px-6 rounded-xl transition-all flex items-center gap-2 shadow-lg"
            >
              {loading ? '...' : 'Search'}
            </button>
          </form>

          <div className="mt-6 flex flex-wrap gap-2 items-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-300/60 mr-2">Trending:</span>
            {trendingTags.map(tag => (
              <button 
                key={tag}
                onClick={() => handleSearch(undefined, tag)}
                className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1 rounded-full transition-all text-indigo-100"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-4 mb-12 overflow-x-auto pb-2 no-scrollbar">
        {['all', 'blogs', 'research papers', 'youtube videos'].map((type) => (
          <button
            key={type}
            onClick={() => setSearchType(type)}
            className={`px-6 py-3 rounded-2xl text-sm font-bold capitalize transition-all border-2 whitespace-nowrap ${
              searchType === type 
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' 
                : 'bg-white border-gray-100 text-gray-500 hover:border-indigo-200'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="space-y-16">
        {visibleGroups.map(([group, items]) => (
          <section key={group} className="space-y-8">
            <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
              <div className="p-2 bg-gray-50 rounded-xl">
                {getCategoryIcon(group)}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 italic tracking-tight">{group}</h3>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                {items.length}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {items.map((item) => (
                <div key={item.id} className="bg-white p-8 rounded-[2rem] border border-gray-200 shadow-sm hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-50 transition-all group flex flex-col relative overflow-hidden">
                  <div className="flex justify-between items-start mb-4">
                    <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">{item.category}</div>
                    {String(item.id).startsWith('ext-') && (
                      <div className="flex items-center gap-1 text-[9px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-bold uppercase">
                        <Sparkles size={10} /> AI Search
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-tight">{item.title}</h3>
                  <p className="text-gray-500 text-sm mb-6 flex-1 line-clamp-3 leading-relaxed">{item.description}</p>
                  <div className="flex items-center justify-between mt-auto pt-6 border-t border-gray-50">
                    <a 
                      href={item.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-indigo-600 font-bold text-sm hover:gap-3 transition-all"
                    >
                      {group === 'Videos' ? 'Watch' : 'Read'} <ExternalLink size={16} />
                    </a>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(item.url);
                        alert('Link copied to clipboard!');
                      }}
                      className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                      title="Copy Link"
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      
      {resources.length === 0 && !loading && (
        <div className="text-center py-32 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
          <Library size={48} className="mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 font-medium">No resources found. Try searching for something above!</p>
        </div>
      )}
    </div>
  );
};

const downloadFile = (url: string, filename: string) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const ScrubbableVideo = ({ src }: { src: string }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startFrame, setStartFrame] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
    if (videoRef.current) {
      setStartFrame(videoRef.current.currentTime);
      videoRef.current.pause();
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !videoRef.current) return;
    const deltaX = e.clientX - startX;
    const sensitivity = 0.01; // Adjust for smoother scrubbing
    let newTime = startFrame + (deltaX * sensitivity);
    
    // Loop the video time
    const duration = videoRef.current.duration;
    if (duration && !isNaN(duration) && isFinite(duration)) {
      newTime = ((newTime % duration) + duration) % duration;
      videoRef.current.currentTime = newTime;
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div 
      className="relative cursor-ew-resize group"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <video 
        ref={videoRef}
        src={src} 
        loop 
        muted 
        playsInline
        className="w-full aspect-square object-contain bg-gray-50 rounded-2xl shadow-xl border border-gray-200" 
      />
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <div className="bg-black/50 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2">
          <RotateCw size={14} className="animate-spin-slow" /> Drag to Rotate Interactively
        </div>
      </div>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-12 h-1 bg-white/30 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-white"
            style={{ width: videoRef.current ? `${(videoRef.current.currentTime / videoRef.current.duration) * 100}%` : '0%' }}
          />
        </div>
      </div>
    </div>
  );
};

const DesignView = ({ type, user }: { type: 'costume' | 'character', user: any }) => {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conceptArt, setConceptArt] = useState<string | null>(null);
  const [designSheet, setDesignSheet] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<string>('');
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [modelSource, setModelSource] = useState<'gemini' | 'external'>('gemini');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const checkApiKey = async () => {
      try {
        if (window.aistudio) {
          const selected = await window.aistudio.hasSelectedApiKey();
          setHasApiKey(selected);
        }
      } catch (err) {
        console.error("Error checking API key in DesignView:", err);
      }
    };
    checkApiKey();
  }, []);

  const handleGenerateConcept = async () => {
    if (!description) return;
    setLoading(true);
    setError(null);
    setConceptArt(null);
    setDesignSheet(null);
    setVideoUrl(null);
    setSaved(false);
    try {
      if (modelSource === 'external') {
        const constraint = type === 'costume' 
          ? "Show ONLY the costume (e.g., on a mannequin or as a flat lay), without a character wearing it."
          : "The character should wear a modest, plain, full-body white dress (like a simple white long-sleeved bodysuit or basic full-length white tunic) that covers the entire body except for the hands, legs, and face. Do not use short dresses. Focus on the character's physical features and facial appearance.";
        const encodedPrompt = encodeURIComponent(`${description}, ${constraint}, cinematic concept art, high quality`);
        const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 10000)}`;
        setConceptArt(url);
      } else {
        const res = await generateDesign(description, type);
        if (!res) throw new Error("Failed to generate design. Please try again or switch to Pollinations.");
        setConceptArt(res);
      }
    } catch (error: any) {
      console.error(error);
      setError(error.message || "An unexpected error occurred during generation.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSheet = async () => {
    if (!description || !conceptArt) return;
    setLoading(true);
    setDesignSheet(null);
    try {
      const res = await generateFreeDesignSheet(description, type, conceptArt);
      setDesignSheet(res);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate3D = async () => {
    if (!description || !conceptArt) return;
    
    if (!hasApiKey) {
      if (window.aistudio) {
        await window.aistudio.openSelectKey();
        setHasApiKey(true);
      }
      return;
    }

    setLoading(true);
    setVideoStatus('Initializing 3D Turntable Generation...');
    setVideoUrl(null);
    
    try {
      let operation = await generateDesignVideo(description, type, conceptArt);
      
      while (!operation.done) {
        setVideoStatus('Generating 360° rotation... this may take a few minutes.');
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await getOperationStatus(operation);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        setVideoUrl(downloadLink);
      }
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || "";
      if (errorMessage.includes("Requested entity was not found") || 
          errorMessage.includes("permission") || 
          errorMessage.includes("403")) {
        setHasApiKey(false);
        alert("API Key permission error. Please ensure you have selected a valid API key from a paid Google Cloud project.");
        if (window.aistudio) {
          await window.aistudio.openSelectKey();
          setHasApiKey(true);
        }
      } else {
        alert(`Error: ${errorMessage}`);
      }
      setVideoStatus('Error generating 3D view.');
    } finally {
      setLoading(false);
      setVideoStatus('');
    }
  };

  const handleSave = async () => {
    if (!conceptArt) return;
    try {
      const res = await fetch('/api/designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          type,
          description,
          conceptArt,
          designSheet,
          videoUrl
        })
      });

      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        throw new Error('Failed to save design to server');
      }
    } catch (err) {
      console.error("Error saving design:", err);
      alert("Failed to save design. The server might be unreachable or the payload too large.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8 film-strip spotlight">
      <header className="mb-12">
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-none">
            {type === 'costume' ? <Shirt size={28} /> : <UserCircle size={28} />}
          </div>
          <h2 className="text-4xl font-black italic tracking-tighter text-gray-900 dark:text-white drop-shadow-sm">
            {type === 'costume' ? 'Costume Studio' : 'Character Studio'}
          </h2>
        </div>
        <p className="text-gray-500 dark:text-gray-400 font-medium mt-1 uppercase tracking-widest text-xs max-w-2xl">
          {type === 'costume' 
            ? 'Create consistent costume designs. Start with concept art, then expand to 3D sheets and cinematic rotations.' 
            : 'Design consistent characters with full-body white dress. Generate concept art, 3D sheets, and 360° views.'}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="cine-card p-8 space-y-6">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">1. Design Parameters</label>
              <div className="flex bg-gray-100 p-1 rounded-xl mb-4">
                <button
                  onClick={() => setModelSource('gemini')}
                  className={`flex-1 px-3 py-2 text-xs font-bold rounded-lg transition-all ${modelSource === 'gemini' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Gemini Pro
                </button>
                <button
                  onClick={() => setModelSource('external')}
                  className={`flex-1 px-3 py-2 text-xs font-bold rounded-lg transition-all ${modelSource === 'external' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Pollinations
                </button>
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={`Describe the ${type} in detail...`}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none h-40 resize-none transition-all text-sm"
              />
            </div>

            <button
              onClick={handleGenerateConcept}
              disabled={loading || !description}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
            >
              {loading && !videoStatus && !designSheet ? 'Generating Art...' : <><Sparkles size={18} /> Generate Concept Art</>}
            </button>

            {conceptArt && (
              <div className="pt-6 border-t border-gray-100 space-y-4">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">2. Angle Sheet & 3D</label>
                <p className="text-[10px] text-gray-400 italic">Generate a professional multi-angle sheet based on your concept art.</p>
                
                <button
                  onClick={handleGenerateSheet}
                  disabled={loading || !conceptArt}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {loading && !videoStatus && designSheet === null ? 'Generating Sheet...' : <><Layout size={18} /> Generate Angle Sheet</>}
                </button>

                <button
                  onClick={handleGenerate3D}
                  disabled={loading || !conceptArt}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {loading && videoStatus ? 'Processing Video...' : <><RotateCw size={18} /> AI 360° Rotation</>}
                </button>
              </div>
            )}

            {(conceptArt || designSheet || videoUrl) && (
              <div className="pt-6 border-t border-gray-100">
                <button
                  onClick={handleSave}
                  className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-sm ${saved ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                  {saved ? <><Check size={18} /> Project Saved</> : <><Bookmark size={18} /> Save Project</>}
                </button>
              </div>
            )}
          </div>
          
          {videoStatus && (
            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
              <p className="text-xs text-indigo-600 font-medium animate-pulse text-center">{videoStatus}</p>
            </div>
          )}
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-8 space-y-8">
          {error && (
            <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm flex items-center gap-3">
              <X size={20} className="flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {loading && !conceptArt && (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-gray-50 rounded-3xl border border-gray-200">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-sm font-medium text-gray-500">Generating your {type} design...</p>
              <p className="text-xs text-gray-400 mt-2">This may take up to 30 seconds</p>
            </div>
          )}

          {!conceptArt && !loading && !error && (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 text-gray-400">
              <ImageIcon size={48} className="mb-4 opacity-20" />
              <p className="text-sm font-medium">Your design will appear here</p>
            </div>
          )}

          {conceptArt && (
            <div className="space-y-8">
              {/* Main Concept Art */}
              <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-sm group relative">
                <div className="flex items-center justify-between mb-4 px-2">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Primary Concept Art</span>
                  <button 
                    onClick={() => downloadFile(conceptArt, `${type}-concept.png`)}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    title="Download Art"
                  >
                    <Download size={18} />
                  </button>
                </div>
                <img src={conceptArt} alt="Concept Art" className="w-full rounded-2xl shadow-inner object-contain bg-gray-50" referrerPolicy="no-referrer" />
              </div>

              {/* Secondary Assets */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* 3D Sheet */}
                <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-sm min-h-[300px] flex flex-col">
                  <div className="flex items-center justify-between mb-4 px-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">3D Angle Sheet</span>
                    {designSheet && (
                      <button 
                        onClick={() => downloadFile(designSheet, `${type}-sheet.png`)}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                        title="Download Sheet"
                      >
                        <Download size={18} />
                      </button>
                    )}
                  </div>
                  {designSheet ? (
                    <img src={designSheet} alt="Design Sheet" className="w-full rounded-xl flex-1 object-contain bg-gray-50" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-300">
                      <Layout size={32} className="mb-2 opacity-20" />
                      <p className="text-[10px] uppercase font-bold">Sheet Not Generated</p>
                    </div>
                  )}
                </div>

                {/* 3D Rotation */}
                <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-sm min-h-[300px] flex flex-col">
                  <div className="flex items-center justify-between mb-4 px-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Interactive 360° Rotation</span>
                    <div className="flex gap-2">
                      {videoUrl && (
                        <>
                          <button 
                            onClick={() => downloadFile(videoUrl, `${type}-rotation.mp4`)}
                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                            title="Download Video"
                          >
                            <Download size={18} />
                          </button>
                          <button 
                            onClick={handleSave}
                            className={`p-2 rounded-lg transition-all ${saved ? 'text-pink-600 bg-pink-50' : 'text-gray-400 hover:text-pink-500 hover:bg-pink-50'}`}
                            title="Like & Save Project"
                          >
                            <Star size={18} fill={saved ? 'currentColor' : 'none'} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {videoUrl ? (
                    <ScrubbableVideo src={videoUrl} />
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-300">
                      <RotateCw size={32} className="mb-2 opacity-20" />
                      <p className="text-[10px] uppercase font-bold">Rotation Not Generated</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SavedDesignsView = ({ user }: { user: any }) => {
  const [savedDesigns, setSavedDesigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDesigns = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/designs?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setSavedDesigns(data);
      }
    } catch (err) {
      console.error("Error loading saved designs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) fetchDesigns();
  }, [user?.id]);

  const removeDesign = async (id: number) => {
    try {
      const res = await fetch(`/api/designs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setSavedDesigns(prev => prev.filter(d => d.id !== id));
      }
    } catch (err) {
      console.error("Error deleting design:", err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8 film-strip spotlight">
      <header className="mb-12">
        <h2 className="text-4xl font-black italic tracking-tighter text-gray-900 dark:text-white drop-shadow-sm">Design Library</h2>
        <p className="text-gray-500 dark:text-gray-400 font-medium mt-1 uppercase tracking-widest text-xs">Your collection of consistent character and costume projects</p>
      </header>
      
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading your library...</p>
        </div>
      ) : savedDesigns.length === 0 ? (
        <div className="text-center py-20 cine-card border-2 border-dashed border-gray-200">
          <p className="text-gray-500">No saved designs yet. Start creating and save your favorite projects!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-12">
          {savedDesigns.map((project) => (
            <div key={project.id} className="cine-card group relative p-8">
              <div className="flex flex-col md:flex-row gap-12">
                {/* Info & Concept */}
                <div className="md:w-1/3 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${project.type === 'costume' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {project.type} Project
                    </span>
                    <button 
                      onClick={() => removeDesign(project.id)}
                      className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 line-clamp-2 italic">"{project.description}"</h3>
                  <div className="text-xs text-gray-400 mb-4">{new Date(project.created_at).toLocaleDateString()}</div>
                  
                  <div className="flex gap-2 mb-4">
                    <button 
                      onClick={() => {
                        downloadFile(project.conceptArt, `${project.type}-concept.png`);
                        if (project.designSheet) downloadFile(project.designSheet, `${project.type}-sheet.png`);
                        if (project.videoUrl) downloadFile(project.videoUrl, `${project.type}-rotation.mp4`);
                      }}
                      className="flex-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-bold py-2 rounded-lg text-xs flex items-center justify-center gap-2 transition-all"
                    >
                      <Download size={14} /> Download All Assets
                    </button>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-inner">
                    <img src={project.conceptArt} alt="Concept" className="w-full aspect-square object-contain bg-gray-50" referrerPolicy="no-referrer" />
                    <button 
                      onClick={() => downloadFile(project.conceptArt, `${project.type}-concept.png`)}
                      className="absolute bottom-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-lg text-gray-600 hover:text-indigo-600 shadow-md transition-all"
                    >
                      <Download size={16} />
                    </button>
                  </div>
                </div>

                {/* Advanced Assets */}
                <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {project.designSheet ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">3D Sheet</span>
                        <button onClick={() => downloadFile(project.designSheet, `${project.type}-sheet.png`)} className="text-gray-400 hover:text-indigo-600"><Download size={14} /></button>
                      </div>
                      <img src={project.designSheet} alt="Sheet" className="w-full aspect-video object-contain bg-gray-50 rounded-xl border border-gray-100 shadow-sm" referrerPolicy="no-referrer" />
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-xl border border-dashed border-gray-200 flex items-center justify-center text-gray-300 aspect-video">
                      <span className="text-[10px] font-bold uppercase">No Sheet</span>
                    </div>
                  )}

                  {project.videoUrl ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">3D Rotation</span>
                        <button onClick={() => downloadFile(project.videoUrl, `${project.type}-rotation.mp4`)} className="text-gray-400 hover:text-indigo-600"><Download size={14} /></button>
                      </div>
                      <video src={project.videoUrl} autoPlay loop muted className="w-full aspect-video object-contain bg-gray-50 rounded-xl border border-gray-100 shadow-sm" />
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-xl border border-dashed border-gray-200 flex items-center justify-center text-gray-300 aspect-video">
                      <span className="text-[10px] font-bold uppercase">No Rotation</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const HistoryView = ({ user }: { user: any }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`/api/history?userId=${user.id}`);
        if (res.ok) {
          const data = await res.json();
          setHistory(data);
        }
      } catch (e) {
        console.error("Failed to fetch history in HistoryView", e);
      }
    };
    if (user?.id) fetchHistory();
  }, [user?.id]);

  const deleteItem = async (id: number) => {
    try {
      const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setHistory(prev => prev.filter(item => item.id !== id));
      }
    } catch (e) {
      console.error("Failed to delete history item", e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 film-strip spotlight">
      <header className="mb-12">
        <h2 className="text-4xl font-black italic tracking-tighter text-gray-900 dark:text-white drop-shadow-sm">Your History</h2>
        <p className="text-gray-500 dark:text-gray-400 font-medium mt-1 uppercase tracking-widest text-xs">Review and manage your past creations</p>
      </header>
      <div className="space-y-6">
        {history.map((item) => (
          <div key={item.id} className="cine-card p-8 group">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  {item.type === 'story' ? <PenTool size={18} /> : <Film size={18} />}
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 capitalize">{item.type}</div>
                  <div className="text-xs text-gray-400">{new Date(item.created_at).toLocaleDateString()}</div>
                </div>
              </div>
              <button 
                onClick={() => deleteItem(item.id)}
                className="p-2 text-gray-300 hover:text-red-500 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div className="text-sm text-gray-600 line-clamp-3">{item.output}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MeetingsView = () => {
  return (
    <div className="max-w-4xl mx-auto p-8">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Meetings & Collaboration</h2>
        <p className="text-gray-500">Connect with other filmmakers and discuss your projects.</p>
      </header>
      <div className="bg-white p-12 rounded-2xl border border-gray-200 shadow-sm text-center">
        <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <MessageSquare size={32} />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">No active meetings</h3>
        <p className="text-gray-500 mb-8">Start a new meeting to collaborate with your team in real-time.</p>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-all">
          Start New Meeting
        </button>
      </div>
    </div>
  );
};

const ProfileView = ({ user, onUpdateUser, onLogout, onToggleTheme }: { user: any, onUpdateUser: (data: any) => void, onLogout: () => void, onToggleTheme: () => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [role, setRole] = useState(user?.role || '');
  const [themeColor, setThemeColor] = useState(user?.theme_color || 'indigo');
  const [avatar, setAvatar] = useState(user?.avatar || 'User');
  const [notifications, setNotifications] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showUpgradeSuccess, setShowUpgradeSuccess] = useState(false);

  const roles = ['Student', 'Film Maker', 'Influencer', 'Entertainment Coordinator', 'Other'];
  const avatars = ['User', 'Ghost', 'Zap', 'Smile', 'Star', 'Heart', 'Camera', 'Film'];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`/api/profile/${user.id}`);
        const data = await res.json();
        setStats(data);
        if (data.avatar) setAvatar(data.avatar);
      } catch (e) {
        console.error(e);
      }
    };
    if (user?.id) fetchStats();
  }, [user?.id]);

  const handleUpdate = async (updatedFields?: any) => {
    const payload = { 
      username: updatedFields?.username ?? username, 
      role: updatedFields?.role ?? role, 
      theme: updatedFields?.theme ?? user?.theme, 
      theme_color: updatedFields?.theme_color ?? themeColor,
      avatar: updatedFields?.avatar ?? avatar 
    };
    
    setLoading(true);
    try {
      const res = await fetch(`/api/profile/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onUpdateUser({ ...user, ...payload });
        setIsEditing(false);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="max-w-4xl mx-auto p-8 film-strip spotlight">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black italic tracking-tighter text-gray-900 dark:text-white drop-shadow-sm">Profile & Settings</h2>
          <p className="text-gray-500 dark:text-gray-400 font-medium mt-1 uppercase tracking-widest text-xs">Manage your cinematic identity</p>
        </div>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2 rounded-xl transition-all shadow-lg shadow-indigo-200"
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Card */}
          <div className="cine-card p-8">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-24 h-24 bg-indigo-600 rounded-3xl flex items-center justify-center text-white font-black text-4xl shadow-xl shadow-indigo-100 dark:shadow-none overflow-hidden">
                {avatar === 'User' && <User size={48} />}
                {avatar === 'Ghost' && <Ghost size={48} />}
                {avatar === 'Zap' && <Zap size={48} />}
                {avatar === 'Smile' && <Smile size={48} />}
                {avatar === 'Star' && <Star size={48} />}
                {avatar === 'Heart' && <Heart size={48} />}
                {avatar === 'Camera' && <Camera size={48} />}
                {avatar === 'Film' && <Film size={48} />}
                {!avatars.includes(avatar) && (user?.username?.[0] || 'U')}
              </div>
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Choose Avatar</label>
                      <div className="flex flex-wrap gap-2">
                        {avatars.map(a => (
                          <button
                            key={a}
                            onClick={() => setAvatar(a)}
                            className={`p-2 rounded-lg border-2 transition-all ${avatar === a ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-gray-100 dark:border-gray-800 text-gray-400 hover:border-indigo-200'}`}
                          >
                            {a === 'User' && <User size={20} />}
                            {a === 'Ghost' && <Ghost size={20} />}
                            {a === 'Zap' && <Zap size={20} />}
                            {a === 'Smile' && <Smile size={20} />}
                            {a === 'Star' && <Star size={20} />}
                            {a === 'Heart' && <Heart size={20} />}
                            {a === 'Camera' && <Camera size={20} />}
                            {a === 'Film' && <Film size={20} />}
                          </button>
                        ))}
                      </div>
                    </div>
                    <input 
                      type="text" 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
                      placeholder="Username"
                    />
                    <select 
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
                    >
                      {roles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <button 
                      onClick={handleUpdate}
                      disabled={loading}
                      className="w-full bg-indigo-600 text-white font-bold py-2 rounded-xl"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white">{user?.username}</h3>
                    <p className="text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider text-sm">{user?.role}</p>
                    <p className="text-gray-400 text-xs mt-1">{user?.email}</p>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-2 text-gray-400 dark:text-gray-500">
                  <Clock size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">History Count</span>
                </div>
                <div className="text-3xl font-black text-gray-900 dark:text-white">{stats?.historyCount || 0}</div>
              </div>
              <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-2 text-gray-400 dark:text-gray-500">
                  <Activity size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Daily Visits</span>
                </div>
                <div className="text-3xl font-black text-gray-900 dark:text-white">{stats?.dailyVisits || 0}</div>
              </div>
            </div>
          </div>

          {/* Settings Card */}
          <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
            <h4 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
              <Settings size={16} /> App Settings
            </h4>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">Theme Color</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Choose your favorite accent color</div>
                </div>
                <div className="flex gap-2">
                  {['indigo', 'orange', 'pink', 'black', 'purple'].map(c => (
                    <button
                      key={c}
                      onClick={() => {
                        setThemeColor(c);
                        handleUpdate({ theme_color: c });
                        document.documentElement.dataset.themeColor = c;
                      }}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${themeColor === c ? 'border-gray-900 dark:border-white scale-110' : 'border-transparent opacity-60 hover:opacity-100'}`}
                      style={{ backgroundColor: c === 'indigo' ? '#4f46e5' : c === 'orange' ? '#ea580c' : c === 'pink' ? '#db2777' : c === 'black' ? '#1f2937' : '#9333ea' }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">Appearance</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Switch between light and dark mode</div>
                </div>
                <button 
                  onClick={onToggleTheme}
                  className="p-3 bg-gray-100 dark:bg-gray-800 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all"
                >
                  {user?.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">Notifications</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Manage email alerts and updates</div>
                </div>
                <button 
                  onClick={() => setNotifications(!notifications)}
                  className={`w-12 h-6 rounded-full transition-all relative ${notifications ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notifications ? 'left-7' : 'left-1'}`}></div>
                </button>
              </div>
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <button 
                  onClick={onLogout}
                  className="flex items-center gap-2 text-red-500 font-bold hover:text-red-600 transition-all text-sm"
                >
                  <LogOut size={16} /> Sign Out of CinePilot
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-indigo-600 p-8 rounded-3xl text-white shadow-xl shadow-indigo-100 dark:shadow-none relative overflow-hidden">
            {showUpgradeSuccess && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-indigo-700 flex flex-col items-center justify-center p-6 text-center z-20"
              >
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-4">
                  <Check size={24} className="text-white" />
                </div>
                <h5 className="font-black text-lg italic">Upgrade Successful!</h5>
                <p className="text-xs text-indigo-100 mt-2">Welcome to the Pro tier. Your features are now unlocked.</p>
                <button onClick={() => setShowUpgradeSuccess(false)} className="mt-4 text-xs font-bold underline">Dismiss</button>
              </motion.div>
            )}
            <TrendingUp size={32} className="mb-4 opacity-50" />
            <h4 className="text-xl font-black mb-2 italic">CinePilot Pro</h4>
            <p className="text-indigo-100 text-sm mb-6">Unlock advanced storyboard analytics and unlimited video generation.</p>
            <button 
              onClick={() => setShowUpgradeSuccess(true)}
              className="w-full bg-white text-indigo-600 font-black py-3 rounded-xl hover:bg-indigo-50 transition-all"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('storywriting');
  const [user, setUser] = useState<any>(null);
  const [showLoading, setShowLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [allPosts, setAllPosts] = useState<any[]>([]);

  const fetchAllPosts = async (offset = 0, sort = 'latest') => {
    if (!user?.id) return;
    try {
      const res = await fetch(`/api/posts?userId=${user.id}&offset=${offset}&sort=${sort}`);
      if (res.ok) {
        const data = await res.json();
        if (offset === 0) {
          setAllPosts(data);
        } else {
          setAllPosts(prev => [...prev, ...data]);
        }
      }
    } catch (e) {
      console.error("Failed to fetch posts:", e);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchAllPosts();
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    if (user?.theme_color) {
      document.documentElement.dataset.themeColor = user.theme_color;
    }
  }, [user?.theme, user?.theme_color]);

  const handleLogin = (userData: any) => {
    setUser(userData);
    localStorage.setItem('cinepilot_user', JSON.stringify(userData));
    setShowLoading(true);
  };

  useEffect(() => {
    const syncUser = async () => {
      if (user?.id) {
        try {
          const res = await fetch(`/api/profile/${user.id}`);
          if (res.ok) {
            const data = await res.json();
            // Merge server data with local user state
            const updatedUser = { ...user, ...data };
            setUser(updatedUser);
            localStorage.setItem('cinepilot_user', JSON.stringify(updatedUser));
          }
        } catch (e) {
          console.error("Failed to sync user from server", e);
        }
      }
    };
    syncUser();
  }, []);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('cinepilot_user');
    setIsReady(false);
    document.documentElement.classList.remove('dark');
  };

  const handleUpdateUser = (userData: any) => {
    setUser(userData);
    localStorage.setItem('cinepilot_user', JSON.stringify(userData));
  };

  const toggleTheme = () => {
    const newTheme = user?.theme === 'dark' ? 'light' : 'dark';
    const updatedUser = { ...user, theme: newTheme };
    handleUpdateUser(updatedUser);
    
    // Also update on server if possible
    if (user?.id) {
      fetch(`/api/profile/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: newTheme })
      }).catch(err => console.error("Failed to sync theme to server:", err));
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <HomeView user={user} mode="feed" allPosts={allPosts} setAllPosts={setAllPosts} refreshPosts={fetchAllPosts} />;
      case 'my-posts': return <HomeView user={user} mode="my-posts" allPosts={allPosts} setAllPosts={setAllPosts} refreshPosts={fetchAllPosts} />;
      case 'storywriting': return <StoryWriting user={user} />;
      case 'filmstudio': return <FilmStudio user={user} />;
      case 'trailermaker': return <TrailerMaker user={user} />;
      case 'library': return <LibraryView />;
      case 'costume': return <DesignView type="costume" user={user} />;
      case 'character': return <DesignView type="character" user={user} />;
      case 'saved-designs': return <SavedDesignsView user={user} />;
      case 'history': return <HistoryView user={user} />;
      case 'profile': return <ProfileView user={user} onUpdateUser={handleUpdateUser} onLogout={handleLogout} onToggleTheme={toggleTheme} />;
      default: return <StoryWriting user={user} />;
    }
  };

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  if (showLoading && !isReady) {
    return <ClapperLoading onComplete={() => setIsReady(true)} />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 font-sans transition-colors film-grain vignette scanlines">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={handleLogout} onToggleTheme={toggleTheme} />
      <main className="flex-1 overflow-y-auto spotlight relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-600/5 to-transparent pointer-events-none"></div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
