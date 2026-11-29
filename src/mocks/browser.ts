import { setupWorker } from 'msw/browser';
import { seedApiKeys } from './fixtures';
import { createHandlers } from './handlers';

export const worker = setupWorker(...createHandlers(seedApiKeys, { delayMs: 300 }));
