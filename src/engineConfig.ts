// The engine is used from both a Vite (browser, import.meta.env) and a Node
// (process.env) runtime, so it can't read environment variables itself. Each
// consuming app sets this once at startup from its own config:
//   import { engineConfig } from 'kmch-screening-engine';
//   engineConfig.showPrices = config.showPrices;
export const engineConfig = {
  /** Package/service prices are only shown once the hospital has confirmed them. */
  showPrices: false,
};
