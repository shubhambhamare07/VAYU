import { useEffect, useState, useRef } from 'react';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Message {
  id: string;
  sender: 'USER' | 'COPILOT';
  text: string;
  createdAt: string;
}

interface ChartItem {
  facility: string;
  Q2: number;
  Q3: number;
}

export default function AICopilot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState<ChartItem[] | null>(null);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const fetchMessages = async () => {
    try {
      const data = await api.get('/copilot/messages');
      setMessages(data);
      // Pre-populate chart data if historical messages contain variance keyword
      const hasVariance = data.some((m: Message) => m.text.toLowerCase().includes('variance'));
      if (hasVariance) {
        setChartData([
          { facility: 'Frankfurt', Q2: 60, Q3: 85 },
          { facility: 'Milan', Q2: 45, Q3: 95 },
          { facility: 'Lyon', Q2: 70, Q3: 65 }
        ]);
      }
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setLoading(true);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      const res = await api.post('/copilot/chat', { text: textToSend });
      setMessages(res.messages);
      if (res.chartData) {
        setChartData(res.chartData);
      } else {
        setChartData(null);
      }
    } catch (err) {
      console.error('Copilot chat error:', err);
    } finally {
      setLoading(false);
    }
  };

  const triggerSuggested = (prompt: string) => {
    handleSend(prompt);
  };

  const renderInlineChart = () => {
    if (!chartData) return null;
    return (
      <div className="my-lg border border-outline-variant rounded p-lg bg-surface-container-lowest">
        <div className="flex justify-between items-end mb-md">
          <div>
            <div className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest mb-xs">
              Variance Analysis
            </div>
            <div className="text-headline-sm font-headline-sm text-on-surface">
              Q2 vs Q3 Emissions by Facility (tCO2e)
            </div>
          </div>
          <div className="flex gap-md">
            <div className="flex items-center gap-xs">
              <div className="w-3 h-3 bg-surface-dim rounded-sm"></div>
              <span className="text-label-sm font-label-sm text-on-surface-variant">Q2</span>
            </div>
            <div className="flex items-center gap-xs">
              <div className="w-3 h-3 bg-primary rounded-sm"></div>
              <span className="text-label-sm font-label-sm text-on-surface-variant">Q3</span>
            </div>
          </div>
        </div>

        <div className="h-48 relative flex items-end justify-between gap-sm pt-xl">
          {/* Grid Lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
            <div className="w-full h-[1px] bg-outline-variant/30"></div>
            <div className="w-full h-[1px] bg-outline-variant/30"></div>
            <div className="w-full h-[1px] bg-outline-variant/30"></div>
            <div className="w-full h-[1px] bg-outline-variant/30"></div>
          </div>

          {/* Dynamic Bars */}
          {chartData.map((item) => (
            <div key={item.facility} className="flex-1 flex flex-col items-center gap-xs z-10 group">
              <div className="flex items-end h-full gap-[2px] w-full max-w-[64px]">
                <div
                  className="w-1/2 bg-surface-dim rounded-t-sm transition-all group-hover:opacity-80"
                  style={{ height: `${item.Q2}%` }}
                ></div>
                <div
                  className="w-1/2 bg-primary rounded-t-sm transition-all group-hover:opacity-80"
                  style={{ height: `${item.Q3}%` }}
                ></div>
              </div>
              <span className="text-label-sm font-label-sm text-on-surface-variant">{item.facility}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-[calc(100vh-64px)] overflow-hidden bg-background">
        {/* Header */}
        <header className="flex-none px-margin py-lg border-b border-outline-variant bg-surface-container-lowest/80 backdrop-blur-sm z-10 flex items-center justify-between">
          <div className="flex items-center gap-md">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[20px]">smart_toy</span>
            </div>
            <div>
              <h1 className="text-headline-lg font-headline-lg text-on-surface tracking-tight">AI Copilot</h1>
              <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest mt-xs">
                Carbon Intelligence Engine v2.4
              </p>
            </div>
          </div>
          <div className="flex items-center gap-sm">
            <button className="px-md py-sm rounded border border-outline-variant text-body-md font-body-md text-on-surface hover:bg-surface-container transition-colors flex items-center gap-sm cursor-pointer">
              <span className="material-symbols-outlined text-[18px]">history</span>
              History
            </button>
            <button className="px-md py-sm rounded bg-primary text-on-primary text-body-md font-body-md hover:bg-tertiary-container transition-colors flex items-center gap-sm cursor-pointer" onClick={() => setMessages([])}>
              <span className="material-symbols-outlined text-[18px]">add</span>
              New Session
            </button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Main Chat Area */}
          <main className="flex-1 flex flex-col min-w-0 relative">
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto px-margin py-margin pb-[120px] scroll-smooth" id="chat-container">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center max-w-2xl mx-auto py-xxl">
                  <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center mb-lg">
                    <span className="material-symbols-outlined text-primary text-[32px]">temp_preferences_custom</span>
                  </div>
                  <h2 className="text-display-sm font-display-sm text-on-surface mb-md">
                    How can I assist with your carbon strategy today?
                  </h2>
                  <p className="text-body-lg font-body-lg text-on-surface-variant mb-xl">
                    Access real-time telemetry, analyze emission variances, or forecast future scenarios.
                  </p>
                </div>
              )}

              {/* Chat History */}
              <div className="max-w-4xl mx-auto space-y-xl">
                {messages.map((m, idx) => (
                  <div key={m.id || idx} className="flex gap-lg">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      m.sender === 'USER' ? 'bg-secondary-container text-on-secondary-container' : 'bg-primary text-on-primary'
                    }`}>
                      {m.sender === 'USER' ? (
                        <span className="text-label-md font-label-md">VK</span>
                      ) : (
                        <span className="material-symbols-outlined text-[16px]">smart_toy</span>
                      )}
                    </div>
                    <div className="flex-1 pt-xs">
                      <div className="text-label-sm font-label-sm text-on-surface-variant mb-xs">
                        {m.sender === 'USER' ? 'V. KHANNA' : 'AI COPILOT'} • {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className="prose max-w-none text-body-lg font-body-lg text-on-surface leading-relaxed space-y-md">
                        <p style={{ whiteSpace: 'pre-line' }}>{m.text}</p>
                        {m.sender === 'COPILOT' && m.text.includes('14.2%') && renderInlineChart()}
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex gap-lg animate-pulse">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[16px] text-on-primary animate-spin">progress_activity</span>
                    </div>
                    <div className="flex-1 pt-xs">
                      <div className="text-label-sm font-label-sm text-on-surface-variant mb-xs">AI COPILOT is analyzing...</div>
                      <div className="h-4 bg-surface-container rounded w-3/4 mb-sm"></div>
                      <div className="h-4 bg-surface-container rounded w-1/2"></div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Input Area */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background to-transparent pt-xl pb-margin px-margin">
              <div className="max-w-4xl mx-auto relative group">
                <textarea
                  ref={textareaRef}
                  value={inputText}
                  onChange={handleTextareaChange}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(inputText);
                    }
                  }}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded p-md pr-16 text-body-lg font-body-lg text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary transition-colors resize-none shadow-sm"
                  placeholder="Ask Copilot..."
                  rows={2}
                />
                <div className="absolute right-xs top-1/2 -translate-y-1/2 flex items-center gap-xs p-xs">
                  <button className="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors cursor-pointer" title="Attach Data Source">
                    <span className="material-symbols-outlined text-[20px]">attach_file</span>
                  </button>
                  <button
                    onClick={() => handleSend(inputText)}
                    className="w-8 h-8 flex items-center justify-center rounded bg-primary text-on-primary hover:bg-tertiary-container transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">send</span>
                  </button>
                </div>
                <div className="absolute -top-8 left-0 text-label-sm font-label-sm text-on-surface-variant/70">
                  Shift + Enter for new line
                </div>
              </div>
            </div>
          </main>

          {/* Sidebar (Suggested Actions / Context) */}
          <aside className="w-80 border-l border-outline-variant bg-surface-container-lowest flex flex-col flex-none overflow-y-auto">
            <div className="p-lg border-b border-outline-variant">
              <h3 className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest mb-md">Suggested Actions</h3>
              <div className="space-y-sm">
                <button
                  onClick={() => triggerSuggested('Analyze Kalinganagar emissions')}
                  className="w-full text-left p-md rounded border border-outline-variant bg-surface hover:bg-surface-container transition-colors group cursor-pointer"
                >
                  <div className="flex items-start gap-sm">
                    <span className="material-symbols-outlined text-primary text-[18px] opacity-70 group-hover:opacity-100 transition-opacity">troubleshoot</span>
                    <div>
                      <div className="text-body-md font-body-md text-on-surface font-medium">Analyze Kalinganagar</div>
                      <div className="text-label-sm font-label-sm text-on-surface-variant mt-xs">Inspect plant anomalies</div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => triggerSuggested('How can we reduce Scope 1 emissions?')}
                  className="w-full text-left p-md rounded border border-outline-variant bg-surface hover:bg-surface-container transition-colors group cursor-pointer"
                >
                  <div className="flex items-start gap-sm">
                    <span className="material-symbols-outlined text-primary text-[18px] opacity-70 group-hover:opacity-100 transition-opacity">monitoring</span>
                    <div>
                      <div className="text-body-md font-body-md text-on-surface font-medium">Reduce Scope 1</div>
                      <div className="text-label-sm font-label-sm text-on-surface-variant mt-xs">View mitigation roadmap</div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => triggerSuggested('Simulate 25% hydrogen injection')}
                  className="w-full text-left p-md rounded border border-outline-variant bg-surface hover:bg-surface-container transition-colors group cursor-pointer"
                >
                  <div className="flex items-start gap-sm">
                    <span className="material-symbols-outlined text-primary text-[18px] opacity-70 group-hover:opacity-100 transition-opacity">science</span>
                    <div>
                      <div className="text-body-md font-body-md text-on-surface font-medium">Simulate 25% H2</div>
                      <div className="text-label-sm font-label-sm text-on-surface-variant mt-xs">Run BF-04 tuyere mix</div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => triggerSuggested('Draft CBAM report')}
                  className="w-full text-left p-md rounded border border-outline-variant bg-surface hover:bg-surface-container transition-colors group cursor-pointer"
                >
                  <div className="flex items-start gap-sm">
                    <span className="material-symbols-outlined text-primary text-[18px] opacity-70 group-hover:opacity-100 transition-opacity">policy</span>
                    <div>
                      <div className="text-body-md font-body-md text-on-surface font-medium">Draft CBAM Report</div>
                      <div className="text-label-sm font-label-sm text-on-surface-variant mt-xs">Compile EU tariff filing</div>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div className="p-lg">
              <h3 className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest mb-md">Active Context</h3>
              <div className="space-y-md">
                {/* Context Chips */}
                <div className="flex items-center justify-between p-sm border border-outline-variant rounded bg-surface">
                  <div className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-on-surface-variant text-[16px]">dataset</span>
                    <span className="text-label-md font-label-md text-on-surface">Telemetry_EU_2023.csv</span>
                  </div>
                  <button className="text-on-surface-variant hover:text-error transition-colors cursor-pointer">
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-sm border border-outline-variant rounded bg-surface">
                  <div className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-on-surface-variant text-[16px]">corporate_fare</span>
                    <span className="text-label-md font-label-md text-on-surface">European Region</span>
                  </div>
                  <button className="text-on-surface-variant hover:text-error transition-colors cursor-pointer">
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-auto p-lg border-t border-outline-variant bg-surface-container-low">
              <div className="flex items-center gap-sm mb-xs">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-label-sm font-label-sm text-on-surface uppercase tracking-widest">Model Online</span>
              </div>
              <div className="text-label-sm font-label-sm text-on-surface-variant">
                Latency: 42ms | Tokens: 1.2k/8k
              </div>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
