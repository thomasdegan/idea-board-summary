import React, { useState } from 'react';
import { Cluster, Overlap } from '../../types/index.js';

interface AIPanelProps {
  clusters: Cluster[];
  overlaps: Overlap[];
  onRunAI: () => Promise<void>;
  isRunningAI: boolean;
}

export function AIPanel({ clusters, overlaps, onRunAI, isRunningAI }: AIPanelProps) {
  const [activeTab, setActiveTab] = useState<'clusters' | 'overlaps'>('clusters');

  return (
    <div className="ai-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ 
        margin: '0 0 24px 0',
        fontSize: '20px',
        fontWeight: '600',
        color: '#1a202c',
        letterSpacing: '-0.025em'
      }}>AI Analysis</h3>
      
      {/* Run AI Button */}
      <button
        onClick={onRunAI}
        disabled={isRunningAI}
        style={{
          width: '100%',
          padding: '16px 20px',
          backgroundColor: isRunningAI ? '#94a3b8' : '#8b5cf6',
          color: 'white',
          border: 'none',
          borderRadius: '12px',
          cursor: isRunningAI ? 'not-allowed' : 'pointer',
          marginBottom: '24px',
          fontSize: '15px',
          fontWeight: '600',
          fontFamily: 'inherit',
          transition: 'all 0.2s ease',
          boxShadow: isRunningAI ? 'none' : '0 4px 12px rgba(139, 92, 246, 0.3)'
        }}
        onMouseEnter={(e) => {
          if (!isRunningAI) {
            e.currentTarget.style.backgroundColor = '#7c3aed';
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(139, 92, 246, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isRunningAI) {
            e.currentTarget.style.backgroundColor = '#8b5cf6';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.3)';
          }
        }}
      >
        {isRunningAI ? '🤖 Running AI...' : '🚀 Run AI Analysis'}
      </button>

      {/* Tab Navigation */}
      <div className="tab-nav" style={{ 
        display: 'flex', 
        marginBottom: '24px',
        backgroundColor: '#f1f5f9',
        borderRadius: '12px',
        padding: '4px',
        border: '1px solid #e2e8f0'
      }}>
        <button
          onClick={() => setActiveTab('clusters')}
          style={{
            flex: 1,
            padding: '12px 16px',
            backgroundColor: activeTab === 'clusters' ? 'white' : 'transparent',
            color: activeTab === 'clusters' ? '#1e40af' : '#64748b',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s ease',
            boxShadow: activeTab === 'clusters' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
          }}
        >
          🎯 Clusters ({clusters.length})
        </button>
        <button
          onClick={() => setActiveTab('overlaps')}
          style={{
            flex: 1,
            padding: '12px 16px',
            backgroundColor: activeTab === 'overlaps' ? 'white' : 'transparent',
            color: activeTab === 'overlaps' ? '#1e40af' : '#64748b',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s ease',
            boxShadow: activeTab === 'overlaps' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
          }}
        >
          🔗 Overlaps ({overlaps.length})
        </button>
      </div>

      {/* Content */}
      <div className="ai-content" style={{ flex: 1, overflow: 'auto' }}>
        {activeTab === 'clusters' ? (
          <div className="clusters-list">
            {clusters.length === 0 ? (
              <div style={{ 
                textAlign: 'center', 
                padding: '40px 20px',
                color: '#64748b',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                border: '2px dashed #cbd5e1'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎯</div>
                <p style={{ margin: '0', fontSize: '14px', fontWeight: '500' }}>
                  No clusters yet. Run AI analysis to see clusters!
                </p>
              </div>
            ) : (
              clusters.map((cluster) => (
                <div
                  key={cluster.id}
                  className="cluster-item"
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    padding: '20px',
                    marginBottom: '16px',
                    backgroundColor: 'white',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    transition: 'all 0.2s ease',
                    borderLeft: '4px solid #8b5cf6'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                  }}
                >
                  <h4 style={{ 
                    margin: '0 0 12px 0', 
                    fontSize: '16px', 
                    fontWeight: '600',
                    color: '#1a202c'
                  }}>
                    {cluster.title || 'Untitled Cluster'}
                  </h4>
                  {cluster.summary && (
                    <p style={{ 
                      margin: '0', 
                      fontSize: '14px', 
                      color: '#64748b', 
                      lineHeight: '1.6' 
                    }}>
                      {cluster.summary}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="overlaps-list">
            {overlaps.length === 0 ? (
              <div style={{ 
                textAlign: 'center', 
                padding: '40px 20px',
                color: '#64748b',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                border: '2px dashed #cbd5e1'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔗</div>
                <p style={{ margin: '0', fontSize: '14px', fontWeight: '500' }}>
                  No overlaps detected yet. Run AI analysis to see overlaps!
                </p>
              </div>
            ) : (
              overlaps.map((overlap) => (
                <div
                  key={overlap.id}
                  className="overlap-item"
                  style={{
                    border: '1px solid #fbbf24',
                    borderRadius: '16px',
                    padding: '20px',
                    marginBottom: '16px',
                    backgroundColor: '#fffbeb',
                    boxShadow: '0 2px 8px rgba(251, 191, 36, 0.1)',
                    transition: 'all 0.2s ease',
                    borderLeft: '4px solid #f59e0b'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(251, 191, 36, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(251, 191, 36, 0.1)';
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: '12px' 
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 12px',
                      backgroundColor: '#fef3c7',
                      borderRadius: '20px',
                      border: '1px solid #fbbf24'
                    }}>
                      <span style={{ fontSize: '14px' }}>🔗</span>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: '#92400e' }}>
                        Overlap: {(overlap.score * 100).toFixed(0)}%
                      </span>
                    </div>
                    <span style={{ 
                      fontSize: '11px', 
                      color: '#92400e',
                      backgroundColor: '#fef3c7',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontFamily: 'monospace'
                    }}>
                      {overlap.idea_a.slice(0, 8)}... ↔ {overlap.idea_b.slice(0, 8)}...
                    </span>
                  </div>
                  <p style={{ 
                    margin: '0', 
                    fontSize: '14px', 
                    color: '#92400e', 
                    lineHeight: '1.6',
                    fontWeight: '500'
                  }}>
                    {overlap.rationale}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
