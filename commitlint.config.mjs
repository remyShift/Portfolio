const LONGEST_TITLE = 70;

const config = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', LONGEST_TITLE],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};

export default config;
