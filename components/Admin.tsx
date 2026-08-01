import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { Plus, Edit, Trash2, RefreshCw, ChevronRight, ChevronLeft, Search, ShieldCheck, Shield, Lock, AlertTriangle, ArrowRight, X, Save, Home, User, Briefcase, Award, FileText, Code, BookOpen, MessageSquare, Mail, LayoutDashboard, CheckCircle, Tag, Upload, Wand2, Cloud, Image as ImageIcon, AlignLeft, GripVertical, Calendar, Globe, MapPin, Zap, Instagram, Linkedin, Github, Layers, Activity, Server, Cpu, Type, Terminal, List } from 'lucide-react';
import { gsap } from 'gsap';
import { useData } from './DataContext';
import { Project, Skill, EducationItem, ServiceItem, ExperienceItem, Message, ContentBlock } from '../types';
// Image upload — proxied through /api/upload-image so the ImgBB key
// never reaches the browser. Requires an authenticated admin session.
async function uploadToImgBB(file: File): Promise<string | null> {
    const formData = new FormData();
    formData.append('image', file);

    try {
        const response = await fetch('/api/upload-image', {
            method: 'POST',
            body: formData,
        });

        if (response.ok) {
            const data = await response.json();
            return data.url || null;
        } else {
            return null;
        }
    } catch (error) {
        return null;
    }
}

