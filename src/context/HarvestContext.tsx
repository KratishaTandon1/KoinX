import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { fetchCapitalGains, fetchHoldings } from '../mock/api';
import type { Holding, CapitalGains } from '../mock/api';


interface HarvestContextType {
  holdings: Holding[];
  preGains: CapitalGains | null;
  postGains: CapitalGains | null;
  selectedCoins: Set<string>; // Set of coin symbols
  taxRate: number;
  searchQuery: string;
  showLossOnly: boolean;
  isLoading: boolean;
  error: string | null;
  isHarvestModalOpen: boolean;
  isHarvested: boolean;
  
  // Actions
  toggleCoinSelection: (coinSymbol: string) => void;
  toggleSelectAll: () => void;
  setTaxRate: (rate: number) => void;
  setSearchQuery: (query: string) => void;
  setShowLossOnly: (val: boolean) => void;
  setIsHarvestModalOpen: (val: boolean) => void;
  setIsHarvested: (val: boolean) => void;
  executeHarvest: () => void;
  resetAll: () => void;
  fetchData: () => Promise<void>;
}

const HarvestContext = createContext<HarvestContextType | undefined>(undefined);

export const HarvestProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [preGains, setPreGains] = useState<CapitalGains | null>(null);
  const [selectedCoins, setSelectedCoins] = useState<Set<string>>(new Set());
  const [taxRate, setTaxRate] = useState<number>(30); // Default to 30% flat tax
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showLossOnly, setShowLossOnly] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isHarvestModalOpen, setIsHarvestModalOpen] = useState<boolean>(false);
  const [isHarvested, setIsHarvested] = useState<boolean>(false);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [gainsData, holdingsData] = await Promise.all([
        fetchCapitalGains(),
        fetchHoldings()
      ]);
      setPreGains(gainsData);
      setHoldings(holdingsData);
    } catch (err: any) {
      setError(err?.message || 'Failed to load crypto tax details. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered holdings list based on search and "Loss-only" toggles
  const filteredHoldings = useMemo(() => {
    return holdings.filter(h => {
      const matchesSearch = h.coin.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            h.coinName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const hasLoss = (h.stcg.gain < 0) || (h.ltcg.gain < 0);
      const matchesLossFilter = !showLossOnly || hasLoss;
      
      return matchesSearch && matchesLossFilter;
    });
  }, [holdings, searchQuery, showLossOnly]);

  // Recalculated After-Harvesting Capital Gains in real-time
  const postGains = useMemo(() => {
    if (!preGains) return null;

    let stcgProfitsAdd = 0;
    let stcgLossesAdd = 0;
    let ltcgProfitsAdd = 0;
    let ltcgLossesAdd = 0;

    holdings.forEach(h => {
      if (selectedCoins.has(h.coin)) {
        // Short-term Capital Gains calculations
        if (h.stcg.gain > 0) {
          stcgProfitsAdd += h.stcg.gain;
        } else if (h.stcg.gain < 0) {
          stcgLossesAdd += Math.abs(h.stcg.gain);
        }

        // Long-term Capital Gains calculations
        if (h.ltcg.gain > 0) {
          ltcgProfitsAdd += h.ltcg.gain;
        } else if (h.ltcg.gain < 0) {
          ltcgLossesAdd += Math.abs(h.ltcg.gain);
        }
      }
    });

    return {
      stcg: {
        profits: preGains.stcg.profits + stcgProfitsAdd,
        losses: preGains.stcg.losses + stcgLossesAdd
      },
      ltcg: {
        profits: preGains.ltcg.profits + ltcgProfitsAdd,
        losses: preGains.ltcg.losses + ltcgLossesAdd
      }
    };
  }, [preGains, holdings, selectedCoins]);

  // Actions
  const toggleCoinSelection = (coinSymbol: string) => {
    setSelectedCoins(prev => {
      const next = new Set(prev);
      if (next.has(coinSymbol)) {
        next.delete(coinSymbol);
      } else {
        next.add(coinSymbol);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedCoins(prev => {
      const allFilteredSymbols = filteredHoldings.map(h => h.coin);
      const isAllSelected = allFilteredSymbols.every(symbol => prev.has(symbol));

      const next = new Set(prev);
      if (isAllSelected) {
        // Deselect all filtered holdings
        allFilteredSymbols.forEach(symbol => next.delete(symbol));
      } else {
        // Select all filtered holdings
        allFilteredSymbols.forEach(symbol => next.add(symbol));
      }
      return next;
    });
  };

  const executeHarvest = () => {
    setIsHarvested(true);
  };

  const resetAll = () => {
    setSelectedCoins(new Set());
    setIsHarvested(false);
    setIsHarvestModalOpen(false);
  };

  return (
    <HarvestContext.Provider
      value={{
        holdings: filteredHoldings, // expose the filtered ones to the Table
        preGains,
        postGains,
        selectedCoins,
        taxRate,
        searchQuery,
        showLossOnly,
        isLoading,
        error,
        isHarvestModalOpen,
        isHarvested,
        
        toggleCoinSelection,
        toggleSelectAll,
        setTaxRate,
        setSearchQuery,
        setShowLossOnly,
        setIsHarvestModalOpen,
        setIsHarvested,
        executeHarvest,
        resetAll,
        fetchData
      }}
    >
      {children}
    </HarvestContext.Provider>
  );
};

export const useHarvest = () => {
  const context = useContext(HarvestContext);
  if (!context) {
    throw new Error('useHarvest must be used within a HarvestProvider');
  }
  return context;
};
