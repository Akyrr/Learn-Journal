import { NextResponse, type NextRequest } from "next/server";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import {
  CHALLENGE_COOKIE,
  createChallengeToken,
  hasWriteSession,
  verifySetupSecret,
} from "@/lib/auth";
import { countPasskeys, listPasskeys } from "@/lib/db";
import {
  getWebAuthnConfig,
  MAX_PASSKEYS,
  OWNER_USER_ID,
  OWNER_USER_NAME,
  RP_NAME,
  setChallengeCookie,
  toTransports,
} from "@/lib/webauthn";

export async function POST(request: NextRequest) {
  let body: { setupSecret?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const authed = await hasWriteSession();
  if (!authed) {
    if (typeof body.setupSecret !== "string" || !body.setupSecret) {
      return NextResponse.json({ error: "Setup secret required" }, { status: 401 });
    }
    try {
      if (!verifySetupSecret(body.setupSecret)) {
        return NextResponse.json({ error: "Invalid setup secret" }, { status: 401 });
      }
    } catch {
      return NextResponse.json({ error: "Server is missing SETUP_SECRET" }, { status: 500 });
    }
  }

  const existingCount = await countPasskeys();
  if (existingCount >= MAX_PASSKEYS) {
    return NextResponse.json(
      { error: `Maximum of ${MAX_PASSKEYS} passkeys already registered` },
      { status: 403 },
    );
  }

  const existing = await listPasskeys();
  const { rpID } = getWebAuthnConfig();

  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID,
    userID: OWNER_USER_ID,
    userName: OWNER_USER_NAME,
    attestationType: "none",
    excludeCredentials: existing.map((p) => ({
      id: p.id,
      transports: toTransports(p.transports),
    })),
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "required",
    },
  });

  let challengeToken: string;
  try {
    challengeToken = createChallengeToken(options.challenge);
  } catch {
    return NextResponse.json({ error: "Server is missing AUTH_SECRET" }, { status: 500 });
  }

  const response = NextResponse.json(options);
  setChallengeCookie(response, CHALLENGE_COOKIE, challengeToken);
  return response;
}
