import chalk from 'chalk';

// Mock console methods for cleaner test output
const originalConsole = { ...console };

global.console = {
  ...originalConsole,
  log: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Mock chalk to prevent ANSI colors in test output
jest.mock('chalk', () => ({
  blue: jest.fn((text) => text),
  green: jest.fn((text) => text),
  red: jest.fn((text) => text),
  yellow: jest.fn((text) => text),
  white: jest.fn((text) => text),
}));

// Reset mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
});