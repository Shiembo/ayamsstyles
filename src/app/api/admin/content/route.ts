import { NextResponse } from "next/server";
import {
  saveCollaborators,
  saveCouples,
  savePolicies,
  saveProcess,
  saveQuestions,
  saveQuotes,
  saveServices,
  saveSettings,
  saveIllustrations,
  saveStory,
} from "@/lib/content";
import { denyGuest, failure } from "@/lib/http";
import {
  parseCollaborators,
  parseCouples,
  parsePolicies,
  parseProcess,
  parseQuestions,
  parseQuotes,
  parseServices,
  parseSettings,
  parseIllustrations,
  parseStory,
} from "@/lib/parse";

export async function POST(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  try {
    const body = (await request.json()) as { kind?: string; items?: unknown; story?: unknown; settings?: unknown; illustrations?: unknown; draft?: boolean };
    switch (body.kind) {
      case "couples":
        await saveCouples(parseCouples(body.items));
        break;
      case "services":
        await saveServices(parseServices(body.items));
        break;
      case "process":
        await saveProcess(parseProcess(body.items));
        break;
      case "questions":
        await saveQuestions(parseQuestions(body.items));
        break;
      case "quotes":
        await saveQuotes(parseQuotes(body.items));
        break;
      case "collaborators":
        await saveCollaborators(parseCollaborators(body.items));
        break;
      case "policies":
        await savePolicies(parsePolicies(body.items), body.draft !== false);
        break;
      case "story":
        await saveStory(parseStory(body.story));
        break;
      case "illustrations":
        await saveIllustrations(parseIllustrations(body.illustrations));
        break;
      case "settings":
        await saveSettings(parseSettings(body.settings));
        break;
      default:
        return NextResponse.json({ error: "Unknown section." }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
