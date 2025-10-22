import React, { useState, useEffect } from 'react';
import { IdeasList } from '../ideas/IdeasList.js';
import { AIPanel } from '../ai-panel/AIPanel.js';
import { DigestEditor } from '../blocknote/DigestEditor.js';
import { api } from '../../api/index.js';
import { Board, Idea, Cluster, Overlap, Event } from '../../types/index.js';

interface BoardViewProps {
  boardId: string;
  board: Board;
  onBackToLanding: () => void;
}

export function BoardView({ boardId, board, onBackToLanding }: BoardViewProps) {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [overlaps, setOverlaps] = useState<Overlap[]>([]);
  const [isRunningAI, setIsRunningAI] = useState(false);
  const [lastEventId, setLastEventId] = useState<number | undefined>();
  const [currentVoter] = useState('user-' + Math.random().toString(36).substr(2, 9));

  // Load initial data
  useEffect(() => {
    loadBoardData();
  }, [boardId]);

  // Poll for events every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      pollEvents();
    }, 2000);

    return () => clearInterval(interval);
  }, [boardId, lastEventId]);

  const loadBoardData = async () => {
    try {
      const data = await api.getIdeas(boardId);
      setIdeas(data.ideas);
      setClusters(data.clusters);
      setOverlaps(data.overlaps);
    } catch (error) {
      console.error('Failed to load board data:', error);
    }
  };

  const pollEvents = async () => {
    try {
      const result = await api.getEvents(boardId, lastEventId);
      if (result.events.length > 0) {
        setLastEventId(result.lastId);
        
        // Reload data when we get new events
        await loadBoardData();
      }
    } catch (error) {
      console.error('Failed to poll events:', error);
    }
  };

  const handleAddIdea = async (content: string, tags: string[]) => {
    try {
      await api.createIdea(boardId, content, tags);
      // Data will be refreshed via polling
    } catch (error) {
      console.error('Failed to add idea:', error);
      throw error;
    }
  };

  const handleVote = async (ideaId: string, voter: string) => {
    try {
      await api.voteIdea(ideaId, voter);
      // Data will be refreshed via polling
    } catch (error) {
      console.error('Failed to vote:', error);
      throw error;
    }
  };

  const handleRunAI = async () => {
    setIsRunningAI(true);
    try {
      await api.runAI(boardId);
      // Data will be refreshed via polling
    } catch (error) {
      console.error('Failed to run AI:', error);
    } finally {
      setIsRunningAI(false);
    }
  };

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: '380px 1fr 380px', 
      height: '100vh',
      gap: '0',
      backgroundColor: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      {/* Left Rail - Ideas */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '24px',
        overflow: 'auto',
        borderRight: '1px solid #e2e8f0',
        boxShadow: '2px 0 8px rgba(0,0,0,0.04)'
      }}>
        <IdeasList
          ideas={ideas}
          onAddIdea={handleAddIdea}
          onVote={handleVote}
          currentVoter={currentVoter}
        />
      </div>

      {/* Center - BlockNote Digest */}
      <div style={{ 
        backgroundColor: 'white',
        padding: '32px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
      }}>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            marginBottom: '8px',
            gap: '12px'
          }}>
            <button
              onClick={onBackToLanding}
              style={{
                padding: '6px 12px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontFamily: 'inherit'
              }}
            >
              ← Back to Boards
            </button>
            <h2 style={{ margin: '0' }}>{board.name}</h2>
          </div>
          <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
            AI-generated digest and analysis
          </p>
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <DigestEditor clusters={clusters} ideas={ideas} />
        </div>
      </div>

      {/* Right Rail - AI Panel */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '24px',
        overflow: 'auto',
        borderLeft: '1px solid #e2e8f0',
        boxShadow: '-2px 0 8px rgba(0,0,0,0.04)'
      }}>
        <AIPanel
          clusters={clusters}
          overlaps={overlaps}
          onRunAI={handleRunAI}
          isRunningAI={isRunningAI}
        />
      </div>
    </div>
  );
}
