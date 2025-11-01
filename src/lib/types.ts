export type BetStatus = 'pending' | 'won' | 'lost';

export type Bet = {
  id: string;
  description: string;
  stake: number;
  odds: number;
  status: BetStatus;
  createdAt: string;
  profit?: number; // Will be positive for win, negative for loss
};

export type Favorite = {
  id: string;
  name: string;
  type: 'sport' | 'league';
};
