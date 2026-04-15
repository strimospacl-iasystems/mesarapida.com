/**
 * gifProcessor.ts
 * Convierte un video a GIF vertical 9:16 (360x640), máximo 2 segundos, 12 fps.
 */
import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

export interface GifOptions {
  startSeconds?: number; // trim start (default 0)
  endSeconds?:   number; // trim end — if 0 or null, use full video up to 2s
  width?:  number;       // default 360
  height?: number;       // default 640
  fps?:    number;       // default 12
}

export async function videoToGif(
  inputPath: string,
  outputPath: string,
  opts: GifOptions = {}
): Promise<void> {
  const {
    startSeconds = 0,
    endSeconds,
    width  = 360,
    height = 640,
    fps    = 12,
  } = opts;

  // Duration: difference, capped at 2s
  const duration = endSeconds && endSeconds > startSeconds
    ? Math.min(endSeconds - startSeconds, 2)
    : 2;

  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .setStartTime(startSeconds)
      .setDuration(duration)
      .outputOptions([
        `-vf`, `fps=${fps},scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}`,
        `-loop`, `0`,
      ])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .run();
  });
}
