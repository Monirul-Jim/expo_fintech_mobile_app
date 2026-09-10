const fs = require('fs');
const path = require('path');

const targetFile = 'C:\\Users\\USER\\.gradle\\caches\\9.3.1\\transforms\\d303380a716950c3baf3595ef0ce6ffa\\workspace\\transformed\\react-android-0.86.3-debug\\prefab\\modules\\reactnative\\include\\react\\renderer\\core\\graphicsConversions.h';

if (fs.existsSync(targetFile)) {
  let content = fs.readFileSync(targetFile, 'utf8');
  console.log('Original contains std::format?', content.includes('std::format'));
  content = content.replace(/return std::format\("\{}%", dimension\.value\);/g, 'return std::to_string(dimension.value) + "%";');
  fs.writeFileSync(targetFile, content, 'utf8');
  console.log('Patched file successfully!');
} else {
  console.log('Target file does not exist:', targetFile);
}
