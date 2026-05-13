const { writeFileSync } = require('fs');
const { join } = require('path');

const stripTrailingSlash = (value) => value.replace(/\/+$/, '');

const rawApiBaseUrl = process.env.BOOKCLOUD_API_URL;

if (!rawApiBaseUrl || !rawApiBaseUrl.trim()) {
  console.error(
    'BOOKCLOUD_API_URL is required for production builds.',
  );
  process.exit(1);
}

const apiBaseUrl = stripTrailingSlash(rawApiBaseUrl.trim());

const contents = `export const environment = {
  production: true,
  apiBaseUrl: '${apiBaseUrl}',
};
`;

writeFileSync(
  join(__dirname, '..', 'src', 'environments', 'environment.prod.ts'),
  contents,
  'utf8',
);

console.log(`Wrote environment.prod.ts for deployment (api=${apiBaseUrl})`);
