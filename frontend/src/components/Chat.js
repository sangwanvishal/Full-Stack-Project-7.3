// frontend/src/components/Chat.js
import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

// If you want to use env var, replace with process.env.REACT_APP_SOCKET_URL
const SOCKET_URL = 'http://localhost:5000';

function Chat() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [name, setName] = useState('');
  const [draftName, setDraftName] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    // create socket only once
    socketRef.current = io(SOCKET_URL, { autoConnect: true });

    const socket = socketRef.current;

    socket.on('connect', () => {
      setConnected(true);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    // incoming message
    socket.on('message', (payload) => {
      setMessages((prev) => [...prev, payload]);
    });

    // user list update
    socket.on('user-list', (list) => {
      setUsers(list);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleJoin = () => {
    const trimmed = draftName.trim();
    if (!trimmed) return;
    setName(trimmed);
    socketRef.current.emit('join', trimmed);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const txt = message.trim();
    if (!txt) return;
    socketRef.current.emit('send-message', txt);
    setMessage('');
  };

  return (
    <div style={{ maxWidth: 900, margin: '20px auto', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ textAlign: 'center' }}>💬 Real-time Chat (Socket.io)</h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 300px',
        gap: '20px',
        alignItems: 'start'
      }}>
        {/* Left: chat area */}
        <div>
          <div style={{
            border: '1px solid #ddd', padding: '12px', borderRadius: 8, height: 400, overflowY: 'auto',
            background: '#fafafa'
          }}>
            {messages.length === 0 ? (
              <p style={{ color: '#666' }}>No messages yet — say hi!</p>
            ) : (
              messages.map((m, idx) => (
                <div key={idx} style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 12, color: '#888' }}>
                    <strong>{m.user}</strong> · <small>{new Date(m.time).toLocaleTimeString()}</small>
                  </div>
                  <div style={{ padding: '6px 8px', background: '#fff', borderRadius: 6, display: 'inline-block', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                    {m.text}
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSend} style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <input
              type="text"
              placeholder={name ? `Message as ${name}` : 'Enter your name and join first'}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ flex: 1, padding: '8px 10px', borderRadius: 6, border: '1px solid #ccc' }}
              disabled={!name}
            />
            <button type="submit" disabled={!name} style={{
              padding: '8px 12px', borderRadius: 6, border: 'none',
              background: name ? '#1976d2' : '#aaa', color: 'white', cursor: name ? 'pointer' : 'not-allowed'
            }}>
              Send
            </button>
          </form>
        </div>

        {/* Right: user join & active users */}
        <div>
          <div style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
            <h3 style={{ marginTop: 0 }}>Connection</h3>
            <p>Status: <strong style={{ color: connected ? 'green' : 'red' }}>{connected ? 'Connected' : 'Disconnected'}</strong></p>

            {!name ? (
              <div>
                <input
                  type="text"
                  placeholder="Enter name"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  style={{ width: '100%', padding: '8px', marginBottom: 8, borderRadius: 6, border: '1px solid #ccc' }}
                />
                <button onClick={handleJoin} disabled={!connected || !draftName.trim()} style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: 6,
                  border: 'none',
                  background: (!connected || !draftName.trim()) ? '#aaa' : '#007bff',
                  color: 'white',
                  cursor: (!connected || !draftName.trim()) ? 'not-allowed' : 'pointer'
                }}>
                  Join Chat
                </button>
              </div>
            ) : (
              <div>
                <p><strong>Joined as:</strong> {name}</p>
                <button onClick={() => {
                  setName('');
                  setDraftName('');
                  // Optionally disconnect server-side name by disconnecting & reconnecting
                  socketRef.current.disconnect();
                  // reconnect to server (fresh connection without join)
                  socketRef.current.connect();
                }} style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: 6,
                  border: 'none',
                  background: '#e53935',
                  color: 'white',
                  cursor: 'pointer'
                }}>
                  Leave Chat
                </button>
              </div>
            )}
          </div>

          <div style={{ marginTop: 12, border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
            <h3 style={{ marginTop: 0 }}>Active Users ({users.length})</h3>
            {users.length === 0 ? <p style={{ color: '#666' }}>No users</p> : (
              <ul style={{ paddingLeft: 16 }}>
                {users.map((u, i) => <li key={i}>{u}</li>)}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Chat;
