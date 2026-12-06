import { sdk } from './sdk'
import { nodeVersionRange } from './nodeVersion'
import { nodeDescription } from './manifest/i18n'
import { nodeId } from './utils'

/**
 * The node must be archival and must carry a transaction index.
 *
 * This is where this package most sharply diverges from `electrs-pruned-startos`, which it is
 * otherwise modelled on. That package exists to permit a pruned node and states that `txindex`
 * "is not required and must not be requested". Both of those are inverted here, and not by
 * oversight: Fulcrum's own requirements are that the node have `txindex=1` and not be a pruning
 * node. A reader diffing the two packages will find this logic reversed; it is deliberate.
 *
 * Fulcrum does **not** enforce either, which this comment used to claim it did. `Controller.cpp`
 * asks the node for the first transaction after genesis and, when that fails, prints an error
 * banner and carries on serving. So the service starts, both health checks pass, and every
 * `blockchain.transaction.get` fails. Nothing in this dependency block closes that gap either:
 * `kind: 'running'` and a health check id say nothing about a node's settings, and the node's own
 * `index-sync` check is not a substitute, because `getindexinfo` lists only the indexes that are
 * enabled and the node offers three. A node running `blockfilterindex` with `txindex` off reports
 * `index-sync` healthy. It says nothing about pruning at all. The requirements guard in main.ts is
 * what actually enforces this, by asking the node.
 *
 * Both are standing requirements rather than one-time checks, which is why that guard runs on every
 * start. A user who enables pruning after the index is built breaks the service just as surely as
 * one who never disabled it, and the node's own help notes that switching to pruned disables
 * `txindex` along the way.
 *
 * Health checks are the official package's own ids, `bitcoind` and `sync-progress`. Requiring an id
 * a package does not declare is indistinguishable from requiring a failing one: StartOS reads
 * `health[id]`, gets `undefined`, and shows "Required health check not passing" forever, unable to
 * even name the check. `knots-blake2b`'s `node` and `chain` ids do not exist here.
 *
 * Note what that costs us. `chain` was the check that established which chain the node follows, and
 * the official package has no equivalent, because on the chain it was written for the question does
 * not arise. Nothing in this dependency block can tell a BLAKE2b node from an ordinary one: the two
 * share every block up to 961639, so `sync-progress` passes on both. That gap is why the chain guard
 * in main.ts exists, and it is not optional.
 */
/**
 * One node, required, not a picklist.
 *
 * `bitcoind` is the id a BLAKE2b build takes when it is sideloaded over the official package,
 * which is what our target node runs and what this package is built to index.
 *
 * An earlier version required `knots-blake2b` instead, reasoning that a single fixed dependency
 * stops the package being repointed at an 80-byte chain and invalidating its own index, since
 * `extended_headers` cannot be changed once the database exists. That reasoning does not hold: a
 * dependency id is not evidence of a chain, and the two chains share every block up to 961639, so
 * nothing declared here can tell them apart. The chain is checked where it can actually be
 * checked, against the node itself, before the irreversible database is created. See main.ts.
 *
 * Since start-sdk 3.0 this one definition feeds both the manifest and the runtime requirement.
 */
const node = sdk.Dependency.required(nodeId, {
  description: nodeDescription,
  metadata: {
    title: 'Bitcoin Knots',
    // Pinned to a commit, not to `refs/heads/30.x` as the template has it. `start-cli` fetches
    // this at pack time and embeds the result in the .s9pk, so a branch ref means a build that
    // reaches the network for an unpinned resource and can embed different bytes tomorrow than
    // it did today. Verified identical to what the branch serves at the time of pinning.
    icon: 'https://raw.githubusercontent.com/Start9Labs/bitcoin-core-startos/a7c9962d26cdccfee02e6bc670732ff7feb5bcc6/dep-icon.svg',
  },
  versionRange: nodeVersionRange,
  kind: 'running',
  healthChecks: ['bitcoind', 'sync-progress'],
})

export const dependencies = sdk.Dependencies.of().addDependency(node)
