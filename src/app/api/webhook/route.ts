import createUser from "@/lib/actions/user.actions";
import { WebhookEvent } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";

export async function POST(req: Request) {
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id") || req.headers.get("svix-id") || "";
  const svix_timestamp = headerPayload.get("svix-timestamp") || req.headers.get("svix-timestamp") || "";
  const svix_signature = headerPayload.get("svix-signature") || req.headers.get("svix-signature") || "";

  if (!process.env.WEBHOOK_SECRET) {
    return new Response("WEBHOOK_SECRET is not set", { status: 500 });
  }

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Missing svix headers", { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const sivx = new Webhook(process.env.WEBHOOK_SECRET);

  try {
    sivx.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    });
  } catch (err) {
    console.error("Webhook verification failed:", err);
    return new Response("Bad Request", { status: 400 });
  }

  const msg = payload as WebhookEvent;
  const eventType = msg.type;

  if (eventType === "user.created") {
    const { id, username, email_addresses, image_url, first_name, last_name } = msg.data;
    const user = await createUser({
      clerkId: id,
      username: username || email_addresses[0]?.email_address.split("@")[0] || id,
      name: `${first_name ?? ""} ${last_name ?? ""}`.trim() || username || email_addresses[0]?.email_address.split("@")[0] || id,
      email: email_addresses[0]?.email_address || "",
      avatar: image_url,
    });

    return NextResponse.json({
      message: "OK",
      user,
    });
  }

  return NextResponse.json({ message: "OK" }, { status: 200 });
}