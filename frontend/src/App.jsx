import React, { useState, useEffect, useRef } from 'react';

const App = () => {
  const [objective, setObjective] = useState('');
  const [messages, setMessages] = useState([]);
  const [activeAgent, setActiveAgent] = useState(null);
  const [status, setStatus] = useState('Standby');
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const reconnectTimeout = useRef(null);

  const connectWebSocket = () => {
    const rawBackendUrl = import.meta.env.VITE_BACKEND_URL || window.location.host;
    const cleanHost = rawBackendUrl.replace(/^https?:\/\//, '').replace(/^wss?:\/\//, '');
    const protocol = cleanHost.includes('localhost') ? 'ws:' : 'wss:';
    
    const ws = new WebSocket(`${protocol}//${cleanHost}/ws`);

    ws.onopen = () => {
      console.log('✅ Connected to Backend');
      setStatus('Standby');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prev) => [...prev, data]);
      setActiveAgent(data.agent);
      setStatus(`Working... [${data.agent}]`);
    };

    ws.onclose = () => {
      setStatus('Reconnecting...');
      // Auto-reconnect after 2 seconds
      reconnectTimeout.current = setTimeout(() => {
        connectWebSocket();
      }, 2000);
    };

    ws.onerror = (err) => {
      console.error('WebSocket error:', err);
      ws.close();
    };

    wsRef.current = ws;
  };

  useEffect(() => {
    connectWebSocket();
    return () => {
      clearTimeout(reconnectTimeout.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const handleLaunch = (e) => {
    e.preventDefault();
    if (!objective.trim()) return;

    setMessages([]);
    setStatus('Launching...');
    
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ objective }));
    } else {
      console.error('WebSocket not connected');
    }
  };

  const agents = [
    { id: '1', name: 'Commander', role: 'Manager', color: '#8B5CF6', icon: '⚡' },
    { id: '2', name: 'Architect', role: 'Developer', color: '#10B981', icon: '🛠️' },
    { id: '3', name: 'Validator', role: 'Tester', color: '#F59E0B', icon: '🔍' },
  ];

  const renderMessageContent = (msg) => {
    if (msg.includes('```')) {
      const parts = msg.split('```');
      return (
        <>
          {parts[0]}
          <pre>
            {parts[1].replace('python\n', '')}
          </pre>
          {parts[2]}
        </>
      );
    }
    return msg;
  };

  return (
    <div className="dashboard">
      <div className="mission-control">
        <header>
          <h1>Multi-Agent Team <span className="pulse">●</span></h1>
          <p style={{color: '#94a3b8', fontSize: '0.9rem'}}>SYSTEM STATUS: {status}</p>
        </header>

        <form className="task-input-section" onSubmit={handleLaunch}>
          <input
            type="text"
            className="task-input"
            placeholder="Describe your objective (e.g., 'Build a Fibonacci tool')"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
          />
          <button type="submit" className="launch-btn">
            LAUNCH MISSION
          </button>
        </form>

        <section className="agents-grid">
          {agents.map((agent) => (
            <div 
              key={agent.id} 
              className={`agent-card ${activeAgent === agent.name ? 'active' : ''}`}
              style={{color: agent.color}}
            >
              <div className="agent-avatar" style={{borderColor: agent.color}}>
                {agent.icon}
              </div>
              <h3>{agent.name}</h3>
              <p>{agent.role}</p>
              {activeAgent === agent.name && (
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: agent.color,
                  boxShadow: `0 0 10px ${agent.color}`
                }} className="pulse" />
              )}
            </div>
          ))}
        </section>

        <div style={{marginTop: 'auto', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)'}}>
          <p style={{fontSize: '0.85rem', color: '#64748b'}}>
            Mission architecture: <strong>Manager</strong> (Assignment) → <strong>Developer</strong> (Synthesis) → <strong>Tester</strong> (Verification).
          </p>
        </div>
      </div>

      <aside className="log-section">
        <div className="log-header">
          <h2>Mission Logs</h2>
        </div>
        <div className="messages" id="message-container">
          {messages.length === 0 && (
            <p style={{color: '#475569', textAlign: 'center', marginTop: '2rem'}}>Awaiting mission objective...</p>
          )}
          {messages.map((msg, i) => (
            <div key={i} className="message">
              <div className="message-meta">
                <span className="agent-badge" style={{background: `${msg.color}22`, color: msg.color, border: `1px solid ${msg.color}`}}>
                  {msg.agent}
                </span>
                <span style={{fontSize: '0.75rem', color: '#475569'}}>14:24:0{i}</span>
              </div>
              <div className="message-text">
                {renderMessageContent(msg.message)}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </aside>
    </div>
  );
};

export default App;
