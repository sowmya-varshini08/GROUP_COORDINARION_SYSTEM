import React, { useState, useEffect } from 'react';
import { CheckSquare, Plus, Filter, SortAsc, Clock, Loader2, User, Flag } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Tasks = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', description: '', project: '', assignedTo: '', priority: 'Medium', dueDate: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [taskRes, projRes] = await Promise.all([
                api.get('/data/tasks'),
                api.get('/data/projects')
            ]);
            setTasks(taskRes.data);
            setProjects(projRes.data);
            if (projRes.data.length > 0) {
                setNewTask(prev => ({ ...prev, project: projRes.data[0]._id }));
            }
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await api.put(`/data/tasks/${id}/status`, { status });
            fetchData();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await api.post('/data/tasks', newTask);
            setShowModal(false);
            setNewTask({ title: '', description: '', project: projects[0]?._id, assignedTo: '', priority: 'Medium', dueDate: '' });
            fetchData();
        } catch (err) {
            alert('Failed to create task');
        }
    };

    const getPriorityColor = (p) => {
        switch (p) {
            case 'High': return 'text-red-600 bg-red-100';
            case 'Medium': return 'text-amber-600 bg-amber-100';
            default: return 'text-slate-600 bg-slate-100';
        }
    };

    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
                    <p className="text-slate-500">Track and manage individual action items.</p>
                </div>
                {user?.role === 'Admin' && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn-primary flex items-center gap-2"
                    >
                        <Plus size={20} />
                        Create Task
                    </button>
                )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
                    <div className="flex gap-2">
                        <button className="px-4 py-2 text-sm font-semibold text-primary-600 bg-primary-50 rounded-lg">All Tasks</button>
                        <button className="px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 rounded-lg">Pending</button>
                        <button className="px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 rounded-lg">Completed</button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                                <th className="px-6 py-4">Task Details</th>
                                <th className="px-6 py-4">Project</th>
                                <th className="px-6 py-4">Assigned To</th>
                                <th className="px-6 py-4">Priority</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Due Date</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {tasks.map((task) => (
                                <tr key={task._id} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-10 rounded-full ${task.priority === 'High' ? 'bg-red-400' : task.priority === 'Medium' ? 'bg-amber-400' : 'bg-slate-300'}`}></div>
                                            <div>
                                                <p className="font-semibold text-slate-900">{task.title}</p>
                                                <p className="text-xs text-slate-500 truncate max-w-[200px]">{task.description}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{task.project?.title}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                <User size={14} />
                                            </div>
                                            <span className="text-sm font-medium">{task.assignedTo?.name || 'Unassigned'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${getPriorityColor(task.priority)}`}>
                                            {task.priority}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${task.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                            task.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                                            }`}>
                                            {task.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500">
                                        <div className="flex items-center gap-2">
                                            <Clock size={14} />
                                            {new Date(task.dueDate).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {task.status !== 'Completed' && (
                                            <button
                                                onClick={() => handleStatusUpdate(task._id, task.status === 'Pending' ? 'In Progress' : 'Completed')}
                                                className="text-primary-600 hover:text-primary-800 text-sm font-bold"
                                            >
                                                {task.status === 'Pending' ? 'Start' : 'Finish'}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {tasks.length === 0 && (
                        <div className="p-20 text-center">
                            <CheckSquare size={48} className="mx-auto text-slate-200 mb-4" />
                            <p className="text-slate-500">No tasks found for your organization.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Task Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200 border border-slate-200">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Assign New Task</h2>
                            <form onSubmit={handleCreateTask} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1 col-span-2">
                                        <label className="text-sm font-semibold text-slate-700">Task Title</label>
                                        <input
                                            type="text" required
                                            className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                            value={newTask.title}
                                            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1 col-span-2">
                                        <label className="text-sm font-semibold text-slate-700">Description</label>
                                        <textarea
                                            className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none h-20 resize-none"
                                            value={newTask.description}
                                            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                        ></textarea>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700">Project</label>
                                        <select
                                            className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none"
                                            value={newTask.project}
                                            onChange={(e) => setNewTask({ ...newTask, project: e.target.value })}
                                        >
                                            {projects.map(p => <option key={p._id} value={p._id}>{p.title}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700">Priority</label>
                                        <select
                                            className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none"
                                            value={newTask.priority}
                                            onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                        >
                                            <option>Low</option>
                                            <option>Medium</option>
                                            <option>High</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700">Due Date</label>
                                        <input
                                            type="date" required
                                            className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none"
                                            value={newTask.dueDate}
                                            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700">Assign To (User ID)</label>
                                        <input
                                            type="text"
                                            placeholder="Member ID..."
                                            className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none"
                                            value={newTask.assignedTo}
                                            onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                                        />
                                    </div>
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
                                        Create Task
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

export default Tasks;
