const LONGEST_TITLE = 70;

const config = {
  extends: ['@commitlint/config-conventional'],
  rules: { 'header-max-length': [2, 'always', LONGEST_TITLE] },
};

export default config;
