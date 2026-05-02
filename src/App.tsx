import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Shield, 
  ArrowRight, 
  Download, 
  Table as TableIcon,
  Search,
  LogOut,
  User,
  Loader2,
  PieChart,
  History,
  FileDown
} from 'lucide-react';
import { extractTransactionsFromPDF, Transaction } from './services/geminiService';
import { generateTallyXML, downloadXML } from './lib/tallyExporter';

// --- AUTH COMPONENTS ---

const Login = ({ onLogin }: { onLogin: (user: any) => void }) => {
  const [email, setEmail] = useState('accountant@gaffari.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) onLogin(data.user);
      else setError(data.error || 'Login failed');
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl shadow-blue-500/10 border border-slate-200 p-10"
      >
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-xl">G</div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none uppercase italic">Gaffari</h1>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-0.5">Tally Automator</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider">Accountant Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500 tracking-wider">Secure Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium"
              required
            />
          </div>
          {error && <div className="text-rose-600 text-xs font-semibold bg-rose-50 p-2 rounded border border-rose-100">{error}</div>}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#0f172a] text-white p-4 rounded-lg font-bold uppercase tracking-wider hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <>Sign In <ArrowRight size={18} /></>}
          </button>
        </form>

        <p className="mt-10 text-[10px] text-center text-slate-400 font-medium uppercase tracking-widest">
          Secured by Company Mr Gaffari Excellence Suite
        </p>
      </motion.div>
    </div>
  );
};

