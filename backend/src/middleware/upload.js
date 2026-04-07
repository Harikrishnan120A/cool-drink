const path = require('node:path');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => {
    callback(null, path.resolve(__dirname, '../../uploads'));
  },
  filename: (_request, file, callback) => {
    const safeName = file.originalname.replace(/\s+/g, '-').toLowerCase();
    const extension = path.extname(safeName);
    const baseName = path.basename(safeName, extension).replace(/[^a-z0-9-_]/g, '');
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${baseName}${extension}`;

    callback(null, uniqueName);
  },
});

const fileFilter = (_request, file, callback) => {
  if (file.mimetype.startsWith('image/')) {
    callback(null, true);
    return;
  }

  callback(new Error('Only image files are allowed.'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = upload;
