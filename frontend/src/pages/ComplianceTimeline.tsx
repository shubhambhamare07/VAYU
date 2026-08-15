import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Milestone {
  id: string;
  title: string;
  description: string;
  category: string;
  dueDate: string;
  status: string;
  assignees: string;
}

export default function ComplianceTimeline() {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('MILESTONE');
  const [dueDate, setDueDate] = useState('2024-12-15');
  const [assignees, _setAssignees] = useState('VK');
  const [creating, setCreating] = useState(false);

  const fetchMilestones = async () => {
    try {
      const data = await api.get('/governance/milestones');
      setMilestones(data);
    } catch (err) {
      console.error('Failed to load timeline milestones:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMilestones();
  }, []);

  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setCreating(true);
    try {
      await api.post('/governance/milestones', {
        title,
        description,
        category,
        dueDate,
        assignees,
        status: 'UPCOMING'
      });
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      fetchMilestones();
    } catch (err) {
      console.error('Failed to create milestone:', err);
    } finally {
      setCreating(false);
    }
  };

  const getStatusNode = (status: string, category: string) => {
    if (status.toUpperCase() === 'CRITICAL') {
      return (
        <div className="absolute left-0 w-8 h-8 rounded-full bg-surface-container-lowest border-2 border-error z-10 flex items-center justify-center group-hover:bg-error transition-colors mt-xs">
          <span className="material-symbols-outlined text-error text-[16px] group-hover:text-on-error transition-colors">warning</span>
        </div>
      );
    }
    if (category.toUpperCase() === 'CREDIT ISSUANCE') {
      return (
        <div className="absolute left-[4px] w-6 h-6 rounded-full bg-surface-variant border border-outline-variant z-10 flex items-center justify-center mt-sm">
          <span className="material-symbols-outlined text-on-surface-variant text-[14px]">done</span>
        </div>
      );
    }
    if (category.toUpperCase() === 'POLICY UPDATE') {
      return (
        <div className="absolute left-[4px] w-6 h-6 rounded-full bg-surface-variant border border-outline-variant z-10 flex items-center justify-center mt-sm">
          <span className="material-symbols-outlined text-on-surface-variant text-[14px]">policy</span>
        </div>
      );
    }
    return (
      <div className="absolute left-0 w-8 h-8 rounded-full bg-surface-container-lowest border-2 border-secondary-fixed z-10 flex items-center justify-center group-hover:bg-secondary-fixed transition-colors mt-xs">
        <span className="material-symbols-outlined text-secondary text-[16px] group-hover:text-on-secondary transition-colors">event</span>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full min-h-[calc(100vh-64px)] p-margin gap-margin">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-md mb-md border-b border-outline-variant pb-md">
          <div>
            <h1 className="text-display-sm font-display-sm text-on-background m-0 font-semibold">Compliance Timeline</h1>
            <p className="text-body-lg font-body-lg text-on-surface-variant mt-sm">Regulatory milestones and critical deadlines.</p>
          </div>
          <div className="flex items-center gap-md">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-primary text-on-primary font-label-md text-label-md px-lg py-sm rounded border border-primary hover:bg-surface-container hover:text-primary transition-colors flex items-center gap-xs cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              NEW MILESTONE
            </button>
            <button className="bg-surface text-primary font-label-md text-label-md px-lg py-sm rounded border border-outline-variant hover:bg-surface-container-low transition-colors flex items-center gap-xs cursor-pointer shadow-sm">
              <span className="material-symbols-outlined text-[18px]">filter_list</span>
              FILTER
            </button>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-margin">
          
          {/* Timeline Column (Left - 8 columns) */}
          <div className="lg:col-span-8 flex flex-col gap-lg">
            
            {/* Timeline Header */}
            <div className="flex items-center justify-between pb-sm border-b border-outline-variant">
              <h2 className="text-headline-sm font-headline-sm text-on-surface uppercase tracking-widest opacity-80 font-medium">Timeline</h2>
              <div className="flex gap-sm">
                <span className="bg-surface-container-high text-on-surface font-label-sm text-label-sm px-sm py-xs rounded flex items-center gap-xs"><span className="w-2 h-2 rounded-full bg-secondary-fixed"></span> UPCOMING</span>
                <span className="bg-surface-container-high text-on-surface font-label-sm text-label-sm px-sm py-xs rounded flex items-center gap-xs"><span className="w-2 h-2 rounded-full bg-error"></span> CRITICAL</span>
                <span className="bg-surface-container-high text-on-surface font-label-sm text-label-sm px-sm py-xs rounded flex items-center gap-xs"><span className="w-2 h-2 rounded-full bg-outline-variant"></span> PAST</span>
              </div>
            </div>

            {/* Timeline Container */}
            <div className="relative pl-md pt-sm pb-xl">
              {/* Vertical Line */}
              <div className="absolute left-[39px] top-0 bottom-0 w-[1px] bg-outline-variant"></div>
              
              {/* Timeline Items */}
              <div className="flex flex-col gap-xl">
                {loading ? (
                  <div className="py-xl text-center font-mono text-body-md text-on-surface-variant">Syncing milestones timeline...</div>
                ) : milestones.map((item) => (
                  <div key={item.id} className="relative flex items-start group">
                    {getStatusNode(item.status, item.category)}
                    
                    <div className="ml-xxl flex-1">
                      <div className="flex items-center justify-between mb-xs">
                        <div className="flex items-center gap-sm">
                          <span className={`text-label-md font-label-md px-sm py-[2px] rounded-full uppercase tracking-wider ${
                            item.status === 'CRITICAL' ? 'text-error bg-error-container' : 'text-secondary bg-secondary-container'
                          }`}>
                            {item.category}
                          </span>
                          <span className="text-label-sm font-label-sm text-on-surface-variant font-mono">
                            {new Date(item.dueDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()}
                          </span>
                        </div>
                        <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer">
                          <span className="material-symbols-outlined text-[20px]">more_vert</span>
                        </button>
                      </div>

                      {item.status === 'CRITICAL' ? (
                        <div className="bg-surface-container-lowest border border-error p-lg rounded-lg shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-1 h-full bg-error"></div>
                          <h3 className="text-headline-lg font-headline-lg text-on-surface mb-sm font-medium">{item.title}</h3>
                          <p className="text-body-md font-body-md text-on-surface-variant mb-md max-w-2xl">{item.description}</p>
                          <div className="flex items-center justify-between border-t border-outline-variant pt-md">
                            <div className="flex items-center gap-md">
                              <div className="flex -space-x-2">
                                {item.assignees.split(',').map((a, i) => (
                                  <div key={i} className="w-8 h-8 rounded-full bg-surface-variant border-2 border-surface-container-lowest flex items-center justify-center text-label-sm font-label-sm text-on-surface">
                                    {a.trim()}
                                  </div>
                                ))}
                              </div>
                              <span className="text-label-sm font-label-sm text-on-surface-variant">{item.assignees.split(',').length} Assignees</span>
                            </div>
                            <button className="text-label-md font-label-md text-error hover:underline uppercase flex items-center gap-xs cursor-pointer font-semibold">
                              Submit Data <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded-lg hover:bg-surface-container-low transition-colors shadow-sm">
                          <h3 className="text-headline-sm font-headline-sm text-on-surface mb-xs font-medium">{item.title}</h3>
                          <p className="text-body-md font-body-md text-on-surface-variant m-0">{item.description}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Center Sidebar (Right - 4 columns) */}
          <div className="lg:col-span-4 flex flex-col gap-lg">
            <div className="pb-sm border-b border-outline-variant">
              <h2 className="text-headline-sm font-headline-sm text-on-surface uppercase tracking-widest opacity-80 font-medium">Action Center</h2>
            </div>
            
            <div className="flex flex-col gap-md">
              <div className="bg-surface-container-lowest border border-outline-variant p-md rounded-lg flex flex-col gap-sm hover:border-primary transition-colors cursor-pointer group shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
                    <span className="material-symbols-outlined text-[20px]">assignment_turned_in</span>
                  </div>
                  <span className="text-label-sm font-label-sm text-error font-bold">DUE IN 5 DAYS</span>
                </div>
                <div>
                  <h4 className="text-body-lg font-body-lg text-on-surface m-0 mb-xs group-hover:text-primary transition-colors font-medium">Review Baseline Data</h4>
                  <p className="text-body-md font-body-md text-on-surface-variant m-0 line-clamp-2">Facility B baseline emissions calculations require final sign-off before submission.</p>
                </div>
                <div className="mt-sm pt-sm border-t border-surface-variant flex justify-end">
                  <span className="text-label-sm font-label-sm text-primary flex items-center gap-xs uppercase font-medium">Take Action <span className="material-symbols-outlined text-[14px]">chevron_right</span></span>
                </div>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant p-md rounded-lg flex flex-col gap-sm hover:border-primary transition-colors cursor-pointer group shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded bg-secondary-container flex items-center justify-center text-on-secondary-container">
                    <span className="material-symbols-outlined text-[20px]">fact_check</span>
                  </div>
                </div>
                <div>
                  <h4 className="text-body-lg font-body-lg text-on-surface m-0 mb-xs group-hover:text-primary transition-colors font-medium">Complete Internal Audit Form</h4>
                  <p className="text-body-md font-body-md text-on-surface-variant m-0 line-clamp-2">Mandatory annual internal review of MRV procedures.</p>
                </div>
                <div className="mt-sm pt-sm border-t border-surface-variant flex justify-end">
                  <span className="text-label-sm font-label-sm text-primary flex items-center gap-xs uppercase font-medium">Take Action <span className="material-symbols-outlined text-[14px]">chevron_right</span></span>
                </div>
              </div>
            </div>

            {/* Regulatory Digest */}
            <div className="mt-lg bg-surface-container-low border border-outline-variant p-lg rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-md">
                <h3 className="text-headline-sm font-headline-sm text-on-surface m-0 font-medium">Regulatory Digest</h3>
                <span className="material-symbols-outlined text-on-surface-variant">article</span>
              </div>
              <p className="text-body-md font-body-md text-on-surface-variant mb-md">Stay updated with the latest changes in environmental policy.</p>
              <ul className="flex flex-col gap-sm m-0 p-0 list-none">
                <li className="flex gap-sm items-start">
                  <span className="material-symbols-outlined text-[16px] text-primary mt-[2px]">arrow_right</span>
                  <a className="text-body-md font-body-md text-on-surface hover:underline line-clamp-2" href="#">EU CBAM: New reporting requirements for Q1 2025</a>
                </li>
                <li className="flex gap-sm items-start">
                  <span className="material-symbols-outlined text-[16px] text-primary mt-[2px]">arrow_right</span>
                  <a className="text-body-md font-body-md text-on-surface hover:underline line-clamp-2" href="#">Proposed changes to Article 6.4 mechanism</a>
                </li>
              </ul>
            </div>
          </div>

        </div>
      </div>

      {/* Create Milestone Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-inverse-surface/20 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-surface-container-lowest border border-outline-variant w-full max-w-md p-lg rounded-lg shadow-lg z-10">
            <div className="flex justify-between items-center mb-md pb-xs border-b border-outline-variant">
              <h3 className="text-headline-sm font-headline-sm text-on-surface font-medium">New Compliance Milestone</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateMilestone} className="space-y-md">
              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Milestone Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Audit Prep"
                  className="bg-surface border border-outline-variant rounded px-sm py-sm font-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Compliance description..."
                  className="bg-surface border border-outline-variant rounded px-sm py-sm font-body-md text-on-surface focus:outline-none focus:border-primary h-20 resize-none"
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-surface border border-outline-variant rounded px-sm py-sm font-body-md text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                >
                  <option value="MILESTONE">MILESTONE</option>
                  <option value="CRITICAL DEADLINE">CRITICAL DEADLINE</option>
                  <option value="POLICY UPDATE">POLICY UPDATE</option>
                </select>
              </div>
              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Due Date</label>
                <input 
                  type="date" 
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="bg-surface border border-outline-variant rounded px-sm py-sm font-body-md text-on-surface focus:outline-none"
                />
              </div>
              <button 
                type="submit"
                disabled={creating}
                className="w-full py-md bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider hover:bg-tertiary-container transition-colors rounded cursor-pointer disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Register Milestone'}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
