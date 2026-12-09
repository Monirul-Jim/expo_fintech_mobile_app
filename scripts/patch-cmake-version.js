#!/usr/bin/env node
/**
 * Patches native modules to use CMake 3.31.6 instead of the default 3.22.1.
 * Required on Windows — the project path is long enough to exceed the 260-char
 * limit in older ninja builds.
 */

const fs = require('fs');
const path = require('path');

const CMAKE_VERSION = '3.31.6';

// .kts files: version = "3.31.6" after path = file(...)
const KTS_PATCH = `            version = "${CMAKE_VERSION}"\n`;
const ktsTargets = [
  'react-native-worklets/android/build.gradle.kts',
  'react-native-reanimated/android/build.gradle.kts',
];

for (const target of ktsTargets) {
  const filePath = path.join(__dirname, '..', 'node_modules', target);
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping (not found): ${target}`);
    continue;
  }

  let content = fs.readFileSync(filePath, 'utf8');

  if (content.includes(`version = "${CMAKE_VERSION}"`)) {
    console.log(`Already patched: ${target}`);
    continue;
  }

  const patched = content.replace(
    /(externalNativeBuild\s*\{[\s\S]*?cmake\s*\{[\s\S]*?path\s*=\s*file\([^)]+\)\s*\n)/,
    `$1${KTS_PATCH}`
  );

  if (patched === content) {
    console.warn(`Could not patch (pattern not found): ${target}`);
    continue;
  }

  fs.writeFileSync(filePath, patched, 'utf8');
  console.log(`Patched: ${target}`);
}

// .gradle (Groovy) files: version "3.31.6" after path "CMakeLists.txt"
const GROOVY_PATCH = `      version "${CMAKE_VERSION}"\n`;
const groovyTargets = [
  { file: 'expo-modules-core/android/build.gradle', pattern: /(externalNativeBuild\s*\{[\s\S]*?cmake\s*\{[\s\S]*?path\s*"CMakeLists\.txt"\s*\n)/ },
];

for (const { file, pattern } of groovyTargets) {
  const filePath = path.join(__dirname, '..', 'node_modules', file);
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping (not found): ${file}`);
    continue;
  }

  let content = fs.readFileSync(filePath, 'utf8');

  if (content.includes(`version "${CMAKE_VERSION}"`)) {
    console.log(`Already patched: ${file}`);
    continue;
  }

  const patched = content.replace(pattern, `$1${GROOVY_PATCH}`);

  if (patched === content) {
    console.warn(`Could not patch (pattern not found): ${file}`);
    continue;
  }

  fs.writeFileSync(filePath, patched, 'utf8');
  console.log(`Patched: ${file}`);
}
