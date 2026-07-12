import { useState } from 'react';
import axios from 'axios';

function AiAssistant({ setFormData }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Log interaction details here (e.g., "Met Dr. Nilesh, discussed update, positive sentiment") or ask for help.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = { role: 'user', text: chatInput };
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = chatInput;
    setChatInput('');
    setLoading(true);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/chat', {
        message: currentInput
      });
      
      const aiReply = response.data.reply || 'Processed interaction.';
      setMessages((prev) => [...prev, { role: 'assistant', text: aiReply }]);

      if (response.data && response.data.structured_data) {
        const data = response.data.structured_data;
        
        setFormData({
          hcpName: data.hcp_name || '',
          interactionType: data.interaction_type || 'Meeting',
          date: new Date().toISOString().split('T')[0], // dynamically set today's date
          time: new Date().toTimeString().split(' ')[0].substring(0, 5), // dynamic current time
          attendees: data.attendees || '',
          topics: data.topics_discussed || '',
          // 🆕 Map new elements smoothly
          materialsShared: data.materials_shared || '',
          samplesDistributed: data.samples_distributed || '',
          sentiment: data.sentiment || 'Neutral',
          outcomes: data.outcomes || '',
          followUpActions: data.follow_up_actions || ''
        });
      }
    } catch (error) {
      console.error("Error fetching AI response:", error);
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Error: Could not connect to AI Agent.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      flex: 1, backgroundColor: '#fff', padding: '20px', borderRadius: '12px', 
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column',
      height: 'calc(100vh - 40px)', position: 'sticky', top: '20px'
    }}>
      <div style={{ marginBottom: '15px' }}>
        <h3 style={{ margin: '0', display: 'flex', alignItems: 'center', gap: '5px', color: '#007bff' }}>🤖 AI Assistant</h3>
        <span style={{ fontSize: '12px', color: '#888' }}>Log Interaction details here via chat</span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', marginBottom: '15px', paddingRight: '5px' }}>
        {messages.map((msg, index) => (
          <div key={index} style={{ textAlign: msg.role === 'user' ? 'right' : 'left', margin: '10px 0' }}>
            <div style={{ 
              display: 'inline-block', padding: '12px', borderRadius: '8px', 
              background: msg.role === 'user' ? '#007bff' : '#e3f2fd', 
              color: msg.role === 'user' ? 'white' : '#333', maxWidth: '90%', fontSize: '14px'
            }}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && <div style={{ color: '#888', fontStyle: 'italic', fontSize: '13px' }}>AI is parsing data...</div>}
      </div>

      <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
        <textarea 
          rows="2"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="Describe Interaction..." 
          style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '14px', resize: 'none' }}
        />
        <button type="submit" disabled={loading} style={{ 
            padding: '15px', borderRadius: '50%', border: 'none', background: '#007bff', color: 'white', 
            cursor: 'pointer', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          Log
        </button>
      </form>
    </div>
  );
}

export default AiAssistant;