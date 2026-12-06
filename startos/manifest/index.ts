import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  /**
   * `fulcrum`, not `shulcrum`, and the flavor in the version is what keeps that honest.
   *
   * StartOS resolves a dependency by package id, and an explorer reaches its indexer at
   * `<id>.startos`. Mempool Guide offers exactly two indexers in a two-value picklist, `fulcrum`
   * and `electrs`, and writes the choice out as a hostname. A package called `shulcrum` is not
   * reachable by either name, however correctly it serves the chain, so #14 is impossible under
   * that id. This is the same move the BLAKE2b node package already makes one layer down, taking
   * `bitcoind` as `#knots:29.4.1:6` rather than inventing an id nothing looks for.
   *
   * The flavor is what stops this being a squat: it tells the registry that this and an ordinary
   * BTC Fulcrum are not interchangeable, and the two cannot be installed side by side.
   */
  id: 'fulcrum',
  title: 'Shulcrum',
  license: 'GPL-3.0-only',
  packageRepo: 'https://github.com/TwentyOneLife/shulcrum-startos',
  upstreamRepo: 'https://github.com/TwentyOneLife/Shulcrum',
  marketingUrl: 'https://github.com/TwentyOneLife/Shulcrum',
  // A web page, not a `bitcoin:` URI. The URI was tried first and StartOS renders it as dead text:
  // the About tab gives Marketing an external-link affordance and gives Donations none, because it
  // only linkifies http and https. Observed on a real install rather than reasoned about.
  //
  // The profile page carries the address, the same URI, and a QR of it, so one click reaches
  // everything a donor needs. It also means the address can be rotated without shipping a new
  // package, which a manifest field cannot do: a manifest is fixed for the life of a version.
  //
  // `instructions.md` still carries the address and QR inline, because StartOS renders that in the
  // service view and copy-paste there beats a round trip to a browser.
  donationUrl: 'https://github.com/TwentyOneLife',
  description: { short, long },
  volumes: ['main'],
  images: {
    shulcrum: {
      source: {
        dockerBuild: {
          dockerfile: 'Dockerfile',
          workdir: '.',
        },
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
