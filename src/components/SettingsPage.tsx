import { useState, useEffect } from 'react';
import { setApiKey, setBaseUrl } from '../services/deepseek';

interface Props {
  onBack: () => void;
}

export default function SettingsPage({ onBack }: Props) {
  const [key, setKey] = useState('');
  const [url, setUrl] = useState('https://api.deepseek.com/v1');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('deepseek_key') || '';
    const savedUrl = localStorage.getItem('deepseek_url') || 'https://api.deepseek.com/v1';
    setKey(savedKey);
    setUrl(savedUrl);
  }, []);

  function handleSave() {
    localStorage.setItem('deepseek_key', key);
    localStorage.setItem('deepseek_url', url);
    setApiKey(key);
    setBaseUrl(url);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="settings-page">
      <header className="settings-header">
        <button onClick={onBack}>← 返回</button>
        <h1>⚙️ 设置</h1>
      </header>
      <div className="settings-form">
        <label>DeepSeek API Key</label>
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="sk-xxxxxxxxxxxxxxxx"
        />
        <p className="hint">
          在{' '}
          <a href="https://platform.deepseek.com" target="_blank">
            platform.deepseek.com
          </a>{' '}
          注册获取
        </p>

        <label>API 地址（可选）</label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://api.deepseek.com/v1"
        />

        <button className="save-btn" onClick={handleSave}>
          {saved ? '✅ 已保存' : '💾 保存'}
        </button>
      </div>
    </div>
  );
}
