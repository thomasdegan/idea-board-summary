import React, { useState } from 'react';
import { api } from '../../api/index.js';

interface CreateBoardProps {
  onBoardCreated: (boardId: string) => void;
}

export function CreateBoard({ onBoardCreated }: CreateBoardProps) {
  const [boardName, setBoardName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!boardName.trim() || isCreating) return;

    setIsCreating(true);
    try {
      const board = await api.createBoard(boardName.trim());
      onBoardCreated(board.id);
    } catch (error) {
      console.error('Failed to create board:', error);
      alert('Failed to create board. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      backgroundColor: '#f8f9fa'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '32px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '400px',
        maxWidth: '90vw'
      }}>
        <h1 style={{ 
          textAlign: 'center', 
          marginBottom: '24px',
          color: '#333'
        }}>
          AI-Moderated Brainstorm Board
        </h1>
        
        <p style={{ 
          textAlign: 'center', 
          color: '#666', 
          marginBottom: '24px',
          lineHeight: '1.5'
        }}>
          Create a new brainstorming board to start collaborating with AI-powered analysis.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="boardName" style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              Board Name
            </label>
            <input
              id="boardName"
              type="text"
              value={boardName}
              onChange={(e) => setBoardName(e.target.value)}
              placeholder="Enter board name..."
              disabled={isCreating}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px',
                fontFamily: 'inherit',
                boxSizing: 'border-box'
              }}
            />
          </div>
          
          <button
            type="submit"
            disabled={!boardName.trim() || isCreating}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: isCreating ? '#6c757d' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isCreating ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
              fontFamily: 'inherit'
            }}
          >
            {isCreating ? 'Creating...' : 'Create Board'}
          </button>
        </form>
      </div>
    </div>
  );
}
