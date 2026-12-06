import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { cookiePath, dataDir, port } from '../utils'

/**
 * Fulcrum's config is flat `key = value` lines with unquoted values, which is what the SDK's ini
 * helper produces for a flat object. Not toml: toml would quote every string, and Fulcrum reads
 * the quotes as part of the value.
 */
export const shape = z.object({
  /**
   * Fixed true, and deliberately not a setting (#12).
   *
   * It sets the size of each header record on disk, and the header store refuses to open under a
   * record size other than the one it was created with. So this is not a value a user can change;
   * it is a value that, if changed, silently requires a full re-index. The package serves one
   * chain and that chain has 164-byte headers, so there is one correct value and no switch.
   */
  extended_headers: z.literal(true).catch(true),

  /**
   * The node's RPC endpoint over the bridge, written by main.ts at startup.
   *
   * Optional and absent while the node is unresolved. main omits the field rather than writing a
   * placeholder, so the reactive read heals the real address in once the node appears.
   */
  bitcoind: z.string().optional().catch(undefined),

  /**
   * Cookie authentication, so this package never generates, stores or backs up an RPC credential.
   * Fulcrum rejects a config that sets both this and rpcuser/rpcpassword, so those are absent by
   * construction rather than by convention.
   *
   * main.ts writes this on every start. The path is a constant, not derived: the node package has
   * no chain selector and writes its cookie at its datadir root, so there is nothing to derive
   * from. See `utils.ts`, which records why the earlier derivation was removed.
   */
  rpccookie: z.string().catch(cookiePath),

  datadir: z.string().catch(dataDir),

  /**
   * `tcp` binds every interface inside the container on purpose: that binding is what StartOS
   * exports over the LXC bridge, and narrowing it to loopback would leave the Electrum interface
   * and the Mempool Guide path with nothing to reach. Container-internal, not host-exposed.
   *
   * There is no `admin`. Nothing reads it, and an unauthenticated control socket nobody uses is only
   * a liability. Up to start-sdk 2.0.9 the SDK validated file models loosely, so an install from
   * before `:3` kept its loopback `admin` line. From start-sdk 3.0 this shape is strict (`z.object`,
   * on purpose: it also keeps `rpcuser`/`rpcpassword` out, see `rpccookie`), so the first write
   * drops that line and the old installs match fresh ones.
   */
  tcp: z.string().catch(`0.0.0.0:${port}`),

  /**
   * Correctness, not preference. Fulcrum's defaults announce the server to, and pull peers from,
   * Bitcoin's Electrum server network, where this server answers for an incompatible chain. A
   * wallet that found us there would get header and history answers that do not match the chain
   * it thinks it is on.
   */
  peering: z.literal(false).catch(false),
  announce: z.literal(false).catch(false),

  /**
   * RocksDB memory, MiB. Fulcrum 2.x removed fast-sync and routes this through db_mem instead.
   *
   * Coerced, because an ini file has no numbers. The parser returns `"4096"` for `db_mem = 4096`,
   * which a bare `z.number()` rejects and `.catch(undefined)` then swallows, so main's next write
   * of this file would silently delete whatever the user had tuned.
   */
  db_mem: z.coerce.number().optional().catch(undefined),
})

export const confFile = FileHelper.ini(
  {
    base: sdk.volumes.main,
    subpath: 'fulcrum.conf',
  },
  shape,
  // Fulcrum accepts both spellings; the spaced form matches its own shipped example config, so a
  // user comparing the two is reading the same shape.
  { whitespace: true },
)
