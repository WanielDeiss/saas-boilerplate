import fs from 'fs/promises';
import path from 'path';

// Directory for storing uploads (persistent in Replit)
const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'avatars');

export interface UploadResult {
  url: string;
  key: string;
}

/**
 * Ensure upload directory exists
 */
async function ensureUploadDir(userId: string): Promise<string> {
  const userDir = path.join(UPLOAD_DIR, userId);
  await fs.mkdir(userDir, { recursive: true });
  return userDir;
}

/**
 * Upload a file to local storage
 * @param file - File buffer
 * @param fileName - Original filename
 * @param userId - User ID for namespacing
 * @returns Upload result with URL and key
 */
export async function uploadFile(
  file: Buffer,
  fileName: string,
  userId: string
): Promise<UploadResult> {
  // Generate unique filename: {timestamp}-{filename}
  const timestamp = Date.now();
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const filename = `${timestamp}-${sanitizedFileName}`;

  // Ensure directory exists
  const userDir = await ensureUploadDir(userId);

  // Write file to disk
  const filePath = path.join(userDir, filename);
  await fs.writeFile(filePath, file);

  // Generate key (relative path)
  const key = `avatars/${userId}/${filename}`;

  // Generate public URL (served by Express static middleware)
  const url = `/uploads/${key}`;

  return { url, key };
}

/**
 * Delete a file from local storage
 * @param key - File key to delete (e.g., "avatars/{userId}/{filename}")
 */
export async function deleteFile(key: string): Promise<void> {
  const filePath = path.join(UPLOAD_DIR, '..', key);
  try {
    await fs.unlink(filePath);
  } catch (error) {
    // File doesn't exist, ignore
    console.warn(`File not found for deletion: ${key}`);
  }
}

/**
 * Get file URL from key
 * @param key - File key
 * @returns Public URL
 */
export function getFileUrl(key: string): string {
  return `/uploads/${key}`;
}
