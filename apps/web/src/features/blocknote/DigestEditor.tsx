import React from 'react';
import { Cluster, Idea } from '../../types/index.js';

interface DigestEditorProps {
  clusters: Cluster[];
  ideas: Idea[];
}

export function DigestEditor({ clusters, ideas }: DigestEditorProps) {
  // Generate digest content from clusters and ideas
  const generateDigest = () => {
    if (clusters.length === 0) {
      return (
        <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
          <h3>No clusters available yet</h3>
          <p>Run AI analysis to generate a digest!</p>
        </div>
      );
    }

    return (
      <div style={{ padding: '20px' }}>
        {clusters.map((cluster, index) => {
          const clusterIdeas = ideas.filter(idea => idea.cluster_id === cluster.id);
          const topIdeas = clusterIdeas
            .sort((a, b) => (b.votes || 0) - (a.votes || 0))
            .slice(0, 3);

          return (
            <div key={cluster.id || index} style={{ marginBottom: '20px' }}>
              <h2 style={{ 
                margin: '0 0 10px 0', 
                fontSize: '1.5em', 
                color: '#333',
                borderBottom: '2px solid #e0e0e0',
                paddingBottom: '5px'
              }}>
                {cluster.title || 'Untitled Cluster'}
              </h2>
              
              {cluster.summary && (
                <p style={{ 
                  margin: '0 0 10px 0', 
                  color: '#555',
                  lineHeight: '1.5'
                }}>
                  {cluster.summary}
                </p>
              )}
              
              {topIdeas.length > 0 && (
                <div>
                  <h4 style={{ margin: '10px 0 5px 0', color: '#666' }}>Top Ideas:</h4>
                  <ul style={{ margin: '0', paddingLeft: '20px' }}>
                    {topIdeas.map((idea, ideaIndex) => (
                      <li key={idea.id || ideaIndex} style={{ marginBottom: '5px' }}>
                        {idea.content}
                        {idea.votes && idea.votes > 0 && (
                          <span style={{ color: '#007bff', marginLeft: '10px' }}>
                            ({idea.votes} votes)
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="digest-editor" style={{ height: '100%' }}>
      <div style={{ 
        border: '1px solid #ddd', 
        borderRadius: '4px', 
        height: '100%',
        overflow: 'auto',
        backgroundColor: '#fafafa'
      }}>
        {generateDigest()}
      </div>
    </div>
  );
}
