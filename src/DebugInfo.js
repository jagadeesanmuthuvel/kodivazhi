// src/DebugInfo.js
import React from 'react';

const DebugInfo = ({ appState }) => {
  return (
    <div className="debug-panel" style={{ 
      position: 'fixed', 
      bottom: '10px', 
      right: '10px',
      backgroundColor: 'rgba(0,0,0,0.7)',
      color: 'white',
      padding: '10px',
      borderRadius: '5px',
      maxWidth: '300px',
      zIndex: 9999
    }}>
      <h4>Debug Info</h4>
      <div>
        <strong>BASE_URL:</strong> {process.env.PUBLIC_URL || 'Not set'}
      </div>
      <div>
        <strong>Member Count:</strong> {appState?.length || 0}
      </div>
      <div>
        <strong>Path:</strong> {window.location.pathname}
      </div>
      <div style={{ fontSize: '10px', maxHeight: '150px', overflow: 'auto' }}>
        <pre>{JSON.stringify(appState, null, 2)}</pre>
      </div>
    </div>
  );
};

export default DebugInfo;
