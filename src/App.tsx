import React, { useState, useEffect } from 'react';
import { 
  Code2, 
  Database, 
  Layout, 
  ShieldCheck, 
  Zap, 
  Brain, 
  Target, 
  TrendingUp,
  Github,
  Linkedin,
  Mail,
  ExternalLink,
  ChevronRight,
  Monitor,
  Server,
  Lock,
  Cpu,
  Plus,
  Trash2,
  LogOut,
  Settings,
  Save,
  X,
  Edit3,
  User,
  Layers,
  Briefcase,
  Moon,
  Sun,
  MessageSquare,
  BarChart3,
  Send,
  Filter,
  CheckCircle2,
  BookOpen,
  History,
  Calendar,
  ArrowUpRight,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const Section = ({ children, className = "", id }: { children: React.ReactNode, className?: string, id?: string, key?: React.Key }) => (
  <section id={id} className={cn("py-24 px-6 md:px-12 lg:px-24", className)}>
    {children}
  </section>
);

const Card = ({ children, className = "" }: { children: React.ReactNode, className?: string, key?: React.Key }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className={cn("bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300", className)}
  >
    {children}
  </motion.div>
);

const Badge = ({ children }: { children: React.ReactNode, key?: React.Key }) => (
  <span className="px-4 py-1.5 bg-blue-50 text-blue-600 text-xs font-bold rounded-full border border-blue-100 uppercase tracking-widest">
    {children}
  </span>
);

type Project = {
  id: number;
  title: string;
  description: string;
  tags: string[];
  image?: string;
};

type Testimonial = {
  name: string;
  role: string;
  content: string;
};

type Announcement = {
  date: string;
  title: string;
  content: string;
};

type Skill = {
  category: string;
  items: string[];
};

type Service = {
  title: string;
  description: string;
};

type Profile = {
  name: string;
  role: string;
  bio: string;
  email: string;
  avatar?: string;
};

type Experience = {
  id: number;
  company: string;
  role: string;
  period: string;
  description: string;
};

type BlogPost = {
  id: number;
  title: string;
  excerpt: string;
  date: string;
  image?: string;
};

type PortfolioData = {
  profile: Profile;
  skills: Skill[];
  services: Service[];
  projects: Project[];
  testimonials: Testimonial[];
  announcements: Announcement[];
  experience: Experience[];
  blog: BlogPost[];
};

type Message = {
  id: number;
  name: string;
  email: string;
  message: string;
  date: string;
};

type Analytics = {
  views: number;
  dailyViews: Record<string, number>;
  projectClicks: Record<string, number>;
};

export default function App() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeFilter, setActiveFilter] = useState('All');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 500);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  
  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  // Admin Data
  const [messages, setMessages] = useState<Message[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  
  // Edit State
  const [editData, setEditData] = useState<PortfolioData | null>(null);

  useEffect(() => {
    fetchPortfolio();
    checkAuth();
    trackView();
    
    // Check saved theme or system theme
    const savedTheme = localStorage.getItem('portfolio-theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  const fetchPortfolio = async () => {
    try {
      const res = await fetch('/api/portfolio');
      const json = await res.json();
      setData(json);
      setEditData(json);
    } catch (err) {
      console.error("Failed to fetch portfolio", err);
    }
  };

  const trackView = async () => {
    try {
      await fetch('/api/analytics/view', { method: 'POST' });
    } catch (err) {}
  };

  const fetchAdminData = async () => {
    try {
      const [msgRes, anaRes] = await Promise.all([
        fetch('/api/messages'),
        fetch('/api/analytics')
      ]);
      if (msgRes.ok) setMessages(await msgRes.json());
      if (anaRes.ok) setAnalytics(await anaRes.json());
    } catch (err) {}
  };

  useEffect(() => {
    if (showDashboard) fetchAdminData();
  }, [showDashboard]);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/me');
      if (res.ok) setIsAdmin(true);
    } catch (err) {
      setIsAdmin(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        setIsAdmin(true);
        setShowAdminLogin(false);
        setUsername('');
        setPassword('');
      } else {
        setLoginError('Invalid credentials');
      }
    } catch (err) {
      setLoginError('Login failed');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    setIsAdmin(false);
    setIsEditing(false);
    setShowDashboard(false);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      if (res.ok) {
        setContactStatus('success');
        setContactForm({ name: '', email: '', message: '' });
        setTimeout(() => setContactStatus('idle'), 3000);
      } else {
        setContactStatus('error');
      }
    } catch (err) {
      setContactStatus('error');
    }
  };

  const deleteMessage = async (id: number) => {
    try {
      const res = await fetch(`/api/messages/${id}`, { method: 'DELETE' });
      if (res.ok) setMessages(prev => prev.filter(m => m.id !== id));
    } catch (err) {}
  };

  const trackProjectClick = async (project: Project) => {
    try {
      setSelectedProject(project);
      await fetch(`/api/analytics/click/${project.id}`, { method: 'POST' });
    } catch (err) {}
  };

  const savePortfolio = async () => {
    if (!editData) return;
    try {
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData)
      });
      if (res.ok) {
        setData(editData);
        setIsEditing(false);
      }
    } catch (err) {
      console.error("Failed to save portfolio");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const { imageUrl } = await res.json();
        callback(imageUrl);
      }
    } catch (err) {
      console.error("Upload failed", err);
    }
  };

  if (!data) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-12">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="flex gap-12 items-start">
          <div className="w-64 h-64 bg-slate-200 dark:bg-slate-800 rounded-[3rem] animate-pulse"></div>
          <div className="flex-1 space-y-6">
            <div className="w-32 h-8 bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse"></div>
            <div className="w-full h-24 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse"></div>
            <div className="w-2/3 h-12 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse"></div>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-[2.5rem] animate-pulse"></div>
          ))}
        </div>
      </div>
    </div>
  );

  const allTags = ['All', ...Array.from(new Set(data.projects.flatMap(p => p.tags)))];
  const filteredProjects = (isEditing ? editData?.projects : data.projects)?.filter(p => 
    (activeFilter === 'All' || p.tags.includes(activeFilter)) &&
    (p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-100 selection:text-blue-900 transition-colors duration-300">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <motion.span 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-black text-2xl tracking-tighter text-slate-900 dark:text-white"
          >
            {data.profile.name.split(' ')[0].toUpperCase()}<span className="text-blue-600">.</span>
          </motion.span>
          
            <div className="hidden md:flex gap-10 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              <a href="#profile" className="hover:text-blue-600 transition-colors">Profile</a>
              <a href="#experience" className="hover:text-blue-600 transition-colors">Experience</a>
              <a href="#projects" className="hover:text-blue-600 transition-colors">Projects</a>
              <a href="#blog" className="hover:text-blue-600 transition-colors">Blog</a>
              <a href="#contact" className="hover:text-blue-600 transition-colors">Contact</a>
            </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-all"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {isAdmin ? (
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowDashboard(true)}
                  className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-all"
                >
                  <BarChart3 className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all",
                    isEditing ? "bg-amber-100 text-amber-700" : "bg-blue-50 dark:bg-blue-900/30 text-blue-600 hover:bg-blue-100"
                  )}
                >
                  {isEditing ? <><X className="w-3.5 h-3.5" /> Cancel</> : <><Edit3 className="w-3.5 h-3.5" /> Edit Mode</>}
                </button>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setShowAdminLogin(true)}
                className="p-2 text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}
            <a 
              href="#contact"
              className="bg-slate-900 dark:bg-blue-600 text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blue-600 dark:hover:bg-blue-700 hover:scale-105 transition-all shadow-lg shadow-slate-900/10"
            >
              Hire Me
            </a>
          </div>
        </div>
      </nav>

      {/* Admin Login Modal */}
      <AnimatePresence>
        {showAdminLogin && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[2rem] p-10 w-full max-w-md shadow-2xl border border-slate-100"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-3xl font-black tracking-tight">Admin</h2>
                  <p className="text-slate-400 text-sm">Access your control panel</p>
                </div>
                <button onClick={() => setShowAdminLogin(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Username</label>
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                    required
                  />
                </div>
                {loginError && <p className="text-red-500 text-xs font-bold text-center">{loginError}</p>}
                <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/10 mt-4">
                  Sign In
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <Section id="profile" className="pt-48 pb-32 bg-white dark:bg-slate-900 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-50/50 dark:from-blue-900/10 to-transparent -z-10"></div>
        <div className="max-w-5xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col md:flex-row gap-12 items-center md:items-start"
          >
            <div className="w-48 h-48 md:w-64 md:h-64 rounded-[3rem] overflow-hidden shadow-2xl relative group border-4 border-white dark:border-slate-800">
              <img 
                src={(isEditing ? editData?.profile.avatar : data.profile.avatar) || "https://picsum.photos/seed/natnael/400/400"} 
                alt={data.profile.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              {isEditing && (
                <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <Plus className="w-8 h-8 text-white" />
                  <input 
                    type="file" 
                    className="hidden" 
                    onChange={e => handleImageUpload(e, (url) => setEditData(prev => prev ? {...prev, profile: {...prev.profile, avatar: url}} : null))}
                  />
                </label>
              )}
            </div>
            <div className="flex-1 text-center md:text-left">
              <Badge>{isEditing ? (
                <input 
                  value={editData?.profile.role}
                  onChange={e => setEditData(prev => prev ? {...prev, profile: {...prev.profile, role: e.target.value}} : null)}
                  className="bg-transparent border-none outline-none focus:ring-0 w-full text-center md:text-left"
                />
              ) : data.profile.role}</Badge>
              <div className="flex items-center gap-2 mt-4 justify-center md:justify-start">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-green-600 dark:text-green-400">Available for new projects</span>
              </div>
              <h1 className="mt-8 text-6xl md:text-8xl font-black tracking-tighter text-slate-900 dark:text-white leading-[0.9]">
                {isEditing ? (
                  <input 
                    value={editData?.profile.name}
                    onChange={e => setEditData(prev => prev ? {...prev, profile: {...prev.profile, name: e.target.value}} : null)}
                    className="bg-transparent border-b-2 border-blue-200 dark:border-blue-900 outline-none focus:border-blue-600 w-full"
                  />
                ) : data.profile.name}
              </h1>
              <div className="mt-12 grid md:grid-cols-2 gap-12 items-end">
                <p className="text-xl md:text-2xl text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {isEditing ? (
                    <textarea 
                      value={editData?.profile.bio}
                      onChange={e => setEditData(prev => prev ? {...prev, profile: {...prev.profile, bio: e.target.value}} : null)}
                      className="bg-transparent border-b-2 border-blue-200 dark:border-blue-900 outline-none focus:border-blue-600 w-full h-32"
                    />
                  ) : data.profile.bio}
                </p>
                <div className="flex flex-col gap-8 items-center md:items-end">
                  <div className="flex gap-6">
                    <div className="text-right">
                      <p className="text-3xl font-black text-slate-900 dark:text-white">5+</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Years Exp.</p>
                    </div>
                    <div className="w-px h-10 bg-slate-200 dark:bg-slate-800"></div>
                    <div className="text-right">
                      <p className="text-3xl font-black text-slate-900 dark:text-white">50+</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Projects</p>
                    </div>
                    <div className="w-px h-10 bg-slate-200 dark:bg-slate-800"></div>
                    <div className="text-right">
                      <p className="text-3xl font-black text-slate-900 dark:text-white">100%</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Success</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900 dark:bg-slate-800 flex items-center justify-center text-white hover:bg-blue-600 transition-colors cursor-pointer">
                      <Github className="w-6 h-6" />
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-white hover:bg-blue-600 hover:text-white transition-all cursor-pointer">
                      <Linkedin className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </Section>

      {/* Experience Section */}
      <Section id="experience" className="bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div>
              <Badge>Journey</Badge>
              <h2 className="mt-4 text-5xl font-black tracking-tight">Experience</h2>
            </div>
            {isEditing && (
              <button 
                onClick={() => setEditData(prev => prev ? {...prev, experience: [...(prev.experience || []), {id: Date.now(), company: 'New Company', role: 'Role', period: 'Period', description: 'Description'}]} : null)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all"
              >
                <Plus className="w-4 h-4" /> Add Experience
              </button>
            )}
          </div>
          <div className="space-y-12">
            {(isEditing ? editData?.experience : data.experience)?.map((exp, i) => (
              <motion.div 
                key={exp.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative pl-12 border-l-2 border-slate-200 dark:border-slate-800 group"
              >
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-600 group-hover:scale-150 transition-transform shadow-lg shadow-blue-500/50"></div>
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                  <div>
                    {isEditing ? (
                      <div className="space-y-2">
                        <input 
                          value={exp.role}
                          onChange={e => {
                            const newExp = [...(editData?.experience || [])];
                            const idx = newExp.findIndex(x => x.id === exp.id);
                            newExp[idx].role = e.target.value;
                            setEditData(prev => prev ? {...prev, experience: newExp} : null);
                          }}
                          className="bg-transparent text-2xl font-black outline-none border-b border-blue-200"
                        />
                        <input 
                          value={exp.company}
                          onChange={e => {
                            const newExp = [...(editData?.experience || [])];
                            const idx = newExp.findIndex(x => x.id === exp.id);
                            newExp[idx].company = e.target.value;
                            setEditData(prev => prev ? {...prev, experience: newExp} : null);
                          }}
                          className="bg-transparent text-blue-600 font-bold block outline-none border-b border-blue-200"
                        />
                      </div>
                    ) : (
                      <>
                        <h3 className="text-2xl font-black">{exp.role}</h3>
                        <p className="text-blue-600 font-bold">{exp.company}</p>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-slate-400 font-black text-xs uppercase tracking-widest">
                    <Calendar className="w-4 h-4" />
                    {isEditing ? (
                      <input 
                        value={exp.period}
                        onChange={e => {
                          const newExp = [...(editData?.experience || [])];
                          const idx = newExp.findIndex(x => x.id === exp.id);
                          newExp[idx].period = e.target.value;
                          setEditData(prev => prev ? {...prev, experience: newExp} : null);
                        }}
                        className="bg-transparent outline-none border-b border-blue-200"
                      />
                    ) : exp.period}
                  </div>
                </div>
                {isEditing ? (
                  <textarea 
                    value={exp.description}
                    onChange={e => {
                      const newExp = [...(editData?.experience || [])];
                      const idx = newExp.findIndex(x => x.id === exp.id);
                      newExp[idx].description = e.target.value;
                      setEditData(prev => prev ? {...prev, experience: newExp} : null);
                    }}
                    className="w-full bg-slate-100 dark:bg-slate-800 p-4 rounded-2xl text-slate-500 h-24"
                  />
                ) : (
                  <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">{exp.description}</p>
                )}
                {isEditing && (
                  <button 
                    onClick={() => setEditData(prev => prev ? {...prev, experience: prev.experience.filter(x => x.id !== exp.id)} : null)}
                    className="absolute top-0 right-0 p-2 text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Services Section */}
      <Section id="services" className="bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div>
              <Badge>Expertise</Badge>
              <h2 className="mt-4 text-5xl font-black tracking-tight">What I Offer</h2>
            </div>
            {isEditing && (
              <button 
                onClick={() => setEditData(prev => prev ? {...prev, services: [...prev.services, {title: 'New Service', description: 'Description here'}]} : null)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all"
              >
                <Plus className="w-4 h-4" /> Add Service
              </button>
            )}
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {(isEditing ? editData?.services : data.services)?.map((service, i) => (
              <Card key={i} className="group">
                {isEditing && (
                  <button 
                    onClick={() => setEditData(prev => prev ? {...prev, services: prev.services.filter((_, idx) => idx !== i)} : null)}
                    className="absolute top-6 right-6 p-2 text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                  {i % 3 === 0 ? <Monitor className="w-8 h-8" /> : i % 3 === 1 ? <Server className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
                </div>
                {isEditing ? (
                  <div className="space-y-4">
                    <input 
                      value={service.title}
                      onChange={e => {
                        const newServices = [...(editData?.services || [])];
                        newServices[i].title = e.target.value;
                        setEditData(prev => prev ? {...prev, services: newServices} : null);
                      }}
                      className="w-full bg-slate-50 p-2 rounded-lg font-bold"
                    />
                    <textarea 
                      value={service.description}
                      onChange={e => {
                        const newServices = [...(editData?.services || [])];
                        newServices[i].description = e.target.value;
                        setEditData(prev => prev ? {...prev, services: newServices} : null);
                      }}
                      className="w-full bg-slate-50 p-2 rounded-lg text-sm h-24"
                    />
                  </div>
                ) : (
                  <>
                    <h3 className="text-2xl font-black mb-4">{service.title}</h3>
                    <p className="text-slate-500 leading-relaxed font-medium">{service.description}</p>
                  </>
                )}
              </Card>
            ))}
          </div>
        </div>
      </Section>

      {/* Projects Section */}
      <Section id="projects" className="bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
            <div>
              <Badge>Portfolio</Badge>
              <h2 className="mt-4 text-5xl font-black tracking-tight">Selected Works</h2>
            </div>
            {isEditing && (
              <button 
                onClick={() => setEditData(prev => prev ? {...prev, projects: [...prev.projects, {id: Date.now(), title: 'New Project', description: 'Description', tags: ['React']}]} : null)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all"
              >
                <Plus className="w-4 h-4" /> Add Project
              </button>
            )}
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row gap-6 mb-16 items-center justify-between">
            <div className="flex flex-wrap gap-3">
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setActiveFilter(tag)}
                  className={cn(
                    "px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all border",
                    activeFilter === tag 
                      ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20" 
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-blue-600"
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-72">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-6 py-3 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {filteredProjects?.map((project, i) => (
              <motion.div 
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                className="group relative"
              >
                <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-800 rounded-[2.5rem] overflow-hidden mb-8 relative border border-slate-200 dark:border-slate-700">
                  <img 
                    src={project.image || `https://picsum.photos/seed/${project.id}/800/500`} 
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 scale-90 group-hover:scale-100">
                    <button 
                      onClick={() => trackProjectClick(project)}
                      className="bg-white text-slate-900 px-8 py-4 rounded-full font-black uppercase tracking-widest text-xs shadow-2xl"
                    >
                      View Project
                    </button>
                  </div>
                  {isEditing && (
                    <div className="absolute top-8 right-8 flex gap-2 z-20">
                      <label className="p-3 bg-blue-500 text-white rounded-2xl shadow-xl cursor-pointer">
                        <Plus className="w-5 h-5" />
                        <input 
                          type="file" 
                          className="hidden" 
                          onChange={e => handleImageUpload(e, (url) => {
                            const newProjects = [...(editData?.projects || [])];
                            const idx = newProjects.findIndex(p => p.id === project.id);
                            newProjects[idx].image = url;
                            setEditData(prev => prev ? {...prev, projects: newProjects} : null);
                          })}
                        />
                      </label>
                      <button 
                        onClick={() => setEditData(prev => prev ? {...prev, projects: prev.projects.filter(p => p.id !== project.id)} : null)}
                        className="p-3 bg-red-500 text-white rounded-2xl shadow-xl"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
                {isEditing ? (
                  <div className="space-y-4 px-4">
                    <input 
                      value={project.title}
                      onChange={e => {
                        const newProjects = [...(editData?.projects || [])];
                        const idx = newProjects.findIndex(p => p.id === project.id);
                        newProjects[idx].title = e.target.value;
                        setEditData(prev => prev ? {...prev, projects: newProjects} : null);
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl font-black text-2xl"
                    />
                    <textarea 
                      value={project.description}
                      onChange={e => {
                        const newProjects = [...(editData?.projects || [])];
                        const idx = newProjects.findIndex(p => p.id === project.id);
                        newProjects[idx].description = e.target.value;
                        setEditData(prev => prev ? {...prev, projects: newProjects} : null);
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-slate-500 h-24"
                    />
                    <input 
                      value={project.tags.join(', ')}
                      onChange={e => {
                        const newProjects = [...(editData?.projects || [])];
                        const idx = newProjects.findIndex(p => p.id === project.id);
                        newProjects[idx].tags = e.target.value.split(',').map(t => t.trim());
                        setEditData(prev => prev ? {...prev, projects: newProjects} : null);
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-xs font-bold text-blue-600"
                      placeholder="Tags (comma separated)"
                    />
                  </div>
                ) : (
                  <div className="px-4">
                    <div className="flex flex-wrap gap-3 mb-4">
                      {project.tags.map(tag => <Badge key={tag}>{tag}</Badge>)}
                    </div>
                    <h3 className="text-3xl font-black tracking-tight mb-4 group-hover:text-blue-600 transition-colors">{project.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-lg">{project.description}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Skills Section */}
      <Section id="skills" className="bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div>
              <Badge>Abilities</Badge>
              <h2 className="mt-4 text-5xl font-black tracking-tight">Technical Stack</h2>
            </div>
            {isEditing && (
              <button 
                onClick={() => setEditData(prev => prev ? {...prev, skills: [...prev.skills, {category: 'New Category', items: ['Skill']}]} : null)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all"
              >
                <Plus className="w-4 h-4" /> Add Category
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {(isEditing ? editData?.skills : data.skills)?.map((skill, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  "p-8 rounded-[2.5rem] border transition-all duration-500 group relative",
                  i === 0 ? "md:col-span-2 md:row-span-2 bg-blue-600 text-white border-blue-500 shadow-2xl shadow-blue-500/20" : 
                  i === 1 ? "md:col-span-2 bg-slate-900 text-white border-slate-800 shadow-2xl shadow-slate-900/20" :
                  "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:shadow-xl"
                )}
              >
                {isEditing && (
                  <button 
                    onClick={() => setEditData(prev => prev ? {...prev, skills: prev.skills.filter((_, idx) => idx !== i)} : null)}
                    className="absolute top-6 right-6 p-2 text-red-400 hover:text-red-600 z-10"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center mb-6",
                  i === 0 ? "bg-white/20 text-white" : 
                  i === 1 ? "bg-blue-600/20 text-blue-400" :
                  "bg-blue-50 dark:bg-blue-900/20 text-blue-600"
                )}>
                  {i === 0 ? <Cpu className="w-6 h-6" /> : i === 1 ? <Database className="w-6 h-6" /> : <Layers className="w-6 h-6" />}
                </div>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <input 
                      value={skill.category}
                      onChange={e => {
                        const newSkills = [...(editData?.skills || [])];
                        newSkills[i].category = e.target.value;
                        setEditData(prev => prev ? {...prev, skills: newSkills} : null);
                      }}
                      className="bg-transparent border-b border-white/20 text-2xl font-black outline-none w-full"
                    />
                    <textarea 
                      value={skill.items.join(', ')}
                      onChange={e => {
                        const newSkills = [...(editData?.skills || [])];
                        newSkills[i].items = e.target.value.split(',').map(s => s.trim());
                        setEditData(prev => prev ? {...prev, skills: newSkills} : null);
                      }}
                      className="w-full bg-black/10 p-4 rounded-2xl text-sm outline-none h-32"
                      placeholder="Skills (comma separated)"
                    />
                  </div>
                ) : (
                  <>
                    <h3 className="text-2xl font-black mb-6">{skill.category}</h3>
                    <div className="flex flex-wrap gap-2">
                      {skill.items.map(item => (
                        <span key={item} className={cn(
                          "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                          i === 0 ? "bg-white/10 text-white border border-white/10 hover:bg-white/20" :
                          i === 1 ? "bg-slate-800 text-slate-300 border border-slate-700 hover:border-blue-500" :
                          "bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800 hover:border-blue-500"
                        )}>
                          {item}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Announcements Section */}
      <Section id="announcements" className="bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <div>
              <Badge>Updates</Badge>
              <h2 className="mt-4 text-5xl font-black tracking-tight">Latest News</h2>
            </div>
            {isEditing && (
              <button 
                onClick={() => setEditData(prev => prev ? {...prev, announcements: [{date: new Date().toISOString().split('T')[0], title: 'New Update', content: 'Content here'}, ...(prev.announcements || [])]} : null)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all"
              >
                <Plus className="w-4 h-4" /> Add Announcement
              </button>
            )}
          </div>
          <div className="space-y-6">
            {(isEditing ? editData?.announcements : data.announcements)?.map((ann, i) => (
              <div key={i} className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 relative group">
                {isEditing && (
                  <button 
                    onClick={() => setEditData(prev => prev ? {...prev, announcements: prev.announcements.filter((_, idx) => idx !== i)} : null)}
                    className="absolute top-8 right-8 p-2 text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className="text-blue-600 font-black text-sm uppercase tracking-widest min-w-[120px]">
                    {isEditing ? (
                      <input 
                        type="date"
                        value={ann.date}
                        onChange={e => {
                          const newAnn = [...(editData?.announcements || [])];
                          newAnn[i].date = e.target.value;
                          setEditData(prev => prev ? {...prev, announcements: newAnn} : null);
                        }}
                        className="bg-transparent outline-none border-b border-blue-200"
                      />
                    ) : ann.date}
                  </div>
                  <div className="flex-1">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input 
                          value={ann.title}
                          onChange={e => {
                            const newAnn = [...(editData?.announcements || [])];
                            newAnn[i].title = e.target.value;
                            setEditData(prev => prev ? {...prev, announcements: newAnn} : null);
                          }}
                          className="w-full bg-transparent font-black text-xl outline-none border-b border-blue-200"
                        />
                        <textarea 
                          value={ann.content}
                          onChange={e => {
                            const newAnn = [...(editData?.announcements || [])];
                            newAnn[i].content = e.target.value;
                            setEditData(prev => prev ? {...prev, announcements: newAnn} : null);
                          }}
                          className="w-full bg-transparent text-slate-500 outline-none border-b border-blue-200 h-20"
                        />
                      </div>
                    ) : (
                      <>
                        <h3 className="text-xl font-black mb-2">{ann.title}</h3>
                        <p className="text-slate-500 font-medium">{ann.content}</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Testimonials Section */}
      <Section id="testimonials" className="bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div>
              <Badge>Feedback</Badge>
              <h2 className="mt-4 text-5xl font-black tracking-tight">Client Stories</h2>
            </div>
            {isEditing && (
              <button 
                onClick={() => setEditData(prev => prev ? {...prev, testimonials: [...(prev.testimonials || []), {name: 'Client Name', role: 'Role', content: 'Testimonial content'}]} : null)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all"
              >
                <Plus className="w-4 h-4" /> Add Testimonial
              </button>
            )}
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {(isEditing ? editData?.testimonials : data.testimonials)?.map((test, i) => (
              <Card key={i} className="relative">
                {isEditing && (
                  <button 
                    onClick={() => setEditData(prev => prev ? {...prev, testimonials: prev.testimonials.filter((_, idx) => idx !== i)} : null)}
                    className="absolute top-6 right-6 p-2 text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <div className="mb-6 text-blue-600">
                  <Brain className="w-10 h-10" />
                </div>
                {isEditing ? (
                  <div className="space-y-4">
                    <textarea 
                      value={test.content}
                      onChange={e => {
                        const newTest = [...(editData?.testimonials || [])];
                        newTest[i].content = e.target.value;
                        setEditData(prev => prev ? {...prev, testimonials: newTest} : null);
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-700 p-3 rounded-xl text-sm h-32"
                    />
                    <input 
                      value={test.name}
                      onChange={e => {
                        const newTest = [...(editData?.testimonials || [])];
                        newTest[i].name = e.target.value;
                        setEditData(prev => prev ? {...prev, testimonials: newTest} : null);
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-700 p-2 rounded-lg font-bold"
                    />
                    <input 
                      value={test.role}
                      onChange={e => {
                        const newTest = [...(editData?.testimonials || [])];
                        newTest[i].role = e.target.value;
                        setEditData(prev => prev ? {...prev, testimonials: newTest} : null);
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-700 p-2 rounded-lg text-xs text-slate-400"
                    />
                  </div>
                ) : (
                  <>
                    <p className="text-slate-600 dark:text-slate-400 italic mb-8 font-medium leading-relaxed">"{test.content}"</p>
                    <div>
                      <h4 className="font-black text-slate-900 dark:text-white">{test.name}</h4>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">{test.role}</p>
                    </div>
                  </>
                )}
              </Card>
            ))}
          </div>
        </div>
      </Section>

      {/* Blog Section */}
      <Section id="blog" className="bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div>
              <Badge>Insights</Badge>
              <h2 className="mt-4 text-5xl font-black tracking-tight">Latest Articles</h2>
            </div>
            {isEditing && (
              <button 
                onClick={() => setEditData(prev => prev ? {...prev, blog: [...(prev.blog || []), {id: Date.now(), title: 'New Post', excerpt: 'Excerpt', date: new Date().toISOString().split('T')[0], image: ''}]} : null)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all"
              >
                <Plus className="w-4 h-4" /> Add Post
              </button>
            )}
          </div>
          <div className="grid md:grid-cols-2 gap-12">
            {(isEditing ? editData?.blog : data.blog)?.map((post, i) => (
              <motion.div 
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
              >
                <div className="aspect-[16/9] bg-slate-200 dark:bg-slate-800 rounded-[2.5rem] overflow-hidden mb-8 relative">
                  <img 
                    src={post.image || `https://picsum.photos/seed/blog-${post.id}/800/500`} 
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  {isEditing && (
                    <div className="absolute top-8 right-8 flex gap-2">
                      <label className="p-3 bg-blue-500 text-white rounded-2xl shadow-xl cursor-pointer">
                        <Plus className="w-5 h-5" />
                        <input 
                          type="file" 
                          className="hidden" 
                          onChange={e => handleImageUpload(e, (url) => {
                            const newBlog = [...(editData?.blog || [])];
                            const idx = newBlog.findIndex(b => b.id === post.id);
                            newBlog[idx].image = url;
                            setEditData(prev => prev ? {...prev, blog: newBlog} : null);
                          })}
                        />
                      </label>
                      <button 
                        onClick={() => setEditData(prev => prev ? {...prev, blog: prev.blog.filter(b => b.id !== post.id)} : null)}
                        className="p-3 bg-red-500 text-white rounded-2xl shadow-xl"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="px-4">
                  <div className="flex items-center gap-3 text-blue-600 font-black text-[10px] uppercase tracking-widest mb-4">
                    <Calendar className="w-3.5 h-3.5" />
                    {isEditing ? (
                      <input 
                        type="date"
                        value={post.date}
                        onChange={e => {
                          const newBlog = [...(editData?.blog || [])];
                          const idx = newBlog.findIndex(b => b.id === post.id);
                          newBlog[idx].date = e.target.value;
                          setEditData(prev => prev ? {...prev, blog: newBlog} : null);
                        }}
                        className="bg-transparent outline-none border-b border-blue-200"
                      />
                    ) : post.date}
                  </div>
                  {isEditing ? (
                    <div className="space-y-4">
                      <input 
                        value={post.title}
                        onChange={e => {
                          const newBlog = [...(editData?.blog || [])];
                          const idx = newBlog.findIndex(b => b.id === post.id);
                          newBlog[idx].title = e.target.value;
                          setEditData(prev => prev ? {...prev, blog: newBlog} : null);
                        }}
                        className="w-full bg-transparent text-3xl font-black outline-none border-b border-blue-200"
                      />
                      <textarea 
                        value={post.excerpt}
                        onChange={e => {
                          const newBlog = [...(editData?.blog || [])];
                          const idx = newBlog.findIndex(b => b.id === post.id);
                          newBlog[idx].excerpt = e.target.value;
                          setEditData(prev => prev ? {...prev, blog: newBlog} : null);
                        }}
                        className="w-full bg-transparent text-slate-500 outline-none border-b border-blue-200 h-20"
                      />
                    </div>
                  ) : (
                    <>
                      <h3 className="text-3xl font-black tracking-tight mb-4 group-hover:text-blue-600 transition-colors flex items-center gap-3">
                        {post.title} <ArrowUpRight className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-all -translate-y-1 translate-x-1" />
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{post.excerpt}</p>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Contact Section */}
      <Section id="contact" className="bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-24">
            <div>
              <Badge>Contact</Badge>
              <h2 className="mt-8 text-6xl font-black tracking-tighter leading-[0.9] mb-12">
                Let's Build Something <span className="text-blue-600">Amazing</span> Together.
              </h2>
              <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-12">
                Have a project in mind or just want to say hi? Feel free to reach out. I'm always open to new opportunities and collaborations.
              </p>
              <div className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Me</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-bold">{data.profile.email}</p>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(data.profile.email);
                          alert('Email copied to clipboard!');
                        }}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-blue-600 transition-all"
                      >
                        <Layers className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Socials</p>
                    <div className="flex gap-4 mt-1">
                      <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors font-bold">LinkedIn</a>
                      <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors font-bold">GitHub</a>
                      <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors font-bold">Twitter</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Card className="p-10">
              <form onSubmit={handleContactSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Name</label>
                    <input 
                      type="text" 
                      value={contactForm.name}
                      onChange={e => setContactForm({...contactForm, name: e.target.value})}
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                      placeholder="Your Name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email</label>
                    <input 
                      type="email" 
                      value={contactForm.email}
                      onChange={e => setContactForm({...contactForm, email: e.target.value})}
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                      placeholder="your@email.com"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Message</label>
                  <textarea 
                    value={contactForm.message}
                    onChange={e => setContactForm({...contactForm, message: e.target.value})}
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium h-40 resize-none"
                    placeholder="How can I help you?"
                    required
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={contactStatus === 'sending'}
                  className={cn(
                    "w-full py-5 rounded-2xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-xl",
                    contactStatus === 'success' ? "bg-green-500 text-white" : "bg-slate-900 dark:bg-blue-600 text-white hover:bg-blue-600"
                  )}
                >
                  {contactStatus === 'sending' ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : contactStatus === 'success' ? (
                    <><CheckCircle2 className="w-5 h-5" /> Message Sent!</>
                  ) : (
                    <><Send className="w-5 h-5" /> Send Message</>
                  )}
                </button>
              </form>
            </Card>
          </div>
        </div>
      </Section>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-0 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 dark:border-slate-800"
            >
              <div className="relative aspect-video w-full">
                <img 
                  src={selectedProject.image || `https://picsum.photos/seed/${selectedProject.id}/1200/800`} 
                  alt={selectedProject.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <button 
                  onClick={() => setSelectedProject(null)}
                  className="absolute top-6 right-6 p-3 bg-white/20 backdrop-blur-md hover:bg-white/40 rounded-full text-white transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-12">
                <div className="flex flex-wrap gap-3 mb-8">
                  {selectedProject.tags.map(tag => <Badge key={tag}>{tag}</Badge>)}
                </div>
                <h2 className="text-5xl font-black tracking-tight mb-8">{selectedProject.title}</h2>
                <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-12">
                  {selectedProject.description}
                </p>
                <div className="flex flex-wrap gap-6">
                  <button className="flex items-center gap-3 px-8 py-4 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/10">
                    <ExternalLink className="w-4 h-4" /> Live Preview
                  </button>
                  <button className="flex items-center gap-3 px-8 py-4 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
                    <Github className="w-4 h-4" /> Source Code
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Scroll to Top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-50 p-4 bg-blue-600 text-white rounded-2xl shadow-2xl shadow-blue-500/40 hover:bg-blue-700 transition-all"
          >
            <ChevronUp className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Admin Dashboard Modal */}
      <AnimatePresence>
        {showDashboard && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-[2rem] p-10 w-full max-w-5xl max-h-[85vh] overflow-y-auto shadow-2xl border border-slate-100 dark:border-slate-800"
            >
              <div className="flex justify-between items-center mb-12">
                <div>
                  <h2 className="text-4xl font-black tracking-tight">Dashboard</h2>
                  <p className="text-slate-400 text-sm">Portfolio insights and messages</p>
                </div>
                <button onClick={() => setShowDashboard(false)} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-8 mb-12">
                <div className="p-8 bg-blue-50 dark:bg-blue-900/20 rounded-3xl border border-blue-100 dark:border-blue-900/30">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                      <Monitor className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">Total Views</p>
                  </div>
                  <p className="text-5xl font-black text-slate-900 dark:text-white">{analytics?.views || 0}</p>
                </div>
                <div className="p-8 bg-purple-50 dark:bg-purple-900/20 rounded-3xl border border-purple-100 dark:border-purple-900/30">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center text-white">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-purple-600 dark:text-purple-400">Messages</p>
                  </div>
                  <p className="text-5xl font-black text-slate-900 dark:text-white">{messages.length}</p>
                </div>
                <div className="p-8 bg-amber-50 dark:bg-amber-900/20 rounded-3xl border border-amber-100 dark:border-amber-900/30">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white">
                      <Zap className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">Project Clicks</p>
                  </div>
                  <p className="text-5xl font-black text-slate-900 dark:text-white">
                    {Object.values(analytics?.projectClicks || {}).reduce((a, b) => (a as number) + (b as number), 0)}
                  </p>
                </div>
              </div>

              {/* Analytics Chart */}
              <div className="mb-12 p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
                <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
                  <TrendingUp className="w-6 h-6 text-blue-600" /> Traffic Overview
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={Object.entries(analytics?.dailyViews || {}).map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date))}>
                      <defs>
                        <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                      <XAxis 
                        dataKey="date" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fontWeight: 700, fill: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                        tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fontWeight: 700, fill: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', 
                          borderRadius: '1rem', 
                          border: 'none',
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                        }}
                        itemStyle={{ fontWeight: 800, color: '#2563eb' }}
                        labelStyle={{ fontWeight: 800, marginBottom: '0.25rem' }}
                      />
                      <Area type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorViews)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-12">
                <div>
                  <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
                    <MessageSquare className="w-6 h-6 text-blue-600" /> Recent Messages
                  </h3>
                  <div className="space-y-4">
                    {messages.length === 0 ? (
                      <p className="text-slate-400 text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                        No messages yet.
                      </p>
                    ) : (
                      messages.map(msg => (
                        <div key={msg.id} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 group">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h4 className="font-black text-slate-900 dark:text-white">{msg.name}</h4>
                              <p className="text-xs text-slate-400 font-bold">{msg.email}</p>
                            </div>
                            <button 
                              onClick={() => deleteMessage(msg.id)}
                              className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{msg.message}</p>
                          <p className="text-[10px] text-slate-300 font-bold mt-4 uppercase tracking-widest">
                            {new Date(msg.date).toLocaleDateString()} at {new Date(msg.date).toLocaleTimeString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
                    <BarChart3 className="w-6 h-6 text-blue-600" /> Project Engagement
                  </h3>
                  <div className="space-y-4">
                    {data.projects.map(project => (
                      <div key={project.id} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                        <div className="flex justify-between items-center">
                          <h4 className="font-black text-slate-900 dark:text-white">{project.title}</h4>
                          <span className="px-4 py-1 bg-blue-600 text-white text-xs font-black rounded-full">
                            {analytics?.projectClicks[project.id] || 0} Clicks
                          </span>
                        </div>
                        <div className="mt-4 w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, ((analytics?.projectClicks[project.id] || 0) / (analytics?.views || 1)) * 100)}%` }}
                            className="bg-blue-600 h-full rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Save Button */}
      <AnimatePresence>
        {isEditing && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[60]"
          >
            <button 
              onClick={savePortfolio}
              className="flex items-center gap-3 px-10 py-5 bg-blue-600 text-white rounded-full font-black uppercase tracking-widest shadow-2xl shadow-blue-600/40 hover:bg-blue-700 hover:scale-105 transition-all"
            >
              <Save className="w-5 h-5" /> Save Changes
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="py-24 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12">
            <div>
              <span className="font-black text-4xl tracking-tighter text-slate-900 dark:text-white">
                {data.profile.name.split(' ')[0].toUpperCase()}<span className="text-blue-600">.</span>
              </span>
              <p className="mt-4 text-slate-400 text-sm font-bold uppercase tracking-widest">© 2026 Natnael Serte. Crafted with Passion.</p>
            </div>
            <div className="flex items-center gap-8">
              <button 
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-all"
              >
                {theme === 'light' ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
              </button>
              <div className="flex gap-4">
                <a href="#" className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-blue-600 hover:text-white transition-all">
                  <Github className="w-6 h-6" />
                </a>
                <a href="#" className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-blue-600 hover:text-white transition-all">
                  <Linkedin className="w-6 h-6" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
