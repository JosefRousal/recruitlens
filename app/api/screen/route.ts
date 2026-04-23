import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { screenResumes } from "@/lib/anthropic";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { user } = await supabaseAdmin
    .from("users")
    .select("subscription_status")
    .eq("id", userId)
    .single()
    .then((r) => ({ user: r.data }));

  if (!user || user.subscription_status !== "active") {
    return NextResponse.json(
      { error: "Active subscription required" },
      { status: 403 }
    );
  }

  const formData = await req.formData();
  const jobDescription = formData.get("jobDescription") as string;
  const title = formData.get("title") as string;
  const resumeFiles = formData.getAll("resumes") as File[];

  if (!jobDescription || !title || resumeFiles.length === 0) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (resumeFiles.length > 20) {
    return NextResponse.json({ error: "Maximum 20 resumes per screening" }, { status: 400 });
  }

  const { data: screening, error: screeningError } = await supabaseAdmin
    .from("screenings")
    .insert({ user_id: userId, title, job_description: jobDescription, status: "processing" })
    .select()
    .single();

  if (screeningError || !screening) {
    return NextResponse.json({ error: "Failed to create screening" }, { status: 500 });
  }

  const resumes: Array<{ name: string; content: string }> = [];

  for (const file of resumeFiles) {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = file.name.split(".").pop()?.toLowerCase();

    let text = "";
    if (ext === "pdf") {
      const pdfParseModule = await import("pdf-parse");
      const pdfParse = (pdfParseModule as unknown as { default: (buf: Buffer) => Promise<{ text: string }> }).default ?? pdfParseModule;
      const parsed = await pdfParse(buffer);
      text = parsed.text;
    } else {
      text = buffer.toString("utf-8");
    }

    const candidateName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ");
    resumes.push({ name: candidateName, content: text.slice(0, 8000) });

    const filePath = `${userId}/${screening.id}/${file.name}`;
    await supabaseAdmin.storage.from("resumes").upload(filePath, buffer, {
      contentType: file.type,
      upsert: true,
    });

    await supabaseAdmin.from("candidates").insert({
      screening_id: screening.id,
      name: candidateName,
      resume_text: text.slice(0, 8000),
      resume_file_path: filePath,
    });
  }

  try {
    const results = await screenResumes(jobDescription, resumes);

    for (const result of results) {
      await supabaseAdmin
        .from("candidates")
        .update({
          score: result.score,
          strengths: result.strengths,
          gaps: result.gaps,
          rationale: result.rationale,
        })
        .eq("screening_id", screening.id)
        .eq("name", result.name);
    }

    await supabaseAdmin
      .from("screenings")
      .update({ status: "done" })
      .eq("id", screening.id);

    return NextResponse.json({ screeningId: screening.id, results });
  } catch (err) {
    await supabaseAdmin
      .from("screenings")
      .update({ status: "error" })
      .eq("id", screening.id);
    console.error("Screen error:", err);
    return NextResponse.json({ error: "AI processing failed" }, { status: 500 });
  }
}
