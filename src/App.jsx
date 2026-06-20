import React, { useState, useEffect, useMemo } from 'react';
import { ToastProvider, useToast } from './components/Toast';
import { EditorPanel } from './components/EditorPanel';
import { ControlBar } from './components/ControlBar';
import { JSONTreeViewer } from './components/JSONTreeViewer';
import { Footer } from './components/Footer';

// Helper to parse SyntaxError details from JSON.parse exceptions
const parseSyntaxError = (text, err) => {
  const message = err.message || err.toString();
  
  // Match "line X column Y" format
  const lineColMatch = message.match(/line (\d+) column (\d+)/i);
  if (lineColMatch) {
    return {
      message: message.replace(/at position \d+.*$/, '').trim(),
      line: parseInt(lineColMatch[1], 10),
      column: parseInt(lineColMatch[2], 10)
    };
  }
  
  // Match "position X" format
  const posMatch = message.match(/position (\d+)/i);
  if (posMatch) {
    const pos = parseInt(posMatch[1], 10);
    let line = 1;
    let column = 1;
    for (let i = 0; i < Math.min(pos, text.length); i++) {
      if (text[i] === '\n') {
        line++;
        column = 1;
      } else {
        column++;
      }
    }
    return {
      message: message.trim(),
      line,
      column
    };
  }
  
  return { message: message.trim() };
};

// Pure Javascript JSON Highlighter
const syntaxHighlight = (jsonStr) => {
  if (!jsonStr) return '';
  // Escape HTML
  const escaped = jsonStr
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
    
  return escaped.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    (match) => {
      let cls = 'highlight-number';
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'highlight-key';
        } else {
          cls = 'highlight-string';
        }
      } else if (/true|false/.test(match)) {
        cls = 'highlight-boolean';
      } else if (/null/.test(match)) {
        cls = 'highlight-null';
      }
      return `<span class="${cls}">${match}</span>`;
    }
  );
};

