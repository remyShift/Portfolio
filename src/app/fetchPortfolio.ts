import { preload } from 'react-dom';
import { modelAddress } from '@/lib/modelAddress';
import type { PortfolioOnTheWheel } from '@/lib/portfolioChoice';
import { GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT } from '@/portfolios/giant/model';

const FETCHES: Record<PortfolioOnTheWheel, () => void> = {
  gameboy: () => {
    preloadModel('/models/gameboy.glb');
    void import('@/portfolios/gameboy/scene/GameBoyScene');
  },
  'door-to-door': () => void import('@/portfolios/door-to-door/scene/TourScene'),
  sneakers: () => void import('@/portfolios/sneakers/scene/PileScene'),
  shift24: () => void import('@/portfolios/shift24/scene/ShopScene'),
  // No scene: the page draws itself, on a relief of paint.
  pendulum: () => preload('/assets/img/paint.webp', { as: 'image' }),
  reel: () => void import('@/portfolios/reel/scene/ReelScene'),
  hello: () => void import('@/portfolios/hello/scene/HelloScene'),
  giant: () => {
    [GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT].forEach(preloadModel);
    void import('@/portfolios/giant/scene/GiantScene');
  },
};

function preloadModel(model: string) {
  preload(modelAddress(model), { as: 'fetch', crossOrigin: 'anonymous' });
}

/** Fetches what a portfolio needs to be drawn, without starting it: the one of this page or of another. */
export function fetchPortfolio(portfolio: PortfolioOnTheWheel) {
  FETCHES[portfolio]();
}
