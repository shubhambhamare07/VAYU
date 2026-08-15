import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Notification {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  createdAt: string;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<'All' | 'Critical' | 'Compliance' | 'Market' | 'System'>('All');

  const fetchNotifications = async () => {
    try {
      const data = await api.get('/notifications');
      setNotifications(data);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all', {});
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark read all:', err);
    }
  };

  const handleReadSingle = async (id: string) => {
    try {
      await api.post(`/notifications/${id}/read`, {});
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark read single:', err);
    }
  };

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'critical': return 'error';
      case 'compliance': return 'assignment_turned_in';
      case 'market': return 'trending_up';
      default: return 'build';
    }
  };

  const getContainerBg = (type: string, status: string) => {
    if (status === 'READ') return 'opacity-75 hover:opacity-100 bg-surface border-outline-variant';
    if (type.toLowerCase() === 'critical') return 'bg-surface border-error/30';
    return 'bg-surface border-outline-variant';
  };

  const getIconContainerClass = (type: string) => {
    switch (type.toLowerCase()) {
      case 'critical': return 'bg-error-container text-on-error-container';
      case 'market': return 'bg-secondary-container text-on-secondary-container';
      case 'compliance': return 'bg-surface-container-high text-on-surface';
      default: return 'bg-surface-container text-on-surface-variant';
    }
  };

  // Filtered lists
  const filteredNotifications = notifications.filter(n => {
    if (activeCategory === 'All') return true;
    return n.type.toLowerCase() === activeCategory.toLowerCase();
  });

  const getCount = (cat: string) => {
    if (cat === 'All') return notifications.length;
    return notifications.filter(n => n.type.toLowerCase() === cat.toLowerCase()).length;
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full p-xl gap-xl max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-md border-b border-outline-variant pb-md">
          <div className="flex flex-col gap-xs">
            <div className="flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary text-[24px]">notifications</span>
              <h1 className="font-display-sm text-display-sm text-on-surface font-semibold">Notification Center</h1>
            </div>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              Manage alerts, compliance updates, and system events. Actionable items require immediate attention to maintain operational integrity.
            </p>
          </div>
          <div className="flex gap-sm">
            <button 
              onClick={handleMarkAllRead}
              className="px-md py-sm bg-surface rounded border border-outline-variant font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors flex items-center gap-xs cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">done_all</span> Mark All Read
            </button>
            <button className="px-md py-sm bg-surface rounded border border-outline-variant font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors flex items-center gap-xs cursor-pointer shadow-sm">
              <span className="material-symbols-outlined text-[18px]">filter_list</span> Filter
            </button>
          </div>
        </div>

        {/* Main Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-xl">
          
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1 flex flex-col gap-sm">
            {(['All', 'Critical', 'Compliance', 'Market', 'System'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`w-full flex items-center justify-between p-md rounded font-label-md text-label-md transition-all cursor-pointer border ${
                  activeCategory === cat 
                    ? 'bg-primary text-on-primary border-primary' 
                    : cat === 'Critical' 
                      ? 'bg-transparent hover:bg-surface-container-low text-error border-transparent' 
                      : 'bg-transparent hover:bg-surface-container-low text-on-surface-variant border-transparent'
                }`}
              >
                <div className="flex items-center gap-sm">
                  <span className="material-symbols-outlined text-[20px]">
                    {cat === 'All' ? 'inbox' : cat === 'Critical' ? 'warning' : cat === 'Compliance' ? 'verified' : cat === 'Market' ? 'show_chart' : 'dns'}
                  </span>
                  <span>{cat === 'All' ? 'All Alerts' : cat}</span>
                </div>
                <span className={`px-sm py-[2px] rounded-full text-label-sm font-mono ${
                  activeCategory === cat ? 'bg-on-primary/20 text-on-primary' : cat === 'Critical' ? 'bg-error/10 text-error' : 'bg-surface-container-high text-on-surface'
                }`}>
                  {getCount(cat)}
                </span>
              </button>
            ))}
          </div>

          {/* Notification Feed */}
          <div className="lg:col-span-3 flex flex-col gap-md">
            <div className="flex items-center gap-md">
              <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Alerts Feed</span>
              <div className="flex-1 h-[1px] bg-outline-variant"></div>
            </div>

            {loading ? (
              <div className="py-xl text-center font-mono text-body-md text-on-surface-variant">Syncing notification center...</div>
            ) : filteredNotifications.map((n) => (
              <div 
                key={n.id}
                className={`border rounded-lg p-lg hover:shadow-sm transition-all flex flex-col md:flex-row gap-md items-start relative overflow-hidden group ${getContainerBg(n.type, n.status)}`}
              >
                {n.status === 'UNREAD' && n.type.toLowerCase() === 'critical' && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-error"></div>
                )}
                
                <div className={`p-sm rounded-full flex-shrink-0 ${getIconContainerClass(n.type)}`}>
                  <span className="material-symbols-outlined text-[24px]">{getIcon(n.type)}</span>
                </div>

                <div className="flex-1 flex flex-col gap-xs w-full">
                  <div className="flex justify-between items-start">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">{n.title}</h3>
                    <span className="font-label-sm text-label-sm text-on-surface-variant shrink-0 font-mono">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <p className="text-body-md text-body-md text-on-surface-variant leading-relaxed">{n.description}</p>
                  
                  {n.status === 'UNREAD' && (
                    <div className="flex items-center gap-sm mt-sm">
                      {n.type === 'Critical' ? (
                        <>
                          <button 
                            onClick={() => handleReadSingle(n.id)}
                            className="px-md py-sm bg-primary text-on-primary rounded font-label-md text-label-md hover:bg-primary/90 transition-colors cursor-pointer shadow-sm"
                          >
                            Resolve Alert
                          </button>
                          <button 
                            onClick={() => handleReadSingle(n.id)}
                            className="px-md py-sm bg-transparent text-on-surface rounded font-label-md text-label-md border border-outline-variant hover:bg-surface-container transition-colors cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </>
                      ) : (
                        <button 
                          onClick={() => handleReadSingle(n.id)}
                          className="px-md py-sm bg-surface text-on-surface rounded font-label-md text-label-md border border-outline-variant hover:bg-surface-container transition-colors cursor-pointer shadow-sm"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  )}

                  {n.type === 'Compliance' && (
                    <div className="mt-sm p-md bg-surface-container-low border border-outline-variant rounded flex items-center justify-between">
                      <div className="flex items-center gap-sm min-w-0">
                        <span className="material-symbols-outlined text-on-surface-variant text-[20px] flex-shrink-0">description</span>
                        <span className="font-label-md text-label-md text-on-surface truncate">Q3_Verification_Report.pdf</span>
                      </div>
                      <button className="text-primary hover:text-primary/80 transition-colors cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">download</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {filteredNotifications.length === 0 && !loading && (
              <div className="py-xl text-center text-on-surface-variant font-mono text-body-md bg-surface-container-lowest border border-outline-variant rounded">
                No active alarms in this category.
              </div>
            )}
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
