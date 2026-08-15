import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Asset {
  id: string;
  symbol: string;
  name: string;
  description: string;
  lastPrice: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  isin: string;
}

interface WalletData {
  wallets: any[];
  carbonInventory: number;
  fiatReserves: number;
  totalAUM: number;
}

export default function Marketplace() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  
  const [orderType, setOrderType] = useState<'LIMIT' | 'MARKET' | 'STOP'>('LIMIT');
  const [priceInput, setPriceInput] = useState('42.85');
  const [amountInput, setAmountInput] = useState('');
  const [percentSlider, setPercentSlider] = useState(0);
  const [txSuccess, setTxSuccess] = useState<string | null>(null);
  const [txError, setTxError] = useState<string | null>(null);
  const [selectedInterval, setSelectedInterval] = useState<'1m' | '5m' | '15m' | '1H' | '4H' | '1D'>('1H');

  const loadMarketData = async () => {
    try {
      const assetsData = await api.get('/trading/assets');
      setAssets(assetsData);
      if (assetsData.length > 0) {
        setSelectedAsset(assetsData[0]);
        setPriceInput(assetsData[0].lastPrice.toString());
      }
      
      const walletData = await api.get('/wallet');
      setWallet(walletData);
    } catch (err) {
      console.error('Failed to load market data:', err);
    }
  };

  useEffect(() => {
    loadMarketData();
  }, []);

  const handleAssetSelect = (asset: Asset) => {
    setSelectedAsset(asset);
    setPriceInput(asset.lastPrice.toString());
    setAmountInput('');
    setPercentSlider(0);
    setTxSuccess(null);
    setTxError(null);
  };

  const getAvailableBalance = () => {
    if (!wallet) return 0;
    return wallet.fiatReserves;
  };

  const handlePercentClick = (percent: number) => {
    setPercentSlider(percent);
    const balance = getAvailableBalance();
    const price = parseFloat(priceInput);
    if (price > 0) {
      const amount = (balance * (percent / 100)) / price;
      setAmountInput(amount.toFixed(2));
    }
  };

  const calculateTotal = () => {
    const p = parseFloat(priceInput) || 0;
    const a = parseFloat(amountInput) || 0;
    return p * a;
  };

  const handleOrder = async (direction: 'BUY' | 'SELL') => {
    if (!selectedAsset) return;
    setTxSuccess(null);
    setTxError(null);
    
    const price = parseFloat(priceInput);
    const amount = parseFloat(amountInput);

    if (isNaN(price) || price <= 0 || isNaN(amount) || amount <= 0) {
      setTxError('Please enter a valid price and amount');
      return;
    }

    try {
      const res = await api.post('/trading/order', {
        symbol: selectedAsset.symbol,
        direction,
        amount,
        price
      });
      setTxSuccess(`Order successful! Tx ID: ${res.txnId}`);
      // Refresh balances
      const updatedWallet = await api.get('/wallet');
      setWallet(updatedWallet);
    } catch (err: any) {
      setTxError(err.message || 'Transaction settlement failed');
    }
  };

  const totalValue = calculateTotal();
  const fee = totalValue * 0.001;

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full px-margin pb-xxl">
        <div className="flex flex-col gap-lg mt-margin">
          
          {/* Top Header Panel */}
          {selectedAsset && (
            <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between p-lg bg-surface-container rounded-lg border border-outline-variant gap-md">
              <div className="flex flex-wrap items-center gap-xl">
                <div className="flex items-center gap-sm">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary">
                    <span className="material-symbols-outlined text-[20px]">eco</span>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-xs">
                      <select 
                        value={selectedAsset.symbol} 
                        onChange={(e) => {
                          const asset = assets.find(a => a.symbol === e.target.value);
                          if (asset) handleAssetSelect(asset);
                        }}
                        className="bg-transparent font-headline-sm text-headline-sm text-on-surface focus:outline-none border-b border-dashed border-outline-variant pr-lg cursor-pointer"
                      >
                        {assets.map(a => (
                          <option key={a.id} value={a.symbol}>{a.symbol} / USD</option>
                        ))}
                      </select>
                      <span className="px-xs py-[2px] bg-secondary-container text-on-secondary-container font-label-sm text-label-sm rounded uppercase">
                        {selectedAsset.name}
                      </span>
                    </div>
                    <Link 
                      to={`/dashboard/trading/${selectedAsset.symbol}`} 
                      className="font-body-md text-body-md text-primary hover:underline flex items-center gap-xs opacity-70 hover:opacity-100 transition-opacity mt-xs"
                    >
                      View Asset Details
                      <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                    </Link>
                  </div>
                </div>

                <div className="hidden md:block h-10 w-px bg-outline-variant"></div>

                <div className="flex flex-col gap-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest opacity-70">Last Price</span>
                  <div className="flex items-baseline gap-xs">
                    <span className="font-display-sm text-display-sm text-on-surface">{selectedAsset.lastPrice}</span>
                    <span className={`font-body-md text-body-md flex items-center ${selectedAsset.changePercent >= 0 ? 'text-emerald-600' : 'text-error'}`}>
                      <span className="material-symbols-outlined text-[16px]">
                        {selectedAsset.changePercent >= 0 ? 'arrow_upward' : 'arrow_downward'}
                      </span>
                      {Math.abs(selectedAsset.changePercent)}%
                    </span>
                  </div>
                </div>

                <div className="hidden md:block h-10 w-px bg-outline-variant"></div>

                <div className="flex flex-col gap-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest opacity-70">24h High</span>
                  <span className="font-headline-sm text-headline-sm text-on-surface">{selectedAsset.high24h}</span>
                </div>

                <div className="flex flex-col gap-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest opacity-70">24h Low</span>
                  <span className="font-headline-sm text-headline-sm text-on-surface">{selectedAsset.low24h}</span>
                </div>

                <div className="flex flex-col gap-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest opacity-70">24h Vol ({selectedAsset.symbol})</span>
                  <span className="font-headline-sm text-headline-sm text-on-surface">{(selectedAsset.volume24h).toLocaleString()}</span>
                </div>
              </div>
              <div>
                <button className="px-md py-sm bg-surface rounded text-on-surface border border-outline-variant hover:bg-surface-container-high transition-colors font-label-md text-label-md uppercase tracking-widest flex items-center gap-xs cursor-pointer">
                  <span className="material-symbols-outlined text-[18px]">settings</span>
                  Settings
                </button>
              </div>
            </div>
          )}

          {/* Main Trading Grid */}
          <div className="grid grid-cols-12 gap-lg w-full">
            
            {/* Left Column: Order Book & Depth */}
            <div className="col-span-12 lg:col-span-3 flex flex-col gap-lg">
              <div className="bg-surface-container rounded-lg border border-outline-variant flex flex-col h-[600px] overflow-hidden">
                <div className="p-md border-b border-outline-variant flex items-center justify-between">
                  <span className="font-label-md text-label-md text-on-surface uppercase tracking-widest">Order Book</span>
                  <div className="flex gap-xs">
                    <button className="w-6 h-6 rounded bg-surface border border-outline-variant flex items-center justify-center opacity-55 hover:opacity-100 transition-opacity">
                      <span className="w-3 h-3 bg-error rounded-sm"></span>
                    </button>
                    <button className="w-6 h-6 rounded bg-surface border border-outline-variant flex items-center justify-center opacity-55 hover:opacity-100 transition-opacity">
                      <span className="w-3 h-3 bg-emerald-500 rounded-sm"></span>
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 px-md py-sm border-b border-outline-variant bg-surface-container-low">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest text-left">Price (USD)</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest text-right">Size</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest text-right">Total</span>
                </div>
                <div className="flex-1 overflow-y-auto flex flex-col justify-between">
                  {/* Asks (Sells) */}
                  <div className="flex flex-col-reverse justify-end pb-sm">
                    {[
                      { price: '43.05', size: '1,250', total: '12,500', width: '80%' },
                      { price: '43.00', size: '500', total: '11,250', width: '60%' },
                      { price: '42.95', size: '2,100', total: '10,750', width: '45%' },
                      { price: '42.90', size: '8,650', total: '8,650', width: '20%' },
                    ].map((row, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => setPriceInput(row.price)}
                        className="grid grid-cols-3 px-md py-[4px] relative group hover:bg-surface-container-high cursor-pointer"
                      >
                        <div className="absolute right-0 top-0 bottom-0 bg-error/10" style={{ width: row.width }}></div>
                        <span className="font-label-md text-label-md text-error relative z-10 text-left">{row.price}</span>
                        <span className="font-label-md text-label-md text-on-surface relative z-10 text-right">{row.size}</span>
                        <span className="font-label-md text-label-md text-on-surface relative z-10 text-right">{row.total}</span>
                      </div>
                    ))}
                  </div>

                  {/* Spread */}
                  <div className="py-sm px-md flex items-center justify-between border-y border-outline-variant bg-surface-container-low shrink-0">
                    <span className="font-headline-sm text-headline-sm text-on-surface">42.85</span>
                    <div className="flex items-center gap-xs">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Spread</span>
                      <span className="font-label-md text-label-md text-on-surface font-medium">0.05</span>
                    </div>
                  </div>

                  {/* Bids (Buys) */}
                  <div className="flex flex-col pt-sm">
                    {[
                      { price: '42.80', size: '4,200', total: '4,200', width: '30%' },
                      { price: '42.75', size: '1,100', total: '5,300', width: '50%' },
                      { price: '42.70', size: '3,500', total: '8,800', width: '65%' },
                      { price: '42.65', size: '12,000', total: '20,800', width: '85%' },
                    ].map((row, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => setPriceInput(row.price)}
                        className="grid grid-cols-3 px-md py-[4px] relative group hover:bg-surface-container-high cursor-pointer"
                      >
                        <div className="absolute right-0 top-0 bottom-0 bg-emerald-500/10" style={{ width: row.width }}></div>
                        <span className="font-label-md text-label-md text-emerald-600 relative z-10 text-left">{row.price}</span>
                        <span className="font-label-md text-label-md text-on-surface relative z-10 text-right">{row.size}</span>
                        <span className="font-label-md text-label-md text-on-surface relative z-10 text-right">{row.total}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Middle Column: Chart */}
            <div className="col-span-12 lg:col-span-6 flex flex-col gap-lg">
              <div className="bg-surface-container rounded-lg border border-outline-variant flex flex-col h-[600px] overflow-hidden">
                <div className="p-md border-b border-outline-variant flex items-center justify-between">
                  <div className="flex items-center rounded border border-outline-variant overflow-hidden">
                    <span className="px-sm py-xs bg-surface-container-high font-label-md text-label-md text-on-surface">Time</span>
                    <div className="w-px h-full bg-outline-variant"></div>
                    {['1m', '5m', '15m', '1H', '4H', '1D'].map((interval) => (
                      <button key={interval} className="px-sm py-xs bg-surface font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-low cursor-pointer">
                        {interval}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-md">
                    <button className="p-xs text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer">
                      <span className="material-symbols-outlined text-[20px]">candlestick_chart</span>
                    </button>
                    <button className="p-xs text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer">
                      <span className="material-symbols-outlined text-[20px]">show_chart</span>
                    </button>
                    <div className="w-px h-6 bg-outline-variant"></div>
                    <button className="p-xs text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer">
                      <span className="material-symbols-outlined text-[20px]">fullscreen</span>
                    </button>
                  </div>
                </div>

                <div className="flex-1 relative bg-surface-container-lowest overflow-hidden flex flex-col p-md group justify-between">
                  {/* Decorative Chart Grid Lines */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#f3f4f6_1px,transparent_1px),linear-gradient(to_bottom,#f3f4f6_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none"></div>

                  <div className="relative z-10 flex justify-between items-start opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex gap-md bg-surface/90 backdrop-blur border border-outline-variant p-sm rounded shadow-sm">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">O: <span className="text-on-surface">43.10</span></span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">H: <span className="text-on-surface">43.50</span></span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">L: <span className="text-on-surface">42.80</span></span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">C: <span className="text-on-surface">42.85</span></span>
                    </div>
                  </div>

                  {/* SVG Candle Chart */}
                  <svg className="w-full h-auto mt-auto opacity-90 z-10" preserveAspectRatio="none" viewBox="0 0 800 400">
                    {/* Candle 1 */}
                    <rect className="text-emerald-500" fill="currentColor" height="50" width="10" x="50" y="200"></rect>
                    <line className="text-emerald-500" stroke="currentColor" strokeWidth="2" x1="55" x2="55" y1="180" y2="270"></line>
                    {/* Candle 2 */}
                    <rect className="text-emerald-500" fill="currentColor" height="80" width="10" x="150" y="150"></rect>
                    <line className="text-emerald-500" stroke="currentColor" strokeWidth="2" x1="155" x2="155" y1="130" y2="250"></line>
                    {/* Candle 3 */}
                    <rect className="text-error" fill="currentColor" height="40" width="10" x="250" y="120"></rect>
                    <line className="text-error" stroke="currentColor" strokeWidth="2" x1="255" x2="255" y1="100" y2="180"></line>
                    {/* Candle 4 */}
                    <rect className="text-error" fill="currentColor" height="90" width="10" x="350" y="140"></rect>
                    <line className="text-error" stroke="currentColor" strokeWidth="2" x1="355" x2="355" y1="110" y2="260"></line>
                    {/* Candle 5 */}
                    <rect className="text-emerald-500" fill="currentColor" height="30" width="10" x="450" y="210"></rect>
                    <line className="text-emerald-500" stroke="currentColor" strokeWidth="2" x1="455" x2="455" y1="190" y2="250"></line>
                    {/* Candle 6 */}
                    <rect className="text-emerald-500" fill="currentColor" height="60" width="10" x="550" y="180"></rect>
                    <line className="text-emerald-500" stroke="currentColor" strokeWidth="2" x1="555" x2="555" y1="150" y2="270"></line>
                    {/* Candle 7 */}
                    <rect className="text-error" fill="currentColor" height="70" width="10" x="650" y="200"></rect>
                    <line className="text-error" stroke="currentColor" strokeWidth="2" x1="655" x2="655" y1="170" y2="290"></line>
                    {/* Candle 8 */}
                    <rect className="text-error" fill="currentColor" height="40" width="10" x="750" y="250"></rect>
                    <line className="text-error" stroke="currentColor" strokeWidth="2" x1="755" x2="755" y1="220" y2="310"></line>

                    {/* Volume bars */}
                    <rect className="text-emerald-500/20" fill="currentColor" height="40" width="20" x="45" y="360"></rect>
                    <rect className="text-emerald-500/20" fill="currentColor" height="60" width="20" x="145" y="340"></rect>
                    <rect className="text-error/20" fill="currentColor" height="30" width="20" x="245" y="370"></rect>
                    <rect className="text-error/20" fill="currentColor" height="80" width="20" x="345" y="320"></rect>
                    <rect className="text-emerald-500/20" fill="currentColor" height="20" width="20" x="445" y="380"></rect>
                    <rect className="text-emerald-500/20" fill="currentColor" height="50" width="20" x="545" y="350"></rect>
                    <rect className="text-error/20" fill="currentColor" height="70" width="20" x="645" y="330"></rect>
                    <rect className="text-error/20" fill="currentColor" height="40" width="20" x="745" y="360"></rect>
                  </svg>
                </div>
              </div>
            </div>

            {/* Right Column: Execution Panel */}
            <div className="col-span-12 lg:col-span-3 flex flex-col gap-lg">
              <div className="bg-surface-container rounded-lg border border-outline-variant flex flex-col h-[600px] overflow-hidden">
                {/* Order Type Tabs */}
                <div className="grid grid-cols-3 border-b border-outline-variant">
                  {(['LIMIT', 'MARKET', 'STOP'] as const).map(t => (
                    <button 
                      key={t}
                      onClick={() => setOrderType(t)}
                      className={`py-sm px-md font-label-md text-label-md uppercase tracking-widest transition-colors cursor-pointer ${
                        orderType === t ? 'text-on-surface border-b-2 border-primary bg-surface-container-highest' : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {t.toLowerCase()}
                    </button>
                  ))}
                </div>

                <div className="p-lg flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-md">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">Available Balance</span>
                    <span className="font-label-md text-label-md text-on-surface">
                      {getAvailableBalance().toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                    </span>
                  </div>

                  {/* Price Input (Hidden for Market) */}
                  {orderType !== 'MARKET' ? (
                    <div className="flex flex-col gap-xs mb-md">
                      <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">Price (USD)</label>
                      <div className="relative flex items-center">
                        <input 
                          type="text" 
                          value={priceInput}
                          onChange={(e) => setPriceInput(e.target.value)}
                          className="w-full bg-surface border border-outline-variant rounded p-sm font-label-md text-label-md text-on-surface focus:outline-none focus:border-primary transition-colors text-right"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-xs mb-md">
                      <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">Price (USD)</label>
                      <div className="w-full bg-surface border border-outline-variant rounded p-sm font-label-md text-label-md text-on-surface-variant text-right">
                        Market Price
                      </div>
                    </div>
                  )}

                  {/* Amount Input */}
                  <div className="flex flex-col gap-xs mb-md">
                    <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">Amount ({selectedAsset?.symbol || 'Asset'})</label>
                    <input 
                      type="text" 
                      placeholder="0.00"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      className="w-full bg-surface border border-outline-variant rounded p-sm font-label-md text-label-md text-on-surface focus:outline-none focus:border-primary transition-colors text-right"
                    />
                  </div>

                  {/* Percent Slider/Chips */}
                  <div className="mb-lg">
                    <div className="flex justify-between gap-xs">
                      {[25, 50, 75, 100].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => handlePercentClick(p)}
                          className={`flex-1 py-xs border text-label-sm font-label-sm rounded uppercase transition-colors cursor-pointer ${
                            percentSlider === p ? 'bg-primary text-on-primary border-primary' : 'border-outline-variant hover:bg-surface'
                          }`}
                        >
                          {p}%
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Notifications */}
                  {txSuccess && (
                    <div className="mb-md p-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-label-sm font-label-sm rounded uppercase tracking-wider">
                      {txSuccess}
                    </div>
                  )}
                  {txError && (
                    <div className="mb-md p-sm bg-red-50 border border-red-200 text-error text-label-sm font-label-sm rounded uppercase tracking-wider">
                      {txError}
                    </div>
                  )}

                  {/* Order Value */}
                  <div className="mt-auto mb-lg flex flex-col gap-xs">
                    <div className="flex justify-between">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Order Value</span>
                      <span className="font-label-md text-label-md text-on-surface">
                        {totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Fee (0.1%)</span>
                      <span className="font-label-md text-label-md text-on-surface">
                        {fee.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-md">
                    <button 
                      onClick={() => handleOrder('BUY')}
                      className="w-full py-md bg-emerald-600 text-on-primary rounded font-label-md text-label-md uppercase tracking-widest hover:bg-emerald-700 transition-colors shadow-sm cursor-pointer"
                    >
                      Buy {selectedAsset?.symbol || 'Asset'}
                    </button>
                    <button 
                      onClick={() => handleOrder('SELL')}
                      className="w-full py-md bg-error text-on-error rounded font-label-md text-label-md uppercase tracking-widest hover:bg-red-800 transition-colors shadow-sm cursor-pointer"
                    >
                      Sell {selectedAsset?.symbol || 'Asset'}
                    </button>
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
