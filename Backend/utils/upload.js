import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import 'dotenv/config'

// Uploaded product images are saved in backend/uploads (created automatically)
const here = path.dirname(fileURLToPath(import.meta.url))
export const uploadDir = path.join(here, '..', 'uploads')
fs.mkdirSync(uploadDir, { recursive: true })

const extensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    // We make the file name ourselves. The name of the uploaded file is never used.
    const name = Date.now() + '-' + crypto.randomBytes(6).toString('hex') + extensions[file.mimetype]
    cb(null, name)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB, one file
  fileFilter: (req, file, cb) => {
    if (extensions[file.mimetype]) {
      cb(null, true)
    } else {
      cb(new Error('Only JPG, PNG or WEBP images are allowed.'))
    }
  },
})

// Middleware: reads one file from the form field "image" and answers 400 if it is not acceptable
export function uploadImage(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : err.message
      return res.status(400).json({ message })
    }
    next()
  })
}

// Checks the first bytes of the saved file: is it really a JPG, PNG or WEBP?
export function looksLikeImage(filePath) {
  const buf = Buffer.alloc(12)
  const fd = fs.openSync(filePath, 'r')
  fs.readSync(fd, buf, 0, 12, 0)
  fs.closeSync(fd)

  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  const isPng = buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))
  const isWebp = buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP'
  return isJpg || isPng || isWebp
}

// Remove a file that multer just saved (used when the form turns out to be invalid)
export function removeUploadedFile(file) {
  if (file) fs.unlink(file.path, () => {})
}

// Remove the image of a deleted product (only files inside the uploads folder)
export function deleteImageFile(imagePath) {
  if (imagePath && imagePath.startsWith('/uploads/')) {
    const fileName = path.basename(imagePath)
    fs.unlink(path.join(uploadDir, fileName), () => {})
  }
}

// The database stores "/uploads/abc.jpg". The browser needs the full address of the backend.
// Old images like "/products/product-1.jpg" (in the frontend public folder) stay unchanged.
export function publicImageUrl(imagePath) {
  if (imagePath && imagePath.startsWith('/uploads/')) {
    const base = process.env.PUBLIC_URL || 'http://localhost:' + (process.env.PORT || 5000)
    return base.replace(/\/$/, '') + imagePath
  }
  return imagePath
}
