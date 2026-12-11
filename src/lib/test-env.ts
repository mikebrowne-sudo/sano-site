// Test environment switch.
//
// A deploy preview becomes a TEST environment when NEXT_PUBLIC_SANO_ENV is
// "test" (set for the Netlify deploy-preview context only). In a test
// environment:
//   - the database must be the separate test project, never production
//     (enforced here, every time a database client is created);
//   - emails are not delivered to their real recipients (lib/resend-client);
//   - text messages are not sent (lib/notifications/twilio);
//   - a live Stripe key is refused (lib/stripe);
//   - a banner says so on every page (components/TestEnvBanner).
//
// Production never sets the variable, so none of this changes production.

/** The production Supabase project. Project refs are public, not secret. */
export const PRODUCTION_SUPABASE_REF = 'rcfzlvablzehyawmrdqs'

/** The test Supabase project (sano-test, in the free Sano Development org). */
export const TEST_SUPABASE_REF = 'sfwxsnfvryuaxkczcikw'

export function isTestEnv(): boolean {
  return process.env.NEXT_PUBLIC_SANO_ENV === 'test'
}

export function isProductionDatabase(url: string | undefined | null): boolean {
  return !!url && url.includes(PRODUCTION_SUPABASE_REF)
}

/**
 * The Supabase URL to connect to. Throws rather than let a test
 * environment talk to the production database.
 */
export function supabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  if (isTestEnv() && isProductionDatabase(url)) {
    throw new Error(
      'Refusing to connect: this is a test environment but it is configured with the PRODUCTION database. ' +
      'Set the deploy-preview Supabase variables to the test project.',
    )
  }
  // And the other way round: the live site must never run on the test
  // database (for example if a preview value were saved against Production).
  if (!isTestEnv() && url && url.includes(TEST_SUPABASE_REF)) {
    throw new Error(
      'Refusing to connect: this is NOT a test environment but it is configured with the TEST database. ' +
      'Check the Supabase variables for this deploy context.',
    )
  }
  return url
}
