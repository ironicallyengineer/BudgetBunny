import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { db } from './firebase';
import { collection, addDoc, getDocs } from 'firebase/firestore';

// --- SUB-COMPONENTS ---

// 0. Login View (Updated with Inputs)
const LoginView = ({ onLogin }) => {
  const [id, setId] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  const handleAuth = () => {
    // PRE-SETUP CREDENTIALS
    if (id.toLowerCase() === 'admin' && pass === '1234') {
      onLogin();
    } else {
      setError('Wrong ID or Password');
      setTimeout(() => setError(''), 2000);
    }
  };

  useEffect(() => {
    const fetchGoals = async () => {
      const querySnapshot = await getDocs(collection(db, "goals"));
      const goalsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setGoals(goalsList);
    };
    fetchGoals();
  }, []);

  // 2. BACKEND MEIN DATA SAVE KARNA (WRITE)
  const handleAddGoal = async () => {
    if (!goalName || !targetAmount || !savedAmount) return alert("Please fill details");

    const newGoal = {
      name: goalName,
      saved: parseFloat(savedAmount),
      target: parseFloat(targetAmount),
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`
    };

    // Firebase mein add karo
    try {
      const docRef = await addDoc(collection(db, "goals"), newGoal);
      // Local state update karo (UI fast dikhane ke liye)
      setGoals([...goals, { id: docRef.id, ...newGoal }]);
      
      // Reset logic
      setGoalName(''); setTargetAmount(''); setSavedAmount('');
      setIsGoalModalOpen(false);
    } catch (e) {
      console.error("Error adding document: ", e);
      alert("Error saving goal");
    }
  };

  return (
    <div className="view-fade-in login-view">
      <div className="login-card-glass">
        <div className="login-icon">⚡</div>
        <h1>Welcome Back</h1>
        <p className="subtitle">Secure Payments</p>

        <div className="input-group">
          <input 
            type="text" 
            placeholder="User ID" 
            className="login-input" 
            value={id}
            onChange={(e) => setId(e.target.value)}
          />
          <input 
            type="password" 
            placeholder="Password" 
            className="login-input" 
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
        </div>

        {error && <p className="error-msg">{error}</p>}

        <button className="btn-primary" onClick={handleAuth}>
          Login
        </button>
        
        <p className="hint-text">Hint: Use <b>admin</b> & <b>1234</b></p>
      </div>
    </div>
  );
};
// --- HOME VIEW WITH DYNAMIC GOALS ---
const HomeView = ({ onNavigate, balance }) => {
  const [isAccountsOpen, setIsAccountsOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  // Form States
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');

 
  // Initial Data (State)
  const [goals, setGoals] = useState([
    { id: 1, name: 'New Bicycle', saved: 7500, target: 25000, color: '#2563eb' },
    { id: 2, name: 'Gaming PC', saved: 65000, target: 100000, color: '#f97316' }
  ]);

  const handleAddGoal = () => {
    if (!goalName || !targetAmount || !savedAmount) return alert("Please fill details");

    const newGoal = {
      id: Date.now(),
      name: goalName,
      saved: parseFloat(savedAmount),
      target: parseFloat(targetAmount),
      color: `#${Math.floor(Math.random()*16777215).toString(16)}` // Random Color
    };

    setGoals([...goals, newGoal]); // List update
    
    // Reset & Close
    setGoalName(''); setTargetAmount(''); setSavedAmount('');
    setIsGoalModalOpen(false);
  };

  const accounts = [
    { id: 1, name: 'HDFC Bank', vpa: 'user@hdfc', amount: 45000, color: '#1e3a8a' },
    { id: 2, name: 'ICICI Bank', vpa: 'user@icici', amount: 25000, color: '#f97316' },
  ];

  return (
    <div className="view-fade-in">
      {/* Balance Card */}
      <div className="main-balance-card">
        <div className="card-top">
          <span className="label-small">Total Balance</span>
          <button className="all-accounts-dropdown" onClick={() => setIsAccountsOpen(true)}>
            All accounts <span>▼</span>
          </button>
        </div>
        <div className="balance-main">
          <h1>₹ {balance.toLocaleString()}</h1>
          <span className="growth-badge">+ 1.2%</span>
        </div>
        <div className="card-bottom-stats" onClick={() => onNavigate('spending')}>
          <div className="stat-item">
            <p>Today's Expense</p>
            <div className="stat-value"><span className="amount">- ₹ 1,247</span><span className="percentage green">● 1.4%</span></div>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <p>Weekly Expense</p>
            <div className="stat-value"><span className="amount">- ₹ 3,214</span><span className="percentage green">● 2.8%</span></div>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="action-row">
        <button className="btn-send" onClick={() => onNavigate('send')}><span className="arrow-icon">↗</span> Send</button>
        <button className="btn-request" onClick={() => onNavigate('request')}><span className="arrow-icon">↙</span> Request</button>
      </div>

      {/* Dynamic Goals Section */}
      <div className="goals-container">
        <div className="goals-header"><h3>Goals</h3><span className="see-all">See all</span></div>
        <div className="goals-slider">
          {/* Add Button */}
          <div className="add-goal-card" onClick={() => setIsGoalModalOpen(true)}>
            <div className="plus-icon-large">+</div>
            <span style={{fontSize:'0.8rem', fontWeight:'600'}}>Add Goal</span>
          </div>

          {/* Render Goals List */}
          {goals.map((goal) => {
            const percentage = Math.min(Math.round((goal.saved / goal.target) * 100), 100);
            return (
              <div key={goal.id} className="goal-card">
                <div className="goal-card-header"><span>Target</span><span>•••</span></div>
                <div className="progress-container">
                  <svg viewBox="0 0 36 36" className="circular-chart">
                    <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path 
                      className="circle" 
                      strokeDasharray={`${percentage}, 100`} 
                      style={{stroke: goal.color}}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                    />
                    <text x="18" y="20.35" className="percentage">{percentage}%</text>
                  </svg>
                </div>
                <div className="goal-info">
                  <h4>{goal.name}</h4>
                  <p>₹{goal.saved / 1000}k / ₹{goal.target / 1000}k</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

     <div className="subscriptions-section">

        <div className="goals-header"><h3>Active Subscriptions</h3><span className="see-all">See all</span></div>

        <div className="subs-list">

          <div className="sub-item">

            <div className="sub-brand-icon" style={{background: '#000'}}><span style={{color: 'red', fontWeight:'bold', fontSize:'1.2rem'}}>N</span></div>

            <div className="sub-details"><h4>Netflix Premium</h4><p>Next billing: 24 Feb</p></div>

            <div className="sub-cost"><span className="price">- ₹649</span><span className="cycle">Monthly</span></div>

          </div>

          <div className="sub-item">

            <div className="sub-brand-icon" style={{background: '#1DB954'}}><span style={{color: 'black', fontWeight:'bold', fontSize:'1.2rem'}}>●</span></div>

            <div className="sub-details"><h4>Spotify Duo</h4><p>Next billing: 02 Mar</p></div>

            <div className="sub-cost"><span className="price">- ₹149</span><span className="cycle">Monthly</span></div>

          </div>

        </div>

      </div>

      {/* --- MODALS --- */}

      {/* 1. Account Modal */}
      {isAccountsOpen && (
        <div className="modal-overlay" onClick={() => setIsAccountsOpen(false)}>
          <div className="account-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-handle"></div>
            <h3>Your Accounts</h3>
            <div className="account-list">
              {accounts.map(acc => (
                <div key={acc.id} className="account-item">
                  <div className="acc-icon" style={{ backgroundColor: acc.color }}>{acc.name.charAt(0)}</div>
                  <div className="acc-details"><h4>{acc.name}</h4><p>{acc.vpa}</p></div>
                  <div className="acc-balance">₹ {acc.amount.toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Add Goal Modal (NEW) */}
      {isGoalModalOpen && (
        <div className="modal-overlay" style={{alignItems: 'center', justifyContent: 'center'}}>
          <div className="goal-modal-glass" onClick={e => e.stopPropagation()}>
            <h3>Add New Goal 🎯</h3>
            
            <div className="input-group">
              <label>Goal Name</label>
              <input type="text" className="modal-input" placeholder="e.g. New iPhone" value={goalName} onChange={e => setGoalName(e.target.value)} />
            </div>

            <div className="input-row">
              <div className="input-group">
                <label>Target Amount</label>
                <input type="number" className="modal-input" placeholder="₹ 50000" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} />
              </div>
              <div className="input-group">
                <label>Saved So Far</label>
                <input type="number" className="modal-input" placeholder="₹ 10000" value={savedAmount} onChange={e => setSavedAmount(e.target.value)} />
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setIsGoalModalOpen(false)}>Cancel</button>
              <button className="btn-save" onClick={handleAddGoal}>Save Goal</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

const SendView = ({ onBack }) => (
  <div className="view-fade-in">
    <div className="page-header"><button className="back-btn" onClick={onBack}>← Back</button><h2>Send Money</h2></div>
    <div className="send-options">
      <div className="option-card"><span className="opt-icon">📱</span><div><h4>Phone Number</h4><p>Pay any contact instantly</p></div></div>
      <div className="option-card"><span className="opt-icon">🏦</span><div><h4>Bank Transfer</h4><p>Send to Account & IFSC</p></div></div>
      <div className="option-card"><span className="opt-icon">🆔</span><div><h4>UPI ID</h4><p>Pay to VPA</p></div></div>
    </div>
  </div>
);

const RequestView = ({ onBack }) => {
  const contacts = [{ id: 1, name: "Arjun Sharma", phone: "+91 98765-XXXXX", img: "👨‍💻" }, { id: 2, name: "Sneha Kapoor", phone: "+91 87654-XXXXX", img: "👩‍💼" }];
  return (
    <div className="view-fade-in">
      <div className="page-header"><button className="back-btn" onClick={onBack}>← Back</button><h2>Request Money</h2></div>
      <div className="search-bar"><input type="text" placeholder="Search name or mobile number..." /></div>
      <div className="contacts-list">
        <h3 className="section-title-small">Recent Contacts</h3>
        {contacts.map(contact => (
          <div key={contact.id} className="contact-item">
            <div className="contact-avatar">{contact.img}</div>
            <div className="contact-info"><h4>{contact.name}</h4><p>{contact.phone}</p></div>
            <button className="req-small-btn">Request</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const SpendingDetailsView = ({ onBack }) => {
  const [timeframe, setTimeframe] = useState('Month');
  const spendingData = {
    'Day': { total: '₹1,247', label: 'Spent Today', categories: [{ name: 'Travel', icon: '🚗', amount: '₹240', color: '#FF5733', pct: '20%' }], gradient: 'conic-gradient(#FF5733 0% 20%, #33FF57 20% 60%, #F333FF 60% 100%)' },
    'Week': { total: '₹8,450', label: 'Spent this Week', categories: [{ name: 'Dining', icon: '🍔', amount: '₹3,500', color: '#33FF57', pct: '40%' }], gradient: 'conic-gradient(#FF5733 0% 15%, #33FF57 15% 55%, #3357FF 55% 75%, #F333FF 75% 100%)' },
    'Month': { total: '₹28,700', label: 'Spent this Month', categories: [{ name: 'Travel', icon: '🚗', amount: '₹3,200', color: '#FF5733', pct: '15%' }, { name: 'Dining', icon: '🍔', amount: '₹4,500', color: '#33FF57', pct: '25%' }, { name: 'Gadgets', icon: '💻', amount: '₹12,000', color: '#00E5FF', pct: '18%' }], gradient: `conic-gradient(#FF5733 0% 15%, #33FF57 15% 40%, #3357FF 40% 50%, #F333FF 50% 62%, #FFBD33 62% 82%, #00E5FF 82% 100%)` },
    'Year': { total: '₹3.45L', label: 'Spent this Year', categories: [{ name: 'Gadgets', icon: '💻', amount: '₹1.2L', color: '#00E5FF', pct: '35%' }], gradient: 'conic-gradient(#FF5733 0% 15%, #33FF57 15% 35%, #00E5FF 35% 70%, #F333FF 70% 100%)' }
  };
  const currentData = spendingData[timeframe];
  return (
    <div className="view-fade-in spending-screen">
      <div className="page-header"><button className="back-btn" onClick={onBack}>← Back</button><h2>Analytics</h2></div>
      <div className="chart-container">
        <div className="circular-progress" style={{ background: currentData.gradient }}>
           <div className="inner-text"><span>{currentData.label}</span><h1>{currentData.total}</h1></div>
        </div>
      </div>
      <div className="time-tabs">{['Day', 'Week', 'Month', 'Year'].map(tab => (<button key={tab} className={timeframe === tab ? 'active' : ''} onClick={() => setTimeframe(tab)}>{tab}</button>))}</div>
      <div className="category-list">
        <h3>Spending Breakdown</h3>
        {currentData.categories.map((cat, idx) => (
          <div key={idx} className="category-item">
            <div className="cat-left"><span className="cat-icon-box">{cat.icon}</span><div className="cat-text"><p className="cat-name">{cat.name}</p><div className="progress-bar-bg"><div className="progress-bar-fill" style={{width: cat.pct, backgroundColor: cat.color}}></div></div></div></div>
            <div className="cat-right"><span className="amount">{cat.amount}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ProfileView = ({ onBack, onLogout }) => (
  <div className="view-fade-in">
    <div className="page-header"><button className="back-btn" onClick={onBack}>← Back</button><h2>My Profile</h2></div>
    <div className="profile-card">
      <div className="profile-pic-large">JD</div><h3>John Doe</h3><p>john.doe@upi</p><button className="edit-profile-btn">Edit Profile</button>
    </div>
    <div className="profile-menu">
      <div className="menu-item"><span>🔒</span> Security & Privacy</div>
      <div className="menu-item"><span>💳</span> Saved Cards</div>
      <div className="menu-item logout" onClick={onLogout}><span>🚪</span> Log Out</div>
    </div>
  </div>
);

// --- MAIN APP COMPONENT ---
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [currentView, setCurrentView] = useState('home'); 
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [balance] = useState(74348.00); 
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const handleLogout = () => { setIsLoggedIn(false); setCurrentView('home'); };

  useEffect(() => {
    if (isScanOpen) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => { streamRef.current = stream; if (videoRef.current) videoRef.current.srcObject = stream; })
        .catch(err => { console.error("Camera error:", err); alert("Camera permissions needed."); });
    } else {
      if (streamRef.current) { streamRef.current.getTracks().forEach(track => track.stop()); streamRef.current = null; }
    }
  }, [isScanOpen]);

  if (!isLoggedIn) return <div className="mobile-container"><LoginView onLogin={() => setIsLoggedIn(true)} /></div>;

  const renderContent = () => {
    switch(currentView) {
      case 'send': return <SendView onBack={() => setCurrentView('home')} />;
      case 'request': return <RequestView onBack={() => setCurrentView('home')} />;
      case 'spending': return <SpendingDetailsView onBack={() => setCurrentView('home')} />;
      case 'profile': return <ProfileView onBack={() => setCurrentView('home')} onLogout={handleLogout} />;
      case 'home': default: return <HomeView onNavigate={setCurrentView} balance={balance} />;
    }
  };

  // --- ICONS (SVG) ---
  const HomeIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
  const ChartIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>;
  const CalendarIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>;
  const SettingsIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;
  
  // THE NEW QR ICON
  const QRIcon = () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"></rect>
      <rect x="14" y="3" width="7" height="7"></rect>
      <rect x="14" y="14" width="7" height="7"></rect>
      <rect x="3" y="14" width="7" height="7"></rect>
    </svg>
  );

  return (
    <div className="mobile-container">
      <header className="main-header">
        <div className="user-profile" onClick={() => setCurrentView('profile')} style={{cursor: 'pointer'}}>
          <div className="avatar-placeholder">JD</div>
        </div>
        <div className="header-right-icons">
          <button className="icon-circle-btn"><span>🔔</span></button>
          <button className="icon-circle-btn"><span>☰</span></button>
        </div>
      </header>

      <main className="view-content">{renderContent()}</main>

      {/* --- PREMIUM NAV BAR WITH SVG ICONS --- */}
      <nav className="bottom-nav">
        <button className={`nav-item ${currentView === 'home' ? 'active' : ''}`} onClick={() => setCurrentView('home')}>
          <HomeIcon />
        </button>
        <button className={`nav-item ${currentView === 'spending' ? 'active' : ''}`} onClick={() => setCurrentView('spending')}>
          <ChartIcon />
        </button>
        
        {/* CENTER QR BUTTON */}
        <div className="scan-button-wrapper" onClick={() => setIsScanOpen(true)}>
          <div className="scan-btn-blue">
            <QRIcon />
          </div>
        </div>
        
        <button className="nav-item">
          <CalendarIcon />
        </button>
        <button className="nav-item">
          <SettingsIcon />
        </button>
      </nav>

      {isScanOpen && (
        <div className="modal-overlay" onClick={() => setIsScanOpen(false)}>
          <div className="scan-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-handle"></div>
            <h2>Scan QR</h2>
            <div className="scan-area"><video ref={videoRef} autoPlay playsInline muted className="camera-feed"></video><div className="scan-line"></div></div>
            <button className="close-modal-btn" onClick={() => setIsScanOpen(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;