const fs = require('node:fs');
const path = require('node:path');

const projectDirectory = __dirname;
const outputDirectory = path.join(projectDirectory, 'dist');
const pages = ['index.html', '404.html'];
const requiredFiles = [...pages, 'css/style.css', 'js/main.js'];
const directories = [
  { name: 'css', extensions: new Set(['.css']) },
  { name: 'js', extensions: new Set(['.js']) },
  { name: 'assets', extensions: new Set(['.svg', '.png']) },
  { name: 'fonts', extensions: new Set(['.woff2', '.txt']) },
];

for (const relativePath of requiredFiles) {
  if (!fs.existsSync(path.join(projectDirectory, relativePath))) {
    throw new Error(`Не найден обязательный файл: ${relativePath}`);
  }
}

for (const { name } of directories) {
  const sourceDirectory = path.join(projectDirectory, name);
  if (!fs.existsSync(sourceDirectory) || !fs.statSync(sourceDirectory).isDirectory()) {
    throw new Error(`Не найдена папка: ${name}`);
  }
}

fs.rmSync(outputDirectory, { recursive: true, force: true });
fs.mkdirSync(outputDirectory, { recursive: true });
for (const page of pages) {
  fs.copyFileSync(path.join(projectDirectory, page), path.join(outputDirectory, page));
}

for (const { name, extensions } of directories) {
  fs.cpSync(path.join(projectDirectory, name), path.join(outputDirectory, name), {
    recursive: true,
    filter(sourcePath) {
      return fs.statSync(sourcePath).isDirectory() || extensions.has(path.extname(sourcePath).toLowerCase());
    },
  });
}

console.log('Готово: сайт скопирован в dist. Откройте dist/index.html.');
