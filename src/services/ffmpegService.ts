import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs/promises';

export interface ExtractAudioOptions {
  inputPath: string;
  outputPath: string;
  onProgress?: (progress: number) => void;
}

export const extractAudioFromVideo = async ({
  inputPath,
  outputPath,
  onProgress
}: ExtractAudioOptions): Promise<string> => {
  return new Promise((resolve, reject) => {
    const command = ffmpeg(inputPath)
      .output(outputPath)
      .audioCodec('libmp3lame')
      .audioQuality(2) // 0-9, lower is better
      .noVideo()
      .format('mp3');

    if (onProgress) {
      command.on('progress', (progress) => {
        if (progress.percent !== undefined) {
          onProgress(progress.percent);
        }
      });
    }

    command.on('end', () => {
      resolve(outputPath);
    });

    command.on('error', (err, stdout, stderr) => {
      reject(new Error(`FFmpeg extraction failed: ${err.message}`));
    });

    command.run();
  });
};

export const cleanupTempFiles = async (...paths: string[]) => {
  for (const filePath of paths) {
    try {
      await fs.unlink(filePath);
    } catch (err) {
      console.warn(`Failed to delete ${filePath}:`, err);
    }
  }
};
