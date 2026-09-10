const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const gradleCache = path.join(os.homedir(), '.gradle', 'caches', 'modules-2', 'files-2.1', 'com.facebook.react', 'react-android', '0.86.3');

if (!fs.existsSync(gradleCache)) {
  console.log('Gradle cache path not found:', gradleCache);
  process.exit(0);
}

function findAars(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(findAars(filePath));
    } else if (file.endsWith('.aar')) {
      results.push(filePath);
    }
  });
  return results;
}

const aars = findAars(gradleCache);
console.log('Found AAR files:', aars);

aars.forEach(aarPath => {
  const tempZip = aarPath + '.zip';
  const tempDir = path.join(os.tmpdir(), 'aar_temp_' + Date.now());
  fs.mkdirSync(tempDir, { recursive: true });
  try {
    console.log('Unzipping with tar:', aarPath);
    execSync(`tar -xf "${aarPath}" -C "${tempDir}"`);

    const headerFile = path.join(tempDir, 'prefab', 'modules', 'reactnative', 'include', 'react', 'renderer', 'core', 'graphicsConversions.h');
    if (fs.existsSync(headerFile)) {
      let content = fs.readFileSync(headerFile, 'utf8');
      if (content.includes('return std::format("{}%", dimension.value);')) {
        content = content.replace(/return std::format\("\{}%", dimension\.value\);/g, 'return std::to_string(dimension.value) + "%";');
        fs.writeFileSync(headerFile, content, 'utf8');
        console.log('Successfully patched header in AAR!');

        const tempOutputZip = path.join(os.tmpdir(), 'output_' + Date.now() + '.zip');
        execSync(`tar -a -cf "${tempOutputZip}" *`, { cwd: tempDir });
        
        fs.unlinkSync(aarPath);
        fs.copyFileSync(tempOutputZip, aarPath);
        fs.unlinkSync(tempOutputZip);
        console.log('Successfully repacked AAR:', aarPath);
      } else {
        console.log('Header already patched in AAR');
      }
    } else {
      console.log('Header file not found in AAR:', headerFile);
    }
  } catch (e) {
    console.error('Error patching AAR:', e.message);
  } finally {
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch(e) {}
  }
});
