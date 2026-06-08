import { useState, useEffect } from 'react';
import { setApiKey } from './services/deepseek';
import TitlePage from './components/TitlePage';
import TopicPage from './components/TopicPage';
import SettingsPage from './components/SettingsPage';

type Tab = 'topic' | 'title';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('topic');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('deepseek_key') || '';
    if (savedKey) setApiKey(savedKey);
  }, []);

  if (showSettings) {
    return <SettingsPage onBack={() => setShowSettings(false)} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-tabs">
          <button
            className={`app-tab ${activeTab === 'topic' ? 'active' : ''}`}
            onClick={() => setActiveTab('topic')}
          >
            🎯 选题
          </button>
          <button
            className={`app-tab ${activeTab === 'title' ? 'active' : ''}`}
            onClick={() => setActiveTab('title')}
          >
            📝 标题
          </button>
        </div>
        <button className="settings-btn" onClick={() => setShowSettings(true)} title="设置">
          ⚙ 设置
        </button>
      </header>
      <main>
        <div style={{ display: activeTab === 'topic' ? 'block' : 'none' }}>
          <TopicPage />
        </div>
        <div style={{ display: activeTab === 'title' ? 'block' : 'none' }}>
          <TitlePage />
        </div>
      </main>
    </div>
  );
}
