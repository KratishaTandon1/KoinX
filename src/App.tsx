import React, { useState } from 'react';
import { HarvestProvider, useHarvest } from './context/HarvestContext';
import { Header } from './components/Header';
import { GainsCardsSection } from './components/GainsCard';
import { HoldingsTable } from './components/HoldingsTable';
import { HarvestModal } from './components/HarvestModal';

const DisclaimerSection: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="disclaimer-accordion">
      <div className="disclaimer-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="disclaimer-title-area">
          <svg className="disclaimer-icon" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
          </svg>
          <span>Important Notes and Disclaimers</span>
        </div>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{
          transform: isOpen ? 'rotate(180deg)' : 'none',
          transition: 'transform 0.2s ease'
        }}>
          <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z" />
        </svg>
      </div>
      {isOpen && (
        <div className="disclaimer-body">
          <div className="disclaimer-item">
            <span className="disclaimer-item-title">Price Source Disclaimer:</span>
            <span>Please note that the current price of your coins may differ from the prices listed on specific exchanges. This is because we use CoinGecko as our default price source for certain exchanges, rather than fetching prices directly from the exchange.</span>
          </div>
          <div className="disclaimer-item">
            <span className="disclaimer-item-title">Country-specific Availability:</span>
            <span>Tax loss harvesting may not be supported in all countries. We strongly recommend consulting with your local tax advisor or accountant before performing any related actions on your exchange.</span>
          </div>
          <div className="disclaimer-item">
            <span className="disclaimer-item-title">Utilization of Losses:</span>
            <span>Tax loss harvesting typically allows you to offset capital gains. However, if you have zero or no applicable capital gains, the usability of these harvested losses may be limited. Kindly confirm with your tax advisor how such losses can be applied in your situation.</span>
          </div>
        </div>
      )}
    </div>
  );
};

const DashboardContent: React.FC = () => {
  const { isLoading, error, selectedCoins, postGains, preGains, taxRate, setIsHarvestModalOpen, fetchData } = useHarvest();

  // Calculate estimated savings for the action bar
  const savings = React.useMemo(() => {
    if (!preGains || !postGains) return 0;
    const preRealized = (preGains.stcg.profits - preGains.stcg.losses) + (preGains.ltcg.profits - preGains.ltcg.losses);
    const postRealized = (postGains.stcg.profits - postGains.stcg.losses) + (postGains.ltcg.profits - postGains.ltcg.losses);
    return Math.max(0, ((preRealized - postRealized) * taxRate) / 100);
  }, [preGains, postGains, taxRate]);

  if (isLoading) {
    return (
      <div className="app-container">
        <header className="app-header">
          <div className="logo-container">
            <div className="skeleton" style={{ width: '6rem', height: '1.75rem' }}></div>
          </div>
          <div className="skeleton" style={{ width: '12rem', height: '2rem' }}></div>
        </header>

        <div className="skeleton" style={{ width: '100%', height: '3rem', marginBottom: '1.5rem' }}></div>

        <div className="cards-grid">
          <div className="skeleton skeleton-card"></div>
          <div className="skeleton skeleton-card"></div>
        </div>

        <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="skeleton" style={{ width: '14rem', height: '1.75rem' }}></div>
          <div className="skeleton skeleton-row"></div>
          <div className="skeleton skeleton-row"></div>
          <div className="skeleton skeleton-row"></div>
          <div className="skeleton skeleton-row"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-box">
        <div className="error-title">Oops! Something went wrong</div>
        <p>{error}</p>
        <button type="button" className="btn-retry" onClick={fetchData}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Header />
      
      <DisclaimerSection />
      
      <GainsCardsSection />
      
      <HoldingsTable />


      {/* Floating Action Bar / Bottom Panel for Harvesting */}
      {selectedCoins.size > 0 && (
        <div className="action-panel" style={{
          position: 'sticky',
          bottom: '1.5rem',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid var(--color-primary)',
          borderRadius: '16px',
          padding: '1rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.7), var(--shadow-glow)',
          zIndex: 100,
          animation: 'slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-primary)' }}></span>
              <span>{selectedCoins.size} Asset{selectedCoins.size > 1 ? 's' : ''} Selected for Harvesting</span>
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.15rem' }}>
              Offsetting capital gains will reduce your net taxable liabilities.
            </p>
          </div>

          <button
            type="button"
            className="harvest-btn"
            onClick={() => setIsHarvestModalOpen(true)}
          >
            <span>Harvest Now</span>
            {savings > 0 && (
              <span style={{ background: 'rgba(255,255,255,0.15)', fontSize: '0.8rem', padding: '0.2rem 0.5rem', borderRadius: '6px', marginLeft: '0.25rem' }}>
                Save {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(savings)}
              </span>
            )}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M5 13h11.86l-5.43 5.43 1.42 1.42L21 12l-8.15-8.15-1.42 1.42L16.86 11H5v2z" />
            </svg>
          </button>
        </div>
      )}

      <HarvestModal />
    </div>
  );
};

function App() {
  return (
    <HarvestProvider>
      <DashboardContent />
    </HarvestProvider>
  );
}

export default App;
