import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

const rootDirectory = process.cwd();
const directoriesToScan = ['src', 'tests', 'scripts'];
const filesToCheck = [];

const collectJavaScriptFiles = (directoryPath) => {
  const entries = fs.readdirSync(directoryPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      collectJavaScriptFiles(fullPath);
      continue;
    }

    if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.mjs'))) {
      filesToCheck.push(fullPath);
    }
  }
};

for (const directory of directoriesToScan) {
  const fullDirectoryPath = path.join(rootDirectory, directory);

  if (fs.existsSync(fullDirectoryPath)) {
    collectJavaScriptFiles(fullDirectoryPath);
  }
}

let hasFailure = false;

for (const filePath of filesToCheck) {
  const result = spawnSync(process.execPath, ['--check', filePath], { stdio: 'inherit' });

  if (result.status !== 0) {
    hasFailure = true;
  }
}

if (hasFailure) {
  process.exit(1);
}

console.log(`Syntax check passed for ${filesToCheck.length} files.`);