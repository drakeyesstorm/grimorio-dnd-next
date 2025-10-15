import React from 'react';

const DiceRoller = ({ onRoll, isLoading }) => {
  return (
    <div className="grimorio-dice-area">
      {[4, 6, 8, 10, 12, 20].map((sides) => (
        <button
          key={sides}
          onClick={() => onRoll(sides)}
          className="grimorio-dice-btn"
          disabled={isLoading}
        >
          d{sides}
        </button>
      ))}
    </div>
  );
};

export default DiceRoller;

