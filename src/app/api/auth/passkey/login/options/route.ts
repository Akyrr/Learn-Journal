import { NextResponse } from "next/server";
import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { CHALLENGE_COOKIE, createChallengeToken } from "@/lib/auth";
import { listPasskeys } from "@/lib/db";
import { getWebAuthnConfig, setChallengeCookie, toTransports } from "@/lib/webauthn";

export async function POST() {
  const passkeys = await listPasskeys();
  if (passkeys.length === 0) {
    return NextResponse.json({ error: "No passkeys registered yet" }, { status: 400 });
  }

  const { rpID } = getWebAuthnConfig();
  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: "required",
    allowCredentials: passkeys.map((p) => ({
      id: p.id,
      transports: toTransports(p.transports),
    })),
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