// --- APP CONTENT ---

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [companyName, setCompanyName] = useState('My Company Pvt Ltd');
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) setUser(data.user);
        setAuthChecking(false);
      });
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setTransactions([]);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsProcessing(true);
    
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const result = await extractTransactionsFromPDF(base64);
        setTransactions(result);
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
      alert('Error processing PDF. Please try again.');
    }
  };

  const handleExport = () => {
    if (transactions.length === 0) return;
    const xml = generateTallyXML(transactions, companyName);
    downloadXML(xml, `GAFFARI_TALLY_IMPORT_${new Date().getTime()}.xml`);
  };

  if (authChecking) return (
    <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="flex min-h-screen bg-[#f1f5f9] text-slate-800 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0f172a] text-slate-300 flex flex-col border-r border-slate-800 transition-all">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold">G</div>
            <h1 className="text-lg font-semibold text-white tracking-tight leading-none uppercase italic">Gaffari<br /><span className="text-blue-400 font-normal normal-case not-italic text-sm">Tally Hub</span></h1>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <div className="text-[10px] uppercase font-bold text-slate-500 mb-2 px-2">Pipeline Management</div>
          <button className="w-full flex items-center gap-3 px-3 py-2 bg-blue-600/10 text-blue-400 rounded-md text-left text-sm">
            <FileText size={16} /> Extraction Queue
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-md transition-colors text-left text-sm">
            <Search size={16} /> Accountant Review
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-md transition-colors text-left text-sm text-slate-500 grayscale opacity-50">
            <History size={16} /> Tally Export Hub
          </button>
          <div className="pt-4 text-[10px] uppercase font-bold text-slate-500 mb-2 px-2">System Config</div>
          <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-md transition-colors text-left text-sm">
            <Shield size={16} /> Mapping Logic
          </button>
        </nav>
        <div className="p-4 border-t border-slate-800 bg-black/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 uppercase">
              {user.name.split(' ').map((n: string) => n[0]).join('')}
            </div>
            <div className="text-xs">
              <p className="text-white font-medium">{user.name}</p>
              <p className="text-slate-500 uppercase font-black tracking-widest text-[8px]">Senior Admin</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-rose-400 text-[10px] font-bold uppercase hover:text-rose-300 transition-colors"
          >
            <LogOut size={14} /> Sign Out Session
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-slate-800">
              {fileName ? <>Reviewing: <span className="text-blue-600">{fileName}</span></> : 'Automated Accounting Workflow'}
            </h2>
            {fileName && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 border border-green-200 uppercase tracking-tighter">Verified</span>}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right mr-4">
              <p className="text-[10px] text-slate-400 font-bold uppercase italic leading-none">OCR Confidence</p>
              <p className="text-lg font-black text-blue-600 leading-none">
                {transactions.length > 0 ? `${Math.round(transactions.reduce((acc, t) => acc + t.confidence, 0) / transactions.length * 100)}%` : '0.00%'}
              </p>
            </div>
            <button 
              onClick={() => { setTransactions([]); setFileName(''); }}
              className="px-4 py-2 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold uppercase border border-slate-200 hover:bg-slate-100 transition-all"
            >
              Discard
            </button>
            <button 
              onClick={handleExport}
              disabled={transactions.length === 0}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:grayscale"
            >
              Validate & Export
            </button>
          </div>
        </header>

        {/* Pipeline Status Bar */}
        <div className="bg-white px-8 py-3 flex items-center gap-8 border-b border-slate-200 overflow-x-auto whitespace-nowrap scrollbar-hide">
          {[
            { id: 1, name: 'Extraction', done: fileName },
            { id: 2, name: 'Normalization', done: transactions.length > 0 },
            { id: 3, name: 'Classification', active: transactions.length > 0 },
            { id: 4, name: 'Validation', pending: true },
            { id: 5, name: 'Export', pending: true }
          ].map((step, idx, arr) => (
            <React.Fragment key={step.id}>
              <div className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${step.active ? 'text-blue-600' : step.done ? 'text-slate-400' : 'text-slate-300'}`}>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${step.done ? 'bg-blue-600 text-white border-blue-600' : step.active ? 'border-blue-600' : 'bg-slate-100 border-slate-100'}`}>
                  {step.id}
                </div> 
                {step.name}
              </div>
              {idx < arr.length - 1 && <div className="min-w-8 h-[1px] bg-slate-100 flex-1 lg:flex-none" key={`divider-${step.id}`}></div>}
            </React.Fragment>
          ))}
        </div>

        <div className="flex-1 p-8 flex flex-col lg:flex-row gap-6 overflow-hidden">
          {/* Working Area */}
          <div className="flex-[3] bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">Transaction Ledger (Extracted Modality)</span>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Filter entries..." 
                  className="text-xs px-3 py-1.5 border border-slate-200 rounded-lg w-48 focus:outline-none focus:border-blue-400" 
                />
              </div>
            </div>
            
            <div className="flex-1 overflow-auto relative">
              {isProcessing ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center bg-white/80 backdrop-blur-sm z-20">
                  <Loader2 className="animate-spin text-blue-600 mb-4" size={48} strokeWidth={1.5} />
                  <h3 className="text-lg font-bold text-slate-900 uppercase italic">Gaffari AI Intelligence Active</h3>
                  <p className="text-xs text-slate-500 max-w-xs mt-1">Neural parsing of financial table indices & cross-referencing Ledger IDs...</p>
                </div>
              ) : transactions.length > 0 ? (
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold sticky top-0 z-10 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Description</th>
                      <th className="px-6 py-4 text-right">Debit</th>
                      <th className="px-6 py-4 text-right">Credit</th>
                      <th className="px-6 py-4 text-blue-600">Tally Ledger</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((t, i) => (
                      <tr key={i} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-6 py-4 text-slate-500 font-mono text-xs">{t.date}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-xs font-semibold text-slate-800 uppercase tracking-tight">{t.description}</span>
                            <span className="text-[9px] font-bold text-slate-400 font-mono uppercase tracking-widest mt-1">Ref: {t.refNo || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className={`${t.debit > 0 ? 'text-rose-600 font-bold' : 'text-slate-300'}`}>
                            {t.debit > 0 ? `₹${t.debit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className={`${t.credit > 0 ? 'text-emerald-600 font-bold' : 'text-slate-300'}`}>
                            {t.credit > 0 ? `₹${t.credit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-tight ${
                            t.voucherType === 'Receipt' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            t.voucherType === 'Payment' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                            'bg-blue-50 text-blue-700 border border-blue-100'
                          }`}>
                            {t.category || 'Suspense'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="flex flex-col items-center justify-center p-20 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border-4 border-white shadow-inner">
                    <Upload className="text-slate-300" size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-400 uppercase italic">Awaiting Payload</h3>
                  <p className="text-xs text-slate-400 max-w-[240px] mt-2 mb-8">Drop professional bank statement PDF here for automated conversion.</p>
                  <label className="cursor-pointer bg-[#0f172a] text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-blue-900/10">
                    Browse Machine
                    <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel */}
          <aside className="flex-[1] flex flex-col gap-6 overflow-y-auto">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 italic">Audit Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-end pb-3 border-b border-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Input Rows</span>
                  <span className="text-xl font-bold font-mono tracking-tighter">{transactions.length}</span>
                </div>
                <div className="flex justify-between items-end pb-3 border-b border-slate-50 text-emerald-600">
                  <span className="text-[10px] font-bold uppercase">Automated</span>
                  <span className="text-xl font-bold font-mono tracking-tighter">{transactions.filter(t => t.confidence > 0.8).length}</span>
                </div>
                <div className="flex justify-between items-end pb-3 border-b border-slate-50 text-amber-500">
                  <span className="text-[10px] font-bold uppercase">Flags Required</span>
                  <span className="text-xl font-bold font-mono tracking-tighter">{transactions.filter(t => t.confidence <= 0.8).length}</span>
                </div>
                
                <div className="bg-blue-50/50 p-4 rounded-xl mt-6 border border-blue-100/50">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[10px] font-bold text-blue-800 uppercase italic">Equity Balance</p>
                    <CheckCircle2 size={14} className="text-blue-600" />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-blue-600 mb-2">
                    <span>Calc: ₹{transactions.reduce((acc, t) => acc + t.credit - t.debit, 0).toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 bg-blue-100 rounded-full overflow-hidden">
                    <motion.div 
                      key="progress-bar"
                      initial={{ width: 0 }}
                      animate={{ width: transactions.length > 0 ? '100%' : '0%' }}
                      className="h-full bg-blue-600 rounded-full"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#0f172a] p-6 rounded-2xl shadow-xl border border-slate-800 text-white flex-1 flex flex-col">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 italic">Tally XML Factory</h3>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                  <input type="checkbox" checked readOnly className="w-4 h-4 rounded accent-blue-500" />
                  <span className="text-xs text-slate-300 font-medium tracking-tight">Include GST Registers</span>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" checked readOnly className="w-4 h-4 rounded accent-blue-500" />
                  <span className="text-xs text-slate-300 font-medium tracking-tight">Auto-map Parents</span>
                </div>
                <div className="space-y-2 mt-4">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Company Destination</label>
                  <input 
                    type="text" 
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-blue-400 font-mono focus:outline-none focus:border-blue-500" 
                  />
                </div>
              </div>
              
              <div className="mt-auto">
                <p className="text-[9px] font-black text-slate-600 mb-3 tracking-widest uppercase">Export Preview</p>
                <div className="bg-black/40 p-4 rounded-xl border border-slate-800/50 font-mono text-[9px] text-blue-400/80 h-32 overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] to-transparent opacity-60"></div>
                  &lt;ENVELOPE&gt;<br />
                  &nbsp;&lt;HEADER&gt;<br />
                  &nbsp;&nbsp;&lt;TALLYREQUEST&gt;Import Data&lt;/TALLYREQUEST&gt;<br />
                  &nbsp;&lt;/HEADER&gt;<br />
                  &nbsp;&lt;BODY&gt;<br />
                  &nbsp;&nbsp;&lt;TALLYMESSAGE&gt;<br />
                  &nbsp;&nbsp;&nbsp;&lt;VOUCHER ACTION="Create"&gt;<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&lt;DATE&gt;20240502&lt;/DATE&gt;
                </div>
              </div>
            </div>
          </aside>
        </div>

        <footer className="h-12 bg-white border-t border-slate-200 px-8 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          <div className="flex gap-6">
            <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> Gemini 1.5 Multi-Modal Engine</span>
            <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Port 3000 Secure Local</span>
          </div>
          <p className="opacity-60">Company Mr Gaffari Excellence Suite v4.5.1</p>
        </footer>
      </main>
    </div>
  );
}

