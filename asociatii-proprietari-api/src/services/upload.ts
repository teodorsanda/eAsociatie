import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

// Configure upload directory
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '10485760'); // 10MB default

// Ensure upload directories exist
const ensureDir = (dir: string): void => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = UPLOAD_DIR;
    
    // Determine subdirectory based on file type
    if (file.fieldname === 'avatar') {
      uploadPath = path.join(UPLOAD_DIR, 'avatars');
    } else if (file.fieldname === 'document') {
      uploadPath = path.join(UPLOAD_DIR, 'documents');
    } else if (file.fieldname === 'expense') {
      uploadPath = path.join(UPLOAD_DIR, 'expenses');
    }
    
    ensureDir(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: originalname_timestamp_uuid.ext
    const ext = path.extname(file.originalname);
    const filename = `${Date.now()}_${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// File filter for images
const imageFileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedImageTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tip de fișier invalid. Se acceptă doar imagini: JPEG, PNG, GIF, WebP'));
  }
};

// File filter for documents
const documentFileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedDocumentTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
  ];
  if (allowedDocumentTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tip de document invalid. Se acceptă: PDF, DOC, DOCX, XLS, XLSX, JPEG, PNG'));
  }
};

// Multer configurations
export const uploadAvatar = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB for avatars
  },
});

export const uploadDocument = multer({
  storage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE, // 10MB for documents
  },
});

export const uploadExpense = multer({
  storage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

// Helper to delete old file
export const deleteFile = (filePath: string): void => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error deleting file:', error);
  }
};

// Get public URL for uploaded file
export const getFileUrl = (filename: string, type: 'avatars' | 'documents' | 'expenses'): string => {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  return `${baseUrl}/uploads/${type}/${filename}`;
};

export default {
  uploadAvatar,
  uploadDocument,
  uploadExpense,
  deleteFile,
  getFileUrl,
};
