import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');
  const [selectedAngles, setSelectedAngles] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [results, setResults] = useState<Record<string, any[]>>({});
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="app">
      <header className="app-header">
        <h1>标题钩子</h1>
        <button onClick={() => setShowSettings(true)}>⚙️</button>
      </header>
      <main>
        {/* Components will be added in later tasks */}
      </main>
    </div>
  );
}
