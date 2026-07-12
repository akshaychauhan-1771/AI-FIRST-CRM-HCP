import { useState } from 'react';
import InteractionForm from './components/InteractionForm';
import AiAssistant from './components/AiAssistant';

function App() {
  const [formData, setFormData] = useState({
    hcpName: '',
    interactionType: 'Meeting',
    date: '2026-07-11',
    time: '16:15',
    attendees: '',
    topics: '',
    // 🆕 New State items Added
    materialsShared: '',
    samplesDistributed: '',
    sentiment: 'Neutral',
    outcomes: '',
    followUpActions: ''
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div style={{ 
      display: 'flex', 
      gap: '20px', 
      padding: '20px', 
      fontFamily: 'sans-serif', 
      backgroundColor: '#f8f9fa', 
      minHeight: '100vh',
      boxSizing: 'border-box'
    }}>
      <InteractionForm formData={formData} onInputChange={handleInputChange} setFormData={setFormData} />
      <AiAssistant setFormData={setFormData} />
    </div>
  );
}

export default App;