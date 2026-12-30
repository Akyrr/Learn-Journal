import { NextResponse, type NextRequest } from "next/server";
import { verifyRegistrationResponse, type RegistrationResponseJSON } from "@simplewebauthn/server";
import {
  CHALLENGE_COOKIE,
  createSessionToken,
  hasWriteSession,
  SESSION_COOKIE,
  verifyChallengeToken,
  verifySetupSecret,
} from "@/lib/auth";
import { countPasskeys, createPasskey } from "@/lib/db";
import {
  clearCookie,
  getWebAuthnConfig,
  MAX_PASSKEYS,
  setSessionCookie,
} from "@/lib/webauthn";

export async function POST(request: NextRequest) {
  let body: {
    setupSecret?: unknown;
    deviceName?: unknown;
    credential?: RegistrationResponseJSON;
  } = {};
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

  const expectedChallenge = verifyChallengeToken(request.cookies.get(CHALLENGE_COOKIE)?.value);
  if (!expectedChallenge) {
    return NextResponse.json({ error: "Registration challenge expired" }, { status: 400 });
  }

  if (!body.credential) {
    return NextResponse.json({ error: "Credential payload required" }, { status: 400 });
  }

  const deviceName =
    typeof body.deviceName === "string" && body.deviceName.trim()
      ? body.deviceName.trim().slice(0, 60)
      : `Device ${existingCount + 1}`;

  const { rpID, origin } = getWebAuthnConfig();
  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response: body.credential,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Passkey verification failed" }, { status: 400 });
  }

  if (!verification.verified || !verification.registrationInfo) {
    return NextResponse.json({ error: "Passkey verification failed" }, { status: 400 });
  }

  const { credential } = verification.registrationInfo;
  await createPasskey({
    id: credential.id,
    public_key: Buffer.from(credential.publicKey).toString("base64url"),
    counter: credential.counter,
    transports: credential.transports ?? [],
    device_name: deviceName,
  });

  const sessionToken = createSessionToken();
  const response = NextResponse.json({ ok: true });
  clearCookie(response, CHALLENGE_COOKIE);
  setSessionCookie(response, SESSION_COOKIE, sessionToken);
  return response;
}
