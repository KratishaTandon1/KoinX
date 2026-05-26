import React, { useState } from 'react';
import { useHarvest } from '../context/HarvestContext';

export const HarvestModal: React.FC = () => {
  const {
    preGains,
    postGains,
    taxRate,
    selectedCoins,
    holdings,
    isHarvestModalOpen,
    setIsHarvestModalOpen,
    isHarvested,
    executeHarvest,
    resetAll
  } = useHarvest();

  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  if (!isHarvestModalOpen || !preGains || !postGains) return null;

  // Computations
  const preStcgNet = preGains.stcg.profits - preGains.stcg.losses;
  const preLtcgNet = preGains.ltcg.profits - preGains.ltcg.losses;
  const preRealized = preStcgNet + preLtcgNet;

  const postStcgNet = postGains.stcg.profits - postGains.stcg.losses;
  const postLtcgNet = postGains.ltcg.profits - postGains.ltcg.losses;
  const postRealized = postStcgNet + postLtcgNet;

  const gainsReduction = preRealized - postRealized;
  const taxSavings = (gainsReduction * taxRate) / 100;

  // Find actual selected holdings details
  const selectedHoldingsList = holdings.filter(h => selectedCoins.has(h.coin));

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  };

  const handleConfirm = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      executeHarvest();
    }, 1500); // Simulate transaction on the blockchain
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3 className="modal-title">
            {isHarvested ? 'Harvesting Complete!' : 'Confirm Tax Loss Harvesting'}
          </h3>
          <button type="button" className="close-btn" onClick={resetAll} disabled={isSimulating}>
            &times;
          </button>
        </div>

        {isHarvested ? (
          /* Success Screen */
          <div className="modal-body success-screen">
            <div className="success-check-icon">
              <svg viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
              </svg>
            </div>
            <h2>Tax Savings Locked In!</h2>
            <p style={{ opacity: 0.85, fontSize: '0.95rem' }}>
              You have successfully harvested losses to offset capital gains in this transaction.
            </p>
            <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '12px', padding: '1rem 1.5rem', width: '100%', marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <span style={{ opacity: 0.75 }}>Tax Saved:</span>
                <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>{formatCurrency(taxSavings)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ opacity: 0.75 }}>Taxable Gains Offset:</span>
                <span style={{ fontWeight: 700 }}>{formatCurrency(gainsReduction)}</span>
              </div>
            </div>
            <button type="button" className="btn-success" style={{ width: '100%', padding: '0.8rem', marginTop: '1rem' }} onClick={resetAll}>
              Back to Dashboard
            </button>
          </div>
        ) : (
          /* Summary Details Screen */
          <>
            <div className="modal-body">
              <p style={{ opacity: 0.85, fontSize: '0.9rem' }}>
                Harvesting these assets will realize losses on paper, reducing your taxable capital gains for the financial period.
              </p>

              <div>
                <h4 style={{ marginBottom: '0.5rem', fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>
                  Selected Assets to Harvest ({selectedHoldingsList.length})
                </h4>
                <div className="harvest-checklist">
                  {selectedHoldingsList.map(h => {
                    const totalGains = h.stcg.gain + h.ltcg.gain;
                    return (
                      <div key={h.coin} className="checklist-item">
                        <span style={{ fontWeight: 600 }}>{h.coin} ({h.coinName})</span>
                        <span style={{ color: totalGains < 0 ? 'var(--color-danger)' : 'var(--color-success)', fontWeight: 600 }}>
                          {formatCurrency(totalGains)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginTop: '0.5rem' }}>
                <h4 style={{ marginBottom: '0.5rem', fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>
                  Tax Impact Summary
                </h4>
                <div className="summary-stat-row">
                  <span>Pre-Harvesting Gains:</span>
                  <span>{formatCurrency(preRealized)}</span>
                </div>
                <div className="summary-stat-row">
                  <span>Post-Harvesting Gains:</span>
                  <span>{formatCurrency(postRealized)}</span>
                </div>
                <div className="summary-stat-row">
                  <span>Taxable Gains Offset:</span>
                  <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>{formatCurrency(gainsReduction)}</span>
                </div>
                <div className="summary-stat-row total">
                  <span>Estimated Tax Saved ({taxRate}%):</span>
                  <span>{formatCurrency(taxSavings)}</span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsHarvestModalOpen(false)}
                disabled={isSimulating}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-success"
                onClick={handleConfirm}
                disabled={isSimulating}
                style={{ minWidth: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                {isSimulating ? (
                  <div className="spinner" style={{ width: '1.25rem', height: '1.25rem', borderWidth: '2px' }}></div>
                ) : (
                  'Confirm & Harvest'
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
