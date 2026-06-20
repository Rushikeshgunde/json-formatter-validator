import React, { useState, useEffect } from 'react';
import { useToast } from './Toast';

// Utility to recursively find all object/array paths in JSON
const getAllPaths = (val, prefix = 'root', paths = []) => {
  if (typeof val === 'object' && val !== null) {
    paths.push(prefix);
    if (Array.isArray(val)) {
      val.forEach((item, idx) => {
        getAllPaths(item, `${prefix}[${idx}]`, paths);
      });
    } else {
      Object.keys(val).forEach((key) => {
        // Handle keys with spaces or special characters
        const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? `.${key}` : `["${key}"]`;
        getAllPaths(val[key], `${prefix}${safeKey}`, paths);
      });
    }
  }
  return paths;
};

// Sub-component for individual nodes in the tree
const TreeNode = ({ name, value, path, expandedPaths, onToggle, onCopyPath }) => {
  const isObject = typeof value === 'object' && value !== null;
  const isArray = Array.isArray(value);
  const isExpanded = expandedPaths.has(path);

  const toggleExpand = (e) => {
    e.stopPropagation();
    onToggle(path);
  };

  const handleKeyClick = (e) => {
    e.stopPropagation();
    // Strip the initial 'root.' or 'root' prefix for clean developer use
    let cleanPath = path;
    if (path.startsWith('root.')) {
      cleanPath = path.substring(5);
    } else if (path === 'root') {
      cleanPath = '';
    }
    onCopyPath(cleanPath || 'root');
  };

  // Render Primitive values
  if (!isObject) {
    let valueClass = 'tree-value ';
    let renderedValue = '';

    if (typeof value === 'string') {
      valueClass += 'string';
      renderedValue = `"${value}"`;
    } else if (typeof value === 'number') {
      valueClass += 'number';
      renderedValue = value.toString();
    } else if (typeof value === 'boolean') {
      valueClass += 'boolean';
      renderedValue = value ? 'true' : 'false';
    } else if (value === null) {
      valueClass += 'null';
      renderedValue = 'null';
    }

    return (
      <div className="tree-node">
        {name !== null && (
          <span className="tree-key" onClick={handleKeyClick} title="Click to copy JSON path">
            {name}
          </span>
        )}
        {name !== null && <span className="tree-separator">:</span>}
        <span className={valueClass}>{renderedValue}</span>
      </div>
    );
  }

  // Render Object / Array containers
  const childKeys = isArray ? Array.from({ length: value.length }, (_, i) => i) : Object.keys(value);
  const hasChildren = childKeys.length > 0;
  const opener = isArray ? '[' : '{';
  const closer = isArray ? ']' : '}';

  return (
    <div className="tree-node">
      {hasChildren && (
        <span 
          className={`tree-node-expander ${isExpanded ? 'expanded' : ''}`} 
          onClick={toggleExpand}
        >
          ▶
        </span>
      )}
      
      {name !== null && (
        <span className="tree-key" onClick={handleKeyClick} title="Click to copy JSON path">
          {name}
        </span>
      )}
      {name !== null && <span className="tree-separator">:</span>}
      
      <span className="tree-meta" onClick={toggleExpand} style={{ cursor: 'pointer' }}>
        {opener}
        {!isExpanded && hasChildren && (
          <span className="tree-empty" style={{ margin: '0 4px' }}>
            {isArray ? `${value.length} items` : `${childKeys.length} keys`}
          </span>
        )}
        {!isExpanded && !hasChildren && <span className="tree-empty" style={{ margin: '0 4px' }}>empty</span>}
        {!isExpanded && closer}
      </span>

      {isExpanded && hasChildren && (
        <div style={{ borderLeft: '1px dashed var(--border-color)', marginLeft: '6px' }}>
          {childKeys.map((key) => {
            const childVal = value[key];
            const childPath = isArray 
              ? `${path}[${key}]` 
              : `${path}${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? `.${key}` : `["${key}"]`}`;
            
            return (
              <TreeNode
                key={key}
                name={isArray ? null : key}
                value={childVal}
                path={childPath}
                expandedPaths={expandedPaths}
                onToggle={onToggle}
                onCopyPath={onCopyPath}
              />
            );
          })}
        </div>
      )}

      {isExpanded && <div className="tree-meta" style={{ marginLeft: name !== null ? '0px' : '-12px' }}>{closer}</div>}
    </div>
  );
};

export const JSONTreeViewer = ({ data }) => {
  const { showToast } = useToast();
  const [expandedPaths, setExpandedPaths] = useState(new Set());

  // Automatically compute and decide initial expansion
  useEffect(() => {
    if (data) {
      const allPaths = getAllPaths(data);
      if (allPaths.length < 150) {
        // Expand everything if it's a reasonably small JSON file
        setExpandedPaths(new Set(allPaths));
      } else {
        // Otherwise, only expand the root level
        setExpandedPaths(new Set(['root']));
      }
    }
  }, [data]);

  const handleToggle = (path) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    const allPaths = getAllPaths(data);
    setExpandedPaths(new Set(allPaths));
    showToast('Expanded all tree nodes', 'info');
  };

  const handleCollapseAll = () => {
    setExpandedPaths(new Set(['root']));
    showToast('Collapsed all tree nodes', 'info');
  };

  const handleCopyPath = (path) => {
    navigator.clipboard.writeText(path).then(() => {
      showToast(`Copied path: ${path}`, 'success');
    }).catch(() => {
      showToast('Failed to copy path', 'error');
    });
  };

  if (!data) {
    return (
      <div className="json-tree-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        No valid JSON data to visualize.
      </div>
    );
  }

  return (
    <div className="panel" style={{ height: '100%' }}>
      <div className="panel-header" style={{ padding: '8px 16px', minHeight: '40px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={handleExpandAll} style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
            Expand All
          </button>
          <button className="btn" onClick={handleCollapseAll} style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
            Collapse All
          </button>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Click key names to copy JSON path
        </span>
      </div>
      
      <div className="panel-body">
        <div className="json-tree-container">
          <TreeNode
            name="root"
            value={data}
            path="root"
            expandedPaths={expandedPaths}
            onToggle={handleToggle}
            onCopyPath={handleCopyPath}
          />
        </div>
      </div>
    </div>
  );
};
