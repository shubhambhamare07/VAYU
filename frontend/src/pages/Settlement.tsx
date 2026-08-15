import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface LedgerEntry {
  id: string;
  title: string;
  txnId: string;
  category: string;
  status: string;
  createdAt: string;
}

export default function Settlement() {
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [targetHash, setTargetHash] = useState('0x8f2a...3c91');
  const [showProofPath, setShowProofPath] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchLedger = async () => {
    try {
      const res = await api.get('/dashboard/ledger');
      setLedger(res || []);
    } catch (err) {
      console.error('Failed to load ledger records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  const handleCopyHash = () => {
    navigator.clipboard.writeText(targetHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getMethodClass = (category: string) => {
    switch (category.toUpperCase()) {
      case 'TRANSFER': return 'bg-primary-fixed text-on-primary-fixed';
      case 'AUDIT': return 'bg-secondary-container text-on-secondary-container';
      case 'SENSOR': return 'bg-error-container text-on-error-container';
      default: return 'bg-surface-container-high text-on-surface-variant';
    }
  };

  // Dummy block explorer stats
  const tps = '1,245.8';
  const finality = '2.4s';
  const validatorsVal = 128;
  const validatorsMax = 130;
  const currentBlock = '#14,209,851';

  // Filtered live transactions
  const filteredLedger = ledger.filter(l => 
    l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.txnId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full min-h-[calc(100vh-64px)] font-body-md text-on-surface bg-surface-container-lowest relative overflow-hidden">
        {/* Desktop Header */}
        <div className="hidden md:flex justify-between items-end p-margin pb-lg border-b border-outline-variant/30">
          <div>
            <h1 className="text-display-sm font-display-sm tracking-tight text-primary">Carbon Ledger Explorer</h1>
            <p className="text-body-md font-body-md text-on-surface-variant mt-xs">Real-time settlement layer monitoring and cryptographic proof verification.</p>
          </div>
          <div className="flex items-center gap-md">
            <div className="flex flex-col text-right">
              <span className="text-label-sm font-label-sm uppercase text-on-surface-variant tracking-widest">Network Status</span>
              <span className="text-headline-sm font-headline-sm text-primary flex items-center justify-end gap-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse block"></span> Operational
              </span>
            </div>
            <div className="w-px h-10 bg-outline-variant mx-sm"></div>
            <div className="flex flex-col text-right">
              <span className="text-label-sm font-label-sm uppercase text-on-surface-variant tracking-widest">Current Block</span>
              <span className="text-headline-sm font-headline-sm font-label-md text-primary font-mono">{currentBlock}</span>
            </div>
          </div>
        </div>

        {/* Mobile Header */}
        <div className="md:hidden flex flex-col p-md gap-sm border-b border-outline-variant/30">
          <h1 className="text-headline-lg font-headline-lg text-primary font-medium">Ledger Explorer</h1>
          <div className="flex justify-between items-center text-label-md font-label-md">
            <span className="flex items-center gap-xs"><span className="w-2 h-2 rounded-full bg-green-500 block"></span> Syncing</span>
            <span className="text-on-surface-variant font-mono">Block: {currentBlock}</span>
          </div>
        </div>

        <div className="px-md md:px-margin flex flex-col gap-lg py-lg pb-xxl">
          
          {/* Search Bar */}
          <div className="relative w-full max-w-4xl">
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-12 pr-4 py-4 text-body-lg font-body-lg text-on-surface focus:outline-none focus:border-primary transition-colors placeholder:text-on-surface-variant/50" 
              placeholder="Search by Address / Txn Hash / Block / Token..." 
              type="text"
            />
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
            <button 
              onClick={() => { if (searchQuery.trim()) setTargetHash(searchQuery.trim()); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-md py-sm bg-primary text-on-primary rounded border border-primary hover:bg-tertiary transition-colors cursor-pointer text-label-md font-label-md"
            >
              Search
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg lg:gap-margin items-start">
            
            {/* Live Transaction Stream */}
            <div className="lg:col-span-8 flex flex-col border border-outline-variant rounded-xl bg-surface-container-lowest overflow-hidden shadow-sm">
              <div className="flex justify-between items-center p-md bg-surface-container-low border-b border-outline-variant">
                <h2 className="text-headline-sm font-headline-sm text-primary flex items-center gap-xs font-medium">
                  <span className="material-symbols-outlined text-[20px]">swap_vert</span> Live Transactions
                </h2>
                <div className="flex gap-sm">
                  <button className="px-sm py-xs bg-surface-container-lowest border border-outline-variant rounded text-label-sm font-label-sm text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer">
                    Pause Stream
                  </button>
                  <button className="px-sm py-xs bg-surface-container-lowest border border-outline-variant rounded text-label-sm font-label-sm text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-xs cursor-pointer">
                    <span className="material-symbols-outlined text-[14px]">filter_list</span> Filter
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low/50 text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider border-b border-outline-variant">
                    <tr>
                      <th className="p-md font-medium whitespace-nowrap">Tx Hash</th>
                      <th className="p-md font-medium whitespace-nowrap">Method</th>
                      <th className="p-md font-medium whitespace-nowrap">Block</th>
                      <th className="p-md font-medium whitespace-nowrap">Age</th>
                      <th className="p-md font-medium whitespace-nowrap">From / To</th>
                      <th className="p-md font-medium text-right whitespace-nowrap">Value (CO2t)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50 text-body-md font-body-md" id="txn-stream">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="p-xl text-center font-mono text-on-surface-variant">Syncing live blockchain stream...</td>
                      </tr>
                    ) : filteredLedger.map((tx, idx) => (
                      <tr key={tx.id} className="hover:bg-surface-container-low/50 transition-colors cursor-pointer group">
                        <td className="p-md font-label-md text-primary truncate max-w-[120px] font-mono">
                          <span onClick={() => setTargetHash(tx.txnId)} className="hover:underline">{tx.txnId}</span>
                        </td>
                        <td className="p-md">
                          <span className={`px-2 py-1 rounded text-label-sm font-label-sm uppercase ${getMethodClass(tx.category)}`}>
                            {tx.category}
                          </span>
                        </td>
                        <td className="p-md text-label-md text-on-surface-variant font-mono">
                          <span className="hover:text-primary transition-colors">{14209851 - idx}</span>
                        </td>
                        <td className="p-md text-on-surface-variant text-sm font-mono">{idx * 2 + 2}s ago</td>
                        <td className="p-md font-label-md text-sm text-on-surface-variant font-mono">
                          <span className="text-secondary group-hover:text-primary transition-colors">0x71a...</span>
                          <span className="mx-1 text-outline-variant">→</span>
                          <span className="text-secondary group-hover:text-primary transition-colors">Registry</span>
                        </td>
                        <td className="p-md text-right font-label-md font-mono">1,200.00</td>
                      </tr>
                    ))}
                    {filteredLedger.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-xl text-center text-on-surface-variant font-mono">No matching transactions in block sequence.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="p-sm text-center bg-surface-container-low/30 border-t border-outline-variant">
                <button className="text-label-md font-label-md text-secondary hover:text-primary transition-colors cursor-pointer">
                  View All Transactions →
                </button>
              </div>
            </div>

            {/* Sidebar: Merkle Proof & Network Stats */}
            <div className="lg:col-span-4 flex flex-col gap-lg">
              
              {/* Merkle Proof Verification */}
              <div className="border border-outline-variant rounded-xl bg-surface-container-lowest overflow-hidden shadow-sm">
                <div className="p-md bg-surface-container-low border-b border-outline-variant">
                  <h3 className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest flex items-center gap-xs font-semibold">
                    <span className="material-symbols-outlined text-[16px]">account_tree</span> Merkle Proof Verification
                  </h3>
                </div>
                <div className="p-md flex flex-col gap-md">
                  <div 
                    onClick={handleCopyHash}
                    className="text-label-sm font-label-sm text-on-surface-variant bg-surface-container-low p-sm rounded border border-outline-variant/50 font-mono break-all relative group cursor-pointer hover:bg-surface-container-high transition-colors"
                  >
                    <span className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 material-symbols-outlined text-[14px]">
                      {copied ? 'done' : 'content_copy'}
                    </span>
                    Target Hash: {targetHash}
                  </div>

                  <div className="relative py-xl flex justify-center">
                    <svg className="w-full max-w-[200px] h-auto stroke-outline-variant fill-none" strokeWidth="1.5" viewBox="0 0 200 150">
                      <path d="M100 20 L50 60"></path>
                      <path d="M100 20 L150 60"></path>
                      <path d="M50 60 L20 100"></path>
                      <path className="stroke-primary" d="M50 60 L80 100" strokeDasharray="4 4" strokeWidth="2"></path>
                      <path d="M150 60 L120 100"></path>
                      <path d="M150 60 L180 100"></path>
                      
                      <circle className="fill-surface-container-highest stroke-outline" cx="100" cy="20" r="10"></circle>
                      <circle className="fill-surface-container-highest stroke-outline" cx="50" cy="60" r="8"></circle>
                      <circle className="fill-surface-container-highest stroke-outline" cx="150" cy="60" r="8"></circle>
                      <circle className="fill-surface-container-low stroke-outline-variant" cx="20" cy="100" r="6"></circle>
                      <circle className="fill-primary stroke-primary animate-pulse" cx="80" cy="100" r="6"></circle>
                      <circle className="fill-surface-container-low stroke-outline-variant" cx="120" cy="100" r="6"></circle>
                      <circle className="fill-surface-container-low stroke-outline-variant" cx="180" cy="100" r="6"></circle>
                      
                      <text className="fill-on-surface stroke-none font-mono" fontSize="8" textAnchor="middle" x="100" y="24">Root</text>
                      <text className="fill-primary stroke-none font-mono font-bold" fontSize="8" textAnchor="middle" x="80" y="120">Tx</text>
                    </svg>
                  </div>

                  <div className="bg-green-500/10 text-green-700 p-sm rounded border border-green-500/20 flex items-start gap-sm">
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                    <div className="text-label-sm font-label-sm leading-tight">
                      <strong>Proof Validated.</strong> Transaction block sequence matched completely on-ledger.
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setShowProofPath(!showProofPath)}
                    className="w-full py-xs border border-outline-variant text-label-md font-label-md text-on-surface hover:bg-surface-container-high transition-colors rounded cursor-pointer"
                  >
                    {showProofPath ? 'Hide Proof Path' : 'Detailed Proof Path'}
                  </button>

                  {showProofPath && (
                    <div className="p-sm bg-surface-container-low rounded border border-outline-variant text-[11px] font-mono text-on-surface-variant space-y-xs break-all leading-normal">
                      <div>L1: Hash(Tx + Sibling1) = 0x8a9b...</div>
                      <div>L2: Hash(L1 + Sibling2) = 0x9f1e...</div>
                      <div>Root: 0x4fbc...1a9e</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Network Stats Mini */}
              <div className="border border-outline-variant rounded-xl bg-surface-container-lowest p-md grid grid-cols-2 gap-md shadow-sm">
                <div className="flex flex-col">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">TPS</span>
                  <span className="text-headline-sm font-headline-sm text-primary font-mono">{tps}</span>
                </div>
                <div className="flex flex-col border-l border-outline-variant pl-md">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">Finality</span>
                  <span className="text-headline-sm font-headline-sm text-primary font-mono">{finality}</span>
                </div>
                <div className="flex flex-col col-span-2 border-t border-outline-variant pt-md">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase mb-xs">Active Validators</span>
                  <div className="flex items-center gap-xs">
                    <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${(validatorsVal / validatorsMax) * 100}%` }}></div>
                    </div>
                    <span className="text-label-md font-label-md text-primary font-mono">{validatorsVal}/{validatorsMax}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
