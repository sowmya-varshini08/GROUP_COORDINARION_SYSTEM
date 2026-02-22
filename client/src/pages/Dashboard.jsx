import React, { useState, useEffect } from 'react';
import { LayoutDashboard, CheckCircle, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalProjects: 0,
        activeTasks: 0,
        overdueTasks: 0,
        completedTasks: 0
    });
    const [recentTasks, setRecentTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [projRes, taskRes] = await Promise.all([
                    api.get('/data/projects'),
                    api.get('/data/tasks')
                ]);

                const projects = projRes.data;
                const tasks = taskRes.data;

                setStats({
                    totalProjects: projects.length,
                    activeTasks: tasks.filter(t => t.status !== 'Completed').length,
                    overdueTasks: tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'Completed').length,
                    completedTasks: tasks.filter(t => t.status === 'Completed').length
                });

                setRecentTasks(tasks.slice(0, 5));
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const statCards = [
        { title: 'Total Projects', value: stats.totalProjects, icon: LayoutDashboard, color: 'bg-blue-500', bg: 'bg-blue-50' },
        { title: 'Active Tasks', value: stats.activeTasks, icon: Clock, color: 'bg-amber-500', bg: 'bg-amber-50' },
        { title: 'Overdue', value: stats.overdueTasks, icon: AlertTriangle, color: 'bg-red-500', bg: 'bg-red-50' },
        { title: 'Completed', value: stats.completedTasks, icon: CheckCircle, color: 'bg-emerald-500', bg: 'bg-emerald-50' },
    ];

    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name}!</h1>
                    <p className="text-slate-500">Here's what's happening in <span className="font-semibold text-slate-700">{user?.organization?.name}</span> today.</p>
                </div>
                <button className="btn-primary flex items-center gap-2">
                    <TrendingUp size={18} />
                    View Reports
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5">
                        <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
                            <stat.icon size={24} className={`text-${stat.color.split('-')[1]}-600`} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Tasks */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                        <h2 className="font-bold text-slate-900">Recent Tasks</h2>
                        <button className="text-primary-600 text-sm font-semibold hover:underline">View All</button>
                    </div>
                    <div className="divide-y divide-slate-50">
                        {recentTasks.length > 0 ? recentTasks.map((task) => (
                            <div key={task._id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`w-2 h-12 rounded-full ${task.priority === 'High' ? 'bg-red-400' : task.priority === 'Medium' ? 'bg-amber-400' : 'bg-slate-300'}`}></div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900">{task.title}</h3>
                                        <p className="text-sm text-slate-500">{task.project?.title || 'Unknown Project'}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${task.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                        task.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                                        }`}>
                                        {task.status}
                                    </span>
                                    <p className="text-xs text-slate-400 mt-1">Due {new Date(task.dueDate).toLocaleDateString()}</p>
                                </div>
                            </div>
                        )) : (
                            <div className="p-12 text-center text-slate-400">No tasks found.</div>
                        )}
                    </div>
                </div>

                {/* Performance Summary */}
                <div className="bg-slate-900 rounded-2xl p-8 text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="relative z-10">
                        <h2 className="text-xl font-bold mb-2">Team Efficiency</h2>
                        <p className="text-slate-400 text-sm mb-8">Productivity is up 12% from last week. Great job!</p>

                        <div className="space-y-6">
                            {[
                                { label: 'Completion Rate', val: '84%', color: 'bg-primary-500' },
                                { label: 'Deadline Adherence', val: '92%', color: 'bg-emerald-500' },
                                { label: 'Active Projects', val: '5', color: 'bg-amber-500' },
                            ].map((item, i) => (
                                <div key={i}>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-slate-300">{item.label}</span>
                                        <span className="font-bold">{item.val}</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${item.color}`}
                                            style={{ width: item.val.includes('%') ? item.val : '100%' }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* Decorative Background */}
                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl"></div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
