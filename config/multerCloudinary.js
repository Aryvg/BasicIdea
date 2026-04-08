// backend/config/multerCloudinary.js
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('./cloudinary');

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folder = 'uploads';
    if (file.mimetype.startsWith('image/')) folder = 'images';
    if (file.mimetype.startsWith('video/')) folder = 'videos';
    return {
      folder: folder,
      resource_type: 'auto',
      public_id: file.originalname.split('.')[0],
    };
  },
});

const upload = multer({ storage });

module.exports = upload;
