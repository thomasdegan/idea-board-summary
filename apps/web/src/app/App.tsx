import React, { useState, useEffect } from 'react';
import { LandingPage } from '../features/board/LandingPage.js';
import { CreateBoard } from '../features/board/CreateBoard.js';
import { BoardView } from '../features/board/BoardView.js';
import { api } from '../api/index.js';
import { Board } from '../types/index.js';

export default function App() {
  const [currentBoard, setCurrentBoard] = useState<Board | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateBoard, setShowCreateBoard] = useState(false);

  // Check for board ID in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const boardId = urlParams.get('board');
    
    if (boardId) {
      loadBoard(boardId);
    }
  }, []);

  const loadBoard = async (boardId: string) => {
    setIsLoading(true);
    try {
      const board = await api.getBoard(boardId);
      setCurrentBoard(board);
    } catch (error) {
      console.error('Failed to load board:', error);
      // If board doesn't exist, clear the URL and show create form
      window.history.replaceState({}, '', window.location.pathname);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBoardCreated = (boardId: string) => {
    // Update URL with board ID
    const url = new URL(window.location.href);
    url.searchParams.set('board', boardId);
    window.history.pushState({}, '', url.toString());
    
    // Load the board
    loadBoard(boardId);
    setShowCreateBoard(false);
  };

  const handleBackToLanding = () => {
    setCurrentBoard(null);
    setShowCreateBoard(false);
    // Clear URL parameters
    window.history.replaceState({}, '', window.location.pathname);
  };

  const handleCreateBoard = () => {
    setShowCreateBoard(true);
  };

  const handleBoardSelected = (boardId: string) => {
    // Update URL with board ID
    const url = new URL(window.location.href);
    url.searchParams.set('board', boardId);
    window.history.pushState({}, '', url.toString());
    
    // Load the board
    loadBoard(boardId);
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
          <h2>Loading board...</h2>
          <p style={{ color: '#666' }}>Please wait while we load your brainstorming board.</p>
        </div>
      </div>
    );
  }

  if (currentBoard) {
    return <BoardView boardId={currentBoard.id} board={currentBoard} onBackToLanding={handleBackToLanding} />;
  }

  if (showCreateBoard) {
    return <CreateBoard onBoardCreated={handleBoardCreated} />;
  }

  return <LandingPage onBoardSelected={handleBoardSelected} onCreateBoard={handleCreateBoard} />;
}