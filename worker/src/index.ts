import "dotenv/config";
import { supabase } from "./supabase";
import { processJob } from "./processJob";
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS ?? 5000);
let isProcessing = false;

async function pollForJobs() {
  if (isProcessing) return; // simple single-job-at-a-time worker for now

  const { data: jobs, error } = await supabase
    .from("processing_jobs")
    .select("id, user_id, source_url")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(1);

  if (error) {
    console.error("Failed to poll jobs:", error);
    return;
  }

  const job = jobs?.[0];
  if (!job) return;

  isProcessing = true;
  console.log(`Processing job ${job.id}...`);
  await processJob(job);
  console.log(`Finished job ${job.id}`);
  isProcessing = false;
}

console.log("Worker started. Polling for jobs...");
setInterval(pollForJobs, POLL_INTERVAL_MS);
pollForJobs(); // run once immediately on startup