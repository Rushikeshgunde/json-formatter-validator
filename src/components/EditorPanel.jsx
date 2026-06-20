import React, { useRef, useEffect, useState } from 'react';

export const EditorPanel = ({
  value,
  onChange,
  error,
  isValid,
  stats
}) => {
  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Sync scroll between textarea and line numbers column
  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // Generate line numbers based on text content
  const lines = value.split('\n');
  const lineNumbers = Array.from({ length: Math.max(lines.length, 1) }, (_, i) => i + 1);

  // Support Tab key in textarea
  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newValue = value.substring(0, start) + "  " + value.substring(end);
      
      onChange(newValue);
      
      // Reset cursor position after React re-renders
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  // Handle Drag & Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onChange(event.target.result);
      };
      reader.readAsText(file);
    }
  };

  // Auto-resize line-number column offset sync on window resize / value change
  useEffect(() => {
    handleScroll();
  }, [value]);

  return (
    <div 
      className="panel"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="panel-header">
        <div className="panel-title">
          <span className="stat-dot active"></span>
          JSON Source Editor
        </div>
        <div className="quick-stats">
          <span>Lines: {stats.lines}</span>
          <span>Size: {stats.size}</span>
        </div>
      </div>

      {/* Validation Status Banner */}
      {value.trim() && (
        <div className={`alert-banner ${isValid ? 'success' : 'error'}`}>
          <span className="alert-icon">{isValid ? '✓' : '⚠'}</span>
          <div className="alert-content">
            <div className="alert-title">{isValid ? 'JSON is Valid' : 'Invalid JSON'}</div>
            {!isValid && error && (
              <div style={{ marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                {error.message}
                {error.line !== undefined && (
                  <span style={{ marginLeft: '10px', color: 'var(--text-muted)' }}>
                    [Line {error.line}, Col {error.column}]
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Drag & Drop Visual Overlay */}
      {isDragOver && (
        <div className="drop-overlay">
          <div className="drop-message">
            <span style={{ fontSize: '2rem' }}>📥</span>
            <span>Drop your JSON file here</span>
          </div>
        </div>
      )}

      {/* Main Editing Area */}
      <div className="panel-body" style={{ flexDirection: 'row', overflow: 'hidden' }}>
        <div ref={lineNumbersRef} className="line-numbers">
          {lineNumbers.map((num) => (
            <div 
              key={num} 
              style={{
                color: error && error.line === num ? 'var(--error-color)' : 'inherit',
                fontWeight: error && error.line === num ? 'bold' : 'normal',
                backgroundColor: error && error.line === num ? 'rgba(239, 68, 68, 0.1)' : 'transparent',
                borderRadius: '2px',
                paddingRight: '4px'
              }}
            >
              {num}
            </div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          className="editor-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          placeholder="Paste or type raw JSON here..."
          spellCheck="false"
          style={{
            backgroundColor: error ? 'rgba(239, 68, 68, 0.01)' : 'transparent'
          }}
        />
      </div>
    </div>
  );
};
