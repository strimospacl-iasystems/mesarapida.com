/**
 * menuUpload.ts
 * POST /api/menu/:id/gif — sube un video y lo convierte a GIF 9:16 vertical.
 */
import { Router, Response } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { authMiddleware, AuthRequest, requireRole } from '../middleware/auth';
import { DATA_DIR } from '../db/tenantPool';
import { videoToGif } from '../services/gifProcessor';

const router = Router();
router.use(authMiddleware);

// ── Multer config: guardar en tmp ────────────────────────────
const TMP_DIR = path.join(DATA_DIR, 'uploads', 'tmp');
fs.mkdirSync(TMP_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, TMP_DIR),
  filename:    (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB max
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('video/')) cb(null, true);
    else cb(new Error('Solo se aceptan archivos de video'));
  },
});

// POST /api/menu/:id/gif
router.post(
  '/:id/gif',
  requireRole('manager'),
  upload.single('video'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: 'No se recibió ningún video' });
      return;
    }

    const item = req.store.getMenuItemById(req.params.id);
    if (!item) {
      fs.unlinkSync(req.file.path);
      res.status(404).json({ error: 'Plato no encontrado' });
      return;
    }

    const slug      = req.tenantSlug;
    const outDir    = path.join(DATA_DIR, 'uploads', slug);
    fs.mkdirSync(outDir, { recursive: true });

    const outFile   = path.join(outDir, `${item.id}.gif`);
    const startSec  = parseFloat(req.body?.start ?? '0') || 0;
    const endSec    = parseFloat(req.body?.end ?? '0') || 0;

    try {
      await videoToGif(req.file.path, outFile, { startSeconds: startSec, endSeconds: endSec || undefined });
    } catch (err: any) {
      fs.unlinkSync(req.file.path);
      res.status(500).json({ error: `Error procesando video: ${err.message}` });
      return;
    } finally {
      // Siempre eliminar el tmp
      try { fs.unlinkSync(req.file.path); } catch {}
    }

    const gifUrl = `/uploads/${slug}/${item.id}.gif`;
    req.store.updateMenuItem(item.id, { gif_url: gifUrl } as any);

    res.json({ gif_url: gifUrl, item: req.store.getMenuItemById(item.id) });
  }
);

export default router;
