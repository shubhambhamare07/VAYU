import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Asset {
  id: string;
  symbol: string;
  name: string;
  lastPrice: number;
}

export default function PlaceOrder() {
  const { symbol } = useParams<{ symbol: string }>();
  const navigate = useNavigate();
  
  const [assets, setAssets] = useState<Asset[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState(symbol || 'VNC');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'STOP'>('MARKET');
  const [quantity, setQuantity] = useState(1000);
  const [limitPrice, setLimitPrice] = useState('42.85');
  
  const [txSuccess, setTxSuccess] = useState<string | null>(null);
  const [txError, setTxError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const data = await api.get('/trading/assets');
        setAssets(data);
        const matchingAsset = data.find((a: Asset) => a.symbol === selectedSymbol);
        if (matchingAsset) {
          setLimitPrice(matchingAsset.lastPrice.toString());
        }
      } catch (err) {
        console.error('Failed to load assets:', err);
      }
    };
    fetchAssets();
  }, [selectedSymbol]);

  const activeAsset = assets.find(a => a.symbol === selectedSymbol);
  const executionPrice = orderType === 'MARKET' ? (activeAsset?.lastPrice || 42.85) : (parseFloat(limitPrice) || 0);
  const notional = executionPrice * quantity;
  const exchangeFee = notional * 0.0005; // 0.05%
  const clearingFee = 12.00;
  const totalCost = notional + exchangeFee + clearingFee;

  const handleSubmitOrder = async () => {
    setTxSuccess(null);
    setTxError(null);

    if (quantity <= 0) {
      setTxError('Quantity must be greater than zero');
      return;
    }

    try {
      const res = await api.post('/trading/order', {
        symbol: selectedSymbol,
        direction,
        amount: quantity,
        price: executionPrice
      });
      setTxSuccess(`Order Cleared! TxHash: ${res.txnId}`);
      setTimeout(() => {
        navigate('/dashboard/wallet');
      }, 2000);
    } catch (err: any) {
      setTxError(err.message || 'Execution failed');
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full max-w-5xl mx-auto px-margin py-xl gap-lg">
        <div className="flex items-end justify-between mb-lg">
          <div>
            <div className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest mb-xs">
              Execution Platform
            </div>
            <h1 className="text-display-sm font-display-sm text-on-surface">Place Order</h1>
          </div>
          <div className="text-right">
            <div className="text-label-sm font-label-sm text-on-surface-variant uppercase">Current Spot (CO2)</div>
            <div className="text-headline-lg font-headline-lg text-primary">
              ${activeAsset?.lastPrice.toFixed(2) || '42.85'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-gutter items-start">
          {/* Order Entry Form */}
          <div className="col-span-12 lg:col-span-7 flex flex-col gap-md">
            
            {/* Order Type Tabs */}
            <div className="bg-surface border border-outline-variant rounded flex w-full overflow-hidden">
              {(['MARKET', 'LIMIT', 'STOP'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setOrderType(t)}
                  className={`flex-1 py-sm text-label-md font-label-md transition-colors text-center uppercase cursor-pointer border-b-2 ${
                    orderType === t ? 'text-on-surface bg-surface-container-low border-primary' : 'text-on-surface-variant border-transparent hover:bg-surface-container-low'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Input Fields */}
            <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded flex flex-col gap-md">
              {/* Direction */}
              <div className="flex gap-md w-full">
                <button 
                  onClick={() => setDirection('BUY')}
                  className={`flex-1 py-md border text-label-md font-label-md uppercase tracking-wider rounded transition-colors cursor-pointer ${
                    direction === 'BUY' ? 'bg-primary text-on-primary border-primary' : 'border-outline-variant text-on-surface-variant'
                  }`}
                >
                  Buy
                </button>
                <button 
                  onClick={() => setDirection('SELL')}
                  className={`flex-1 py-md border text-label-md font-label-md uppercase tracking-wider rounded transition-colors cursor-pointer ${
                    direction === 'SELL' ? 'bg-error text-on-error border-error' : 'border-outline-variant text-on-surface-variant'
                  }`}
                >
                  Sell
                </button>
              </div>

              {/* Instrument Selection */}
              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Instrument</label>
                <div className="relative w-full">
                  <select 
                    value={selectedSymbol}
                    onChange={(e) => setSelectedSymbol(e.target.value)}
                    className="w-full appearance-none bg-surface-container-lowest border border-outline-variant text-body-md font-body-md text-on-surface px-md py-sm rounded focus:outline-none focus:border-primary transition-colors cursor-pointer"
                  >
                    {assets.map(a => (
                      <option key={a.id} value={a.symbol}>{a.symbol} - {a.name}</option>
                    ))}
                    {assets.length === 0 && <option value="VNC">VNC - Verified Nature Carbon</option>}
                  </select>
                  <span className="material-symbols-outlined absolute right-sm top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>

              {/* Quantity */}
              <div className="flex flex-col gap-xs">
                <div className="flex justify-between items-end">
                  <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Quantity (Tons)</label>
                  <span className="text-label-sm font-label-sm text-on-surface-variant font-mono">Max: 15,000</span>
                </div>
                <div className="relative w-full">
                  <input 
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-surface-container-lowest border border-outline-variant text-body-md font-body-md text-on-surface px-md py-sm rounded focus:outline-none focus:border-primary transition-colors text-right" 
                  />
                  <span className="absolute left-md top-1/2 -translate-y-1/2 text-body-md text-on-surface-variant pointer-events-none">tCO2e</span>
                </div>
              </div>

              {/* Price (Hidden/Read-only for Market) */}
              <div className="flex flex-col gap-xs">
                <div className="flex justify-between items-end">
                  <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Price Limit</label>
                  {orderType === 'MARKET' && (
                    <span className="text-label-sm font-label-sm text-on-surface-variant">Market order takes best bid/ask</span>
                  )}
                </div>
                <div className="relative w-full">
                  <input 
                    type="text"
                    disabled={orderType === 'MARKET'}
                    value={orderType === 'MARKET' ? 'N/A' : limitPrice}
                    onChange={(e) => setLimitPrice(e.target.value)}
                    className={`w-full border text-body-md font-body-md text-on-surface px-md py-sm rounded focus:outline-none focus:border-primary transition-colors text-right ${
                      orderType === 'MARKET' ? 'bg-surface-container border-outline-variant opacity-75' : 'bg-surface-container-lowest border-outline-variant'
                    }`}
                  />
                  <span className="absolute left-md top-1/2 -translate-y-1/2 text-body-md text-on-surface-variant pointer-events-none">USD</span>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary Column */}
          <div className="col-span-12 lg:col-span-5 flex flex-col gap-md">
            <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded flex flex-col gap-lg shadow-sm">
              <div>
                <h2 className="text-headline-sm font-headline-sm text-on-surface mb-sm">Order Summary</h2>
                <p className="text-body-md font-body-md text-on-surface-variant">Review execution details before final submission.</p>
              </div>

              <div className="flex flex-col gap-sm border-t border-outline-variant pt-sm">
                <div className="flex justify-between items-center">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">Est. Execution Price</span>
                  <span className="text-label-md font-label-md text-on-surface font-mono">
                    ${executionPrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">Notional Value</span>
                  <span className="text-label-md font-label-md text-on-surface font-mono">
                    ${notional.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">Exchange Fees (0.05%)</span>
                  <span className="text-label-md font-label-md text-on-surface font-mono">
                    ${exchangeFee.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">Clearing Fees</span>
                  <span className="text-label-md font-label-md text-on-surface font-mono">
                    ${clearingFee.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-end border-t border-primary pt-md">
                <span className="text-label-md font-label-md text-on-surface uppercase font-bold">Total Estimated Cost</span>
                <span className="text-headline-lg font-headline-lg text-primary font-mono">
                  ${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>

              {/* Status Notifications */}
              {txSuccess && (
                <div className="p-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-label-sm font-label-sm rounded uppercase tracking-wider">
                  {txSuccess}
                </div>
              )}
              {txError && (
                <div className="p-sm bg-red-50 border border-red-200 text-error text-label-sm font-label-sm rounded uppercase tracking-wider">
                  {txError}
                </div>
              )}

              {/* Counterparty Info */}
              <div className="bg-surface-container p-md rounded flex items-start gap-sm border border-outline-variant">
                <span className="material-symbols-outlined text-primary text-[20px]">account_balance</span>
                <div>
                  <div className="text-label-md font-label-md text-on-surface font-medium">Institutional Counterparty</div>
                  <div className="text-label-sm font-label-sm text-on-surface-variant">
                    Cleared via CIRI Exchange settlement. Margin requirements verified.
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button 
                onClick={handleSubmitOrder}
                className="w-full bg-primary text-on-primary py-md text-label-md font-label-md uppercase tracking-wider rounded hover:bg-surface-tint transition-colors flex justify-center items-center gap-sm group cursor-pointer shadow-sm"
              >
                Submit Order
                <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
