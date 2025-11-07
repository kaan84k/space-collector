import React, { useState, useEffect, useRef } from 'react';
import { Rocket, Trophy } from 'lucide-react';
import './storage.js'; // ensure storage shim is applied

const SpaceGame = () => {
  const [gameState, setGameState] = useState('registration'); // registration, playing, gameOver
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [playerPos, setPlayerPos] = useState(50);
  const [objects, setObjects] = useState([]);
  const [customerData, setCustomerData] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [products, setProducts] = useState([
    { id: 1, name: 'Product A', color: 'bg-blue-500', points: 10, icon: '🎯', image: '' },
    { id: 2, name: 'Product B', color: 'bg-green-500', points: 15, icon: '⭐', image: '' },
    { id: 3, name: 'Product C', color: 'bg-purple-500', points: 20, icon: '💎', image: '' },
  ]);
  const [touchStart, setTouchStart] = useState(null);
  const gameLoopRef = useRef(null);
  const objectIdRef = useRef(0);
  const gameAreaRef = useRef(null);

  const obstacles = [
    { name: 'Asteroid', color: 'bg-gray-600', damage: 1, icon: '☄️' },
    { name: 'Space Debris', color: 'bg-red-600', damage: 1, icon: '💥' },
  ];

  // Load products from API (simulated with storage)
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const result = await window.storage.get('game-products');
      if (result) {
        const loadedProducts = JSON.parse(result.value);
        setProducts(loadedProducts);
      }
    } catch (error) {
      console.log('No products found, using defaults');
    }
  };

  // Touch controls for tablets
  const handleTouchStart = (e) => {
    if (gameState !== 'playing') return;
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e) => {
    if (gameState !== 'playing' || !touchStart) return;

    const touchCurrent = e.touches[0].clientX;
    const diff = touchCurrent - touchStart;

    setPlayerPos(prev => {
      const newPos = prev + (diff / 10);
      return Math.max(10, Math.min(90, newPos));
    });

    setTouchStart(touchCurrent);
  };

  const handleTouchEnd = () => {
    setTouchStart(null);
  };

  // Mouse controls for desktop
  const handleMouseMove = (e) => {
    if (gameState !== 'playing' || !gameAreaRef.current) return;

    const rect = gameAreaRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setPlayerPos(Math.max(10, Math.min(90, x)));
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameState !== 'playing') return;

      if (e.key === 'ArrowLeft') {
        setPlayerPos(prev => Math.max(10, prev - 5));
      } else if (e.key === 'ArrowRight') {
        setPlayerPos(prev => Math.min(90, prev + 5));
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState]);

  // Main game loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    gameLoopRef.current = setInterval(() => {
      // Spawn new objects
      if (Math.random() < 0.3) {
        const isProduct = Math.random() < 0.7;
        const item = isProduct
          ? products[Math.floor(Math.random() * products.length)]
          : obstacles[Math.floor(Math.random() * obstacles.length)];

        setObjects(prev => [...prev, {
          // spread item first so its properties don't overwrite our generated id
          ...item,
          id: objectIdRef.current++,
          x: Math.random() * 80 + 10,
          y: -5,
          type: isProduct ? 'product' : 'obstacle',
        }]);
      }

      // Move objects and check collisions
      setObjects(prev => {
        const newObjects = prev
          .map(obj => ({ ...obj, y: obj.y + 2 }))
          .filter(obj => {
            if (obj.y > 100) return false;

            if (obj.y > 80 && obj.y < 95 && Math.abs(obj.x - playerPos) < 8) {
              if (obj.type === 'product') {
                setScore(s => s + obj.points);
              } else {
                setLives(l => {
                  const newLives = l - obj.damage;
                  if (newLives <= 0) {
                    setGameState('gameOver');
                  }
                  return newLives;
                });
              }
              return false;
            }
            return true;
          });
        return newObjects;
      });
    }, 50);

    return () => clearInterval(gameLoopRef.current);
  }, [gameState, playerPos, products]);

  const handleInputChange = (e) => {
    setCustomerData({
      ...customerData,
      [e.target.name]: e.target.value
    });
  };

  const startGame = async () => {
    if (!customerData.name || !customerData.email || !customerData.phone) {
      alert('Please fill in all fields');
      return;
    }

    setGameState('playing');
    setScore(0);
    setLives(3);
    setPlayerPos(50);
    setObjects([]);
    objectIdRef.current = 0;
  };

  const saveGameResult = async () => {
    const gameResult = {
      ...customerData,
      score: score,
      timestamp: new Date().toISOString(),
      location: 'Location-' + (Math.floor(Math.random() * 10) + 1)
    };

    try {
      // Get existing results
      let results = [];
      try {
        const existing = await window.storage.get('game-results', true);
        if (existing) {
          results = JSON.parse(existing.value);
        }
      } catch (e) {
        // No existing results
      }

      // Add new result
      results.push(gameResult);

      // Save back (shared = true so admin can see) – in shim this is localStorage
      await window.storage.set('game-results', JSON.stringify(results), true);

      console.log('Game result saved successfully');
    } catch (error) {
      console.error('Error saving game result:', error);
    }
  };

  const handleGameOver = () => {
    saveGameResult();
  };

  useEffect(() => {
    if (gameState === 'gameOver') {
      handleGameOver();
    }
  }, [gameState]);

  const playAgain = () => {
    setGameState('registration');
    setScore(0);
    setLives(3);
    setObjects([]);
    setCustomerData({ name: '', email: '', phone: '' });
  };

  return (
    <div
      ref={gameAreaRef}
      className="w-full h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black overflow-hidden relative select-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseMove={handleMouseMove}
    >
      {/* Stars background */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-white rounded-full animate-pulse"
            style={{
              width: Math.random() * 3 + 1 + 'px',
              height: Math.random() * 3 + 1 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animationDelay: Math.random() * 2 + 's',
              animationDuration: Math.random() * 3 + 2 + 's'
            }}
          />
        ))}
      </div>

      {/* Registration Screen */}
      {gameState === 'registration' && (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-black bg-opacity-50 p-4">
          <div className="bg-gray-900 p-8 rounded-2xl max-w-md w-full border-4 border-purple-500">
            <Rocket className="w-20 h-20 mx-auto mb-4 text-purple-400" />
            <h1 className="text-4xl font-bold text-white mb-2 text-center">Space Collector</h1>
            <p className="text-gray-300 mb-6 text-center">Enter your details to play!</p>

            <div className="space-y-4 mb-6">
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={customerData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-gray-800 text-white border-2 border-gray-700 focus:border-purple-500 outline-none text-lg"
              />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={customerData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-gray-800 text-white border-2 border-gray-700 focus:border-purple-500 outline-none text-lg"
              />
              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={customerData.phone}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-gray-800 text-white border-2 border-gray-700 focus:border-purple-500 outline-none text-lg"
              />
            </div>

            <div className="text-left mb-6 space-y-2 text-sm text-gray-300 bg-gray-800 p-4 rounded-lg">
              <p className="font-bold text-white mb-2">How to Play:</p>
              <p>🎯 Collect products to earn points</p>
              <p>☄️ Avoid asteroids and debris</p>
              <p>❤️ You have 3 lives</p>
              <p className="mt-2">👆 Move by touch/mouse/keyboard</p>
            </div>

            <button
              onClick={startGame}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg text-xl font-bold transition-all transform hover:scale-105 active:scale-95"
            >
              Start Game
            </button>
          </div>
        </div>
      )}

      {/* Game UI */}
      {gameState === 'playing' && (
        <div className="relative z-10 p-6">
          <div className="flex justify-between items-center text-white mb-4">
            <div className="text-3xl font-bold">Score: {score}</div>
            <div className="text-xl bg-gray-800 bg-opacity-50 px-4 py-2 rounded-lg">
              {customerData.name}
            </div>
            <div className="flex gap-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center text-2xl ${i < lives ? 'bg-red-500' : 'bg-gray-700'}`}>
                  {i < lives && '❤️'}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === 'gameOver' && (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-black bg-opacity-50 p-4">
          <div className="bg-gray-900 p-8 rounded-2xl max-w-md w-full border-4 border-yellow-500">
            <Trophy className="w-20 h-20 mx-auto mb-4 text-yellow-400" />
            <h1 className="text-4xl font-bold text-white mb-4 text-center">Game Over!</h1>
            <div className="text-center mb-6">
              <p className="text-gray-300 mb-2">Well done, {customerData.name}!</p>
              <p className="text-5xl text-yellow-400 mb-2 font-bold">{score}</p>
              <p className="text-xl text-gray-300">Points</p>
            </div>

            <div className="bg-gray-800 p-4 rounded-lg mb-6">
              <p className="text-gray-300 text-center">
                Thank you for playing! Your score has been recorded.
              </p>
            </div>

            <button
              onClick={playAgain}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white px-6 py-4 rounded-lg text-xl font-bold transition-all transform hover:scale-105 active:scale-95"
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      {/* Game Area */}
      {gameState === 'playing' && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Falling objects */}
          {objects.map(obj => (
            <div
              key={obj.id}
              className={`absolute w-16 h-16 rounded-lg ${obj.color} flex items-center justify-center text-3xl transition-all shadow-2xl`}
              style={{
                left: `${obj.x}%`,
                top: `${obj.y}%`,
                transform: 'translate(-50%, -50%)'
              }}
            >
              {obj.image ? (
                <img src={obj.image} alt={obj.name} className="w-full h-full object-cover rounded-lg" />
              ) : (
                obj.icon
              )}
            </div>
          ))}

          {/* Player spaceship */}
          <div
            className="absolute bottom-20 w-20 h-20 transition-all duration-75"
            style={{
              left: `${playerPos}%`,
              transform: 'translateX(-50%)'
            }}
          >
            <Rocket className="w-full h-full text-cyan-400 drop-shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
};

export default SpaceGame;
