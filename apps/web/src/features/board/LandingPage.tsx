import React, { useState, useEffect } from 'react';
import { api } from '../../api/index.js';
import { Board } from '../../types/index.js';
import { BoardCard } from './BoardCard.js';

interface LandingPageProps {
  onBoardSelected: (boardId: string) => void;
  onCreateBoard: () => void;
}

export function LandingPage({ onBoardSelected, onCreateBoard }: LandingPageProps) {
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBoards();
  }, []);

  const loadBoards = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const boardsList = await api.listBoards();
      setBoards(boardsList);
    } catch (err) {
      console.error('Failed to load boards:', err);
      setError('Failed to load boards. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        backgroundColor: '#f8f9fa'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2>Loading boards...</h2>
          <p style={{ color: '#666' }}>Please wait while we load your brainstorming boards.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      padding: '32px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ 
          textAlign: 'center', 
          marginBottom: '48px',
          backgroundColor: 'white',
          padding: '48px 32px',
          borderRadius: '24px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '24px' }}>🧠</div>
          <h1 style={{ 
            margin: '0 0 16px 0',
            color: '#1a202c',
            fontSize: '3rem',
            fontWeight: '700',
            letterSpacing: '-0.025em'
          }}>
            AI-Moderated Brainstorm Board
          </h1>
          <p style={{ 
            margin: '0 0 32px 0',
            color: '#64748b',
            fontSize: '1.25rem',
            lineHeight: '1.6',
            maxWidth: '600px',
            margin: '0 auto 32px auto'
          }}>
            Collaborate with AI-powered analysis to organize and refine your ideas
          </p>
          <button
            onClick={onCreateBoard}
            style={{
              padding: '16px 32px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '16px',
              cursor: 'pointer',
              fontSize: '18px',
              fontWeight: '600',
              fontFamily: 'inherit',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#2563eb';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(59, 130, 246, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#3b82f6';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
            }}
          >
            ✨ Create New Board
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            backgroundColor: '#f8d7da',
            color: '#721c24',
            padding: '12px 16px',
            borderRadius: '4px',
            marginBottom: '24px',
            border: '1px solid #f5c6cb'
          }}>
            {error}
            <button
              onClick={loadBoards}
              style={{
                marginLeft: '12px',
                padding: '4px 8px',
                backgroundColor: 'transparent',
                color: '#721c24',
                border: '1px solid #721c24',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Boards Grid */}
        {boards.length === 0 ? (
          <div style={{
            textAlign: 'center',
            backgroundColor: 'white',
            padding: '64px 48px',
            borderRadius: '24px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '80px', marginBottom: '24px' }}>📋</div>
            <h3 style={{ 
              margin: '0 0 16px 0', 
              color: '#1a202c',
              fontSize: '1.5rem',
              fontWeight: '600'
            }}>
              No boards yet
            </h3>
            <p style={{ 
              margin: '0 0 32px 0', 
              color: '#64748b',
              fontSize: '1.1rem',
              lineHeight: '1.6'
            }}>
              Create your first brainstorming board to get started
            </p>
            <button
              onClick={onCreateBoard}
              style={{
                padding: '16px 32px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '16px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                fontFamily: 'inherit',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#2563eb';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(59, 130, 246, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#3b82f6';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
              }}
            >
              ✨ Create Your First Board
            </button>
          </div>
        ) : (
          <div>
            <h2 style={{ 
              margin: '0 0 32px 0', 
              color: '#1a202c',
              fontSize: '2rem',
              fontWeight: '700',
              letterSpacing: '-0.025em'
            }}>
              Your Boards ({boards.length})
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
              gap: '24px'
            }}>
              {boards.map((board) => (
                <BoardCard
                  key={board.id}
                  board={board}
                  onBoardSelected={onBoardSelected}
                  onBoardUpdated={loadBoards}
                  onBoardDeleted={loadBoards}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