const MainApp = () => {
  const { showToast } = useToast();
  const [rawInput, setRawInput] = useState('');
  const [activeTab, setActiveTab] = useState('tree'); // 'tree' | 'pretty' | 'minified'

  // Run validation and parse whenever input changes
  const validationState = useMemo(() => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      return { isValid: false, error: null, parsed: null };
    }
    try {
      const parsed = JSON.parse(trimmed);
      return { isValid: true, error: null, parsed };
    } catch (err) {
      const parsedError = parseSyntaxError(rawInput, err);
      return { isValid: false, error: parsedError, parsed: null };
    }
  }, [rawInput]);

  const { isValid, error, parsed } = validationState;

  // Format JSON to 2-space indentation in the editor
  const handleFormat = () => {
    if (!rawInput.trim()) {
      showToast('Editor is empty', 'warning');
      return;
    }
    if (isValid && parsed !== null) {
      const formatted = JSON.stringify(parsed, null, 2);
      setRawInput(formatted);
      showToast('JSON formatted successfully', 'success');
    } else {
      showToast('Cannot format: JSON is invalid', 'error');
    }
  };

  // Minify JSON (remove all formatting) in the editor
  const handleMinify = () => {
    if (!rawInput.trim()) {
      showToast('Editor is empty', 'warning');
      return;
    }
    if (isValid && parsed !== null) {
      const minified = JSON.stringify(parsed);
      setRawInput(minified);
      showToast('JSON minified successfully', 'success');
    } else {
      showToast('Cannot minify: JSON is invalid', 'error');
    }
  };

  // Clear editor content
  const handleClear = () => {
    setRawInput('');
    showToast('Editor cleared', 'info');
  };

  // Load selected sample JSON into editor
  const handleLoadSample = (sampleText) => {
    setRawInput(sampleText);
    showToast('Sample JSON loaded', 'info');
  };

  // Download formatted/minified JSON as a file
  const handleDownload = () => {
    if (!isValid || !rawInput.trim()) {
      showToast('Cannot download invalid or empty JSON', 'error');
      return;
    }
    try {
      const blob = new Blob([rawInput], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'data_formatted.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('JSON download initiated', 'success');
    } catch (err) {
      showToast('Download failed', 'error');
    }
  };

  // Copy current JSON input to clipboard
  const handleCopy = () => {
    if (!rawInput.trim()) {
      showToast('Nothing to copy', 'warning');
      return;
    }
    navigator.clipboard.writeText(rawInput)
      .then(() => {
        showToast('JSON copied to clipboard', 'success');
      })
      .catch(() => {
        showToast('Copy failed', 'error');
      });
  };

  // Compute text statistics
  const stats = useMemo(() => {
    const lines = rawInput ? rawInput.split('\n').length : 0;
    const bytes = new Blob([rawInput]).size;
    
    let sizeStr = '0 B';
    if (bytes > 0) {
      const k = 1024;
      const sizes = ['B', 'KB', 'MB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      sizeStr = parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    return { lines, size: sizeStr };
  }, [rawInput]);

  // Compute syntax highlighted HTML for Pretty Preview
  const highlightedPrettyHtml = useMemo(() => {
    if (!isValid || parsed === null) return '';
    const formatted = JSON.stringify(parsed, null, 2);
    return syntaxHighlight(formatted);
  }, [isValid, parsed]);

  // Compute syntax highlighted HTML for Minified Preview
  const highlightedMinifiedHtml = useMemo(() => {
    if (!isValid || parsed === null) return '';
    const minified = JSON.stringify(parsed);
    return syntaxHighlight(minified);
  }, [isValid, parsed]);

  return (
    <div className="app-container">
      {/* Header bar */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">{}</div>
          <span className="logo-text">JSON Workbench</span>
          <span className="logo-badge">Pro</span>
        </div>
        <div className="quick-stats">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className={`stat-dot ${rawInput.trim() ? (isValid ? 'active' : 'error') : ''}`}></span>
            <span>{rawInput.trim() ? (isValid ? 'Valid' : 'Invalid') : 'Idle'}</span>
          </div>
        </div>
      </header>

      {/* Toolbar actions */}
      <ControlBar
        onFormat={handleFormat}
        onMinify={handleMinify}
        onClear={handleClear}
        onLoadSample={handleLoadSample}
        onDownload={handleDownload}
        onCopy={handleCopy}
        isValid={isValid}
        hasInput={!!rawInput.trim()}
      />

      {/* Main double-pane viewport */}
      <main className="workspace-container">
        {/* Left Side: Source Editor */}
        <EditorPanel
          value={rawInput}
          onChange={setRawInput}
          error={error}
          isValid={isValid}
          stats={stats}
        />

        {/* Right Side: Tree / Prettified Preview / Minified Preview */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Visualizer & Output</div>
            <div className="tabs-container">
              <button
                className={`tab-btn ${activeTab === 'tree' ? 'active' : ''}`}
                onClick={() => setActiveTab('tree')}
              >
                Tree Viewer
              </button>
              <button
                className={`tab-btn ${activeTab === 'pretty' ? 'active' : ''}`}
                onClick={() => setActiveTab('pretty')}
                disabled={!isValid}
                title={!isValid ? 'Requires valid JSON' : 'Syntax-colored pretty print'}
              >
                Pretty Print
              </button>
              <button
                className={`tab-btn ${activeTab === 'minified' ? 'active' : ''}`}
                onClick={() => setActiveTab('minified')}
                disabled={!isValid}
                title={!isValid ? 'Requires valid JSON' : 'Syntax-colored minified output'}
              >
                Minified
              </button>
            </div>
          </div>

          <div className="panel-body" style={{ background: 'var(--bg-primary)' }}>
            {/* Conditional Tab Rendering */}
            {!rawInput.trim() ? (
              <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Enter JSON on the left to activate visualizer tabs.
              </div>
            ) : !isValid ? (
              <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', color: 'var(--error-color)', gap: '8px' }}>
                <span style={{ fontSize: '2rem' }}>⚠</span>
                <span style={{ fontWeight: '500' }}>Syntax Error Blocking Visualizer</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textAlign: 'center', maxWidth: '300px' }}>
                  Please fix the syntax error highlighted in the editor to load the visualizer tabs.
                </span>
              </div>
            ) : (
              <>
                {activeTab === 'tree' && <JSONTreeViewer data={parsed} />}
                {activeTab === 'pretty' && (
                  <pre 
                    className="pretty-viewer"
                    dangerouslySetInnerHTML={{ __html: highlightedPrettyHtml }}
                  />
                )}
                {activeTab === 'minified' && (
                  <pre 
                    className="pretty-viewer"
                    style={{ whiteSpace: 'normal', wordBreak: 'break-all' }}
                    dangerouslySetInnerHTML={{ __html: highlightedMinifiedHtml }}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Footer credits bar */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <MainApp />
    </ToastProvider>
  );
}
