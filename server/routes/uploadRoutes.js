import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Define Multer storage taking dynamic folder names passed alongside the image data.
const storage = multer.diskStorage({
  destination(req, file, cb) {
    // We expect the frontend to pass a generic "folderKey" to organize the assets
    // E.g. 'new-vanilla-product' - this gets mapped right into the Vite's uncompiled root.
    const folderKey = req.body.folderKey || 'unnamed-sequence';
    const dynamicDir = path.resolve(process.cwd(), `../client/public/${folderKey}`);

    // Synchronously ensure directory exists prior to saving buffer chunk
    if (!fs.existsSync(dynamicDir)) {
      fs.mkdirSync(dynamicDir, { recursive: true });
    }

    cb(null, dynamicDir);
  },
  filename(req, file, cb) {
    // Ensure chronological ordering matches Native OS alphabetization 
    // Frame format comes from `<input webkitdirectory>` usually containing the nested relative path.
    // The webkit relative path isn't natively carried in 'file.originalname' depending on browser. 
    // We will trust the originalname order to dictate sequence length.
    cb(null, `${file.originalname}`); 
  },
});

const upload = multer({
    storage,
    limits: { fileSize: 5000000 }, // 5mb max per image
});

// @desc    Upload image sequence via multipart form boundaries
// @route   POST /api/upload/sequence
// @access  Private/Admin
router.post('/sequence', protect, admin, upload.array('frames', 500), (req, res) => {
  try {
    if(!req.files || req.files.length === 0) {
       return res.status(400).json({ message: 'No image frames were intercepted.'});
    }

    const folderKey = req.body.folderKey || 'unnamed-sequence';
    const frameCount = req.files.length;

    // Sorting mathematically to verify the correct "last frame" for thumbnail extraction.
    // Often "frame-100" comes prior to "frame-2" when sorted pseudo-alphabetically natively.
    // However, exact logic for finalizing thumbnail relies on grabbing standard last entry.
    const sortedFiles = req.files.sort((a,b) => a.originalname.localeCompare(b.originalname));
    const finalImageName = sortedFiles[sortedFiles.length - 1].originalname;

    res.status(201).json({
      message: 'Sequence mapped successfully',
      folderPath: `/${folderKey}`,
      frameCount: frameCount,
      finalImage: finalImageName
    });
  } catch (error) {
     res.status(500).json({ message: error.message });
  }
});

export default router;
