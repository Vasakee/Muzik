import { createWalletClient, http } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { sepolia } from "viem/chains"
import { SUBSCRIPTION_ADDRESS, subscriptionAbi } from "@/lib/contracts"

const adminPk = process.env.DEPLOYER_PRIVATE_KEY as `0x${string}` | undefined
const rpcUrl = process.env.SEPOLIA_RPC_URL

if (!adminPk || !rpcUrl) {
  // eslint-disable-next-line no-console
  console.warn("Admin wallet not configured: set DEPLOYER_PRIVATE_KEY and SEPOLIA_RPC_URL")
}

const account = adminPk ? privateKeyToAccount(adminPk) : undefined

export async function creditArtistOnChain(artist: `0x${string}`, amountWei: bigint) {
  if (!account || !rpcUrl) throw new Error("Admin wallet not configured")

  const client = createWalletClient({
    account,
    chain: sepolia,
    transport: http(rpcUrl),
  })

  const tx = await client.writeContract({
    address: SUBSCRIPTION_ADDRESS as `0x${string}`,
    abi: subscriptionAbi as any,
    functionName: "creditArtist",
    args: [artist, amountWei],
  })

  return tx
}


