const nextJest = require('next/jest');
module.exports = nextJest({dir: './'})({
    testEnvironment: 'jsdom',
    setupFilesAfterEnv: ['<rootDir>/tests/setup/jest.setup.ts'],
    testMatch: ['<rootDir>/tests/(unit|integration)/**/*.test.ts?(x)'],
    modulePathIgnorePatterns: ['<rootDir>/.next/standalone'],
    moduleNameMapper: {'^@/(.*)$': '<rootDir>/$1', '^server-only$': '<rootDir>/tests/setup/server-only.cjs'},
});
