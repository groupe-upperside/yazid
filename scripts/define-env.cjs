const fs = require('node:fs');
const publicNames = ['NEXT_PUBLIC_PRISMIC_ENVIRONMENT', 'SNIPCART_KEY'];
const secretNames = ['SNIPCART_SECRET_KEY', 'APP_MAILJET_KEY', 'APP_MAILJET_SECRET', 'SLICE_SIMULATOR_SECRET'];
const runtimeFile = process.env.RUNTIME_ENV_FILE;
const values = Object.fromEntries([...publicNames, ...secretNames].map((name) => [name, process.env[name] || (name === 'NEXT_PUBLIC_PRISMIC_ENVIRONMENT' ? 'yazid' : '')]));
for (const name of runtimeFile ? [...publicNames, ...secretNames] : publicNames) {
    if (!values[name].trim()) throw new Error(`Missing ${name}`);
}
for (const [name, value] of Object.entries(values)) {
    if (/[\r\n'\\]/.test(value)) throw new Error(`Unsupported characters in ${name}`);
}
if (!/^[a-z0-9-]+$/.test(values.NEXT_PUBLIC_PRISMIC_ENVIRONMENT)) throw new Error('Invalid Prismic repository');
const render = (names) => names.map((name) => `${name}='${values[name]}'`).join('\n') + '\n';
const writePrivate = (file, content) => { fs.writeFileSync(file, content, {mode: 0o600}); fs.chmodSync(file, 0o600); };
writePrivate('.env', render(publicNames));
if (runtimeFile) writePrivate(runtimeFile, render([...publicNames, ...secretNames]));
if (process.env.GITHUB_ENV) fs.appendFileSync(process.env.GITHUB_ENV, publicNames.map((name) => `${name}=${values[name]}`).join('\n') + '\n');
console.log('Environment files generated.');
