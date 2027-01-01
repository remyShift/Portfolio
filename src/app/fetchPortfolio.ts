import { preload } from 'react-dom';
import { modelAddress } from '@/lib/modelAddress';
import type { PortfolioOnTheWheel } from '@/lib/portfolioChoice';

const FETCHES: Record<PortfolioOnTheWheel, () => void> = {
  gameboy: () => {
    preload(modelAddress('/models/gameboy.glb'), { as: 'fetch', crossOrigin: 'anonymous' });
    void import('@/portfolios/gameboy/scene/GameBoyScene');
  },
  'door-to-door': () => void import('@/portfolios/door-to-door/scene/TourScene'),
  sneakers: () => void import('@/portfolios/sneakers/scene/PileScene'),
  shift24: () => void import('@/portfolios/shift24/scene/ShopScene'),
  // No scene: the page draws itself, on a relief of paint.
  pendulum: () => preload('/assets/img/paint.webp', { as: 'image' }),
  reel: () => void import('@/portfolios/reel/scene/ReelScene'),
  hello: () => void import('@/portfolios/hello/scene/HelloScene'),
  giant: () => void import('@/portfolios/giant/scene/GiantScene'),
};

/** Fetches what a portfolio needs to be drawn, without starting it: the one of this page or of another. */
export function fetchPortfolio(portfolio: PortfolioOnTheWheel) {
  FETCHES[portfolio]();
}
