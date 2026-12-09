import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
const __dirname = process.cwd();
const envConfigFile = process.env.ENV_CONTEXT ? `.env.${process.env.ENV_CONTEXT}` : '.env.local';

dotenv.config({
  path: ['envs/.env', `envs/${envConfigFile}`],
  override: true,
});

const template = fs.readFileSync(path.join(__dirname, 'envs/env.template'), 'utf8');
const env = path.join(__dirname, 'src/environments/environment.ts');

const content = template
  .replace(/\$\{([A-Z0-9_]+)\}/g, (match, varName) => {
    const value = process.env[varName];
    return value ? (/\$/.test(value) ? '' : value) : match;
  })
  .replace(/'([+-]?(?:\d+\.?\d*|\.\d+))'/g, '$1')
  .replace(/'true'/g, true)
  .replace(/'false'/g, false);

fs.writeFileSync(env, content);
