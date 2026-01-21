import React, { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import axiosInstance from '../lib/axios';
import { Shield, ShieldAlert, Check, Search, User } from 'lucide-react';

export default function AdminsPage() {
    const { getToken } = useAuth();
    const { user: currentUser } = useUser();
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const token = await getToken();
            const res = await axiosInstance.get('/admin/customers?limit=100', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data.customers);
        } catch (error) {
            console.error(error);
            alert("Failed to load users");
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleAdmin = async (userId, currentRole) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        const action = newRole === 'admin' ? 'promote' : 'demote';

        if (!window.confirm(`Are you sure you want to ${action} this user?`)) return;

        setUpdatingId(userId);
        try {
            const token = await getToken();
            await axiosInstance.put(`/admin/users/${userId}/role`, { role: newRole }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local state
            setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
            alert(`User ${action}d successfully!`);
        } catch (error) {
            console.error(error);
            alert(`Failed to ${action} user.`);
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const currentUserEmail = currentUser?.primaryEmailAddress?.emailAddress;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Admins & Users</h1>
                    <p className="text-gray-500 mt-1">Manage admin access for your team</p>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                    className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-black focus:border-transparent"
                    placeholder="Search users by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Users List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {isLoading ? (
                    <div className="p-8 text-center text-gray-500">Loading users...</div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="p-4 font-medium text-gray-500 text-sm">User</th>
                                <th className="p-4 font-medium text-gray-500 text-sm">Role</th>
                                <th className="p-4 font-medium text-gray-500 text-sm text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredUsers.map(user => (
                                <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                                {user.imageUrl ? (
                                                    <img src={user.imageUrl} className="w-full h-full rounded-full object-cover" />
                                                ) : (
                                                    <User size={20} />
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{user.name}</p>
                                                <p className="text-sm text-gray-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        {user.role === 'admin' ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                                <Shield size={12} /> Admin
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                User
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4 text-right">
                                        {user.email === currentUserEmail ? (
                                            <span className="text-xs text-gray-400 italic">You</span>
                                        ) : (
                                            <button
                                                onClick={() => handleToggleAdmin(user._id, user.role)}
                                                disabled={updatingId === user._id}
                                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${user.role === 'admin'
                                                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                                        : 'bg-black text-white hover:bg-gray-800'
                                                    }`}
                                            >
                                                {updatingId === user._id ? (
                                                    <span className="animate-spin inline-block">⌛</span>
                                                ) : user.role === 'admin' ? (
                                                    'Revoke Admin'
                                                ) : (
                                                    'Make Admin'
                                                )}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
