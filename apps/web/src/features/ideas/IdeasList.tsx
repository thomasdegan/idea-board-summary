import React, { useState } from 'react';
import { Idea } from '../../types/index.js';

interface IdeasListProps {
  ideas: Idea[];
  onAddIdea: (content: string, tags: string[]) => void;
  onVote: (ideaId: string, voter: string) => void;
  currentVoter: string;
}

export function IdeasList({ ideas, onAddIdea, onVote, currentVoter }: IdeasListProps) {
  const [newIdeaContent, setNewIdeaContent] = useState('');
  const [newIdeaTags, setNewIdeaTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdeaContent.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const tags = newIdeaTags.split(',').map(tag => tag.trim()).filter(Boolean);
      await onAddIdea(newIdeaContent.trim(), tags);
      setNewIdeaContent('');
      setNewIdeaTags('');
    } catch (error) {
      console.error('Failed to add idea:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVote = async (ideaId: string) => {
    try {
      await onVote(ideaId, currentVoter);
      // Visual feedback - could add a temporary "Voted!" message here
    } catch (error) {
      console.error('Failed to vote:', error);
      alert('Failed to vote. Please try again.');
    }
  };

  return (
    <div className="ideas-list">
      <h3 style={{ 
        margin: '0 0 24px 0',
        fontSize: '20px',
        fontWeight: '600',
        color: '#1a202c',
        letterSpacing: '-0.025em'
      }}>Ideas</h3>
      
      {/* Add new idea form */}
      <form onSubmit={handleSubmit} className="add-idea-form" style={{ marginBottom: '32px' }}>
        <textarea
          value={newIdeaContent}
          onChange={(e) => setNewIdeaContent(e.target.value)}
          placeholder="What's your idea?"
          rows={3}
          disabled={isSubmitting}
          style={{
            width: '100%',
            padding: '16px',
            border: '2px solid #e2e8f0',
            borderRadius: '12px',
            resize: 'vertical',
            fontFamily: 'inherit',
            fontSize: '15px',
            transition: 'all 0.2s ease',
            backgroundColor: '#f8fafc',
            boxSizing: 'border-box'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#3b82f6';
            e.target.style.backgroundColor = 'white';
            e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e2e8f0';
            e.target.style.backgroundColor = '#f8fafc';
            e.target.style.boxShadow = 'none';
          }}
        />
        <input
          type="text"
          value={newIdeaTags}
          onChange={(e) => setNewIdeaTags(e.target.value)}
          placeholder="Tags (comma-separated)"
          disabled={isSubmitting}
          style={{
            width: '100%',
            padding: '12px 16px',
            border: '2px solid #e2e8f0',
            borderRadius: '8px',
            marginTop: '12px',
            fontFamily: 'inherit',
            fontSize: '14px',
            transition: 'all 0.2s ease',
            backgroundColor: '#f8fafc',
            boxSizing: 'border-box'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#3b82f6';
            e.target.style.backgroundColor = 'white';
            e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e2e8f0';
            e.target.style.backgroundColor = '#f8fafc';
            e.target.style.boxShadow = 'none';
          }}
        />
        <button
          type="submit"
          disabled={!newIdeaContent.trim() || isSubmitting}
          style={{
            width: '100%',
            padding: '14px 20px',
            marginTop: '16px',
            backgroundColor: isSubmitting ? '#94a3b8' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            fontSize: '15px',
            fontWeight: '600',
            fontFamily: 'inherit',
            transition: 'all 0.2s ease',
            boxShadow: isSubmitting ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.3)'
          }}
          onMouseEnter={(e) => {
            if (!isSubmitting) {
              e.currentTarget.style.backgroundColor = '#2563eb';
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(59, 130, 246, 0.4)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isSubmitting) {
              e.currentTarget.style.backgroundColor = '#3b82f6';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
            }
          }}
        >
          {isSubmitting ? 'Adding...' : 'Add Idea'}
        </button>
      </form>

      {/* Ideas list */}
      <div className="ideas-container" style={{ marginTop: '16px' }}>
        {ideas.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>No ideas yet. Add one above!</p>
        ) : (
          ideas.map((idea) => (
            <div
              key={idea.id}
              className="idea-item"
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '20px',
                marginBottom: '16px',
                backgroundColor: 'white',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                transition: 'all 0.2s ease',
                borderLeft: '4px solid #3b82f6'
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
              <div className="idea-content" style={{ 
                marginBottom: '16px',
                fontSize: '16px',
                lineHeight: '1.6',
                color: '#1a202c',
                fontWeight: '500'
              }}>
                {idea.content}
              </div>
              
              {idea.tags.length > 0 && (
                <div className="idea-tags" style={{ marginBottom: '16px' }}>
                  {idea.tags.map((tag, index) => (
                    <span
                      key={index}
                      style={{
                        display: 'inline-block',
                        backgroundColor: '#dbeafe',
                        color: '#1e40af',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '500',
                        marginRight: '8px',
                        marginBottom: '8px',
                        border: '1px solid #bfdbfe'
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="idea-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button
                  onClick={() => handleVote(idea.id)}
                  style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '6px 12px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#218838';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#28a745';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                  }}
                  title="Click to vote for this idea"
                >
                  👍 {idea.votes || 0}
                </button>
                
                {(idea.novelty !== null || idea.feasibility !== null) && (
                  <div className="ai-scores" style={{ 
                    fontSize: '12px', 
                    color: '#64748b',
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'center'
                  }}>
                    {idea.novelty !== null && idea.novelty !== undefined && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 8px',
                        backgroundColor: '#f0f9ff',
                        borderRadius: '6px',
                        border: '1px solid #bae6fd'
                      }}>
                        <span style={{ fontWeight: '500' }}>💡</span>
                        <span>Novelty: {(idea.novelty * 100).toFixed(0)}%</span>
                      </div>
                    )}
                    {idea.feasibility !== null && idea.feasibility !== undefined && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 8px',
                        backgroundColor: '#f0fdf4',
                        borderRadius: '6px',
                        border: '1px solid #bbf7d0'
                      }}>
                        <span style={{ fontWeight: '500' }}>⚡</span>
                        <span>Feasibility: {(idea.feasibility * 100).toFixed(0)}%</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
