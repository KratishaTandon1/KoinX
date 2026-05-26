import React from 'react';
import { useHarvest } from '../context/HarvestContext';

export const GainsCardsSection: React.FC = () => {
  const { preGains, postGains, taxRate } = useHarvest();


  if (!preGains || !postGains) return null;

  // Pre-Harvesting Computations
  const preStcgNet = preGains.stcg.profits - preGains.stcg.losses;
  const preLtcgNet = preGains.ltcg.profits - preGains.ltcg.losses;
  const preRealized = preStcgNet + preLtcgNet;

  // Post-Harvesting Computations
  const postStcgNet = postGains.stcg.profits - postGains.stcg.losses;
  const postLtcgNet = postGains.ltcg.profits - postGains.ltcg.losses;
  const postRealized = postStcgNet + postLtcgNet;

  // Gains Reduction & Tax Savings
  const gainsReduction = preRealized - postRealized;
  const taxSavings = (gainsReduction * taxRate) / 100;
  const showSavings = preRealized > postRealized;

  // Utility to format currency with symbol and decimal handling
  const formatCurrency = (val: number) => {
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    const formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(absVal);
    return `${isNegative ? '-' : ''}${formatted}`;
  };

  return (
    <div className="cards-grid">
      {/* Pre-Harvesting Card (Left - Dark) */}
      <div className="harvest-card pre">
        <div className="card-header-area">
          <h3>Pre Harvesting</h3>
          <span className="card-badge">Current Portfolio</span>
        </div>

        <div className="gains-details-grid" style={{ borderTop: 'none', paddingTop: 0 }}>
          {/* STCG */}
          <div className="detail-block">
            <span className="detail-title">Short-term</span>
            <div className="detail-row">
              <span>Profits:</span>
              <span className="text-profit">{formatCurrency(preGains.stcg.profits)}</span>
            </div>
            <div className="detail-row">
              <span>Losses:</span>
              <span className="text-loss">{formatCurrency(preGains.stcg.losses)}</span>
            </div>
            <div className="detail-net">
              <span>Net Capital Gains:</span>
              <span className={preStcgNet >= 0 ? 'text-profit' : 'text-loss'}>
                {formatCurrency(preStcgNet)}
              </span>
            </div>
          </div>

          {/* LTCG */}
          <div className="detail-block">
            <span className="detail-title">Long-term</span>
            <div className="detail-row">
              <span>Profits:</span>
              <span className="text-profit">{formatCurrency(preGains.ltcg.profits)}</span>
            </div>
            <div className="detail-row">
              <span>Losses:</span>
              <span className="text-loss">{formatCurrency(preGains.ltcg.losses)}</span>
            </div>
            <div className="detail-net">
              <span>Net Capital Gains:</span>
              <span className={preLtcgNet >= 0 ? 'text-profit' : 'text-loss'}>
                {formatCurrency(preLtcgNet)}
              </span>
            </div>
          </div>
        </div>

        <div className="card-gains-main" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '1.25rem', marginTop: 'auto' }}>
          <div className="gains-label" style={{ fontSize: '0.9rem', color: '#ffffff', fontWeight: 600 }}>
            Realised Capital Gains: <span className={preRealized >= 0 ? 'text-profit' : 'text-loss'} style={{ fontSize: '1.25rem', marginLeft: '0.5rem', fontFamily: 'var(--font-family-title)', fontWeight: 800 }}>
              {formatCurrency(preRealized)}
            </span>
          </div>
        </div>
      </div>

      {/* After-Harvesting Card (Right - Blue Gradient) */}
      <div className="harvest-card post">
        <div className="card-header-area">
          <h3>After Harvesting</h3>
          <span className="card-badge">Optimized View</span>
        </div>

        <div className="gains-details-grid" style={{ borderTop: 'none', paddingTop: 0 }}>
          {/* STCG */}
          <div className="detail-block">
            <span className="detail-title">Short-term</span>
            <div className="detail-row">
              <span>Profits:</span>
              <span>{formatCurrency(postGains.stcg.profits)}</span>
            </div>
            <div className="detail-row">
              <span>Losses:</span>
              <span>{formatCurrency(postGains.stcg.losses)}</span>
            </div>
            <div className="detail-net">
              <span>Net Capital Gains:</span>
              <span>{formatCurrency(postStcgNet)}</span>
            </div>
          </div>

          {/* LTCG */}
          <div className="detail-block">
            <span className="detail-title">Long-term</span>
            <div className="detail-row">
              <span>Profits:</span>
              <span>{formatCurrency(postGains.ltcg.profits)}</span>
            </div>
            <div className="detail-row">
              <span>Losses:</span>
              <span>{formatCurrency(postGains.ltcg.losses)}</span>
            </div>
            <div className="detail-net">
              <span>Net Capital Gains:</span>
              <span>{formatCurrency(postLtcgNet)}</span>
            </div>
          </div>
        </div>

        <div className="card-gains-main" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '1.25rem', marginTop: 'auto' }}>
          <div className="gains-label" style={{ fontSize: '0.9rem', color: '#ffffff', fontWeight: 600 }}>
            Effective Capital Gains: <span style={{ fontSize: '1.25rem', marginLeft: '0.5rem', fontFamily: 'var(--font-family-title)', fontWeight: 800 }}>
              {formatCurrency(postRealized)}
            </span>
          </div>
        </div>

        {/* Tax Savings Box */}
        {showSavings && (
          <div className="savings-alert-box" style={{ marginTop: '0.5rem', animation: 'none' }}>
            <div className="savings-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#ffffff">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
              </svg>
              <span>Your taxable capital gains are reduced by {formatCurrency(gainsReduction)}!</span>
            </div>
            <span className="savings-desc">
              Estimated Tax Saved: {formatCurrency(taxSavings)} (Tax rate: {taxRate}%)
            </span>
          </div>
        )}
      </div>
    </div>
  );

};
