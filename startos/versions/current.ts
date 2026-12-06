import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

const notes =
  'Rebuilt on the current StartOS packaging SDK (start-sdk 4.1.0, requires StartOS ' +
  '0.4.2 or newer). Shulcrum itself is unchanged and the existing index is kept. ' +
  'The new SDK clears the security advisories in the packaging toolchain and fixes a ' +
  'slow memory growth in health checks. Installs from before 2.1.2:3 lose the unused ' +
  'loopback admin line from their config, which fresh installs never had.'

export const current = VersionInfo.of({
  // Marks this as a flavor of `fulcrum` rather than a replacement for it. Upstream is Fulcrum
  // 2.1.2, which is what the number tracks.
  //
  // `blake` and not `blake2b`: the ExVer grammar accepts only `[a-z]` in a flavor, so a digit makes
  // the whole manifest unparseable. The failure is not obvious from the message, which reports a
  // column offset into the version string, so it is written down here rather than rediscovered.
  // The revision after the flavor is ours, not upstream's. It moves whenever this package changes
  // while Fulcrum does not, which is what stops a changed package reaching an installed instance
  // under a version string that already means something else.
  version: '#blake:2.1.2:7',
  releaseNotes: { en_US: notes },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
  // The unflavored version this stands in for. A flavored version never satisfies an unflavored
  // range directly, so without this Mempool Guide's `>=2.1.0:9` never matches and the explorer
  // stays stopped exactly as it is today. Verify at install rather than trusting the arithmetic:
  // this is the line that decides whether #14 works.
  // Deliberately not moved with the revision above. This names the unflavored Fulcrum version this
  // package stands in for, which is still 2.1.2:0; our own packaging revision is not upstream's.
  .satisfies('2.1.2:0')
