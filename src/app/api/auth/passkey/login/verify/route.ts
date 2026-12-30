import { NextResponse, type NextRequest } from "next/server";
import { verifyAuthenticationResponse, type AuthenticationResponseJSON } from "@simplewebauthn/server";
import {
  CHALLENGE_COOKIE,
  createSessionToken,
  SESSION_COOKIE,
  verifyChallengeToken,
} from "@/lib/auth";
import { getPasskey, updatePasskeyCounter } from "@/lib/db";
import {
  clearCookie,
  getWebAuthnConfig,
  setSessionCookie,
  toTransports,
} from "@/lib/webauthn";

export async function POST(request: NextRequest) {
  let credential: AuthenticationResponseJSON | undefined;
  try {
    ({ credential } = await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!credential?.id) {
    return NextResponse.json({ error: "Credential payload required" }, { status: 400 });
  }

  const expectedChallenge = verifyChallengeToken(request.cookies.get(CHALLENGE_COOKIE)?.value);
  if (!expectedChallenge) {
    return NextResponse.json({ error: "Login challenge expired" }, { status: 400 });
  }

  const passkey = await getPasskey(credential.id);
  if (!passkey) {
    return NextResponse.json({ error: "Unrecognized passkey" }, { status: 401 });
  }

  const { rpID, origin } = getWebAuthnConfig();
  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response: credential,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: {
        id: passkey.id,
        publicKey: Buffer.from(passkey.public_key, "base64url"),
        counter: passkey.counter,
        transports: toTransports(passkey.transports),
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Passkey verification failed" }, { status: 401 });
  }

  if (!verification.verified) {
    return NextResponse.json({ error: "Passkey verification failed" }, { status: 401 });
  }

  await updatePasskeyCounter(passkey.id, verification.authenticationInfo.newCounter);

  const sessionToken = createSessionToken();
  const response = NextResponse.json({ ok: true });
  clearCookie(response, CHALLENGE_COOKIE);
  setSessionCookie(response, SESSION_COOKIE, sessionToken);
  return response;
}
