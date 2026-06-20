import React from 'react';

const SAMPLES = {
  empty: '',
  simple: `{
  "name": "Rushikesh Gunde",
  "role": "Fullstack Developer",
  "active": true,
  "experience_years": 3,
  "skills": ["React", "Vite", "Node.js", "Vanilla CSS"]
}`,
  nested: `{
  "id": "session-101",
  "title": "Advanced JSON Workbench",
  "owner": {
    "name": "Rushikesh Gunde",
    "contact": {
      "email": "rushikeshgunde.dev09@gmail.com",
      "github": "rushikeshgunde"
    }
  },
  "configurations": {
    "theme": "Developer Dark",
    "editor": {
      "fontFamily": "Fira Code",
      "fontSize": 14,
      "lineNumbers": true,
      "tabSize": 2
    },
    "features": {
      "realtimeValidation": true,
      "expandAllByDefault": false
    }
  },
  "metrics": {
    "performance": 99.8,
    "responsive": true,
    "lastUpdate": null
  },
  "tags": ["productivity", "utility", "developer-tools"]
}`,
  invalid: `{
  "error": "Syntax Error Demo",
  "message": "Notice there is a trailing comma below, which violates strict JSON standard.",
  "items": [
    "item 1",
    "item 2",
  ]
}`
};

export const ControlBar = ({
  onFormat,
  onMinify,
  onClear,
  onLoadSample,
  onDownload,
  onCopy,
  isValid,
  hasInput
}) => {
  const handleSampleChange = (e) => {
    const value = e.target.value;
    if (value && SAMPLES[value] !== undefined) {
      onLoadSample(SAMPLES[value]);
    }
    // Reset selection so user can choose again
    e.target.value = '';
  };

  return (
    <div className="control-bar">
      <div className="control-group">
        <select 
          className="select-dropdown" 
          onChange={handleSampleChange}
          defaultValue=""
        >
          <option value="" disabled>Load Sample JSON...</option>
          <option value="simple">Simple JSON Object</option>
          <option value="nested">Complex Nested JSON</option>
          <option value="invalid">Invalid JSON (Error Demo)</option>
        </select>
        
        <button 
          className="btn" 
          onClick={onClear}
          disabled={!hasInput}
          title="Clear Editor"
        >
          Clear
        </button>
      </div>

      <div className="control-group">
        <button 
          className="btn btn-primary" 
          onClick={onFormat}
          disabled={!hasInput}
          title="Prettify JSON with 2 spaces"
        >
          Format JSON
        </button>
        
        <button 
          className="btn" 
          onClick={onMinify}
          disabled={!hasInput}
          title="Compress JSON into a single line"
        >
          Minify JSON
        </button>

        <button 
          className="btn" 
          onClick={onCopy}
          disabled={!hasInput || !isValid}
          title="Copy to clipboard"
        >
          Copy
        </button>
        
        <button 
          className="btn btn-success" 
          onClick={onDownload}
          disabled={!hasInput || !isValid}
          title="Download as .json file"
        >
          Download
        </button>
      </div>
    </div>
  );
};
