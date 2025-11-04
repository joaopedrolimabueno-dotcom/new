import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { SupportModal } from '../UI/SupportModal';
import { EngenheiroVirtualButton } from '../UI/EngenheiroVirtualButton';
import { EngenheiroVirtualChat } from '../UI/EngenheiroVirtualChat';

const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          onSupportClick={() => setSupportOpen(true)}
        />

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      <SupportModal
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
      />

      <EngenheiroVirtualButton
        onClick={() => setChatOpen(!chatOpen)}
        isOpen={chatOpen}
      />

      <EngenheiroVirtualChat isOpen={chatOpen} />
    </div>
  );
};

export default Layout;