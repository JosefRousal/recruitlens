import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ active: false });

  const { data } = await supabaseAdmin
    .from("users")
    .select("subscription_status")
    .eq("id", userId)
    .single();

  return NextResponse.json({ active: data?.subscription_status === "active" });
}
