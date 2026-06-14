import React from 'react';
import { LayoutDashboard, FilePlus, History, Package } from 'lucide-react';

const BottomNav = ({ view, setView }) => {
  const items = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'new', label: 'New', icon: FilePlus },
    { id: 'history', label: 'History', icon: History },
    { id: 'products', label: 'Products', icon: Package },
  ];

  return (
    <div className="bottom-nav">
      {items.map(({ id, label, icon: Icon }) => (
        <div 
          key={id} 
          className={`nav-item ${view === id ? 'active' : ''}`} 
          onClick={() => setView(id)}
        >
          <Icon size={24} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
};

export default BottomNav;
