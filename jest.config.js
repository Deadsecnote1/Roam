module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^immer$': '<rootDir>/node_modules/immer/dist/cjs/index.js',
    '^react-redux$': '<rootDir>/node_modules/react-redux/dist/cjs/index.js',
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  testMatch: ['<rootDir>/tests/**/*.test.ts', '<rootDir>/tests/**/*.test.tsx'],
  collectCoverageFrom: [
    'src/features/**/*Slice.ts',
    'src/features/**/model.ts',
    'src/features/auth/validation.ts',
    'src/shared/storage/*.ts',
    '!src/shared/storage/*.web.ts',
  ],
};
