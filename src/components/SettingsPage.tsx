import { useState, useEffect } from 'react';
import { setApiKey, setBaseUrl } from '../services/deepseek';
import { setSourceType } from '../services/datasource';

interface Props {
  onBack: () => void;
}

export default function SettingsPage({ onBack }: Props) {
  const [key, setKey] = useState('');
  const [url, setUrl] = useState('https://api.deepseek.com/v1');
  const [dataSource, setDataSource] = useState<'ai' | 'thirdparty'>('ai');
  const [thirdPartyKey, setThirdPartyKey] = useState('');
  const [thirdPartyUrl, setThirdPartyUrl] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('deepseek_key') || '';
    const savedUrl = localStorage.getItem('deepseek_url') || 'https://api.deepseek.com/v1';
    const savedSource = (localStorage.getItem('datasource_type') || 'ai') as 'ai' | 'thirdparty';
    const savedThirdKey = localStorage.getItem('thirdparty_key') || '';
    const savedThirdUrl = localStorage.getItem('thirdparty_url') || '';
    setKey(savedKey);
    setUrl(savedUrl);
    setDataSource(savedSource);
    setThirdPartyKey(savedThirdKey);
    setThirdPartyUrl(savedThirdUrl);
  }, []);

  function handleSave() {
    localStorage.setItem('deepseek_key', key);
    localStorage.setItem('deepseek_url', url);
    localStorage.setItem('datasource_type', dataSource);
    localStorage.setItem('thirdparty_key', thirdPartyKey);
    localStorage.setItem('thirdparty_url', thirdPartyUrl);
    setApiKey(key);
    setBaseUrl(url);
    setSourceType(dataSource);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="settings-page">
      <header className="settings-header">
        <button onClick={onBack}>← 返回</button>
        <h1>⚙ 设置</h1>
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

        <div className="settings-divider" />

        <label>资讯数据源</label>
        <div className="settings-radio-group">
          <label className={`settings-radio ${dataSource === 'ai' ? 'checked' : ''}`}>
            <input
              type="radio"
              name="datasource"
              value="ai"
              checked={dataSource === 'ai'}
              onChange={() => setDataSource('ai')}
            />
            AI 搜索（默认，免费）
          </label>
          <label className={`settings-radio ${dataSource === 'thirdparty' ? 'checked' : ''}`}>
            <input
              type="radio"
              name="datasource"
              value="thirdparty"
              checked={dataSource === 'thirdparty'}
              onChange={() => setDataSource('thirdparty')}
            />
            第三方 API（新榜/飞瓜）
          </label>
        </div>

        {dataSource === 'thirdparty' && (
          <>
            <label>第三方 API Key</label>
            <input
              type="password"
              value={thirdPartyKey}
              onChange={(e) => setThirdPartyKey(e.target.value)}
              placeholder="输入第三方 API Key"
            />

            <label>第三方 API 地址</label>
            <input
              type="text"
              value={thirdPartyUrl}
              onChange={(e) => setThirdPartyUrl(e.target.value)}
              placeholder="https://api.example.com"
            />
          </>
        )}

        <button className="save-btn" onClick={handleSave}>
          {saved ? '✓ 已保存' : '保存'}
        </button>
      </div>
    </div>
  );
}
