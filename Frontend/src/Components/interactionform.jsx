import React, { useState } from 'react';
import axios from 'axios';

function InteractionForm({ formData, onInputChange, setFormData }) {
  const [saveLoading, setSaveLoading] = useState(false);

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setSaveLoading(true);

    const payload = {
      id: 0,
      hcp_name: formData.hcpName || 'Unknown HCP',
      interaction_type: formData.interactionType || 'Meeting',
      date: formData.date || '2026-07-11',
      time: formData.time || '16:15',
      attendees: formData.attendees || '',
      topics_discussed: formData.topics || '',
      sentiment: formData.sentiment || 'Neutral',
      materials_shared: formData.materialsShared || '',
      samples_distributed: formData.samplesDistributed || '',
      outcomes: formData.outcomes || '',
      follow_up_actions: formData.followUpActions || ''
    };

    try {
      await axios.post('http://127.0.0.1:8000/api/interactions', payload);
      alert('🎉 Interaction Saved into MySQL Database Successfully!');
      
      setFormData({
        hcpName: '',
        interactionType: 'Meeting',
        date: '2026-07-11',
        time: '16:15',
        attendees: '',
        topics: '',
        materialsShared: '',
        samplesDistributed: '',
        sentiment: 'Neutral',
        outcomes: '',
        followUpActions: ''
      });
    } catch (error) {
      console.error("Error saving to database:", error);
      alert('❌ Failed to save interaction into database.');
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmitForm} style={{ 
      flex: 2, backgroundColor: '#fff', padding: '25px', borderRadius: '12px', 
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '15px',
      overflowY: 'auto', height: 'calc(100vh - 40px)'
    }}>
      <h2 style={{ margin: '0 0 10px 0', color: '#333' }}>Log HCP Interaction</h2>
      
      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '13px', fontWeight: 'bold' }}>HCP Name</label>
          <input 
            type="text" 
            placeholder="Search or select HCP..." 
            value={formData.hcpName || ''}
            onChange={(e) => onInputChange('hcpName', e.target.value)}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
            required
          />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Interaction Type</label>
          <select 
            value={formData.interactionType || 'Meeting'}
            onChange={(e) => onInputChange('interactionType', e.target.value)}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px', backgroundColor: '#fff' }}
          >
            <option value="Meeting">Meeting</option>
            <option value="Call">Call</option>
            <option value="Email">Email</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Date</label>
          <input 
            type="date" 
            value={formData.date || ''}
            onChange={(e) => onInputChange('date', e.target.value)}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
          />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Time</label>
          <input 
            type="time" 
            value={formData.time || ''}
            onChange={(e) => onInputChange('time', e.target.value)}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Attendees</label>
        <input 
          type="text" 
          placeholder="Enter names or search..." 
          value={formData.attendees || ''}
          onChange={(e) => onInputChange('attendees', e.target.value)}
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Topics Discussed</label>
        <textarea 
          rows="2"
          placeholder="Enter key discussion points..." 
          value={formData.topics || ''}
          onChange={(e) => onInputChange('topics', e.target.value)}
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px', resize: 'vertical' }}
        />
      </div>

      {/* 🆕 NEW MATERIALS SHARED / SAMPLES DISTRIBUTED SECTIONS */}
      <div style={{ border: '1px solid #eee', padding: '15px', borderRadius: '8px', backgroundColor: '#fafafa' }}>
        <h4 style={{ margin: '0 0 10px 0', color: '#555' }}>Materials Shared / Samples Distributed</h4>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '12px', color: '#666' }}>Materials Shared</label>
            <input 
              type="text" 
              placeholder="e.g., Visual Aid, PDF" 
              value={formData.materialsShared || ''}
              onChange={(e) => onInputChange('materialsShared', e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '13px' }}
            />
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '12px', color: '#666' }}>Samples Distributed</label>
            <input 
              type="text" 
              placeholder="e.g., Tablet Samples" 
              value={formData.samplesDistributed || ''}
              onChange={(e) => onInputChange('samplesDistributed', e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '13px' }}
            />
          </div>
        </div>
      </div>

      {/* 🆕 OBSERVED HCP SENTIMENT RADIO BUTTONS */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Observed/Inferred HCP Sentiment</label>
        <div style={{ display: 'flex', gap: '20px', marginTop: '5px' }}>
          {['Positive', 'Neutral', 'Negative'].map((mode) => (
            <label key={mode} style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
              <input 
                type="radio" 
                name="sentiment" 
                value={mode} 
                checked={formData.sentiment === mode}
                onChange={(e) => onInputChange('sentiment', e.target.value)}
              />
              {mode}
            </label>
          ))}
        </div>
      </div>

      {/* 🆕 OUTCOMES & FOLLOW UP TEXTAREAS */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Outcomes</label>
        <textarea 
          rows="2"
          placeholder="Key outcomes or agreements..." 
          value={formData.outcomes || ''}
          onChange={(e) => onInputChange('outcomes', e.target.value)}
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <label style={{ fontSize: '13px', fontWeight: 'bold' }}>Follow-up Actions</label>
        <textarea 
          rows="2"
          placeholder="Enter next steps or tasks..." 
          value={formData.followUpActions || ''}
          onChange={(e) => onInputChange('followUpActions', e.target.value)}
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
        <button 
          type="submit"
          disabled={saveLoading}
          style={{ padding: '12px 24px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          {saveLoading ? 'Saving...' : '💾 Save to Database'}
        </button>
      </div>
    </form>
  );
}

export default InteractionForm;