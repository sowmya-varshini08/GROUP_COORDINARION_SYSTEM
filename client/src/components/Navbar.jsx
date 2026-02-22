import React from 'react';
import { Search, Bell, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user } = useAuth();

    return (
        <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-10 px-8 flex items-center justify-between">
            <div className="flex items-center gap-4 bg-slate-100 px-4 py-2 rounded-lg w-96">
                <Search size={18} className="text-slate-400" />
                <input
                    type="text"
                    placeholder="Search tasks, projects..."
                    className="bg-transparent border-none focus:outline-none text-sm w-full"
                />
            </div>

            <div className="flex items-center gap-6">
                <div className="relative cursor-pointer">
                    <Bell size={20} className="text-slate-500 hover:text-primary-600 transition-colors" />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">
                        3
                    </span>
                </div>
                <div className="h-8 w-px bg-slate-200"></div>
                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold">{user?.organization?.name || 'Organization'}</p>
                        <p className="text-xs text-slate-500 capitalize">{user?.organization?.type || 'Standard'}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 border border-primary-200">
                        <User size={20} />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
