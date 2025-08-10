// Configuração base do Jest
module.exports = {
  // Raiz dos testes
  roots: ['<rootDir>/tests'],
  
  // Cobertura de código
  collectCoverage: true,
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    '**/*.js',
    '!**/node_modules/**',
    '!**/vendor/**',
    '!**/coverage/**',
    '!**/tests/**',
    '!jest.config.js',
    '!jest.integration.config.js',
    '!jest.unit.config.js',
  ],
  
  // Reporters
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: 'test-results',
      outputName: 'junit.xml',
    }],
  ],
  
  // Configurações de timeout
  testTimeout: 30000,
  
  // Configurações de visualização
  verbose: true,
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.js?(x)', '**/?(*.)+(spec|test).js?(x)'],
  testPathIgnorePatterns: ['/node_modules/'],
  
  // Transformações
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
};
