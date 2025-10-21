import express from 'express';
import multer from 'multer';
import path from 'path';
import { protect } from '../middleware/auth.js';

/**
 * Configure Multer storage to save uploaded images into the `uploads/` folder.
 * The filename is prefixed with the current timestamp to reduce collisions.
 */
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

/**
 * Validate that the incoming file is an image (jpg, jpeg or png). If the file
 * type does not match one of these extensions an error is passed to Multer.
 *
 * @param {Object} file The uploaded file object
 * @param {Function} cb Callback provided by Multer
 */
function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png/;
  const extname = filetypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = filetypes.test(file.mimetype);
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Images only!'));
  }
}

// Initialize Multer with the storage config and file filter
const upload = multer({
  storage,
  fileFilter(req, file, cb) {
    checkFileType(file, cb);
  },
});

const router = express.Router();

/**
 * POST /api/upload
 *
 * Protected route used by authenticated users (sellers/admins) to upload
 * product images. Multer handles the file upload and stores the file on
 * disk. The response returns the relative path to the saved image which
 * can be stored on the product document. The client should prefix this
 * path with the API base URL when rendering images.
 */
router.post('/', protect, upload.single('image'), (req, res) => {
  // Normalize Windows path separators to forward slashes for consistency
  const filePath = `/${req.file.path.replace(/\\/g, '/')}`;
  // Build an absolute URL pointing to the uploaded file. Using
  // req.protocol and req.get('host') ensures the correct host and port
  // are included (e.g. http://localhost:5000/uploads/<file>). The
  // frontend can use either the relative path or this absolute URL.
  const fileUrl = `${req.protocol}://${req.get('host')}${filePath}`;
  res.status(201).json({ path: filePath, url: fileUrl });
});

export default router;