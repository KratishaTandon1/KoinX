import React from 'react';
import { useHarvest } from '../context/HarvestContext';

export const Header: React.FC = () => {
  const { taxRate, setTaxRate, resetAll } = useHarvest();

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = parseFloat(e.target.value);
    if (isNaN(val)) val = 0;
    if (val < 0) val = 0;
    if (val > 100) val = 100;
    setTaxRate(val);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTaxRate(parseInt(e.target.value, 10));
  };

  return (
    <header className="app-header">
      <div className="logo-container" onClick={resetAll} style={{ cursor: 'pointer' }}>
        <span className="logo-text">
          Tax Optimisation
        </span>
        <span className="logo-link">
          How it works?
        </span>
      </div>


      <div className="header-controls">
        <div className="settings-group">
          <label htmlFor="tax-slider">Tax Rate:</label>
          <input
            id="tax-slider"
            type="range"
            min="0"
            max="100"
            value={taxRate}
            onChange={handleSliderChange}
            className="settings-slider"
            aria-label="Tax Rate Slider"
          />
          <input
            type="number"
            min="0"
            max="100"
            value={taxRate}
            onChange={handleRateChange}
            className="settings-input"
            aria-label="Tax Rate Percentage"
          />
          <span>%</span>
        </div>
      </div>
    </header>
  );
};
