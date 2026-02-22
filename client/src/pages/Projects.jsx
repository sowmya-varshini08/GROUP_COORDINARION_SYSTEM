import React, { useState, useEffect } from 'react';
import { FolderKanban, Plus, Calendar, Users, ChevronRight, Loader2 } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Projects = () => {
    const { user } = useAuth();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [newProject, setNewProject] = useState({ title: '', description: '', deadline: '', inviteCode: '' });
    const [joinCode, setJoinCode] = useState('');
    const [joining, setJoining] = useState(false);

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const { data } = await api.get('/data/projects');
            setProjects(data);
        } catch (err) {
            console.error('Error fetching projects:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            await api.post('/data/projects', newProject);
            setShowModal(false);
            setNewProject({ title: '', description: '', deadline: '', inviteCode: '' });
            fetchProjects();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create project');
        }
    };

    const handleJoinProject = async (e) => {
        e.preventDefault();
        setJoining(true);
        try {
            await api.post('/data/projects/join', { inviteCode: joinCode });
            setShowJoinModal(false);
            setJoinCode('');
            fetchProjects();
            alert('Successfully joined the project!');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to join project. Please check the code.');
        } finally {
            setJoining(false);
        }
    };

    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
                    <p className="text-slate-500">Manage and track your team's initiatives.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowJoinModal(true)}
                        className="btn-secondary flex items-center gap-2 px-6"
                    >
                        <Users size={20} />
                        Join Project
                    </button>
                    {user?.role === 'Admin' && (
                        <button
                            onClick={() => setShowModal(true)}
                            className="btn-primary flex items-center gap-2 px-6"
                        >
                            <Plus size={20} />
                            New Project
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {projects.map((project) => (
                    <div key={project._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden">
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center">
                                    <FolderKanban size={24} />
                                </div>
                                <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">
                                    {project.members?.length || 0} Members
                                </span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-primary-600 transition-colors">{project.title}</h3>
                            <p className="text-slate-500 text-sm mb-4 line-clamp-2">{project.description}</p>

                            {user?.role === 'Admin' && (
                                <div className="mb-4 p-2 bg-primary-50 rounded-lg flex items-center justify-between">
                                    <span className="text-[10px] uppercase tracking-wider font-bold text-primary-400">Invite Code</span>
                                    <span className="text-sm font-mono font-bold text-primary-700">{project.inviteCode}</span>
                                </div>
                            )}

                            <div className="flex items-center gap-4 text-xs font-medium text-slate-400 mb-6">
                                <div className="flex items-center gap-1">
                                    <Calendar size={14} />
                                    <span>Due {new Date(project.deadline).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Users size={14} />
                                    <span>By {project.createdBy?.name}</span>
                                </div>
                            </div>

                            <button className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 group/btn">
                                Open Dashboard
                                <ChevronRight className="group-hover/btn:translate-x-1 transition-transform" size={16} />
                            </button>
                        </div>
                    </div>
                ))}

                {projects.length === 0 && (
                    <div className="col-span-full py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl text-center">
                        <FolderKanban size={48} className="mx-auto text-slate-300 mb-4" />
                        <h3 className="text-lg font-bold text-slate-900">No projects yet</h3>
                        <p className="text-slate-500 mb-8 text-sm">Join an existing project or create a new one.</p>
                        <div className="flex justify-center gap-4">
                            <button onClick={() => setShowJoinModal(true)} className="btn-secondary">Join Project</button>
                            {user?.role === 'Admin' && (
                                <button onClick={() => setShowModal(true)} className="btn-primary">Create Your First Project</button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Create Project Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200 border border-slate-200">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">New Project</h2>
                            <form onSubmit={handleCreateProject} className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Project Title</label>
                                    <input
                                        type="text" required
                                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                        placeholder="e.g. Q4 Growth Strategy"
                                        value={newProject.title}
                                        onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Description</label>
                                    <textarea
                                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none h-24 resize-none"
                                        placeholder="Briefly describe the project goals..."
                                        value={newProject.description}
                                        onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                                    ></textarea>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Deadline</label>
                                    <input
                                        type="date" required
                                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                        value={newProject.deadline}
                                        onChange={(e) => setNewProject({ ...newProject, deadline: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Invite Code (Optional)</label>
                                    <input
                                        type="text"
                                        maxLength={10}
                                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none uppercase font-mono"
                                        placeholder="LEAVE BLANK FOR RANDOM"
                                        value={newProject.inviteCode}
                                        onChange={(e) => setNewProject({ ...newProject, inviteCode: e.target.value.toUpperCase() })}
                                    />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 transition-colors"
                                    >
                                        Create Project
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Join Project Modal */}
            {showJoinModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200 border border-slate-200">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-slate-900 mb-2 text-center">Join Project</h2>
                            <p className="text-slate-500 text-sm text-center mb-6">Enter the 6-character invite code provided by your manager.</p>

                            <form onSubmit={handleJoinProject} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700">Invite Code</label>
                                    <input
                                        type="text" required
                                        maxLength={10}
                                        className="w-full px-4 py-4 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none text-center text-3xl font-black tracking-[0.5em] font-mono text-primary-600 uppercase"
                                        placeholder="······"
                                        value={joinCode}
                                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                                    />
                                </div>

                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowJoinModal(false)}
                                        className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={joining}
                                        className="flex-1 py-3 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
                                    >
                                        {joining ? <Loader2 className="animate-spin" size={20} /> : 'Join Project'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Projects;