// UI Components
const ToastContainer: React.FC<{ toasts: any[]; removeToast: (id: string) => void }> = ({ toasts, removeToast }) => {
  return (
    <div className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2">
      {toasts.map(toast => (
        <div key={toast.id} className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl border backdrop-blur-md animate-slide-up ${
            toast.type === 'success' ? 'bg-green-900/80 border-green-500/30 text-white' : 'bg-red-900/80 border-red-500/30 text-white'
        }`}>
            {toast.type === 'success' ? <CheckCircle size={16} className="text-green-400"/> : <AlertTriangle size={16} className="text-red-400"/>}
            <span className="text-sm font-medium">{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} className="ml-2 opacity-50 hover:opacity-100"><X size={14}/></button>
        </div>
      ))}
    </div>
  );
};

const TagInput: React.FC<{ label: string; tags: string[]; onChange: (tags: string[]) => void }> = ({ label, tags = [], onChange }) => {
    const [input, setInput] = useState('');
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            if (input.trim()) { onChange([...tags, input.trim()]); setInput(''); }
        }
    };
    return (
        <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">{label}</label>
            <div className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg p-2 min-h-[48px] flex flex-wrap gap-2">
                {(tags || []).map((tag, i) => (
                    <span key={i} className="bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
                        {tag} <button onClick={() => onChange(tags.filter((_, idx) => idx !== i))} className="hover:text-white"><X size={12}/></button>
                    </span>
                ))}
                <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Type & Enter..." className="bg-transparent outline-none text-white text-sm flex-1 min-w-[100px]" />
            </div>
        </div>
    );
};

const Input = ({ label, value, onChange, placeholder, type = "text", isImage = false, icon: Icon, id }: any) => {
    const [uploading, setUploading] = useState(false);
    
    // Generate a unique ID if one isn't provided to prevent label collision in lists
    const uniqueId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const uploadId = `upload-${uniqueId}`;

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setUploading(true);
            const url = await uploadToImgBB(e.target.files[0]);
            if (url) onChange({ target: { value: url } });
            setUploading(false);
        }
    };

    return (
        <div className="space-y-1 w-full">
            {label && <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">{label}</label>}
            <div className="relative flex items-center">
                {Icon && <div className="absolute left-3 text-gray-500"><Icon size={14}/></div>}
                <input 
                  id={uniqueId}
                  type={type} 
                  value={value || ''} 
                  onChange={onChange} 
                  placeholder={placeholder} 
                  className={`w-full bg-[#1a1a1a] border border-white/10 rounded-lg ${Icon ? 'pl-9' : 'px-4'} py-3 text-white focus:outline-none focus:border-purple-500 transition-colors text-sm`} 
                />
                {isImage && (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        <input type="file" id={uploadId} className="hidden" accept="image/*" onChange={handleUpload} />
                        <label htmlFor={uploadId} className="cursor-pointer text-gray-400 hover:text-white p-2">
                             {uploading ? <RefreshCw className="animate-spin" size={16} /> : <Upload size={16} />}
                        </label>
                    </div>
                )}
            </div>
        </div>
    )
};

const TextArea = ({ label, value, onChange, rows = 4, placeholder }: any) => {
    return (
        <div className="space-y-1 w-full relative">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">{label}</label>
            <textarea value={value || ''} onChange={onChange} rows={rows} placeholder={placeholder} className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 text-sm resize-y" />
        </div>
    );
};

// Admin Login Component
export const AdminLogin: React.FC<{ onLogin: () => void; onCancel: () => void }> = ({ onLogin, onCancel }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setError('');

    try {
      // Credentials are verified server-side (netlify/functions/auth-login.mjs).
      // The password never gets hashed/compared in the browser, and a
      // successful login sets an HttpOnly session cookie the client can't
      // read or tamper with — the client just finds out whether it worked.
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        onLogin();
      } else if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After');
        const mins = retryAfter ? Math.ceil(parseInt(retryAfter, 10) / 60) : null;
        setError(`ACCESS_LOCKED: Too many failed attempts${mins ? `. Try again in ~${mins} min` : ''}.`);
      } else {
        setError('ACCESS_DENIED: Invalid Credentials');
      }
    } catch {
      setError('CONNECTION_ERROR: Could not reach the server.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-blue-500"></div>
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-500/10 blur-[80px] rounded-full"></div>

        <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 mb-4">
                <Lock className="text-purple-400" size={32} />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Admin<span className="text-purple-400">OS</span> Access</h2>
            <p className="text-gray-500 text-sm font-mono mt-1 uppercase tracking-tighter">Restricted Access Gateway</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Identifier</label>
                <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-all font-mono text-sm"
                    placeholder="IDENTIFIER"
                    required
                />
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Access Token</label>
                <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-all font-mono text-sm"
                    placeholder="••••••••"
                    required
                />
            </div>

            {error && (
                <div className="flex items-center gap-2 text-red-400 text-xs font-mono bg-red-400/10 p-3 rounded-lg border border-red-400/20">
                    <AlertTriangle size={14} /> {error}
                </div>
            )}

            <div className="flex flex-col gap-3 pt-2">
                <button type="submit" disabled={verifying} className="w-full py-4 bg-white text-black font-black uppercase tracking-widest text-xs rounded-xl hover:bg-purple-500 hover:text-white transition-all shadow-lg active:scale-[0.98] disabled:opacity-50">
                    {verifying ? 'Verifying Hash...' : 'Authenticate'}
                </button>
                <button type="button" onClick={onCancel} className="w-full py-2 text-gray-500 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors">
                    Terminate Session
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

// Admin Panel Main
export const AdminPanel: React.FC = () => {
  const [activeSection, setActiveSection] = useState<any>('dashboard');
  const [toasts, setToasts] = useState<any[]>([]);
  const { 
    saveToCloud,
    home, setHome, 
    about, setAbout,
    skills, addSkill, removeSkill, updateSkill, 
    education, addEducation, removeEducation, updateEducation,
    experience, addExperience, removeExperience, updateExperience,
    services, addService, removeService, updateService,
    achievements, addAchievement, removeAchievement, updateAchievement,
    projects, certificates, blogs, addItem, removeItem, updateItem, 
    messages, removeMessage,
  } = useData();
  const [saving, setSaving] = useState(false);

  // Manual save backup just in case
  const handleGlobalSave = async () => {
      setSaving(true);
      const success = await saveToCloud();
      setSaving(false);
      if (success) {
          addToast("Force Sync Complete.");
      } else {
          addToast("Failed to sync.", "error");
      }
  };

  const addToast = (msg: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message: msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  const getCollectionProps = () => {
    switch(activeSection) {
        case 'projects': return { title: 'Projects', category: 'project' as const, items: projects };
        case 'certificates': return { title: 'Certificates', category: 'certificate' as const, items: certificates };
        case 'blog': return { title: 'Blog Posts', category: 'blog' as const, items: blogs };
        default: return null;
    }
  };
  
  const collectionProps = getCollectionProps();

  return (
    <div className="w-full h-full flex flex-col lg:flex-row gap-6 min-h-0">
      <ToastContainer toasts={toasts} removeToast={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
      
      <div className="w-full lg:w-64 shrink-0 overflow-y-auto">
           <div className="bg-[#121212] border border-white/5 rounded-2xl p-4 sticky top-0">
                <div className="mb-4">
                    <button 
                        onClick={handleGlobalSave}
                        disabled={saving}
                        className="w-full py-3 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-green-500 hover:text-white transition-all text-xs uppercase tracking-widest"
                    >
                        {saving ? <RefreshCw className="animate-spin" size={16}/> : <Cloud size={16}/>}
                        {saving ? 'Force Cloud Sync' : 'System Synced'}
                    </button>
                </div>

                <div className="mb-6 px-4">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Main</h3>
                    <SidebarItem active={activeSection === 'dashboard'} onClick={() => setActiveSection('dashboard')} icon={<LayoutDashboard size={18} />} label="Overview" />
                    <SidebarItem active={activeSection === 'messages'} onClick={() => setActiveSection('messages')} icon={<Mail size={18} />} label="Messages" badge={messages.length} />
                    <SidebarItem active={activeSection === 'security'} onClick={() => setActiveSection('security')} icon={<ShieldCheck size={18} />} label="Security" />
                </div>
                
                <div className="mb-6 px-4">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Content</h3>
                    <SidebarItem active={activeSection === 'home'} onClick={() => setActiveSection('home')} icon={<Home size={18} />} label="Home Section" />
                    <SidebarItem active={activeSection === 'about'} onClick={() => setActiveSection('about')} icon={<User size={18} />} label="About Section" />
                    <SidebarItem active={activeSection === 'tech'} onClick={() => setActiveSection('tech')} icon={<Code size={18} />} label="Skills" />
                    <SidebarItem active={activeSection === 'services'} onClick={() => setActiveSection('services')} icon={<Zap size={18} />} label="Expertise" />
                </div>

                <div className="px-4">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Portfolio</h3>
                    <SidebarItem active={activeSection === 'projects'} onClick={() => setActiveSection('projects')} icon={<Briefcase size={18} />} label="Projects" />
                    <SidebarItem active={activeSection === 'certificates'} onClick={() => setActiveSection('certificates')} icon={<ShieldCheck size={18} />} label="Certificates" />
                    <SidebarItem active={activeSection === 'achievements'} onClick={() => setActiveSection('achievements')} icon={<Award size={18} />} label="Achievements" />
                    <SidebarItem active={activeSection === 'blog'} onClick={() => setActiveSection('blog')} icon={<FileText size={18} />} label="Articles" />
                    <SidebarItem active={activeSection === 'experience'} onClick={() => setActiveSection('experience')} icon={<Briefcase size={18} />} label="Experience" />
                    <SidebarItem active={activeSection === 'education'} onClick={() => setActiveSection('education')} icon={<Award size={18} />} label="Education" />
                </div>
           </div>
      </div>

      <div className="flex-1 bg-[#121212] border border-white/5 rounded-2xl p-6 lg:p-10 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
               {activeSection === 'dashboard' && <DashboardView messages={messages} projects={projects} blogs={blogs} certs={certificates} />}
               {activeSection === 'messages' && <MessagesView messages={messages} onRemove={(id) => { removeMessage(id); addToast('Message deleted'); }} />}
               {activeSection === 'security' && <SecurityView addToast={addToast} />}
               {activeSection === 'home' && <HomeEditor data={home} onSave={(d) => { setHome(d); addToast('Home saved to cloud'); }} />}
               {activeSection === 'about' && <AboutEditor data={about} onSave={(d) => { setAbout(d); addToast('About saved to cloud'); }} />}
               {activeSection === 'tech' && <SkillsEditor skills={skills} onAdd={addSkill} onUpdate={updateSkill} onRemove={(id) => { removeSkill(id); addToast('Skill removed', 'error'); }} />}
               {activeSection === 'services' && <ServicesEditor services={services} onAdd={addService} onUpdate={updateService} onRemove={(id) => { removeService(id); addToast('Service removed', 'error'); }} />}
               {activeSection === 'achievements' && <AchievementsEditor achievements={achievements} onAdd={(a: any) => { addAchievement(a); addToast('Achievement added'); }} onUpdate={updateAchievement} onRemove={(id: string) => { removeAchievement(id); addToast('Achievement removed', 'error'); }} />}
               {activeSection === 'experience' && <ExperienceEditor items={experience} onAdd={addExperience} onUpdate={updateExperience} onRemove={(id) => { removeExperience(id); addToast('Experience removed', 'error'); }} />}
               {activeSection === 'education' && <EducationEditor items={education} onAdd={addEducation} onUpdate={updateEducation} onRemove={(id) => { removeEducation(id); addToast('Entry removed', 'error'); }} />}
               {collectionProps && (
                  <CollectionEditor 
                    {...collectionProps}
                    onAdd={(i: any) => { addItem(i); addToast(`${collectionProps.title} created & saved`); }}
                    onUpdate={(i: any) => { updateItem(i); addToast(`${collectionProps.title} saved`); }}
                    onRemove={(id: string) => { removeItem(id); addToast('Entry removed', 'error'); }}
                  />
               )}
      </div>
    </div>
  );
};

const SidebarItem = ({ active, onClick, icon, label, badge }: any) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-all duration-300 ${active ? 'bg-purple-500/10 border border-purple-500/30 text-white font-bold' : 'text-gray-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
    {icon} <span className="text-sm">{label}</span>
    {badge > 0 && <span className="ml-auto bg-purple-500 text-white px-2 py-0.5 rounded-full text-[10px] font-bold">{badge}</span>}
  </button>
);

const StatCard = ({ label, value, color, icon, trend }: any) => (
    <div className="bg-[#1a1a1a] border border-white/5 p-6 rounded-2xl flex items-center justify-between hover:border-white/10 transition-colors">
        <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">{label}</p>
            <h3 className={`text-3xl font-black ${color}`}>{value}</h3>
            {trend && <p className="text-[10px] text-gray-600 mt-2 font-mono">{trend}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center ${color}`}>
            {icon}
        </div>
    </div>
);

const DashboardView = ({ messages, projects, blogs, certs }: any) => (
    <div className="space-y-8">
        <header className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold flex items-center gap-3"><LayoutDashboard className="text-purple-400"/> Command Center</h1>
            <div className="flex items-center gap-2 text-sm text-green-400 bg-green-900/20 px-3 py-1 rounded-full border border-green-500/20 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-green-500"></span> System Operational
            </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard label="Total Projects" value={projects.length} color="text-blue-400" icon={<Briefcase size={24}/>} trend="+2 this month" />
            <StatCard label="Blog Posts" value={blogs.length} color="text-purple-400" icon={<FileText size={24}/>} trend="Updated today" />
            <StatCard label="Certifications" value={certs.length} color="text-yellow-400" icon={<ShieldCheck size={24}/>} trend="Verified" />
            <StatCard label="Unread Msgs" value={messages.length} color="text-red-400" icon={<Mail size={24}/>} trend="Action required" />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* System Status Mock */}
            <div className="bg-[#1a1a1a] border border-white/5 p-6 rounded-2xl lg:col-span-2">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold flex items-center gap-2"><Server size={18} className="text-gray-400"/> System Diagnostics</h3>
                    <RefreshCw size={16} className="text-gray-600 hover:text-white cursor-pointer"/>
                </div>
                <div className="space-y-6">
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase text-gray-500"><span>CPU Load</span><span>12%</span></div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-blue-500 w-[12%] rounded-full"></div></div>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase text-gray-500"><span>Memory Usage</span><span>48%</span></div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-purple-500 w-[48%] rounded-full"></div></div>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase text-gray-500"><span>Storage</span><span>82%</span></div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-green-500 w-[82%] rounded-full"></div></div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-6">
                         <div className="bg-black/30 p-3 rounded-lg text-center border border-white/5">
                             <div className="text-xs text-gray-500 mb-1">Uptime</div>
                             <div className="text-white font-mono">14d 2h</div>
                         </div>
                         <div className="bg-black/30 p-3 rounded-lg text-center border border-white/5">
                             <div className="text-xs text-gray-500 mb-1">Latency</div>
                             <div className="text-green-400 font-mono">24ms</div>
                         </div>
                         <div className="bg-black/30 p-3 rounded-lg text-center border border-white/5">
                             <div className="text-xs text-gray-500 mb-1">Version</div>
                             <div className="text-blue-400 font-mono">v2.1.0</div>
                         </div>
                    </div>
                </div>
            </div>

            {/* Recent Messages */}
            <div className="bg-[#1a1a1a] border border-white/5 p-6 rounded-2xl">
                <div className="flex justify-between items-center mb-6">
                     <h3 className="text-lg font-bold">Latest Inbox</h3>
                     <span className="text-xs text-gray-500">{messages.length} total</span>
                </div>
                <div className="space-y-4">
                    {messages.length === 0 ? <p className="text-gray-600 text-sm italic">No new messages.</p> : messages.slice(0, 3).map((m: any) => (
                        <div key={m.id} className="p-3 bg-black/40 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-bold text-sm text-white">{m.name}</span>
                                <span className="text-[10px] text-gray-600">{m.date}</span>
                            </div>
                            <p className="text-xs text-gray-500 truncate">{m.email}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const SecurityView: React.FC<{ addToast: (msg: string, type?: 'success' | 'error') => void }> = ({ addToast }) => {
    const [log, setLog] = useState<any[]>([]);
    const [status, setStatus] = useState<{ authenticated: boolean; expiresAt?: number; username?: string } | null>(null);
    const [loadingLog, setLoadingLog] = useState(true);
    const [revoking, setRevoking] = useState(false);

    const refresh = async () => {
        setLoadingLog(true);
        try {
            const [logRes, statusRes] = await Promise.all([
                fetch('/api/security/log'),
                fetch('/api/auth/status'),
            ]);
            if (logRes.ok) setLog((await logRes.json()).log || []);
            if (statusRes.ok) setStatus(await statusRes.json());
        } catch {
            addToast('Could not load security data', 'error');
        } finally {
            setLoadingLog(false);
        }
    };

    useEffect(() => { refresh(); }, []);

    const handleRevokeAll = async () => {
        if (!confirm('This will immediately log out every active admin session (including this one). Continue?')) return;
        setRevoking(true);
        try {
            const res = await fetch('/api/security/revoke', { method: 'POST' });
            if (res.ok) {
                addToast('All sessions revoked. Reloading...');
                setTimeout(() => window.location.reload(), 1000);
            } else {
                addToast('Failed to revoke sessions', 'error');
                setRevoking(false);
            }
        } catch {
            addToast('Failed to revoke sessions', 'error');
            setRevoking(false);
        }
    };

    const expiresIn = status?.expiresAt ? Math.max(0, Math.round((status.expiresAt * 1000 - Date.now()) / 60000)) : null;

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold flex items-center gap-3"><ShieldCheck className="text-purple-400"/> Security</h1>
                <button onClick={refresh} className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors">
                    <RefreshCw size={14} className={loadingLog ? 'animate-spin' : ''}/> Refresh
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#1a1a1a] border border-white/5 p-6 rounded-2xl">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Current Session</p>
                    <h3 className="text-2xl font-black text-green-400">Active</h3>
                    <p className="text-[11px] text-gray-600 mt-2 font-mono">{expiresIn !== null ? `Expires in ~${expiresIn} min` : '—'}</p>
                </div>
                <div className="bg-[#1a1a1a] border border-white/5 p-6 rounded-2xl">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Auth Method</p>
                    <h3 className="text-lg font-black text-white">Server-side + HttpOnly Cookie</h3>
                    <p className="text-[11px] text-gray-600 mt-2 font-mono">Rate-limited · scrypt-hashed</p>
                </div>
                <div className="bg-[#1a1a1a] border border-white/5 p-6 rounded-2xl">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Failed Attempts (visible)</p>
                    <h3 className="text-2xl font-black text-red-400">{log.filter(l => !l.success).length}</h3>
                    <p className="text-[11px] text-gray-600 mt-2 font-mono">Last {log.length} events</p>
                </div>
            </div>

            <div className="bg-[#1a1a1a] border border-white/5 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-lg font-bold text-white">Log Out Everywhere</h3>
                        <p className="text-xs text-gray-500 mt-1 max-w-md">Immediately invalidates every issued session token — use this if you suspect a session was compromised or you logged in on a shared device.</p>
                    </div>
                    <button
                        onClick={handleRevokeAll}
                        disabled={revoking}
                        className="shrink-0 px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all disabled:opacity-50"
                    >
                        {revoking ? 'Revoking...' : 'Revoke All Sessions'}
                    </button>
                </div>
            </div>

            <div className="bg-[#1a1a1a] border border-white/5 p-6 rounded-2xl">
                <h3 className="text-lg font-bold text-white mb-4">Recent Login Attempts</h3>
                {log.length === 0 ? (
                    <p className="text-gray-600 text-sm italic">{loadingLog ? 'Loading...' : 'No login attempts recorded yet.'}</p>
                ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
                        {log.map((entry, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-black/40 rounded-lg border border-white/5 text-xs font-mono">
                                <span className={entry.success ? 'text-green-400' : 'text-red-400'}>{entry.success ? 'SUCCESS' : 'FAILED'}</span>
                                <span className="text-gray-500">{entry.ip}</span>
                                <span className="text-gray-600">{new Date(entry.at).toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const MessagesView = ({ messages, onRemove }: any) => (
    <div className="space-y-8">
        <h1 className="text-3xl font-bold">Inbound Signals</h1>
        <div className="space-y-4">
            {messages.length === 0 ? (
                <div className="text-center py-20 text-gray-600 bg-[#1a1a1a] rounded-2xl border border-white/5">
                    <Mail size={48} className="mx-auto mb-4 opacity-20"/>
                    <p>No messages yet. All clear.</p>
                </div>
            ) : (
                messages.map((m: any) => (
                    <div key={m.id} className="bg-[#1a1a1a] border border-white/10 p-6 rounded-2xl relative group hover:border-purple-500/30 transition-all">
                        <button onClick={() => onRemove(m.id)} className="absolute top-4 right-4 p-2 text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={18}/></button>
                        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
                            <div className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full text-xs font-bold text-purple-400 w-fit">{m.service}</div>
                            <span className="text-xs text-gray-600 font-mono">{m.date}</span>
                        </div>
                        <div className="mb-4">
                            <h4 className="font-bold text-white text-lg">{m.name}</h4>
                            <p className="text-sm text-gray-400 font-mono">{m.email}</p>
                        </div>
                        <p className="text-gray-300 leading-relaxed bg-black/30 p-4 rounded-xl italic font-light border border-white/5">"{m.message}"</p>
                    </div>
                ))
            )}
        </div>
    </div>
);

const CommentsView = ({ comments, onRemove }: any) => (
    <div className="space-y-8">
        <h1 className="text-3xl font-bold">Guestbook Comments</h1>
        <div className="space-y-4">
            {comments.length === 0 ? (
                <div className="text-center py-20 text-gray-600 bg-[#1a1a1a] rounded-2xl border border-white/5">
                    <MessageSquare size={48} className="mx-auto mb-4 opacity-20"/>
                    <p>No comments yet.</p>
                </div>
            ) : (
                comments.map((c: any) => (
                    <div key={c.id} className="bg-[#1a1a1a] border border-white/10 p-6 rounded-2xl relative group hover:border-purple-500/30 transition-all">
                        <button onClick={() => onRemove(c.id)} className="absolute top-4 right-4 p-2 text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={18}/></button>
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h4 className="font-bold text-white text-lg">{c.name}</h4>
                                <span className="text-xs text-gray-600 font-mono">{c.date}</span>
                            </div>
                            <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-xs font-bold text-blue-400">Guestbook</div>
                        </div>
                        <p className="text-gray-300 leading-relaxed bg-black/30 p-4 rounded-xl italic font-light border border-white/5">"{c.message}"</p>
                    </div>
                ))
            )}
        </div>
    </div>
);

const HomeEditor = ({ data, onSave }: any) => {
    const [form, setForm] = useState(data);
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">Landing Zone Configuration</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Badge Text" value={form.badge} onChange={(e: any) => setForm({...form, badge: e.target.value})} />
                <Input label="Resume URL (PDF Link)" value={form.resumeUrl} onChange={(e: any) => setForm({...form, resumeUrl: e.target.value})} />
                <Input label="Main Headline (Static)" value={form.titleLine1} onChange={(e: any) => setForm({...form, titleLine1: e.target.value})} />
                <Input label="Current Role" value={form.role} onChange={(e: any) => setForm({...form, role: e.target.value})} />
                <Input label="Navbar Logo URL" value={form.logoUrl} onChange={(e: any) => setForm({...form, logoUrl: e.target.value})} isImage={true} />
            </div>
            
            <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-6">
                <h3 className="text-lg font-bold flex items-center gap-2"><Globe className="text-blue-400"/> Social Media Transmissions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input icon={Github} label="GitHub URL" value={form.githubUrl} onChange={(e: any) => setForm({...form, githubUrl: e.target.value})} />
                    <Input icon={Linkedin} label="LinkedIn URL" value={form.linkedinUrl} onChange={(e: any) => setForm({...form, linkedinUrl: e.target.value})} />
                    <Input icon={Instagram} label="Instagram URL" value={form.instagramUrl} onChange={(e: any) => setForm({...form, instagramUrl: e.target.value})} />
                    <Input icon={Mail} label="Contact Email" value={form.emailAddress} onChange={(e: any) => setForm({...form, emailAddress: e.target.value})} />
                    <Input icon={Shield} label="Hack The Box URL" value={form.htbUrl} onChange={(e: any) => setForm({...form, htbUrl: e.target.value})} />
                    <Input icon={Terminal} label="TryHackMe URL" value={form.thmUrl} onChange={(e: any) => setForm({...form, thmUrl: e.target.value})} />
                </div>
            </div>

            <TagInput label="Rotating Dynamic Titles" tags={form.dynamicTitles} onChange={(tags) => setForm({...form, dynamicTitles: tags})} />
            <button onClick={() => onSave(form)} className="px-10 py-3 bg-white text-black font-bold rounded-xl flex items-center gap-2 hover:bg-midnight hover:text-white transition-all"><Save size={18}/> Save Changes</button>
        </div>
    );
};

const AboutEditor = ({ data, onSave }: any) => {
    const [form, setForm] = useState(data);

    const updateStat = (idx: number, field: string, value: string) => {
        const newStats = [...form.stats];
        newStats[idx] = { ...newStats[idx], [field]: value };
        setForm({ ...form, stats: newStats });
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">About Section</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-6">
                    <Input label="Display Name" value={form.title} onChange={(e: any) => setForm({...form, title: e.target.value})} />
                    <Input label="Avatar URL" value={form.avatarUrl} onChange={(e: any) => setForm({...form, avatarUrl: e.target.value})} isImage={true} />
                    <Input label="Handle (@...)" value={form.handle} onChange={(e: any) => setForm({...form, handle: e.target.value})} />
                    <Input label="Status" value={form.status} onChange={(e: any) => setForm({...form, status: e.target.value})} />
                 </div>
                 <div>
                    <TextArea label="Full Biography" value={form.bio} onChange={(e: any) => setForm({...form, bio: e.target.value})} rows={12} />
                    <div className="mt-6">
                        <Input label="Featured Quote" value={form.quote} onChange={(e: any) => setForm({...form, quote: e.target.value})} />
                    </div>
                 </div>
            </div>

            <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                <h3 className="text-lg font-bold mb-4">Profile Stats</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {form.stats.map((stat: any, i: number) => (
                        <div key={i} className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2">
                            <Input label={`Label ${i+1}`} value={stat.label} onChange={(e: any) => updateStat(i, 'label', e.target.value)} />
                            <Input label={`Value ${i+1}`} value={stat.value} onChange={(e: any) => updateStat(i, 'value', e.target.value)} />
                            <Input label={`Subtext ${i+1}`} value={stat.sub} onChange={(e: any) => updateStat(i, 'sub', e.target.value)} />
                        </div>
                    ))}
                </div>
            </div>

            <button onClick={() => onSave(form)} className="px-10 py-3 bg-white text-black font-bold rounded-xl flex items-center gap-2 hover:bg-midnight hover:text-white transition-all"><Save size={18}/> Save Changes</button>
        </div>
    );
};

const SkillsEditor = ({ skills, onAdd, onUpdate, onRemove }: any) => {
    const handleAdd = () => {
        onAdd({ id: Date.now().toString(), name: 'New Skill', iconName: 'Code', color: 'text-white', bg: 'bg-white/10' });
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Arsenal Management</h1>
                <button onClick={handleAdd} className="bg-white text-black px-4 py-2 rounded-lg font-bold flex items-center gap-2"><Plus size={18}/> Add Tech</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {skills.map((s: any) => (
                    <div key={s.id} className="bg-[#1a1a1a] p-4 rounded-xl border border-white/5 space-y-3 relative group">
                        <button onClick={() => onRemove(s.id)} className="absolute top-2 right-2 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button>
                        <Input label="Display Name" value={s.name} onChange={(e: any) => onUpdate({...s, name: e.target.value})} />
                        <Input label="Icon Name (Lucide)" value={s.iconName} onChange={(e: any) => onUpdate({...s, iconName: e.target.value})} />
                    </div>
                ))}
            </div>
        </div>
    );
};

const ServicesEditor = ({ services, onAdd, onUpdate, onRemove }: any) => {
    const handleAdd = () => {
        onAdd({ id: Date.now().toString(), title: 'New Service', description: 'Service description.', iconName: 'Layers' });
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Areas of Expertise</h1>
                <button onClick={handleAdd} className="bg-white text-black px-4 py-2 rounded-lg font-bold flex items-center gap-2"><Plus size={18}/> Add Entry</button>
            </div>
            <div className="space-y-4">
                {services.map((s: any) => (
                    <div key={s.id} className="bg-[#1a1a1a] p-6 rounded-xl border border-white/5 relative group space-y-4">
                        <button onClick={() => onRemove(s.id)} className="absolute top-2 right-2 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Service Title" value={s.title} onChange={(v: any) => onUpdate({...s, title: v.target.value})} />
                            <Input label="Icon Name (Lucide)" value={s.iconName} onChange={(v: any) => onUpdate({...s, iconName: v.target.value})} />
                        </div>
                        <TextArea label="Description" value={s.description} onChange={(v: any) => onUpdate({...s, description: v.target.value})} rows={2} />
                    </div>
                ))}
            </div>
        </div>
    );
};

const AchievementsEditor = ({ achievements, onAdd, onUpdate, onRemove }: any) => {
    const handleAdd = () => {
        onAdd({ id: Date.now().toString(), imageUrl: '', label: 'Machine Completed', platform: 'HTB', date: new Date().toISOString().slice(0, 10) });
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Achievements</h1>
                    <p className="text-gray-500 text-sm mt-1 max-w-lg">Upload proof-of-completion screenshots (e.g. HTB's "Congratulations" screen). No machine name field on purpose — HTB's rules allow showing you completed an active machine, not detailing it.</p>
                </div>
                <button onClick={handleAdd} className="shrink-0 bg-white text-black px-4 py-2 rounded-lg font-bold flex items-center gap-2"><Plus size={18}/> Add</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {achievements.map((a: any) => (
                    <div key={a.id} className="bg-[#1a1a1a] p-4 rounded-xl border border-white/5 space-y-3 relative group">
                        <button onClick={() => onRemove(a.id)} className="absolute top-2 right-2 z-10 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 rounded-full p-1"><Trash2 size={14}/></button>
                        {a.imageUrl ? (
                            <img src={a.imageUrl} alt={a.label} className="w-full h-36 object-cover rounded-lg border border-white/10" />
                        ) : (
                            <div className="w-full h-36 rounded-lg border border-dashed border-white/10 flex items-center justify-center text-gray-600 text-xs">No image yet</div>
                        )}
                        <Input label="Screenshot" value={a.imageUrl} isImage onChange={(e: any) => onUpdate({...a, imageUrl: e.target.value})} />
                        <Input label="Label" value={a.label} onChange={(e: any) => onUpdate({...a, label: e.target.value})} placeholder="e.g. Active Machine — Pwned" />
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Platform</label>
                                <select value={a.platform} onChange={(e: any) => onUpdate({...a, platform: e.target.value})} className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-3 text-white text-sm focus:outline-none focus:border-purple-500">
                                    <option value="HTB">HTB</option>
                                    <option value="THM">THM</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <Input label="Date" type="date" value={a.date} onChange={(e: any) => onUpdate({...a, date: e.target.value})} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ExperienceEditor = ({ items, onAdd, onUpdate, onRemove }: any) => {
    const handleAdd = () => {
        onAdd({ id: Date.now().toString(), year: '2023 - Present', role: 'Role Name', company: 'Company Name', description: 'Description', tech: [], logo: '?' });
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Experience Timeline</h1>
                <button onClick={handleAdd} className="bg-white text-black px-4 py-2 rounded-lg font-bold flex items-center gap-2"><Plus size={18}/> Add Role</button>
            </div>
            <div className="space-y-4">
                {items.map((e: any) => (
                    <div key={e.id} className="bg-[#1a1a1a] p-6 rounded-xl border border-white/5 space-y-4 relative group">
                        <button onClick={() => onRemove(e.id)} className="absolute top-2 right-2 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Input label="Year Range" value={e.year} onChange={(v: any) => onUpdate({...e, year: v.target.value})} />
                            <Input label="Role" value={e.role} onChange={(v: any) => onUpdate({...e, role: v.target.value})} />
                            <Input label="Company" value={e.company} onChange={(v: any) => onUpdate({...e, company: v.target.value})} />
                            <Input label="Logo (Text/URL)" value={e.logo} onChange={(v: any) => onUpdate({...e, logo: v.target.value})} isImage={true} placeholder="Initials or Image URL" />
                        </div>
                        <TextArea label="Description" value={e.description} onChange={(v: any) => onUpdate({...e, description: v.target.value})} rows={2} />
                        <TagInput label="Tech Stack" tags={e.tech || []} onChange={(tags) => onUpdate({...e, tech: tags})} />
                    </div>
                ))}
            </div>
        </div>
    );
};

const EducationEditor = ({ items, onAdd, onUpdate, onRemove }: any) => {
    const handleAdd = () => {
        onAdd({ id: Date.now().toString(), year: '2024', title: 'New Degree', institution: 'University', color: 'blue', status: 'Ongoing' });
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Education Timeline</h1>
                <button onClick={handleAdd} className="bg-white text-black px-4 py-2 rounded-lg font-bold flex items-center gap-2"><Plus size={18}/> Add Entry</button>
            </div>
            <div className="space-y-4">
                {items.map((e: any) => (
                    <div key={e.id} className="bg-[#1a1a1a] p-6 rounded-xl border border-white/5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end relative group">
                        <button onClick={() => onRemove(e.id)} className="absolute top-2 right-2 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button>
                        <Input label="Year Range" value={e.year} onChange={(v: any) => onUpdate({...e, year: v.target.value})} />
                        <Input label="Title" value={e.title} onChange={(v: any) => onUpdate({...e, title: v.target.value})} />
                        <Input label="Institution" value={e.institution} onChange={(v: any) => onUpdate({...e, institution: v.target.value})} />
                        <div className="space-y-1 w-full">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Status</label>
                            <select 
                                value={e.status || 'Completed'} 
                                onChange={(ev) => onUpdate({...e, status: ev.target.value})}
                                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors text-sm appearance-none"
                            >
                                <option value="Completed">Completed</option>
                                <option value="Ongoing">Ongoing</option>
                            </select>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const CollectionEditor = ({ title, category, items, onAdd, onUpdate, onRemove }: any) => {
    const [editingId, setEditingId] = useState<string | null>(null);

    const handleCreate = () => {
        // Auto-number sequentially within this category (01, 02, 03, ...)
        // instead of always starting a new item at '01'.
        const nextNumber = String(items.length + 1).padStart(2, '0');
        const newItem: Project = {
            id: Date.now().toString(),
            number: nextNumber,
            title: 'New ' + category,
            role: category === 'blog' ? 'Guest Author' : 'Lead Developer', 
            category: category,
            description: category === 'blog' ? 'A compelling summary for your new article, inviting readers to delve deeper into the insights within.' : 'Short summary here...',
            thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2070', // Default image
            techStack: category === 'blog' ? ['AI', 'Tech Insights'] : [], 
            keyFeatures: [],
            contentBlocks: category === 'blog' ? [
                { type: 'text', value: 'This is the first paragraph of your new blog post. Use **bold** syntax to highlight words.' },
                { type: 'header', value: 'Introduction' }
            ] : [],
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            readTime: '5 min read'
        };
        onAdd(newItem);
        setEditingId(newItem.id);
    };

    if (editingId) {
        const item = items.find((i: any) => i.id === editingId);
        if (!item) return null;

        const addBlock = (type: 'text' | 'image' | 'header' | 'code' | 'list') => {
            const newBlock: any = { type };
            if (type === 'list') {
                newBlock.items = ['List Item 1', 'List Item 2'];
            } else {
                newBlock.value = '';
            }
            const newBlocks = [...(item.contentBlocks || []), newBlock];
            onUpdate({ ...item, contentBlocks: newBlocks });
        };

        const updateBlock = (idx: number, field: string, val: any) => {
            const newBlocks = [...(item.contentBlocks || [])];
            newBlocks[idx] = { ...newBlocks[idx], [field]: val };
            onUpdate({ ...item, contentBlocks: newBlocks });
        };

        const removeBlock = (idx: number) => {
            const newBlocks = item.contentBlocks.filter((_: any, i: number) => i !== idx);
            onUpdate({ ...item, contentBlocks: newBlocks });
        };

        // Date helper functions
        const formatDateForInput = (dateString: string) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return '';
            return date.toISOString().split('T')[0];
        };

        const formatDateForDisplay = (isoDate: string) => {
            if (!isoDate) return '';
            const date = new Date(isoDate);
            // Maintain the "Oct 12, 2023" format
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        };

        return (
            <div className="space-y-8 pb-32">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold flex items-center gap-2"><Edit className="text-midnight"/> Edit {category}</h2>
                    <button onClick={() => setEditingId(null)} className="text-gray-400 hover:text-white flex items-center gap-1"><ChevronLeft size={16}/> Back to Dashboard</button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* LEFT COLUMN: Metadata */}
                    <div className="space-y-4">
                        <Input label="Display Title" value={item.title} onChange={(e: any) => onUpdate({...item, title: e.target.value})} />
                        <Input label="Display Number (e.g. 01, 02, 03)" value={item.number} onChange={(e: any) => onUpdate({...item, number: e.target.value})} />
                        <TextArea label="Short Description (card preview text)" value={item.description} onChange={(e: any) => onUpdate({...item, description: e.target.value})} rows={3} placeholder="A short summary shown on the grid card and detail page header." />
                        <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Grid Thumbnail</h4>
                            <Input value={item.thumbnailUrl} onChange={(e: any) => onUpdate({...item, thumbnailUrl: e.target.value})} isImage={true} placeholder="Main Cover Image URL" />
                            <p className="text-[10px] text-gray-500 mt-2">This image is used for the card preview in the showcase grid. It does not appear in the article body unless added as a content block.</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1 w-full">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Date</label>
                                <div className="relative flex items-center">
                                    <div className="absolute left-3 text-gray-500"><Calendar size={14}/></div>
                                    <input 
                                        type="date"
                                        value={formatDateForInput(item.date)}
                                        onChange={(e) => onUpdate({...item, date: formatDateForDisplay(e.target.value)})}
                                        className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg pl-9 px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors text-sm [color-scheme:dark]"
                                    />
                                </div>
                            </div>
                            <Input label="Sub-role / Label" value={item.role} onChange={(e: any) => onUpdate({...item, role: e.target.value})} />
                        </div>
                        <TagInput label="Technologies Used" tags={item.techStack} onChange={(tags) => onUpdate({...item, techStack: tags})} />
                        {category !== 'blog' && <TagInput label="Core Project Features" tags={item.keyFeatures || []} onChange={(tags) => onUpdate({...item, keyFeatures: tags})} />}
                        {category === 'project' && <Input label="Live Demo URL" value={item.link} onChange={(e: any) => onUpdate({...item, link: e.target.value})} />}
                        {category === 'project' && <Input label="Source (GitHub)" value={item.githubLink} onChange={(e: any) => onUpdate({...item, githubLink: e.target.value})} />}
                        {category === 'blog' && <Input label="Read Time (e.g., '5 min read')" value={item.readTime} onChange={(e: any) => onUpdate({...item, readTime: e.target.value})} />}
                    </div>

                    {/* RIGHT COLUMN: Content Blocks */}
                    <div className="bg-black/20 p-6 rounded-2xl border border-white/5 space-y-6">
                        <h3 className="text-lg font-bold flex items-center gap-2 text-white/70 uppercase text-xs tracking-widest"><GripVertical size={16}/> Article Content Blocks</h3>
                        <p className="text-xs text-gray-500 -mt-4">Add multiple text, image, code, list, or header blocks. They will be displayed in order.</p>
                        
                        <div className="space-y-4">
                            {(item.contentBlocks || []).map((block: ContentBlock, idx: number) => (
                                <div key={idx} className="group relative bg-[#1a1a1a] p-4 rounded-xl border border-white/5">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase">
                                            {block.type === 'text' && <AlignLeft size={14}/>}
                                            {block.type === 'image' && <ImageIcon size={14}/>}
                                            {block.type === 'header' && <Type size={14}/>}
                                            {block.type === 'code' && <Terminal size={14}/>}
                                            {block.type === 'list' && <List size={14}/>}
                                            {block.type} Block
                                        </div>
                                        <button onClick={() => removeBlock(idx)} className="text-gray-600 hover:text-red-500 transition-colors"><Trash2 size={14}/></button>
                                    </div>
                                    
                                    {block.type === 'text' && (
                                        <>
                                            <TextArea value={block.value} onChange={(e: any) => updateBlock(idx, 'value', e.target.value)} rows={4} placeholder="Write your paragraph here. Use **bold** for emphasis." />
                                            <p className="text-[10px] text-gray-600 mt-1">Tip: Use <code>**text**</code> to bold, line breaks are preserved.</p>
                                        </>
                                    )}

                                    {block.type === 'header' && (
                                        <Input value={block.value} onChange={(e: any) => updateBlock(idx, 'value', e.target.value)} placeholder="Subheader Title" />
                                    )}

                                    {block.type === 'code' && (
                                        <div className="space-y-2">
                                            <Input value={block.language || ''} onChange={(e: any) => updateBlock(idx, 'language', e.target.value)} placeholder="Language (e.g. javascript, bash)" />
                                            <TextArea value={block.value} onChange={(e: any) => updateBlock(idx, 'value', e.target.value)} rows={6} placeholder="Paste code snippet here..." />
                                        </div>
                                    )}

                                    {block.type === 'list' && (
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">List Items (One per line)</label>
                                            <TextArea 
                                                value={block.items?.join('\n')} 
                                                onChange={(e: any) => updateBlock(idx, 'items', e.target.value.split('\n'))} 
                                                rows={4} 
                                                placeholder="Item 1&#10;Item 2&#10;Item 3" 
                                            />
                                        </div>
                                    )}

                                    {block.type === 'image' && (
                                        <div className="space-y-3">
                                            <Input 
                                                value={block.value} 
                                                onChange={(e: any) => updateBlock(idx, 'value', e.target.value)} 
                                                isImage={true} 
                                                placeholder="Image URL..." 
                                                id={`block-img-${idx}`}
                                            />
                                            <Input value={block.caption} onChange={(e: any) => updateBlock(idx, 'caption', e.target.value)} placeholder="Caption (Optional)" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-2 pt-4">
                            <button onClick={() => addBlock('text')} className="flex-1 min-w-[100px] py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"><AlignLeft size={14}/> + Text</button>
                            <button onClick={() => addBlock('header')} className="flex-1 min-w-[100px] py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"><Type size={14}/> + Header</button>
                            <button onClick={() => addBlock('list')} className="flex-1 min-w-[100px] py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"><List size={14}/> + List</button>
                            <button onClick={() => addBlock('code')} className="flex-1 min-w-[100px] py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"><Terminal size={14}/> + Code</button>
                            <button onClick={() => addBlock('image')} className="flex-1 min-w-[100px] py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"><ImageIcon size={14}/> + Image</button>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-4 border-t border-white/5 pt-8">
                    <button onClick={() => { if(confirm('Erase this item?')) { onRemove(item.id); setEditingId(null); } }} className="px-6 py-2 text-red-500 hover:bg-red-500/10 rounded-lg text-sm font-bold">Remove Permanently</button>
                    <button onClick={() => setEditingId(null)} className="px-10 py-2 bg-white text-black font-bold rounded-lg shadow-lg">Finalize Entry</button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">{title} Repository</h2>
                <button onClick={handleCreate} className="bg-white text-black px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-midnight hover:text-white transition-all"><Plus size={18}/> New {category}</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {items.map((item: any) => (
                    <div key={item.id} className="bg-[#1a1a1a] border border-white/5 rounded-xl overflow-hidden group hover:border-midnight/50 transition-all flex flex-col">
                        <div className="h-40 bg-gray-800 relative overflow-hidden">
                            <img src={item.thumbnailUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] font-mono text-white/70">{item.date}</div>
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between">
                            <h4 className="font-bold text-white text-sm line-clamp-1 mb-4">{item.title}</h4>
                            <button onClick={() => setEditingId(item.id)} className="w-full py-2 bg-white/5 hover:bg-midnight hover:text-white rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all">Modify Entry</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
