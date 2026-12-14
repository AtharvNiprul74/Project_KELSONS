import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cloudinary, { PRODUCT_FOLDER } from './cloudinary.js'

// Old product images were saved in backend/uploads. New images go to Cloudinary.
const here = path.dirname(fileURLToPath(import.meta.url))
export const uploadDir = path.join(here, '..', 'uploads')

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

// The image is kept in memory only long enough to send it to Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB, one file
  fileFilter: (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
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

// Checks the first bytes of the image: is it really a JPG, PNG or WEBP?
export function looksLikeImage(buf) {
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  const isPng = buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))
  const isWebp = buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP'
  return isJpg || isPng || isWebp
}

// Sends an image to Cloudinary. Returns the secure URL and the public_id (needed to delete it later).
// Large photos are shrunk to fit 1200 x 1200 px and compressed automatically.
export function uploadProductImage(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: PRODUCT_FOLDER,
        resource_type: 'image',
        transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto' }],
      },
      (err, result) => (err ? reject(err) : resolve({ url: result.secure_url, publicId: result.public_id }))
    )
    stream.end(buffer)
  })
}

// Removes an image from Cloudinary. Does nothing when there is no public_id (old local images).
export async function deleteProductImage(publicId) {
  if (!publicId) return
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
  } catch (err) {
    console.error('Could not delete Cloudinary image', publicId, err.message)
  }
}

// Old local images: remove the file of a product that was deleted or replaced.
// Only files inside the uploads folder are touched.
export function deleteImageFile(imagePath) {
  if (imagePath && imagePath.startsWith('/uploads/')) {
    const fileName = path.basename(imagePath)
    fs.unlink(path.join(uploadDir, fileName), () => {})
  }
}

// Old local images are stored as "/uploads/abc.jpg". The browser needs the full address of the backend.
// Cloudinary links and old images like "/products/product-1.jpg" stay unchanged.
export function publicImageUrl(imagePath) {
  if (imagePath && imagePath.startsWith('/uploads/')) {
    const base = process.env.PUBLIC_URL || 'http://localhost:' + (process.env.PORT || 5000)
    return base.replace(/\/$/, '') + imagePath
  }
  return imagePath
}
