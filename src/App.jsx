import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Clock,
  Flame,
  ShieldCheck,
  Activity,
  Apple,
  Dumbbell,
  HeartPulse,
  Info,
  ChevronRight,
  TrendingUp,
  Droplets,
  Zap,
  ShoppingBag,
  ListChecks,
  Menu,
  X,
  PieChart,
  CheckCircle2,
  BookOpen
} from 'lucide-react'
import { planData } from './data/plan'
import './App.css'

const PLAN_START_DATE = new Date('2026-03-20');
const TOTAL_PLAN_DAYS = 305; // ~10 months
const INITIAL_WEIGHT = 58;  // Baseline from content
const TARGET_WEIGHT = 75;

function App() {
  const [activeMonthId, setActiveMonthId] = useState(1);
  const [activeTab, setActiveTab] = useState('diet');
  const [currentMonthProgress, setCurrentMonthProgress] = useState(1);
  const [currentWeight, setCurrentWeight] = useState(58);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [stats, setStats] = useState({
    daysPassed: 0,
    daysRemaining: TOTAL_PLAN_DAYS,
    daysPercent: 0,
    weightGained: 0,
    weightPercent: 0
  });

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const difference = PLAN_START_DATE - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const now = new Date();
    let passed = 0;

    if (now > PLAN_START_DATE) {
      const diffTime = Math.abs(now - PLAN_START_DATE);
      passed = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      const monthIndex = Math.floor(passed / 30.44) + 1;
      const cappedMonth = Math.min(Math.max(monthIndex, 1), 10);
      setCurrentMonthProgress(cappedMonth);
      setActiveMonthId(cappedMonth);
    } else {
      setCurrentMonthProgress(1);
      setActiveMonthId(1);
    }

    const weightGained = Math.max(0, (passed / TOTAL_PLAN_DAYS) * (TARGET_WEIGHT - INITIAL_WEIGHT));
    const totalTargetGain = TARGET_WEIGHT - INITIAL_WEIGHT;
    const calcWeight = INITIAL_WEIGHT + weightGained;

    setCurrentWeight(calcWeight.toFixed(1));

    setStats({
      daysPassed: Math.min(passed, TOTAL_PLAN_DAYS),
      daysRemaining: Math.max(0, TOTAL_PLAN_DAYS - passed),
      daysPercent: Math.min(100, (passed / TOTAL_PLAN_DAYS) * 100),
      weightGained: weightGained.toFixed(1),
      weightPercent: Math.min(100, (weightGained / totalTargetGain) * 100)
    });
  }, []);

  const currentMonth = planData.months.find(m => m.id === activeMonthId);

  const getMonthStatus = (id) => {
    if (id < currentMonthProgress) return 'past';
    if (id === currentMonthProgress) return 'current';
    return 'future';
  };

  return (
    <div className="app-container">
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <button className="menu-btn mobile-only" onClick={() => setIsMenuOpen(true)}>
            <Menu size={24} />
          </button>
          <div className="logo">
            <Activity size={28} />
            <span>75KG GAIN</span>
          </div>

          <nav className="desktop-nav">
            <button className={activeTab === 'diet' ? 'active' : ''} onClick={() => setActiveTab('diet')}>
              Dashboard
            </button>
            <button className={activeTab === 'analysis' ? 'active' : ''} onClick={() => setActiveTab('analysis')}>
              Food Analysis
            </button>
            <button className={activeTab === 'master' ? 'active' : ''} onClick={() => setActiveTab('master')}>
              Master Guide
            </button>
          </nav>
        </div>
        <div className="stat-item">
          <TrendingUp size={18} color="var(--primary-color)" />
          <span>75kg Goal</span>
        </div>
      </header>

      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              className="menu-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.div
              className="side-menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 20 }}
            >
              <div className="menu-header">
                <h3>Menu</h3>
                <button onClick={() => setIsMenuOpen(false)}><X /></button>
              </div>
              <div className="menu-links">
                <button onClick={() => { setActiveTab('diet'); setIsMenuOpen(false); }}>
                  <Apple size={20} /> Home / Dashboard
                </button>
                <button onClick={() => { setActiveTab('analysis'); setIsMenuOpen(false); }}>
                  <PieChart size={20} /> 10-Month Food Analysis
                </button>
                <button onClick={() => { setActiveTab('master'); setIsMenuOpen(false); }}>
                  <BookOpen size={20} /> Master Reference Guide
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main>
        {activeTab !== 'analysis' && activeTab !== 'master' && (
          <>
            <section className="progress-dashboard">
              <div className="card progress-card countdown-merged">
                <div className="progress-header">
                  <h3><Clock size={20} /> {stats.daysPassed > 0 ? 'Journey Progress' : 'Time to Phase 1'}</h3>
                  <div className="live-timer-compact">
                    <span>{timeLeft.days}d</span>
                    <span className="pulse">:</span>
                    <span>{timeLeft.hours.toString().padStart(2, '0')}h</span>
                    <span className="pulse">:</span>
                    <span>{timeLeft.minutes.toString().padStart(2, '0')}m</span>
                    <span className="pulse">:</span>
                    <span>{timeLeft.seconds.toString().padStart(2, '0')}s</span>
                  </div>
                </div>
                <div className="progress-bar-container">
                  <motion.div
                    className="progress-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.daysPercent}%` }}
                    transition={{ duration: 1 }}
                  />
                </div>
                <div className="progress-footer">
                  <span>{stats.daysPassed > 0 ? `${Math.round(stats.daysPercent)}% Done` : 'Awaiting Start...'}</span>
                  <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>Starts: {PLAN_START_DATE.toLocaleDateString()}</span>
                </div>
              </div>

              <div className="card progress-card weight-progress">
                <div className="progress-header">
                  <h3><Activity size={20} /> Weight Progression</h3>
                  <div className="weight-badge">{currentWeight} kg</div>
                </div>
                <div className="progress-bar-container weight-bar">
                  <motion.div
                    className="progress-bar secondary"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.weightPercent}%` }}
                    transition={{ duration: 1 }}
                  />
                </div>
                <div className="progress-footer">
                  <span>Gain: +{stats.weightGained}kg ({Math.round(stats.weightPercent)}%)</span>
                  <div className="projected-label">Projected Weight</div>
                </div>
              </div>
            </section>

            <div className="plan-header">
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                key={`title-${activeMonthId}`}
              >
                {currentMonth.title}
              </motion.h2>
              <div className="stats-row">
                <div className="stat-item">
                  <span className={`badge ${getMonthStatus(currentMonth.id) === 'past' ? 'badge-muted' : 'badge-green'}`}>
                    Phase {currentMonth.id}
                    {getMonthStatus(currentMonth.id) === 'current' && ' (CURRENT)'}
                    {getMonthStatus(currentMonth.id) === 'past' && ' (PAST)'}
                  </span>
                </div>
                <div className="stat-item">
                  <Flame size={16} />
                  <span>Calories: <span className="stat-value">{currentMonth.calories}</span></span>
                </div>
                <div className="stat-item">
                  <Zap size={16} />
                  <span>Focus: <span className="stat-value">{currentMonth.focus}</span></span>
                </div>
              </div>
            </div>

            <div className="month-selector">
              {planData.months.map((m) => {
                const status = getMonthStatus(m.id);
                return (
                  <button
                    key={m.id}
                    className={`month-btn ${activeMonthId === m.id ? 'active' : ''} status-${status}`}
                    onClick={() => setActiveMonthId(m.id)}
                  >
                    Month {m.id} {status === 'current' ? '•' : ''}
                  </button>
                )
              })}
            </div>

            <div className="tabs">
              <button
                className={`tab-btn ${activeTab === 'diet' ? 'active' : ''}`}
                onClick={() => setActiveTab('diet')}
              >
                Daily Diet
              </button>
              <button
                className={`tab-btn ${activeTab === 'supplements' ? 'active' : ''}`}
                onClick={() => setActiveTab('supplements')}
              >
                Supplements & Recovery
              </button>
              <button
                className={`tab-btn ${activeTab === 'shopping' ? 'active' : ''}`}
                onClick={() => setActiveTab('shopping')}
              >
                Shopping List
              </button>
            </div>
          </>
        )}

        <section className="tab-content">
          <AnimatePresence mode="wait">
            {activeTab === 'diet' && (
              <motion.div
                key="diet-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="meal-list"
              >
                <div style={{ marginBottom: '1.5rem' }}>
                  <p className="info-text">{currentMonth.description}</p>
                </div>
                {currentMonth.meals.map((meal, index) => (
                  <motion.div
                    className="meal-card"
                    key={`${activeMonthId}-${index}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className="time-badge">{meal.time}</div>
                    <div className="meal-content">
                      <div className="meal-title">Nutrition Intake</div>
                      <div className="info-text">{meal.meal}</div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {activeTab === 'supplements' && (
              <motion.div
                key="supps-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h3 className="section-title"><HeartPulse color="var(--primary-color)" /> Ergogenic Aids</h3>
                <div className="grid-cols-2">
                  {planData.ergogenicAids.map((aid, idx) => (
                    <div className="card" key={idx}>
                      <div className="meal-title" style={{ color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Droplets size={18} /> {aid.title}
                      </div>
                      <p className="info-text" style={{ marginTop: '0.5rem' }}>{aid.description}</p>
                    </div>
                  ))}
                </div>

                <h3 className="section-title"><ShieldCheck color="var(--accent-color)" /> Systemic Recovery</h3>
                <div className="card recovery-card">
                  <div className="meal-title" style={{ fontSize: '1.2rem' }}>{planData.recovery.title}</div>
                  <p className="info-text" style={{ marginTop: '0.5rem', color: 'white' }}>{planData.recovery.description}</p>
                </div>
              </motion.div>
            )}
            {activeTab === 'shopping' && (
              <motion.div
                key="shopping-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h3 className="section-title"><ShoppingBag color="var(--primary-color)" /> Complete 10-Month Grocery List</h3>
                <p className="info-text" style={{ marginBottom: '1.5rem' }}>Essential items to keep in stock for your hypertrophy journey.</p>
                <div className="grid-cols-2">
                  {planData.groceryList.map((category, idx) => (
                    <div className="card" key={idx}>
                      <div className="meal-title" style={{ color: 'var(--primary-color)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ListChecks size={18} /> {category.category}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {category.items.map((item, i) => (
                          <span key={i} className="badge badge-muted" style={{ fontSize: '0.7rem', textTransform: 'none' }}>
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
            {activeTab === 'analysis' && (
              <motion.div
                key="analysis-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h3 className="section-title"><PieChart color="var(--primary-color)" /> Plan Analysis</h3>
                <p className="info-text">Common vs. Specific food items across the 10-month protocol.</p>

                <div style={{ marginTop: '1.5rem' }}>
                  <h4 className="meal-title" style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>Common Staples (Every Month)</h4>
                  <div className="grid-cols-2">
                    {planData.foodAnalysis.commonStaples.map((group, idx) => (
                      <div className="card" key={idx}>
                        <div className="meal-title" style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>{group.category}</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          {group.items.map((item, i) => (
                            <span key={i} className="badge badge-green" style={{ textTransform: 'none', fontSize: '0.7rem' }}>
                              <CheckCircle2 size={10} /> {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                  <h4 className="meal-title" style={{ color: 'var(--secondary-color)', marginBottom: '1rem' }}>Key Monthly Variations</h4>
                  <div className="meal-list">
                    {planData.foodAnalysis.monthlyVariations.map((item, idx) => (
                      <div className="meal-card" key={idx} style={{ borderLeft: '3px solid var(--secondary-color)' }}>
                        <div className="time-badge" style={{ minWidth: '120px' }}>{item.month}</div>
                        <div className="meal-content">
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {item.items.map((food, i) => (
                              <span key={i} className="badge badge-muted" style={{ textTransform: 'none' }}>{food}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === 'master' && (
              <motion.div
                key="master-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <div style={{ backgroundColor: 'var(--primary-color)', padding: '0.5rem', borderRadius: '0.75rem' }}>
                    <BookOpen size={24} color="var(--bg-color)" />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Master Reference Guide (গাইড)</h3>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Shakes, juices, ebong daily protocols-er sob details ekhane paben.</p>
                  </div>
                </div>

                <div className="grid-cols-2">
                  <div className="card" style={{ gridColumn: 'span 2' }}>
                    <h4 className="meal-title" style={{ color: 'var(--secondary-color)', marginBottom: '1rem' }}>Weight Gainer Shakes (Ragra & Mixes)</h4>
                    <div className="meal-list">
                      {planData.masterReference.weightGainerShakes.map((shake, idx) => (
                        <div key={idx} style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                          <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{shake.name}</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {shake.ingredients.map((ing, i) => (
                              <span key={i} className="badge badge-muted" style={{ fontSize: '0.65rem' }}>{ing}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <h4 className="meal-title" style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>Skin & Health Juices (জুস)</h4>
                    <div className="meal-list">
                      {planData.masterReference.healthJuices.map((juice, idx) => (
                        <div key={idx} style={{ marginBottom: '1rem' }}>
                          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>{juice.name}</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                            {juice.ingredients.map((ing, i) => (
                              <span key={i} className="badge badge-muted" style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem' }}>{ing}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <h4 className="meal-title" style={{ color: 'var(--accent-color)', marginBottom: '1rem' }}>Daily Habits (অভ্যাস)</h4>
                    <ul style={{ paddingLeft: '1.25rem', margin: 0 }}>
                      {planData.masterReference.dailyHabits.map((habit, idx) => (
                        <li key={idx} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{habit}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="card" style={{ gridColumn: 'span 2' }}>
                    <h4 className="meal-title" style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>Salad Mastery (Seeds & Pulses)</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.5rem' }}>Essential Seeds</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                          {planData.masterReference.saladGuide.seeds.map((s, i) => (
                            <span key={i} className="badge badge-green" style={{ fontSize: '0.6rem' }}>{s}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.5rem' }}>Recommended Pulses</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                          {planData.masterReference.saladGuide.pulses.map((p, i) => (
                            <span key={i} className="badge badge-blue" style={{ fontSize: '0.6rem' }}>{p}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div style={{ marginTop: '1.5rem' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.5rem' }}>Suggested Combinations</div>
                      {planData.masterReference.saladGuide.combinations.map((c, i) => (
                        <div key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                          <CheckCircle2 size={14} color="var(--primary-color)" /> {c}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      <footer style={{ padding: '2rem', textAlign: 'center', borderTop: '1px solid var(--border-color)', marginTop: '2rem' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
          75kg Healthy Weight Gain Plan • 10 Month Hypertrophy Protocol
        </p>
      </footer>
    </div>
  )
}

export default App
