import React, { useState, useEffect } from 'react';
import { TrendingUp, Clock, Target, Calendar, Save, Play, Award, Plus, StopCircle } from 'lucide-react';

export default function TrenchTrack() {
  const [solPrice, setSolPrice] = useState(136.19);
  const [priceChange, setPriceChange] = useState(0.18);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [priceLoading, setPriceLoading] = useState(false);
  
  // Session tracking
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [sessionSOL, setSessionSOL] = useState(0);
  const [solInput, setSolInput] = useState('');
  const [sessionStartTime, setSessionStartTime] = useState(null);
  
  // Goals
  const [dailyGoal, setDailyGoal] = useState(() => {
    return localStorage.getItem('dailyGoal') || '';
  });
  const [weeklyGoal, setWeeklyGoal] = useState(() => {
    return localStorage.getItem('weeklyGoal') || '';
  });
  const [monthlyGoal, setMonthlyGoal] = useState(() => {
    return localStorage.getItem('monthlyGoal') || '';
  });
  
  // Notes
  const [mood, setMood] = useState(() => {
    return localStorage.getItem('mood') || '';
  });
  const [notes, setNotes] = useState(() => {
    return localStorage.getItem('notes') || '';
  });
  
  // Calendar
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [calendarViewMode, setCalendarViewMode] = useState('SOL'); // 'SOL' or 'USD'
  
  // Stats
  const [todayTotal, setTodayTotal] = useState(() => {
    const saved = localStorage.getItem('todayTotal');
    return saved ? parseFloat(saved) : 0;
  });
  const [weekTotal, setWeekTotal] = useState(() => {
    const saved = localStorage.getItem('weekTotal');
    return saved ? parseFloat(saved) : 0;
  });
  const [monthTotal, setMonthTotal] = useState(() => {
    const saved = localStorage.getItem('monthTotal');
    return saved ? parseFloat(saved) : 0;
  });
  const [recentSessions, setRecentSessions] = useState(() => {
    const saved = localStorage.getItem('recentSessions');
    return saved ? JSON.parse(saved) : [];
  });
  const [sessionsByDate, setSessionsByDate] = useState(() => {
    const saved = localStorage.getItem('sessionsByDate');
    return saved ? JSON.parse(saved) : {};
  });

  // Calculate percentile based on total SOL earned
  const calculatePercentile = () => {
    const totalSOL = monthTotal;
    
    // Percentile thresholds based on monthly earnings
    if (totalSOL === 0) return { percent: 0, tier: 'Beginner', message: 'Start earning to rank up!' };
    if (totalSOL < 1) return { percent: 10, tier: 'Novice', message: 'Keep grinding!' };
    if (totalSOL < 5) return { percent: 25, tier: 'Apprentice', message: 'Making progress!' };
    if (totalSOL < 10) return { percent: 40, tier: 'Trader', message: 'Getting better!' };
    if (totalSOL < 25) return { percent: 60, tier: 'Pro', message: 'Doing great!' };
    if (totalSOL < 50) return { percent: 75, tier: 'Expert', message: 'Impressive!' };
    if (totalSOL < 100) return { percent: 90, tier: 'Elite', message: "You're crushing it!" };
    return { percent: 95, tier: 'Legendary', message: 'Legendary status!' };
  };

  const percentileData = calculatePercentile();

  // Fetch live Solana price
  const fetchSolanaPrice = async () => {
    try {
      setPriceLoading(true);
      const response = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true'
      );
      const data = await response.json();
      
      if (data.solana) {
        setSolPrice(data.solana.usd);
        setPriceChange(data.solana.usd_24h_change);
      }
    } catch (error) {
      console.error('Error fetching Solana price:', error);
    } finally {
      setPriceLoading(false);
    }
  };

  // Fetch price on mount and every 3 seconds
  useEffect(() => {
    fetchSolanaPrice(); // Initial fetch
    const priceInterval = setInterval(fetchSolanaPrice, 3000); // Update every 3 seconds
    return () => clearInterval(priceInterval);
  }, []);

  // Update live clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Session timer
  useEffect(() => {
    let interval;
    if (sessionActive) {
      interval = setInterval(() => {
        setSessionTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionActive]);

  // Auto-save stats to localStorage
  useEffect(() => {
    localStorage.setItem('todayTotal', todayTotal.toString());
  }, [todayTotal]);

  useEffect(() => {
    localStorage.setItem('weekTotal', weekTotal.toString());
  }, [weekTotal]);

  useEffect(() => {
    localStorage.setItem('monthTotal', monthTotal.toString());
  }, [monthTotal]);

  useEffect(() => {
    localStorage.setItem('recentSessions', JSON.stringify(recentSessions));
  }, [recentSessions]);

  useEffect(() => {
    localStorage.setItem('sessionsByDate', JSON.stringify(sessionsByDate));
  }, [sessionsByDate]);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatClock = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const startSession = () => {
    setSessionActive(true);
    setSessionTime(0);
    setSessionSOL(0);
    setSessionStartTime(new Date());
  };

  const stopSession = () => {
    if (sessionTime > 0) {
      const hours = Math.floor(sessionTime / 3600);
      const minutes = Math.floor((sessionTime % 3600) / 60);
      const durationString = `${hours}h ${minutes}m`;
      const usdValue = sessionSOL * solPrice;
      
      const newSession = {
        date: sessionStartTime.toLocaleString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        duration: durationString,
        earned: sessionSOL,
        usdValue: usdValue
      };
      
      // Add to recent sessions
      setRecentSessions([newSession, ...recentSessions.slice(0, 4)]);
      
      // Add to sessions by date for calendar
      const dateKey = sessionStartTime.toISOString().split('T')[0]; // Format: YYYY-MM-DD
      setSessionsByDate(prev => {
        const updated = { ...prev };
        if (!updated[dateKey]) {
          updated[dateKey] = { sol: 0, usd: 0 };
        }
        updated[dateKey].sol += sessionSOL;
        updated[dateKey].usd += usdValue;
        return updated;
      });
      
      setTodayTotal(prev => prev + sessionSOL);
      setWeekTotal(prev => prev + sessionSOL);
      setMonthTotal(prev => prev + sessionSOL);
    }
    setSessionActive(false);
    setSessionTime(0);
    setSessionSOL(0);
  };

  const addSOL = () => {
    const amount = parseFloat(solInput);
    if (!isNaN(amount) && amount > 0 && sessionActive) {
      setSessionSOL(prev => prev + amount);
      setSolInput('');
    }
  };

  const saveGoals = () => {
    localStorage.setItem('dailyGoal', dailyGoal);
    localStorage.setItem('weeklyGoal', weeklyGoal);
    localStorage.setItem('monthlyGoal', monthlyGoal);
    alert('Goals saved successfully!');
  };

  const saveNotes = () => {
    localStorage.setItem('mood', mood);
    localStorage.setItem('notes', notes);
    alert('Note saved successfully!');
  };

  const exportData = () => {
    const data = {
      todayTotal,
      weekTotal,
      monthTotal,
      recentSessions,
      dailyGoal,
      weeklyGoal,
      monthlyGoal,
      mood,
      notes,
      exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trench-track-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone!')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  // Calendar navigation
  const previousMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1));
  };

  const CalendarView = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
    const currentDay = today.getDate();
    
    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }
    
    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      const isToday = isCurrentMonth && i === currentDay;
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayData = sessionsByDate[dateKey];
      
      // Calculate total including active session if it's today
      let displaySOL = dayData ? dayData.sol : 0;
      let displayUSD = dayData ? dayData.usd : 0;
      
      // Add active session data if this is today and session is active
      if (isToday && sessionActive) {
        displaySOL += sessionSOL;
        displayUSD += (sessionSOL * solPrice);
      }
      
      const hasProfit = displaySOL > 0 || displayUSD > 0;
      
      days.push(
        <div key={i} className={`calendar-day ${isToday ? 'today' : ''} ${hasProfit ? 'has-profit' : ''}`}>
          <span className="day-number">{i}</span>
          {isToday && <div className="day-indicator"></div>}
          {hasProfit && (
            <div className="day-profit">
              {calendarViewMode === 'SOL' 
                ? `${displaySOL.toFixed(2)} SOL`
                : `$${displayUSD.toFixed(2)}`
              }
            </div>
          )}
        </div>
      );
    }
    
    return days;
  };

  return (
    <div className="trench-track">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=JetBrains+Mono:wght@400;500;600&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          background: #000000;
        }

        .trench-track {
          min-height: 100vh;
          background: #000000;
          color: #e0e6ff;
          font-family: 'JetBrains Mono', monospace;
          padding: 2rem;
          position: relative;
          overflow-x: hidden;
        }

        .trench-track::before {
          content: '';
          position: fixed;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle at 20% 50%, rgba(168, 85, 247, 0.15) 0%, transparent 50%),
                      radial-gradient(circle at 80% 80%, rgba(6, 182, 212, 0.12) 0%, transparent 50%),
                      radial-gradient(circle at 40% 20%, rgba(16, 185, 129, 0.1) 0%, transparent 50%);
          animation: backgroundMove 20s ease infinite;
          pointer-events: none;
          z-index: 0;
        }

        @keyframes backgroundMove {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(-5%, -5%) rotate(120deg); }
          66% { transform: translate(5%, 5%) rotate(240deg); }
        }

        .content-wrapper {
          position: relative;
          z-index: 2;
          max-width: 1600px;
          margin: 0 auto;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.5rem;
          padding: 1.5rem 2rem;
          background: rgba(10, 10, 10, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(168, 85, 247, 0.3);
          border-radius: 20px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4),
                      inset 0 1px 0 rgba(255, 255, 255, 0.05);
          position: relative;
          overflow: hidden;
        }

        .header::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.1), transparent);
          animation: shimmerSlow 3s infinite;
          z-index: 0;
        }

        @keyframes shimmerSlow {
          0% { left: -100%; }
          100% { left: 200%; }
        }

        .logo-container {
          display: flex;
          align-items: center;
          gap: 1.2rem;
          z-index: 1;
        }

        .logo-image {
          height: 60px;
          width: auto;
          object-fit: contain;
          filter: drop-shadow(0 0 20px rgba(168, 85, 247, 0.6));
          animation: logoFloat 3s ease-in-out infinite;
        }

        @keyframes logoFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }

        .logo {
          font-family: 'Orbitron', sans-serif;
          font-size: 2rem;
          font-weight: 900;
          background: linear-gradient(135deg, #a855f7, #06b6d4, #10b981);
          background-size: 200% 200%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: 3px;
          animation: gradientShift 3s ease infinite;
        }

        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 2rem;
          z-index: 1;
        }

        .live-clock {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          padding: 0.8rem 1.5rem;
          background: rgba(6, 182, 212, 0.05);
          border: 1px solid rgba(6, 182, 212, 0.3);
          border-radius: 12px;
          backdrop-filter: blur(10px);
        }

        .clock-time {
          font-family: 'Orbitron', sans-serif;
          font-size: 1.6rem;
          font-weight: 700;
          color: #06b6d4;
          text-shadow: 0 0 20px rgba(6, 182, 212, 0.6);
          letter-spacing: 2px;
        }

        .clock-date {
          font-size: 0.75rem;
          color: #7a89b8;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-top: 0.2rem;
        }

        .status-badge {
          background: rgba(168, 85, 247, 0.1);
          border: 1px solid #a855f7;
          padding: 0.6rem 1.5rem 0.6rem 2.5rem;
          border-radius: 25px;
          font-size: 0.75rem;
          font-weight: 700;
          color: #a855f7;
          text-transform: uppercase;
          letter-spacing: 2px;
          box-shadow: 0 0 30px rgba(168, 85, 247, 0.3);
          position: relative;
        }

        .status-badge::before {
          content: '';
          position: absolute;
          left: 0.8rem;
          top: 50%;
          transform: translateY(-50%);
          width: 8px;
          height: 8px;
          background: #10b981;
          border-radius: 50%;
          box-shadow: 0 0 10px #10b981;
          animation: statusPulse 2s ease-in-out infinite;
        }

        @keyframes statusPulse {
          0%, 100% { opacity: 1; transform: translateY(-50%) scale(1); }
          50% { opacity: 0.5; transform: translateY(-50%) scale(1.2); }
        }

        .price-banner {
          background: rgba(10, 10, 10, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(168, 85, 247, 0.3);
          border-radius: 16px;
          padding: 1.5rem 2rem;
          margin-bottom: 2rem;
          position: relative;
          overflow: hidden;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4),
                      inset 0 1px 0 rgba(255, 255, 255, 0.05);
        }

        .price-banner::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.1), transparent);
          animation: shimmer 3s infinite;
        }

        @keyframes shimmer {
          0% { left: -100%; }
          100% { left: 100%; }
        }

        .price-info {
          display: flex;
          align-items: baseline;
          gap: 1rem;
        }

        .price-label {
          font-size: 0.7rem;
          color: #7a89b8;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 0.3rem;
        }

        .price-value {
          font-family: 'Orbitron', sans-serif;
          font-size: 2.5rem;
          font-weight: 900;
          color: #06b6d4;
          text-shadow: 0 0 30px rgba(6, 182, 212, 0.6),
                       0 0 60px rgba(6, 182, 212, 0.3);
          position: relative;
        }

        .price-value.loading {
          animation: priceLoading 1s ease-in-out infinite;
        }

        @keyframes priceLoading {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .price-change {
          font-size: 0.9rem;
          font-weight: 600;
        }

        .price-change.positive {
          color: #10b981;
        }

        .price-change.negative {
          color: #ff4444;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .metric-card {
          background: rgba(10, 10, 10, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 16px;
          padding: 1.5rem;
          position: relative;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3),
                      inset 0 1px 0 rgba(255, 255, 255, 0.03);
          overflow: hidden;
        }

        .metric-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, #a855f7, transparent);
          opacity: 0;
          transition: opacity 0.4s;
        }

        .metric-card:hover {
          border-color: #a855f7;
          box-shadow: 0 12px 40px rgba(168, 85, 247, 0.3),
                      inset 0 1px 0 rgba(255, 255, 255, 0.08);
          transform: translateY(-8px);
        }

        .metric-card:hover::before {
          opacity: 1;
        }

        .metric-header {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-bottom: 0.6rem;
          color: #7a89b8;
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .metric-icon {
          width: 14px;
          height: 14px;
          color: #a855f7;
        }

        .metric-value {
          font-family: 'Orbitron', sans-serif;
          font-size: 1.8rem;
          font-weight: 700;
          color: #06b6d4;
          margin-bottom: 0.3rem;
          text-shadow: 0 0 20px rgba(6, 182, 212, 0.6);
          animation: countUp 0.5s ease-out;
        }

        @keyframes countUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .metric-subtext {
          color: #7a89b8;
          font-size: 0.75rem;
        }

        .metric-time {
          color: #4a5a8a;
          font-size: 0.7rem;
          margin-top: 0.2rem;
        }

        .percentile-section {
          background: rgba(10, 10, 10, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(168, 85, 247, 0.3);
          border-radius: 16px;
          padding: 2rem;
          margin-bottom: 2rem;
          position: relative;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3),
                      inset 0 1px 0 rgba(255, 255, 255, 0.03);
        }

        .percentile-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.1), transparent);
          animation: shimmerSlow 3s infinite;
        }

        .percentile-header {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          margin-bottom: 1rem;
        }

        .trophy-icon {
          width: 32px;
          height: 32px;
          color: #a855f7;
          filter: drop-shadow(0 0 10px rgba(168, 85, 247, 0.6));
          animation: bounce 2s infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }

        .percentile-title {
          font-size: 0.7rem;
          color: #7a89b8;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 0.2rem;
        }

        .percentile-value {
          font-family: 'Orbitron', sans-serif;
          font-size: 1.8rem;
          font-weight: 900;
          color: #a855f7;
          text-shadow: 0 0 20px rgba(168, 85, 247, 0.6);
        }

        .percentile-subtitle {
          color: #7a89b8;
          font-size: 0.7rem;
          margin-top: 0.2rem;
        }

        .percentile-bar {
          background: rgba(168, 85, 247, 0.1);
          height: 40px;
          border-radius: 20px;
          overflow: hidden;
          position: relative;
          margin-bottom: 0.8rem;
          box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.3);
        }

        .percentile-fill {
          background: linear-gradient(90deg, #a855f7, #06b6d4, #10b981);
          height: 100%;
          border-radius: 20px;
          position: relative;
          transition: width 1s ease-out;
          box-shadow: 0 0 20px rgba(168, 85, 247, 0.5),
                      inset 0 1px 0 rgba(255, 255, 255, 0.3);
        }

        .percentile-fill.beginner {
          background: linear-gradient(90deg, #666, #888);
        }

        .percentile-fill.novice {
          background: linear-gradient(90deg, #cd7f32, #e8a87c);
        }

        .percentile-fill.apprentice {
          background: linear-gradient(90deg, #c0c0c0, #e8e8e8);
        }

        .percentile-fill.trader {
          background: linear-gradient(90deg, #4169e1, #6495ed);
        }

        .percentile-fill.pro {
          background: linear-gradient(90deg, #9370db, #ba55d3);
        }

        .percentile-fill.expert {
          background: linear-gradient(90deg, #ffd700, #ffed4e);
        }

        .percentile-fill.elite {
          background: linear-gradient(90deg, #ff8800, #ffaa00);
        }

        .percentile-fill.legendary {
          background: linear-gradient(90deg, #a855f7, #06b6d4, #10b981);
        }

        .percentile-fill::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
          animation: shimmer 2s infinite;
        }

        .tier-badge {
          display: inline-block;
          background: rgba(168, 85, 247, 0.2);
          border: 1px solid #a855f7;
          padding: 0.4rem 0.8rem;
          border-radius: 6px;
          color: #a855f7;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-size: 0.7rem;
        }

        .main-grid {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        @media (max-width: 1200px) {
          .main-grid {
            grid-template-columns: 1fr;
          }
        }

        .session-section {
          background: rgba(10, 10, 10, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3),
                      inset 0 1px 0 rgba(255, 255, 255, 0.03);
        }

        .section-title {
          font-family: 'Orbitron', sans-serif;
          font-size: 1.1rem;
          font-weight: 700;
          color: #a855f7;
          margin-bottom: 1.5rem;
          text-transform: uppercase;
          letter-spacing: 3px;
          text-shadow: 0 0 20px rgba(168, 85, 247, 0.4);
        }

        .session-display {
          background: rgba(168, 85, 247, 0.05);
          border: 2px solid rgba(168, 85, 247, 0.3);
          border-radius: 16px;
          padding: 2rem;
          margin-bottom: 1rem;
          text-align: center;
          box-shadow: inset 0 2px 10px rgba(168, 85, 247, 0.1);
        }

        .session-display.active {
          border-color: #a855f7;
          box-shadow: 0 0 40px rgba(168, 85, 247, 0.3),
                      inset 0 2px 10px rgba(168, 85, 247, 0.2);
          animation: sessionPulse 2s ease-in-out infinite;
        }

        @keyframes sessionPulse {
          0%, 100% { 
            box-shadow: 0 0 40px rgba(168, 85, 247, 0.3),
                        inset 0 2px 10px rgba(168, 85, 247, 0.2);
          }
          50% { 
            box-shadow: 0 0 60px rgba(168, 85, 247, 0.5),
                        inset 0 2px 10px rgba(168, 85, 247, 0.3);
          }
        }

        .session-timer {
          font-family: 'Orbitron', sans-serif;
          font-size: 3rem;
          color: #06b6d4;
          font-weight: 700;
          margin-bottom: 0.5rem;
          text-shadow: 0 0 30px rgba(6, 182, 212, 0.6),
                       0 0 60px rgba(6, 182, 212, 0.3);
          letter-spacing: 4px;
        }

        .session-sol {
          font-family: 'Orbitron', sans-serif;
          font-size: 2.2rem;
          color: #10b981;
          font-weight: 700;
          margin-bottom: 0.3rem;
          text-shadow: 0 0 20px rgba(16, 185, 129, 0.6);
        }

        .session-usd {
          font-family: 'Orbitron', sans-serif;
          font-size: 1.4rem;
          color: #06b6d4;
          font-weight: 600;
          text-shadow: 0 0 15px rgba(6, 182, 212, 0.5);
          opacity: 0.9;
        }

        .session-usd {
          font-size: 0.9rem;
          color: #7a89b8;
        }

        .sol-input-group {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .sol-input {
          flex: 1;
          background: rgba(168, 85, 247, 0.05);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 8px;
          padding: 0.8rem;
          color: #e0e6ff;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .sol-input:focus {
          outline: none;
          border-color: #a855f7;
          box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1),
                      0 0 20px rgba(168, 85, 247, 0.3);
          background: rgba(168, 85, 247, 0.08);
          transform: translateY(-2px);
        }

        .sol-input:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .add-sol-button {
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid #10b981;
          padding: 0.8rem 1.2rem;
          border-radius: 8px;
          color: #10b981;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.4rem;
          transition: all 0.3s ease;
        }

        .add-sol-button:hover:not(:disabled) {
          background: rgba(16, 185, 129, 0.2);
          box-shadow: 0 0 15px rgba(16, 185, 129, 0.3);
        }

        .add-sol-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .session-button {
          width: 100%;
          background: linear-gradient(135deg, #a855f7, #06b6d4, #10b981);
          border: none;
          padding: 1.2rem;
          border-radius: 12px;
          color: #000000;
          font-family: 'Orbitron', sans-serif;
          font-size: 1rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 2px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 8px 24px rgba(168, 85, 247, 0.4),
                      inset 0 1px 0 rgba(255, 255, 255, 0.2);
          position: relative;
          overflow: hidden;
        }

        .session-button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.3);
          transition: width 0.6s, height 0.6s;
        }

        .session-button:hover::before {
          width: 300px;
          height: 300px;
        }

        .session-button:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 12px 40px rgba(168, 85, 247, 0.6),
                      inset 0 1px 0 rgba(255, 255, 255, 0.3);
        }

        .session-button:active {
          transform: translateY(-2px) scale(0.98);
        }

        .session-button.active {
          background: linear-gradient(135deg, #ff4444, #ff8844);
          animation: buttonPulse 1.5s ease-in-out infinite;
        }

        @keyframes buttonPulse {
          0%, 100% { box-shadow: 0 5px 20px rgba(255, 68, 68, 0.3); }
          50% { box-shadow: 0 5px 30px rgba(255, 68, 68, 0.6); }
        }

        .recent-sessions {
          margin-top: 1.5rem;
        }

        .session-item {
          background: rgba(168, 85, 247, 0.05);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 8px;
          padding: 0.8rem;
          margin-bottom: 0.8rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: all 0.3s ease;
        }

        .session-item:hover {
          border-color: #a855f7;
          background: rgba(168, 85, 247, 0.1);
        }

        .session-info {
          flex: 1;
        }

        .session-date {
          color: #7a89b8;
          font-size: 0.7rem;
          margin-bottom: 0.2rem;
        }

        .session-duration {
          color: #e0e6ff;
          font-size: 0.75rem;
        }

        .session-earned {
          font-family: 'Orbitron', sans-serif;
          font-size: 1rem;
          font-weight: 700;
          color: #10b981;
          text-align: right;
        }

        .session-earned-usd {
          font-size: 0.75rem;
          color: #06b6d4;
          font-weight: 600;
          margin-top: 0.2rem;
        }

        .goals-section {
          background: rgba(10, 10, 10, 0.8);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 10px;
          padding: 1.5rem;
          backdrop-filter: blur(10px);
        }

        .goal-input-group {
          margin-bottom: 1rem;
        }

        .goal-label {
          display: block;
          color: #7a89b8;
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 0.4rem;
        }

        .goal-input {
          width: 100%;
          background: rgba(168, 85, 247, 0.05);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 8px;
          padding: 0.8rem;
          color: #e0e6ff;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .goal-input:focus {
          outline: none;
          border-color: #a855f7;
          box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1),
                      0 0 20px rgba(168, 85, 247, 0.3);
          background: rgba(168, 85, 247, 0.08);
          transform: translateY(-2px);
        }

        .save-button {
          width: 100%;
          background: rgba(168, 85, 247, 0.1);
          border: 1px solid #a855f7;
          padding: 0.8rem;
          border-radius: 8px;
          color: #a855f7;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          transition: all 0.3s ease;
        }

        .save-button:hover {
          background: rgba(168, 85, 247, 0.2);
          box-shadow: 0 0 15px rgba(168, 85, 247, 0.3);
        }

        .goal-input-group {
          margin-bottom: 1.5rem;
        }

        .goal-label {
          display: block;
          color: #7a89b8;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 0.5rem;
        }

        .goal-input {
          width: 100%;
          background: rgba(0, 255, 255, 0.05);
          border: 1px solid rgba(0, 255, 255, 0.2);
          border-radius: 8px;
          padding: 1rem;
          color: #e0e6ff;
          font-family: 'JetBrains Mono', monospace;
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .goal-input:focus {
          outline: none;
          border-color: #00ffff;
          box-shadow: 0 0 20px rgba(0, 255, 255, 0.2);
        }

        .save-button {
          width: 100%;
          background: rgba(0, 255, 255, 0.1);
          border: 1px solid #00ffff;
          padding: 1rem;
          border-radius: 8px;
          color: #00ffff;
          font-family: 'Orbitron', sans-serif;
          font-size: 1rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: all 0.3s ease;
        }

        .save-button:hover {
          background: rgba(0, 255, 255, 0.2);
          box-shadow: 0 0 15px rgba(0, 255, 255, 0.3);
        }

        .calendar-section {
          background: rgba(10, 10, 10, 0.8);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 10px;
          padding: 1.5rem;
          backdrop-filter: blur(10px);
          margin-bottom: 1.5rem;
        }

        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .calendar-month {
          font-family: 'Orbitron', sans-serif;
          font-size: 1.1rem;
          font-weight: 700;
          color: #06b6d4;
        }

        .calendar-nav {
          display: flex;
          gap: 0.4rem;
        }

        .nav-button {
          background: rgba(168, 85, 247, 0.1);
          border: 1px solid rgba(168, 85, 247, 0.3);
          width: 30px;
          height: 30px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          color: #a855f7;
          font-size: 1rem;
        }

        .nav-button:hover {
          background: rgba(168, 85, 247, 0.2);
          border-color: #a855f7;
        }

        .calendar-weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.4rem;
          margin-bottom: 0.4rem;
        }

        .weekday {
          text-align: center;
          color: #7a89b8;
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          padding: 0.4rem;
        }

        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.4rem;
        }

        .calendar-day {
          aspect-ratio: 1;
          background: rgba(168, 85, 247, 0.04);
          border: 1px solid rgba(168, 85, 247, 0.15);
          border-radius: 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .calendar-day:hover {
          background: rgba(168, 85, 247, 0.12);
          border-color: rgba(168, 85, 247, 0.4);
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(168, 85, 247, 0.2);
        }

        .calendar-day.empty {
          background: transparent;
          border: none;
          cursor: default;
        }

        .calendar-day.empty:hover {
          transform: none;
          box-shadow: none;
        }

        .calendar-day.today {
          background: linear-gradient(135deg, rgba(168, 85, 247, 0.25), rgba(6, 182, 212, 0.25));
          border-color: #a855f7;
          box-shadow: 0 0 30px rgba(168, 85, 247, 0.4),
                      inset 0 1px 0 rgba(255, 255, 255, 0.1);
          animation: todayGlow 2s ease-in-out infinite;
        }

        @keyframes todayGlow {
          0%, 100% { box-shadow: 0 0 30px rgba(168, 85, 247, 0.4),
                                  inset 0 1px 0 rgba(255, 255, 255, 0.1); }
          50% { box-shadow: 0 0 40px rgba(168, 85, 247, 0.6),
                            inset 0 1px 0 rgba(255, 255, 255, 0.15); }
        }

        .day-number {
          color: #e0e6ff;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .day-profit {
          font-size: 0.6rem;
          color: #10b981;
          font-weight: 600;
          margin-top: 2px;
          text-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
          font-family: 'Orbitron', sans-serif;
        }

        .calendar-day.has-profit {
          border-color: rgba(16, 185, 129, 0.3);
        }

        .calendar-day.has-profit:hover {
          border-color: rgba(16, 185, 129, 0.6);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .day-indicator {
          width: 5px;
          height: 5px;
          background: #10b981;
          border-radius: 50%;
          margin-top: 3px;
          box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
        }

        .currency-toggle {
          display: flex;
          background: rgba(168, 85, 247, 0.1);
          border: 1px solid rgba(168, 85, 247, 0.3);
          border-radius: 8px;
          overflow: hidden;
        }

        .currency-toggle-btn {
          background: transparent;
          border: none;
          padding: 0.5rem 1rem;
          color: #7a89b8;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          letter-spacing: 1px;
        }

        .currency-toggle-btn.active {
          background: #a855f7;
          color: #000000;
          box-shadow: 0 0 15px rgba(168, 85, 247, 0.4);
        }

        .currency-toggle-btn:hover:not(.active) {
          color: #a855f7;
        }

        .notes-section {
          background: rgba(10, 10, 10, 0.8);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 10px;
          padding: 1.5rem;
          backdrop-filter: blur(10px);
        }

        .mood-select {
          width: 100%;
          background: rgba(168, 85, 247, 0.05);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 8px;
          padding: 0.8rem;
          color: #e0e6ff;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          margin-bottom: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .mood-select:focus {
          outline: none;
          border-color: #a855f7;
          box-shadow: 0 0 15px rgba(168, 85, 247, 0.2);
        }

        .notes-textarea {
          width: 100%;
          min-height: 120px;
          background: rgba(168, 85, 247, 0.05);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 8px;
          padding: 0.8rem;
          color: #e0e6ff;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.85rem;
          resize: vertical;
          transition: all 0.3s ease;
          line-height: 1.6;
        }

        .notes-textarea:focus {
          outline: none;
          border-color: #a855f7;
          box-shadow: 0 0 15px rgba(168, 85, 247, 0.2);
        }

        .notes-textarea::placeholder {
          color: #4a5a8a;
        }

        .note-button {
          width: 100%;
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid #10b981;
          padding: 0.8rem;
          border-radius: 8px;
          color: #10b981;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          margin-top: 0.8rem;
          transition: all 0.3s ease;
        }

        .note-button:hover {
          background: rgba(16, 185, 129, 0.2);
          box-shadow: 0 0 15px rgba(16, 185, 129, 0.3);
        }

        .data-management {
          background: rgba(10, 10, 10, 0.8);
          border: 1px solid rgba(168, 85, 247, 0.2);
          border-radius: 10px;
          padding: 1.5rem;
          backdrop-filter: blur(10px);
          margin-bottom: 1.5rem;
        }

        .export-button {
          flex: 1;
          min-width: 200px;
          background: rgba(6, 182, 212, 0.1);
          border: 1px solid #06b6d4;
          padding: 0.8rem;
          border-radius: 8px;
          color: #06b6d4;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .export-button:hover {
          background: rgba(6, 182, 212, 0.2);
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.3);
        }

        .clear-button {
          flex: 1;
          min-width: 200px;
          background: rgba(255, 68, 68, 0.1);
          border: 1px solid #ff4444;
          padding: 0.8rem;
          border-radius: 8px;
          color: #ff4444;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .clear-button:hover {
          background: rgba(255, 68, 68, 0.2);
          box-shadow: 0 0 15px rgba(255, 68, 68, 0.3);
        }

        @media (max-width: 768px) {
          .trench-track {
            padding: 1rem;
          }

          .logo {
            font-size: 1.4rem;
          }

          .clock-time {
            font-size: 1.2rem;
          }

          .price-value {
            font-size: 1.6rem;
          }

          .metrics-grid {
            grid-template-columns: 1fr;
          }

          .metric-value {
            font-size: 1.2rem;
          }

          .session-timer {
            font-size: 2rem;
          }
        }

        /* FADE-IN ANIMATIONS FOR COMPONENTS */
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .metric-card,
        .session-section,
        .percentile-section,
        .goals-section,
        .calendar-section,
        .notes-section,
        .data-management {
          animation: fadeInUp 0.6s ease-out backwards;
        }

        .metric-card:nth-child(1) { animation-delay: 0.1s; }
        .metric-card:nth-child(2) { animation-delay: 0.2s; }
        .metric-card:nth-child(3) { animation-delay: 0.3s; }
        .metric-card:nth-child(4) { animation-delay: 0.4s; }

        /* SMOOTH SCROLLING */
        html {
          scroll-behavior: smooth;
        }

        /* ENHANCED SESSION ITEM HOVER */
        .session-item {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .session-item:hover {
          background: rgba(168, 85, 247, 0.12);
          transform: translateX(8px);
          box-shadow: 0 4px 16px rgba(168, 85, 247, 0.2);
        }
      `}</style>

      <div className="content-wrapper">
        <header className="header">
          <div className="logo-container">
            <img src="/logo.png" alt="Trench Track Logo" className="logo-image" />
            <h1 className="logo">TRENCH TRACK</h1>
          </div>
          <div className="header-right">
            <div className="live-clock">
              <div className="clock-time">{formatClock(currentTime)}</div>
              <div className="clock-date">{formatDate(currentTime)}</div>
            </div>
            <div className="status-badge">System Online</div>
          </div>
        </header>

        <div className="price-banner">
          <div>
            <div className="price-label">SOLANA PRICE • LIVE</div>
            <div className="price-info">
              <div className={`price-value ${priceLoading ? 'loading' : ''}`}>
                ${solPrice.toFixed(2)}
              </div>
              <div className={`price-change ${priceChange >= 0 ? 'positive' : 'negative'}`}>
                {priceChange >= 0 ? '↑' : '↓'} {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}% (24h)
              </div>
            </div>
          </div>
        </div>

        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <TrendingUp className="metric-icon" />
              <span>Today</span>
            </div>
            <div className="metric-value">{todayTotal.toFixed(4)} SOL</div>
            <div className="metric-subtext">${(todayTotal * solPrice).toFixed(2)} USD</div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <Clock className="metric-icon" />
              <span>This Week</span>
            </div>
            <div className="metric-value">{weekTotal.toFixed(4)} SOL</div>
            <div className="metric-subtext">${(weekTotal * solPrice).toFixed(2)} USD</div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <Calendar className="metric-icon" />
              <span>This Month</span>
            </div>
            <div className="metric-value">{monthTotal.toFixed(4)} SOL</div>
            <div className="metric-subtext">${(monthTotal * solPrice).toFixed(2)} USD</div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <Target className="metric-icon" />
              <span>Total Sessions</span>
            </div>
            <div className="metric-value">{recentSessions.length}</div>
            <div className="metric-subtext">Completed</div>
          </div>
        </div>

        <div className="percentile-section">
          <div className="percentile-header">
            <Award className="trophy-icon" />
            <div>
              <div className="percentile-title">Solana Earner Percentile</div>
              <div className="percentile-value">
                {percentileData.percent === 0 
                  ? 'Unranked' 
                  : percentileData.tier === 'Legendary'
                  ? 'Top 5%'
                  : `${percentileData.tier}`
                }
              </div>
              <div className="percentile-subtitle">
                Based on monthly earnings ({monthTotal.toFixed(4)} SOL)
              </div>
            </div>
          </div>
          <div className="percentile-bar">
            <div 
              className={`percentile-fill ${percentileData.tier.toLowerCase().replace(' ', '-').replace('%', '')}`}
              style={{ width: `${percentileData.percent}%` }}
            ></div>
          </div>
          <span className="tier-badge">
            {percentileData.tier.toUpperCase()} - {percentileData.message}
          </span>
        </div>

        <div className="main-grid">
          <div className="session-section">
            <h2 className="section-title">Active Trench Session</h2>
            
            <div className={`session-display ${sessionActive ? 'active' : ''}`}>
              <div className="session-timer">{formatTime(sessionTime)}</div>
              <div className="session-sol">{sessionSOL.toFixed(4)} SOL</div>
              <div className="session-usd">${(sessionSOL * solPrice).toFixed(2)} USD</div>
            </div>

            {sessionActive && (
              <div className="sol-input-group">
                <input
                  type="number"
                  className="sol-input"
                  placeholder="Enter SOL earned..."
                  value={solInput}
                  onChange={(e) => setSolInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addSOL()}
                  step="0.0001"
                />
                <button className="add-sol-button" onClick={addSOL} disabled={!solInput}>
                  <Plus style={{ width: '16px', height: '16px' }} />
                  Add
                </button>
              </div>
            )}

            <button
              className={`session-button ${sessionActive ? 'active' : ''}`}
              onClick={sessionActive ? stopSession : startSession}
            >
              {sessionActive ? (
                <>
                  <StopCircle style={{ width: '20px', height: '20px' }} />
                  Stop Session
                </>
              ) : (
                <>
                  <Play style={{ width: '20px', height: '20px' }} />
                  Start Session
                </>
              )}
            </button>

            <div className="recent-sessions">
              <h3 className="section-title" style={{ fontSize: '0.85rem', marginBottom: '0.8rem' }}>
                Recent Sessions
              </h3>
              {recentSessions.length === 0 ? (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '2rem 1rem', 
                  color: '#4a5a8a',
                  fontSize: '0.85rem'
                }}>
                  No sessions yet. Start your first trench session above!
                </div>
              ) : (
                recentSessions.map((session, index) => (
                  <div key={index} className="session-item">
                    <div className="session-info">
                      <div className="session-date">{session.date}</div>
                      <div className="session-duration">Duration: {session.duration}</div>
                    </div>
                    <div className="session-earned">
                      <div>{session.earned.toFixed(4)} SOL</div>
                      {session.usdValue && (
                        <div className="session-earned-usd">${session.usdValue.toFixed(2)}</div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="goals-section">
            <h2 className="section-title">Set SOL Goals</h2>
            <div className="goal-input-group">
              <label className="goal-label">Daily Target (SOL)</label>
              <input
                type="number"
                className="goal-input"
                placeholder="0.00"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(e.target.value)}
              />
            </div>
            <div className="goal-input-group">
              <label className="goal-label">Weekly Target (SOL)</label>
              <input
                type="number"
                className="goal-input"
                placeholder="0.00"
                value={weeklyGoal}
                onChange={(e) => setWeeklyGoal(e.target.value)}
              />
            </div>
            <div className="goal-input-group">
              <label className="goal-label">Monthly Target (SOL)</label>
              <input
                type="number"
                className="goal-input"
                placeholder="0.00"
                value={monthlyGoal}
                onChange={(e) => setMonthlyGoal(e.target.value)}
              />
            </div>
            <button className="save-button" onClick={saveGoals}>
              <Save style={{ width: '18px', height: '18px' }} />
              Save Goals
            </button>
          </div>
        </div>

        <div className="calendar-section">
          <div className="calendar-header">
            <h2 className="section-title" style={{ marginBottom: 0 }}>SOL Calendar</h2>
            <div className="calendar-nav">
              <button className="nav-button" onClick={previousMonth}>‹</button>
              <span className="calendar-month">
                {calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button className="nav-button" onClick={nextMonth}>›</button>
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', marginTop: '1rem' }}>
            <div className="currency-toggle">
              <button 
                className={`currency-toggle-btn ${calendarViewMode === 'SOL' ? 'active' : ''}`}
                onClick={() => setCalendarViewMode('SOL')}
              >
                SOL
              </button>
              <button 
                className={`currency-toggle-btn ${calendarViewMode === 'USD' ? 'active' : ''}`}
                onClick={() => setCalendarViewMode('USD')}
              >
                USD
              </button>
            </div>
          </div>
          
          <div className="calendar-weekdays">
            <div className="weekday">Sun</div>
            <div className="weekday">Mon</div>
            <div className="weekday">Tue</div>
            <div className="weekday">Wed</div>
            <div className="weekday">Thu</div>
            <div className="weekday">Fri</div>
            <div className="weekday">Sat</div>
          </div>
          <div className="calendar-grid">
            <CalendarView />
          </div>
        </div>

        <div className="notes-section">
          <h2 className="section-title">Daily Notes</h2>
          <div className="goal-input-group">
            <label className="goal-label">Mood</label>
            <select
              className="mood-select"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
            >
              <option value="">Select mood...</option>
              <option value="pumped">Pumped</option>
              <option value="focused">Focused</option>
              <option value="grinding">Grinding</option>
              <option value="tired">Tired</option>
              <option value="frustrated">Frustrated</option>
              <option value="victorious">Victorious</option>
            </select>
          </div>
          <div className="goal-input-group">
            <label className="goal-label">Notes</label>
            <textarea
              className="notes-textarea"
              placeholder="What did you learn today? What went well? What needs improvement?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <button className="note-button" onClick={saveNotes}>
            <Save style={{ width: '18px', height: '18px' }} />
            Save Note
          </button>
        </div>

        <div className="data-management">
          <h2 className="section-title">Data Management</h2>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="export-button" onClick={exportData}>
              Export Data
            </button>
            <button className="clear-button" onClick={clearAllData}>
              Clear All Data
            </button>
          </div>
          <p style={{ 
            marginTop: '0.8rem', 
            fontSize: '0.75rem', 
            color: '#7a89b8',
            lineHeight: '1.5'
          }}>
            All data is saved automatically to your browser. Export creates a backup file you can download.
          </p>
        </div>
      </div>
    </div>
  );
}