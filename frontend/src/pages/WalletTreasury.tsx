import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Wallet {
  id: string;
  address: string;
  name: string;
  assetSymbol: string;
  balance: number;
  signaturesRequired: number;
  signaturesTotal: number;
  status: string;
}

interface MultiSigTx {
  id: string;
  walletId: string;
  title: string;
  hash: string;
  initiatedBy: string;
  signaturesSigned: number;
  signaturesRequired: number;
  status: string;
}

interface TreasuryData {
  wallets: Wallet[];
  pendingTxs: MultiSigTx[];
  carbonInventory: number;
  fiatReserves: number;
  totalAUM: number;
}

export default function WalletTreasury() {
  const [data, setData] = useState<TreasuryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingId, setSigningId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fetchTreasury = async () => {
    try {
      const res = await api.get('/wallet');
      setData(res);
    } catch (err) {
      console.error('Failed to load treasury balances:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!data) return;
    const headers = ['Wallet Name', 'Address', 'Asset', 'Balance', 'Status'];
    const rows = data.wallets.map(w => [w.name, w.address, w.assetSymbol, w.balance.toString(), w.status]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `VAYU_Treasury_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    fetchTreasury();
  }, []);

  const handleSignTx = async (txId: string) => {
    setSigningId(txId);
    setStatusMsg(null);
    try {
      const res = await api.post(`/wallet/signatures/${txId}/sign`, {});
      setStatusMsg(res.message);
      await fetchTreasury();
    } catch (err: any) {
      console.error('Failed to sign tx:', err);
      setStatusMsg(err.message || 'Signature execution failed');
    } finally {
      setSigningId(null);
    }
  };

  if (loading || !data) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-background">
          <div className="flex flex-col items-center gap-md">
            <span className="material-symbols-outlined animate-spin text-[32px] text-primary">progress_activity</span>
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Syncing Secure Vaults...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Format shorthand numbers (e.g. $1.24B or $384.5M)
  const formatShorthand = (num: number, isCurrency = true) => {
    const symbol = isCurrency ? '$' : '';
    if (num >= 1e9) return `${symbol}${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${symbol}${(num / 1e6).toFixed(1)}M`;
    return `${symbol}${num.toLocaleString()}`;
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full min-h-full pb-xl">
        <div className="px-xl pt-xl pb-lg flex items-center justify-between">
          <div>
            <h1 className="font-display-sm text-display-sm text-on-background tracking-tight">Treasury</h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-sm">Institutional Portfolio Overview</p>
          </div>
          <div className="flex items-center gap-md">
            <button 
              onClick={handleExportCSV}
              className="px-md py-sm rounded bg-surface-container border border-outline-variant hover:bg-surface-container-high transition-colors font-label-md text-label-md text-on-surface uppercase tracking-widest flex items-center gap-sm cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Export Report
            </button>
            <button className="px-md py-sm rounded bg-primary text-on-primary hover:bg-primary/90 transition-colors font-label-md text-label-md uppercase tracking-widest flex items-center gap-sm cursor-pointer shadow-sm">
              <span className="material-symbols-outlined text-[18px]">add</span>
              New Transaction
            </button>
          </div>
        </div>

        <div className="px-xl grid grid-cols-12 gap-lg mb-xl">
          {/* Total AUM */}
          <div className="col-span-4 bg-surface-container-low border border-outline-variant rounded-lg p-lg relative overflow-hidden group">
            <div className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest mb-md">
              Total Assets Under Management
            </div>
            <div className="font-display-lg text-display-lg text-on-background tracking-tight mb-sm font-semibold">
              {formatShorthand(data.totalAUM)}
            </div>
            <div className="flex items-center gap-sm">
              <span className="flex items-center text-emerald-600 bg-emerald-50 px-xs py-[2px] rounded border border-emerald-200">
                <span className="material-symbols-outlined text-[14px]">trending_up</span>
                <span className="font-label-sm text-label-sm ml-xs">+2.4%</span>
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">vs last month</span>
            </div>
          </div>

          {/* Carbon Credits */}
          <div className="col-span-4 bg-surface-container-low border border-outline-variant rounded-lg p-lg relative overflow-hidden group">
            <div className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest mb-md">
              Carbon Credits Inventory
            </div>
            <div className="font-display-lg text-display-lg text-on-background tracking-tight mb-sm font-semibold">
              {formatShorthand(data.carbonInventory, false)}
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">tCO2e Active</span>
              <div className="h-1 w-24 bg-surface-container-high rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 w-[68%]"></div>
              </div>
            </div>
          </div>

          {/* Fiat Reserves */}
          <div className="col-span-4 bg-surface-container-low border border-outline-variant rounded-lg p-lg relative overflow-hidden group">
            <div className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest mb-md">
              Liquid Fiat Reserves
            </div>
            <div className="font-display-lg text-display-lg text-on-background tracking-tight mb-sm font-semibold">
              {formatShorthand(data.fiatReserves)}
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Available for Deployment</span>
              <span className="material-symbols-outlined text-[20px] text-amber-600">account_balance</span>
            </div>
          </div>
        </div>

        <div className="px-xl grid grid-cols-12 gap-lg mb-xl">
          {/* Asset Allocation */}
          <div className="col-span-5 bg-surface-container-lowest border border-outline-variant rounded-lg p-lg flex flex-col">
            <div className="flex items-center justify-between mb-lg">
              <h3 className="font-headline-sm text-headline-sm text-on-background">Asset Allocation</h3>
              <button className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">more_horiz</span>
              </button>
            </div>
            <div className="flex-1 flex items-center justify-center relative min-h-[240px]">
              <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 100 100">
                {/* VCU (45%) - Emerald */}
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="#059669" strokeDasharray="113.1 251.2" strokeDashoffset="0" strokeWidth="20"></circle>
                {/* Cash (30%) - Slate */}
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="#64748b" strokeDasharray="75.4 251.2" strokeDashoffset="-113.1" strokeWidth="20"></circle>
                {/* Futures (15%) - Amber */}
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="#d97706" strokeDasharray="37.7 251.2" strokeDashoffset="-188.5" strokeWidth="20"></circle>
                {/* Other (10%) - Gray */}
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="#e2e8f0" strokeDasharray="25.1 251.2" strokeDashoffset="-226.2" strokeWidth="20"></circle>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">Total Assets</span>
                <span className="font-headline-sm text-headline-sm text-on-background font-medium">4 Classes</span>
              </div>
            </div>
            <div className="mt-lg space-y-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-sm">
                  <span className="w-3 h-3 rounded-full bg-emerald-600"></span>
                  <span className="font-body-md text-body-md text-on-surface-variant">Verified Carbon Units (VCU)</span>
                </div>
                <span className="font-label-md text-label-md text-on-background">45%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-sm">
                  <span className="w-3 h-3 rounded-full bg-slate-500"></span>
                  <span className="font-body-md text-body-md text-on-surface-variant">Liquid Fiat (USD/EUR)</span>
                </div>
                <span className="font-label-md text-label-md text-on-background">30%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-sm">
                  <span className="w-3 h-3 rounded-full bg-amber-600"></span>
                  <span className="font-body-md text-body-md text-on-surface-variant">Carbon Futures Contracts</span>
                </div>
                <span className="font-label-md text-label-md text-on-background">15%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-sm">
                  <span className="w-3 h-3 rounded-full bg-slate-200"></span>
                  <span className="font-body-md text-body-md text-on-surface-variant">Strategic Reserves</span>
                </div>
                <span className="font-label-md text-label-md text-on-background">10%</span>
              </div>
            </div>
          </div>

          {/* Multi-sig Wallets & Activity */}
          <div className="col-span-7 bg-surface-container-lowest border border-outline-variant rounded-lg flex flex-col overflow-hidden">
            <div className="p-lg border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
              <h3 className="font-headline-sm text-headline-sm text-on-background">Multi-Signature Wallets</h3>
              <button className="p-xs bg-surface-container border border-outline-variant rounded hover:bg-surface-container-high transition-colors cursor-pointer">
                <span className="material-symbols-outlined text-[18px]">filter_list</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-bright border-b border-outline-variant">
                    <th className="px-lg py-sm font-label-md text-label-md text-on-surface-variant uppercase tracking-widest font-medium">Wallet ID</th>
                    <th className="px-lg py-sm font-label-md text-label-md text-on-surface-variant uppercase tracking-widest font-medium">Type</th>
                    <th className="px-lg py-sm font-label-md text-label-md text-on-surface-variant uppercase tracking-widest font-medium text-right">Balance</th>
                    <th className="px-lg py-sm font-label-md text-label-md text-on-surface-variant uppercase tracking-widest font-medium text-center">Threshold</th>
                    <th className="px-lg py-sm font-label-md text-label-md text-on-surface-variant uppercase tracking-widest font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {data.wallets.map((w) => (
                    <tr key={w.id} className="hover:bg-surface-container-low transition-colors group cursor-pointer">
                      <td className="px-lg py-md">
                        <div className="font-label-md text-label-md text-on-background flex items-center gap-sm">
                          <span className="material-symbols-outlined text-[16px] text-on-surface-variant">account_balance_wallet</span>
                          {w.address}
                        </div>
                      </td>
                      <td className="px-lg py-md font-body-md text-body-md text-on-surface-variant">{w.name}</td>
                      <td className="px-lg py-md font-label-md text-label-md text-on-background text-right font-mono">
                        {w.assetSymbol === 'VCU' ? `${(w.balance / 1e6).toFixed(1)}M tCO2e` : `$${(w.balance / 1e6).toFixed(1)}M`}
                      </td>
                      <td className="px-lg py-md">
                        <div className="flex justify-center items-center gap-xs">
                          {Array.from({ length: w.signaturesTotal }).map((_, i) => (
                            <span
                              key={i}
                              className={`w-2 h-2 rounded-full ${i < w.signaturesRequired ? 'bg-primary' : 'bg-outline-variant'}`}
                            ></span>
                          ))}
                          <span className="font-label-sm text-label-sm text-on-surface-variant ml-xs">
                            {w.signaturesRequired}/{w.signaturesTotal}
                          </span>
                        </div>
                      </td>
                      <td className="px-lg py-md">
                        <span className={`inline-flex items-center px-2 py-1 rounded border font-label-sm text-label-sm uppercase tracking-widest ${
                          w.status === 'Active' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-surface-container border-outline-variant text-on-surface'
                        }`}>
                          {w.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pending Signatures Section */}
            <div className="flex-1 border-t border-outline-variant bg-surface-bright flex flex-col">
              <div className="px-lg py-sm border-b border-outline-variant flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Pending Signatures</span>
                <button className="text-label-sm font-label-sm text-primary uppercase tracking-widest hover:underline cursor-pointer">
                  View All
                </button>
              </div>

              <div className="p-lg space-y-md">
                {statusMsg && (
                  <div className="p-sm bg-surface-container border border-outline-variant text-primary text-label-sm font-label-sm rounded uppercase tracking-wider">
                    {statusMsg}
                  </div>
                )}
                {data.pendingTxs.map((tx) => (
                  <div key={tx.id} className="flex items-start justify-between">
                    <div className="flex items-start gap-md">
                      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 border border-amber-200">
                        <span className="material-symbols-outlined text-[16px] text-amber-700">edit_document</span>
                      </div>
                      <div>
                        <div className="font-body-md text-body-md text-on-background font-medium">{tx.title}</div>
                        <div className="font-label-sm text-label-sm text-on-surface-variant mt-xs font-mono">
                          Initiated by {tx.initiatedBy} • TxHash: {tx.hash}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      {tx.status === 'PENDING' ? (
                        <>
                          <button
                            onClick={() => handleSignTx(tx.id)}
                            disabled={signingId === tx.id}
                            className="px-sm py-xs bg-primary text-on-primary rounded font-label-sm text-label-sm uppercase tracking-widest hover:bg-primary/90 transition-colors mb-xs cursor-pointer shadow-sm disabled:opacity-50"
                          >
                            {signingId === tx.id ? 'Signing...' : 'Sign Tx'}
                          </button>
                          <span className="font-label-sm text-label-sm text-amber-600 font-mono">
                            Awaiting {tx.signaturesRequired - tx.signaturesSigned} signatures
                          </span>
                        </>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-label-sm font-label-sm uppercase font-semibold">
                          Executed ✓
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {data.pendingTxs.length === 0 && (
                  <div className="py-md text-center text-on-surface-variant font-mono text-body-md">
                    No pending multi-sig signing operations.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
