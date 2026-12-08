import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";
import ffprobePath from "ffprobe-static";
import ffmpeg from "fluent-ffmpeg";
import ytDlp from "yt-dlp-exec";
import { supabase } from "./supabase";

// Configure FFmpeg
if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

// Configure FFprobe
if (ffprobePath.path) {
  ffmpeg.setFfprobePath(ffprobePath.path);
}

const CHUNK_SECONDS = Number(process.env.CHUNK_SECONDS ?? 60);

interface Job {
  id: string;
  user_id: string;
  source_url: string;
}

export async function processJob(job: Job) {
  // Create temporary working directory
  const workDir = fs.mkdtempSync(
    path.join(os.tmpdir(), "clipforge-")
  );

  const rawVideoPath = path.join(
    workDir,
    "source.mp4"
  );

  try {
    console.log("----------------------------------------");
    console.log(`Starting job: ${job.id}`);
    console.log(`Source URL: ${job.source_url}`);
    console.log("----------------------------------------");

    // --------------------------------------------------
    // 1. Mark job as processing
    // --------------------------------------------------

    console.log("STEP 1: Marking job as processing...");

    await markStatus(
      job.id,
      "processing"
    );

    // --------------------------------------------------
    // 2. Download YouTube video
    // --------------------------------------------------

    console.log("STEP 2: Downloading video...");

 await ytDlp(job.source_url, {
  output: rawVideoPath,
  format: "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
  mergeOutputFormat: "mp4",
  noPlaylist: true,
  ffmpegLocation: ffmpegPath ?? undefined,
});

    console.log("Video download completed.");

    // Check whether file exists
    if (!fs.existsSync(rawVideoPath)) {
      throw new Error(
        "Downloaded video file was not created."
      );
    }

    console.log(
      `Video saved to: ${rawVideoPath}`
    );

    // --------------------------------------------------
    // 3. Get video duration
    // --------------------------------------------------

    console.log(
      "STEP 3: Getting video duration..."
    );

    const durationSeconds =
      await getDuration(rawVideoPath);

    console.log(
      `Video duration: ${durationSeconds.toFixed(2)} seconds`
    );

    if (durationSeconds <= 0) {
      throw new Error(
        "Could not determine video duration."
      );
    }

    // Calculate number of chunks
    const chunkCount = Math.ceil(
      durationSeconds / CHUNK_SECONDS
    );

    console.log(
      `Total chunks to create: ${chunkCount}`
    );

    // --------------------------------------------------
    // 4. Create chunks
    // --------------------------------------------------

    console.log(
      "STEP 4: Creating video chunks..."
    );

    for (
      let i = 0;
      i < chunkCount;
      i++
    ) {
      const startTime =
        i * CHUNK_SECONDS;

      // Calculate remaining duration
      const remainingDuration =
        durationSeconds - startTime;

      // Make sure the final chunk isn't longer
      // than the actual remaining video
      const currentChunkDuration =
        Math.min(
          CHUNK_SECONDS,
          remainingDuration
        );

      const chunkPath = path.join(
        workDir,
        `chunk-${i}.mp4`
      );

      console.log("----------------------------------------");
      console.log(
        `Creating chunk ${i + 1}/${chunkCount}`
      );
      console.log(
        `Start time: ${startTime.toFixed(2)} seconds`
      );
      console.log(
        `Duration: ${currentChunkDuration.toFixed(2)} seconds`
      );

      // Cut video
      await cutChunk(
        rawVideoPath,
        chunkPath,
        startTime,
        currentChunkDuration
      );

      console.log(
        `Chunk ${i} created successfully.`
      );

      // --------------------------------------------------
      // 5. Upload chunk to Supabase Storage
      // --------------------------------------------------

      const storagePath =
        `${job.user_id}/${job.id}/chunk-${i}.mp4`;

      console.log(
        `Uploading chunk ${i} to Supabase Storage...`
      );

      const fileBuffer =
        fs.readFileSync(chunkPath);

      const {
        error: uploadError,
      } = await supabase.storage
        .from("clips")
        .upload(
          storagePath,
          fileBuffer,
          {
            contentType: "video/mp4",
            upsert: true,
          }
        );

      if (uploadError) {
        throw uploadError;
      }

      console.log(
        `Chunk ${i} uploaded successfully.`
      );

      // --------------------------------------------------
      // 6. Save chunk information to database
      // --------------------------------------------------

      console.log(
        `Saving chunk ${i} information to database...`
      );

      const {
        error: insertError,
      } = await supabase
        .from("clips")
        .insert({
          job_id: job.id,
          user_id: job.user_id,
          storage_path: storagePath,
          chunk_index: i,
          duration_seconds:
            Math.round(
              currentChunkDuration
            ),
        });

      if (insertError) {
        throw insertError;
      }

      console.log(
        `Chunk ${i} database record created.`
      );
    }

    // --------------------------------------------------
    // 7. Mark job as completed
    // --------------------------------------------------

    console.log(
      `STEP 5: Marking job ${job.id} as completed...`
    );

    await markStatus(
      job.id,
      "completed"
    );

    console.log("----------------------------------------");
    console.log(
      `SUCCESS: Job ${job.id} completed successfully.`
    );
    console.log("----------------------------------------");

  } catch (err) {
    console.error("----------------------------------------");
    console.error(
      `Job ${job.id} failed:`
    );
    console.error(err);
    console.error("----------------------------------------");

    try {
      await markStatus(
        job.id,
        "failed"
      );
    } catch (statusError) {
      console.error(
        "Failed to mark job as failed:",
        statusError
      );
    }

  } finally {
    // --------------------------------------------------
    // 8. Delete temporary files
    // --------------------------------------------------

    console.log(
      `Cleaning temporary files for job ${job.id}...`
    );

    fs.rmSync(
      workDir,
      {
        recursive: true,
        force: true,
      }
    );

    console.log(
      `Finished job ${job.id}`
    );
  }
}

// ======================================================
// Get video duration using FFprobe
// ======================================================

function getDuration(
  filePath: string
): Promise<number> {
  return new Promise(
    (resolve, reject) => {
      ffmpeg.ffprobe(
        filePath,
        (err, data) => {
          if (err) {
            return reject(err);
          }

          const duration =
            data.format.duration ?? 0;

          resolve(duration);
        }
      );
    }
  );
}

// ======================================================
// Cut video chunk using FFmpeg
// ======================================================

function cutChunk(
  input: string,
  output: string,
  startTime: number,
  duration: number
): Promise<void> {
  return new Promise(
    (resolve, reject) => {
      ffmpeg(input)
        .setStartTime(startTime)
        .setDuration(duration)
        .output(output)

        .on(
          "start",
          (commandLine) => {
            console.log(
              `FFmpeg command: ${commandLine}`
            );
          }
        )

        .on(
          "end",
          () => {
            console.log(
              `FFmpeg finished: ${output}`
            );

            resolve();
          }
        )

        .on(
          "error",
          (err) => {
            console.error(
              "FFmpeg error:",
              err
            );

            reject(err);
          }
        )

        .run();
    }
  );
}

// ======================================================
// Update processing job status
// ======================================================

async function markStatus(
  jobId: string,
  status:
    | "processing"
    | "completed"
    | "failed"
) {
  const {
    error,
  } = await supabase
    .from("processing_jobs")
    .update({
      status,
    })
    .eq("id", jobId);

  if (error) {
    console.error(
      `Failed to update job ${jobId} status:`,
      error
    );

    throw error;
  }
}
