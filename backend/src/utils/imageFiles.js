const fs = require('node:fs');
const path = require('node:path');

const uploadsRoot = path.resolve(__dirname, '../../uploads');

const removeUploadedFileByName = (fileName) => {
  if (!fileName) {
    return;
  }

  const safeName = path.basename(fileName);
  const fullPath = path.join(uploadsRoot, safeName);

  if (!fullPath.startsWith(uploadsRoot)) {
    return;
  }

  fs.unlink(fullPath, (error) => {
    if (error && error.code !== 'ENOENT') {
      console.error('Unable to delete image file:', error.message);
    }
  });
};

const removeUploadedFileByUrl = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') {
    return;
  }

  const uploadsPrefix = '/uploads/';

  if (!imageUrl.includes(uploadsPrefix)) {
    return;
  }

  const fileName = imageUrl.split(uploadsPrefix).pop();
  removeUploadedFileByName(fileName);
};

module.exports = {
  removeUploadedFileByName,
  removeUploadedFileByUrl,
};
