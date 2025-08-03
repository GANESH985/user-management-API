import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Search, Activity, Database } from 'lucide-react';
import { apiService } from '../services/api';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    loading: true,
    error: ''
  });

  const loadStats = async () => {
    try {
      const response = await apiService.getAllUsers();
      setStats({
        totalUsers: response.data.count,
        loading: false,
        error: ''
      });
    } catch (err: any) {
      setStats({
        totalUsers: 0,
        loading: false,
        error: err.message || 'Failed to load statistics'
      });
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = 
    ({ title, value, icon, color }) => (
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className={`p-3 rounded-md ${color}`}>
                {icon}
              </div>
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
                <dd className="text-lg font-medium text-gray-900">{value}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome to the User Management System
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats.loading ? '...' : stats.totalUsers}
          icon={<Users className="h-6 w-6 text-white" />}
          color="bg-blue-500"
        />
        <StatCard
          title="System Status"
          value="Online"
          icon={<Activity className="h-6 w-6 text-white" />}
          color="bg-green-500"
        />
        <StatCard
          title="Database"
          value="MongoDB"
          icon={<Database className="h-6 w-6 text-white" />}
          color="bg-green-600"
        />
        <StatCard
          title="Environment"
          value="Development"
          icon={<UserPlus className="h-6 w-6 text-white" />}
          color="bg-orange-500"
        />
      </div>

      {/* Error Message */}
      {stats.error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-700">{stats.error}</div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Quick Actions</h3>
          <div className="mt-5">
            <div className="rounded-md bg-blue-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Users className="h-5 w-5 text-blue-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-blue-800">
                    User Management
                  </h3>
                  <div className="mt-2 text-sm text-blue-700">
                    <p>
                      Manage users in your system. You can create, edit, delete, and search for users.
                      All operations are secured with authentication.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">System Information</h3>
          <div className="mt-5">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-gray-500">Backend</dt>
                <dd className="mt-1 text-sm text-gray-900">Node.js + Express.js</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Frontend</dt>
                <dd className="mt-1 text-sm text-gray-900">React + TypeScript</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Database</dt>
                <dd className="mt-1 text-sm text-gray-900">MongoDB Atlas</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Authentication</dt>
                <dd className="mt-1 text-sm text-gray-900">JWT</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};