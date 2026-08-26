/* ==========================================================================
   MATH DROP - BUILD SCRIPT
   Build task executor for bundling and preparing release artifacts.
   ========================================================================== */

const fs = require('fs');
const path = require('path');

console.log('⚡ Running Math Drop Build Task...');

const distDir = path.join(__dirname, '../dist');
if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
}

console.log('✅ Build completed successfully!');
