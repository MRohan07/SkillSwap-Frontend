import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ManagedSkill, SkillCategory } from '../../types';
import {
 Sparkles,
 Plus,
 Search,
 Filter,
 Layers,
 TrendingUp,
 AlertCircle,
 Archive,
 RotateCcw,
 Edit2,
 CheckCircle,
 BookOpen,
 X,
} from 'lucide-react';

export const AdminSkillsView: React.FC = () => {
  const { skills: appSkills, showToast } = useApp();

  const [skills, setSkills] = useState<ManagedSkill[]>(appSkills || []);
  const [categories, setCategories] = useState<SkillCategory[]>([
    { id: 'c1', name: 'Programming & Development', description: 'Core languages and architectures', color: '#4f46e5', iconName: 'Code', skillCount: 12 },
    { id: 'c2', name: 'Web Development', description: 'Frontend, backend, fullstack', color: '#0284c7', iconName: 'Globe', skillCount: 18 },
    { id: 'c3', name: 'Data Structures & Algorithms', description: 'Problem solving and coding interviews', color: '#10b981', iconName: 'Terminal', skillCount: 15 },
    { id: 'c4', name: 'AI & Data Science', description: 'Machine learning, ML ops, data analysis', color: '#f59e0b', iconName: 'Cpu', skillCount: 9 },
  ]);
  const [activeTab, setActiveTab] = useState<'SKILLS' | 'CATEGORIES' | 'GAPS'>('SKILLS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // New Skill Modal
  const [showAddSkillModal, setShowAddSkillModal] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Programming & Development');
  const [newSkillDesc, setNewSkillDesc] = useState('');

  // New Category Modal
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatColor, setNewCatColor] = useState('#4f46e5');

  const filteredSkills = skills.filter((sk) => {
    if (selectedCategory !== 'ALL' && sk.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        sk.name.toLowerCase().includes(q) ||
        sk.category.toLowerCase().includes(q) ||
        sk.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    const created: ManagedSkill = {
      id: 'sk_' + Date.now(),
      name: newSkillName.trim(),
      category: newSkillCategory,
      description: newSkillDesc.trim() || 'Standardized curriculum topic',
      status: 'ACTIVE',
      demandCount: 50,
      supplyCount: 20,
      updatedAt: 'Just now',
    };

    setSkills((prev) => [created, ...prev]);
    setShowAddSkillModal(false);
    setNewSkillName('');
    setNewSkillDesc('');
    showToast({
      type: 'success',
      title: 'Skill Registered',
      message: `"${created.name}" is now part of the platform taxonomy.`,
    });
  };

  const handleToggleArchive = (skillId: string) => {
    setSkills((prev) =>
      prev.map((s) =>
        s.id === skillId
          ? { ...s, status: s.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE' }
          : s
      )
    );
    showToast({
      type: 'info',
      title: 'Status Updated',
      message: 'Skill availability updated.',
    });
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCategory: SkillCategory = {
      id: 'cat_' + Date.now(),
      name: newCatName.trim(),
      description: newCatDesc.trim(),
      color: newCatColor,
      iconName: 'BookOpen',
      skillCount: 0,
    };

    setCategories((prev) => [newCategory, ...prev]);
    setShowAddCatModal(false);
    setNewCatName('');
    setNewCatDesc('');
    showToast({
      type: 'success',
      title: 'Category Created',
      message: `Taxonomy category "${newCatName}" created.`,
    });
  };

 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 {/* Header */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 Skill Taxonomy & Curriculum Management
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Standardize academic skill definitions, monitor campus supply vs demand deficits, and categorize offerings.
 </p>
 </div>

 <div className="flex items-center gap-2">
 <button
 onClick={() => setShowAddCatModal(true)}
 className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-bold transition flex items-center gap-1.5"
 >
 <Layers className="w-4 h-4" />
 + Category
 </button>
 <button
 onClick={() => setShowAddSkillModal(true)}
 className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
 >
 <Plus className="w-4 h-4" />
 Add New Skill
 </button>
 </div>
 </div>

 {/* Tabs */}
 <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
 <button
 onClick={() => setActiveTab('SKILLS')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
 activeTab === 'SKILLS'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Curriculum Registry ({skills.length})
 </button>
 <button
 onClick={() => setActiveTab('CATEGORIES')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
 activeTab === 'CATEGORIES'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Categories ({categories.length})
 </button>
 <button
 onClick={() => setActiveTab('GAPS')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
 activeTab === 'GAPS'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Supply vs Demand Gaps
 </button>
 </div>

 {/* SKILLS TAB */}
 {activeTab === 'SKILLS' && (
 <div className="space-y-4">
          {/* Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search skills by name, keywords, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:border-indigo-500 focus:outline-hidden"
            >
 <option value="ALL">All Categories</option>
 {categories.map((c) => (
 <option key={c.id} value={c.name}>{c.name}</option>
 ))}
 </select>
 </div>

 {/* Table */}
 <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
 <table className="w-full text-left border-collapse text-xs">
 <thead>
 <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
 <th className="py-3.5 px-4">Skill Title</th>
 <th className="py-3.5 px-4">Category</th>
 <th className="py-3.5 px-4">Demand vs Supply</th>
 <th className="py-3.5 px-4">Status</th>
 <th className="py-3.5 px-4">Updated</th>
 <th className="py-3.5 px-4 text-right">Actions</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-slate-100 font-medium">
 {filteredSkills.map((sk) => {
 const gap = (sk.demandCount || 0) - (sk.supplyCount || 0);

 return (
 <tr key={sk.id} className="hover:bg-slate-50/80 transition">
 <td className="py-3.5 px-4">
 <span className="font-bold text-slate-900 block">{sk.name}</span>
 <span className="text-[11px] text-slate-400 truncate max-w-xs block">{sk.description}</span>
 </td>
 <td className="py-3.5 px-4">
 <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold">
 {sk.category}
 </span>
 </td>
 <td className="py-3.5 px-4">
 <div className="flex items-center gap-2">
 <span className="text-rose-600 font-semibold">{sk.demandCount || 0} Learners</span>
 <span className="text-slate-300">•</span>
 <span className="text-indigo-600 font-semibold">{sk.supplyCount || 0} Mentors</span>
 {gap > 100 && (
 <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold uppercase">
 High Shortage
 </span>
 )}
 </div>
 </td>
 <td className="py-3.5 px-4">
 <span
 className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
 sk.status === 'ACTIVE'
 ? 'bg-emerald-50 text-emerald-700 '
 : 'bg-slate-100 text-slate-500'
 }`}
 >
 {sk.status}
 </span>
 </td>
 <td className="py-3.5 px-4 text-slate-400 text-[11px]">{sk.updatedAt}</td>
 <td className="py-3.5 px-4 text-right">
 <button
 onClick={() => handleToggleArchive(sk.id)}
 title={sk.status === 'ACTIVE' ? 'Archive Skill' : 'Restore Skill'}
 className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
 >
 {sk.status === 'ACTIVE' ? <Archive className="w-4 h-4 text-rose-500" /> : <RotateCcw className="w-4 h-4 text-emerald-600" />}
 </button>
 </td>
 </tr>
 );
 })}
 </tbody>
 </table>
 </div>
 </div>
 )}

 {/* CATEGORIES TAB */}
 {activeTab === 'CATEGORIES' && (
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
 {categories.map((cat) => (
 <div
 key={cat.id}
 className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
 >
 <div className="flex items-center justify-between">
 <div className="flex items-center gap-2.5">
 <div
 className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold"
 style={{ backgroundColor: cat.color }}
 >
 <BookOpen className="w-4 h-4" />
 </div>
 <h4 className="font-bold text-slate-900 text-sm">{cat.name}</h4>
 </div>
 <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 ">
 {skills.filter((s) => s.category === cat.name).length} Skills
 </span>
 </div>
 <p className="text-xs text-slate-500 leading-relaxed">{cat.description}</p>
 </div>
 ))}
 </div>
 )}

 {/* GAPS TAB */}
 {activeTab === 'GAPS' && (
 <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
 <div>
 <h3 className="text-base font-bold text-slate-900 ">Campus Skill Supply Gaps & Incentive Rebalancing</h3>
 <p className="text-xs text-slate-500">Skills with high student demand but inadequate peer teachers. Platform algorithms dynamically reward 1.5x credits for teaching these deficit areas.</p>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {skills
 .map((s) => ({ ...s, gap: (s.demandCount || 0) - (s.supplyCount || 0) }))
 .sort((a, b) => b.gap - a.gap)
 .slice(0, 6)
 .map((item) => (
 <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
 <div className="flex justify-between items-center">
 <span className="font-bold text-slate-900 text-sm">{item.name}</span>
 <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10px]">
 +{item.gap} Unmet Demand
 </span>
 </div>
 <div className="space-y-1">
 <div className="flex justify-between text-[11px] text-slate-500">
 <span>Demand: <strong>{item.demandCount} students</strong></span>
 <span>Supply: <strong>{item.supplyCount} mentors</strong></span>
 </div>
 <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden flex">
 <div className="h-full bg-indigo-600" style={{ width: `${Math.min(100, ((item.supplyCount || 1) / (item.demandCount || 1)) * 100)}%` }} />
 <div className="h-full bg-rose-500" style={{ width: `${Math.max(0, 100 - ((item.supplyCount || 1) / (item.demandCount || 1)) * 100)}%` }} />
 </div>
 </div>
 <div className="text-[11px] text-slate-600 bg-white p-2.5 rounded-xl border border-slate-100 ">
 💡 Suggested Action: Broadcast creator bounty to campus coding clubs to submit courses for {item.name}.
 </div>
 </div>
 ))}
 </div>
 </div>
 )}

 {/* Add Skill Modal */}
 {showAddSkillModal && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
 <form onSubmit={handleCreateSkill} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex justify-between items-center">
 <h3 className="text-base font-bold text-slate-900 ">Register Standard Skill</h3>
 <button type="button" onClick={() => setShowAddSkillModal(false)} className="text-slate-400 hover:text-slate-600">
 <X className="w-5 h-5" />
 </button>
 </div>

 <div className="space-y-3 text-xs">
 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Skill Name *</label>
 <input
 type="text"
 required
 placeholder="e.g. Next.js App Router"
 value={newSkillName}
 onChange={(e) => setNewSkillName(e.target.value)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 "
 />
 </div>

 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Category</label>
 <select
 value={newSkillCategory}
 onChange={(e) => setNewSkillCategory(e.target.value)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-semibold"
 >
 {categories.map((c) => (
 <option key={c.id} value={c.name}>{c.name}</option>
 ))}
 </select>
 </div>

 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Description / Syllabus</label>
 <textarea
 rows={2}
 placeholder="Standardized skill requirements..."
 value={newSkillDesc}
 onChange={(e) => setNewSkillDesc(e.target.value)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 "
 />
 </div>
 </div>

 <div className="flex justify-end gap-2 pt-2">
 <button
 type="button"
 onClick={() => setShowAddSkillModal(false)}
 className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
 >
 Cancel
 </button>
 <button
 type="submit"
 className="px-5 py-2 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
 >
 Add to Registry
 </button>
 </div>
 </form>
 </div>
 )}

 {/* Add Category Modal */}
 {showAddCatModal && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
 <form onSubmit={handleCreateCategory} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex justify-between items-center">
 <h3 className="text-base font-bold text-slate-900 ">Create Skill Category</h3>
 <button type="button" onClick={() => setShowAddCatModal(false)} className="text-slate-400 hover:text-slate-600">
 <X className="w-5 h-5" />
 </button>
 </div>

 <div className="space-y-3 text-xs">
 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Category Name *</label>
 <input
 type="text"
 required
 placeholder="e.g. Cloud & DevOps"
 value={newCatName}
 onChange={(e) => setNewCatName(e.target.value)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 "
 />
 </div>

 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Description</label>
 <textarea
 rows={2}
 placeholder="Category scope and coverage..."
 value={newCatDesc}
 onChange={(e) => setNewCatDesc(e.target.value)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 "
 />
 </div>

 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Theme Accent Color</label>
 <input
 type="color"
 value={newCatColor}
 onChange={(e) => setNewCatColor(e.target.value)}
 className="w-full h-10 rounded-xl cursor-pointer border border-slate-300 p-1 bg-slate-50 "
 />
 </div>
 </div>

 <div className="flex justify-end gap-2 pt-2">
 <button
 type="button"
 onClick={() => setShowAddCatModal(false)}
 className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
 >
 Cancel
 </button>
 <button
 type="submit"
 className="px-5 py-2 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
 >
 Save Category
 </button>
 </div>
 </form>
 </div>
 )}
 </div>
 );
};
