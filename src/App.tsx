import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { LoginForm } from './components/LoginForm';
import { Dashboard } from './components/Dashboard';
import { UserList } from './components/UserList';
import { UserForm } from './components/UserForm';
import { useAuth } from './hooks/useAuth';
import type { User } from './types';

type Page = 'dashboard' | 'users' | 'user-form';

function App() {
  const { isAuthenticated, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUserSelect = (user: User) => {
    setSelectedUser(user);
    setCurrentPage('user-form');
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setCurrentPage('user-form');
  };

  const handleUserSave = () => {
    setRefreshTrigger(prev => prev + 1);
    setCurrentPage('users');
    setSelectedUser(null);
  };

  const handleUserCancel = () => {
    setCurrentPage('users');
    setSelectedUser(null);
  };

  const handlePageChange = (page: string) => {
    setCurrentPage(page as Page);
    setSelectedUser(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginForm onSuccess={() => setCurrentPage('dashboard')} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'users':
        return (
          <UserList
            onUserSelect={handleUserSelect}
            onCreateUser={handleCreateUser}
            refreshTrigger={refreshTrigger}
          />
        );
      case 'user-form':
        return (
          <UserForm
            user={selectedUser}
            onSave={handleUserSave}
            onCancel={handleUserCancel}
          />
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onPageChange={handlePageChange}>
      {renderPage()}
    </Layout>
  );
}

export default App;