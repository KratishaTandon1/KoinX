import React, { useState, useMemo } from 'react';
import { useHarvest } from '../context/HarvestContext';
import type { Holding } from '../mock/api';


type SortField = 'coin' | 'totalHolding' | 'currentPrice' | 'averageBuyPrice' | 'stcg' | 'ltcg' | 'netGains';
type SortOrder = 'asc' | 'desc';

export const HoldingsTable: React.FC = () => {
  const {
    holdings,
    selectedCoins,
    toggleCoinSelection,
    toggleSelectAll,
    searchQuery,
    setSearchQuery,
    showLossOnly,
    setShowLossOnly
  } = useHarvest();

  // Sorting State
  const [sortField, setSortField] = useState<SortField>('netGains');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc'); // Sort by lowest gains (most harvestable) first!

  // Pagination State ("View All" toggle)
  const [viewAll, setViewAll] = useState<boolean>(false);
  const INITIAL_ROW_LIMIT = 6;

  // Sorting Handler
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc'); // Default to descending for new columns
    }
  };

  // Helper to retrieve value for sorting
  const getSortValue = (h: Holding, field: SortField): number | string => {
    switch (field) {
      case 'coin':
        return h.coin;
      case 'totalHolding':
        return h.totalHolding;
      case 'currentPrice':
        return h.currentPrice;
      case 'averageBuyPrice':
        return h.averageBuyPrice;
      case 'stcg':
        return h.stcg.gain;
      case 'ltcg':
        return h.ltcg.gain;
      case 'netGains':
        return h.stcg.gain + h.ltcg.gain;
      default:
        return 0;
    }
  };

  // Sorted list of holdings
  const sortedHoldings = useMemo(() => {
    const list = [...holdings];
    list.sort((a, b) => {
      const valA = getSortValue(a, sortField);
      const valB = getSortValue(b, sortField);

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      } else {
        const numA = valA as number;
        const numB = valB as number;
        return sortOrder === 'asc' ? numA - numB : numB - numA;
      }
    });
    return list;
  }, [holdings, sortField, sortOrder]);

  // Paginated holdings
  const paginatedHoldings = useMemo(() => {
    if (viewAll) return sortedHoldings;
    return sortedHoldings.slice(0, INITIAL_ROW_LIMIT);
  }, [sortedHoldings, viewAll]);

  // Formatting Currency
  const formatCurrency = (val: number) => {
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    const formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6 // Allow fine precision for small crypto fractions
    }).format(absVal);
    
    // Clean up trailing zeros if it's a small decimal fraction
    let cleaned = formatted;
    if (absVal < 1 && absVal > 0) {
      // Remove trailing decimals if not needed
    }
    return `${isNegative ? '-' : ''}${cleaned}`;
  };

  // Formats crypto numbers elegantly
  const formatCryptoAmount = (val: number) => {
    if (val === 0) return '0.00';
    if (val < 0.0001) {
      return val.toExponential(4); // Exponents for tiny dust balances
    }
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 6
    }).format(val);
  };

  // Determine indeterminate state for select-all checkbox
  const isAllSelected = useMemo(() => {
    if (holdings.length === 0) return false;
    return holdings.every(h => selectedCoins.has(h.coin));
  }, [holdings, selectedCoins]);

  const isSomeSelected = useMemo(() => {
    if (holdings.length === 0) return false;
    const count = holdings.filter(h => selectedCoins.has(h.coin)).length;
    return count > 0 && count < holdings.length;
  }, [holdings, selectedCoins]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Table Control Panel */}
      <div className="table-controls">
        <div className="table-title-area">
          <h2 className="table-title">Holdings Portfolio</h2>
          <span className="assets-badge">{holdings.length} Assets</span>
        </div>

        <div className="filters-wrapper">
          {/* Search bar */}
          <div className="search-input-box">
            <svg className="search-icon-svg" viewBox="0 0 24 24">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
            </svg>
            <input
              type="text"
              placeholder="Search coin by name or symbol..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="search-input"
              aria-label="Search coins"
            />
          </div>

          {/* Loss-only toggler */}
          <button
            type="button"
            className={`filter-btn ${showLossOnly ? 'active' : ''}`}
            onClick={() => setShowLossOnly(!showLossOnly)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 13H5v-2h14v2z" />
            </svg>
            <span>Show Assets with Losses Only</span>
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="table-container">
        <table className="holdings-table">
          <thead>
            <tr>
              <th className="checkbox-cell">
                <label className="custom-checkbox">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={el => {
                      if (el) el.indeterminate = isSomeSelected;
                    }}
                    onChange={toggleSelectAll}
                  />
                  <span className={`checkmark ${isSomeSelected ? 'indeterminate' : ''}`}></span>
                </label>
              </th>
              <th className="sortable-header" onClick={() => handleSort('coin')}>
                Asset
                {sortField === 'coin' && <span className="sort-arrow">{sortOrder === 'asc' ? '▲' : '▼'}</span>}
              </th>
              <th className="sortable-header" onClick={() => handleSort('totalHolding')}>
                Holdings
                {sortField === 'totalHolding' && <span className="sort-arrow">{sortOrder === 'asc' ? '▲' : '▼'}</span>}
              </th>
              <th className="sortable-header" onClick={() => handleSort('currentPrice')}>
                Current Price
                {sortField === 'currentPrice' && <span className="sort-arrow">{sortOrder === 'asc' ? '▲' : '▼'}</span>}
              </th>
              <th className="sortable-header" onClick={() => handleSort('stcg')}>
                Short-Term
                {sortField === 'stcg' && <span className="sort-arrow">{sortOrder === 'asc' ? '▲' : '▼'}</span>}
              </th>
              <th className="sortable-header" onClick={() => handleSort('ltcg')}>
                Long-Term
                {sortField === 'ltcg' && <span className="sort-arrow">{sortOrder === 'asc' ? '▲' : '▼'}</span>}
              </th>
              <th>
                Amount to Sell
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedHoldings.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', opacity: 0.6 }}>
                  No matching assets found. Try adjusting your search query or filters.
                </td>
              </tr>
            ) : (
              paginatedHoldings.map(h => {
                const isChecked = selectedCoins.has(h.coin);
                
                return (

                  <tr key={h.coin} className={isChecked ? 'selected' : ''}>
                    <td className="checkbox-cell">
                      <label className="custom-checkbox">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCoinSelection(h.coin)}
                        />
                        <span className="checkmark"></span>
                      </label>
                    </td>
                    <td>
                      <div className="asset-cell">
                        <img className="asset-logo" src={h.logo} alt={`${h.coin} logo`} onError={(e) => {
                          e.currentTarget.src = "https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg";
                        }} />
                        <div className="asset-info">
                          <span className="asset-symbol">{h.coin}</span>
                          <span className="asset-name">{h.coinName}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 500 }}>
                          {formatCryptoAmount(h.totalHolding)} {h.coin}
                        </span>
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                          Avg. Buy Price: {formatCurrency(h.averageBuyPrice)}
                        </span>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-family-title)', fontWeight: 600 }}>
                      {formatCurrency(h.currentPrice)}
                    </td>
                    {/* STCG */}
                    <td className={h.stcg.gain > 0 ? 'text-profit' : h.stcg.gain < 0 ? 'text-loss' : ''} style={{ fontWeight: 600 }}>
                      {h.stcg.gain !== 0 ? formatCurrency(h.stcg.gain) : '₹0.00'}
                    </td>
                    {/* LTCG */}
                    <td className={h.ltcg.gain > 0 ? 'text-profit' : h.ltcg.gain < 0 ? 'text-loss' : ''} style={{ fontWeight: 600 }}>
                      {h.ltcg.gain !== 0 ? formatCurrency(h.ltcg.gain) : '₹0.00'}
                    </td>
                    {/* Amount to Sell */}
                    <td style={{ fontWeight: 600 }}>
                      {isChecked ? (
                        <span>
                          {formatCryptoAmount(h.totalHolding)} {h.coin}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--color-text-muted)', opacity: 0.5 }}>₹0.00</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

        </table>

        {/* View More/Less Footer Action */}
        {sortedHoldings.length > INITIAL_ROW_LIMIT && (
          <div className="table-footer">
            <button
              type="button"
              className="view-more-btn"
              onClick={() => setViewAll(!viewAll)}
            >
              <span>{viewAll ? 'View Less' : `View All ${sortedHoldings.length} Assets`}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                {viewAll ? (
                  <path d="M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z" />
                ) : (
                  <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z" />
                )}
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
