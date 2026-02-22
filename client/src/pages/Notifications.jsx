import React, { useState, useEffect } from 'react';
import { Bell, Check, Trash2, Clock } from 'lucide-react';
import api from '../api';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const { data } = await api.get('/data/notifications');
            setNotifications(data);
        } catch (err) {
            console.error('Error fetching notifications:', err);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/data/notifications/${id}/read`);
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
        } catch (err) {
            console.error('Error marking read:', err);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
                    <p className="text-slate-500">Stay updated on project changes and task assignments.</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="divide-y divide-slate-100">
                    {notifications.length > 0 ? notifications.map((n) => (
                        <div key={n._id} className={`p-6 flex items-start gap-4 transition-colors ${n.read ? 'bg-white' : 'bg-primary-50/30'}`}>
                            <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${n.read ? 'bg-slate-100 text-slate-400' : 'bg-primary-100 text-primary-600'}`}>
                                <Bell size={18} />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                    <p className={`font-semibold ${n.read ? 'text-slate-600' : 'text-slate-900'}`}>{n.message}</p>
                                    <small className="text-slate-400 flex items-center gap-1">
                                        <Clock size={12} />
                                        {new Date(n.createdAt).toLocaleString()}
                                    </small>
                                </div>
                                <div className="flex items-center gap-4 mt-4">
                                    {!n.read && (
                                        <button
                                            onClick={() => markAsRead(n._id)}
                                            className="text-xs font-bold text-primary-600 hover:text-primary-800 flex items-center gap-1"
                                        >
                                            <Check size={14} />
                                            Mark as Read
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="p-20 text-center">
                            <Bell size={48} className="mx-auto text-slate-200 mb-4" />
                            <p className="text-slate-500">You have no new notifications.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Notifications;
