'use client';

import { useCallback } from 'react';
import type { Bet, BetStatus } from '@/lib/types';
import useLocalStorage from './use-local-storage';

const calculateProfit = (bet: Omit<Bet, 'id' | 'createdAt' | 'profit'>): number | undefined => {
    if (bet.status === 'won') {
        return bet.stake * (bet.odds - 1);
    }
    if (bet.status === 'lost') {
        return -bet.stake;
    }
    return undefined;
};

export function useTrackedBets() {
  const [bets, setBets, isInitialized] = useLocalStorage<Bet[]>('tracked-bets', []);

  const addBet = useCallback(
    (newBet: Omit<Bet, 'id' | 'createdAt' | 'profit'>) => {
      const betWithProfit = {
        ...newBet,
        profit: calculateProfit(newBet)
      };

      const finalBet = {
        ...betWithProfit,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      setBets((prevBets) => [...prevBets, finalBet]);
    },
    [setBets]
  );

  const updateBetStatus = useCallback(
    (betId: string, status: BetStatus) => {
      setBets((prevBets) =>
        prevBets.map((bet) => {
          if (bet.id === betId) {
            const updatedBet = { ...bet, status };
            return { ...updatedBet, profit: calculateProfit(updatedBet) };
          }
          return bet;
        })
      );
    },
    [setBets]
  );

  const removeBet = useCallback(
    (betId: string) => {
      setBets((prevBets) => prevBets.filter((bet) => bet.id !== betId));
    },
    [setBets]
  );

  return { bets: bets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), addBet, updateBetStatus, removeBet, isInitialized };
}
