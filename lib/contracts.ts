import { createPublicClient, createWalletClient, http } from "viem"
import { sepolia } from "viem/chains"

export const SUBSCRIPTION_ADDRESS = process.env.NEXT_PUBLIC_SUBSCRIPTION_ADDRESS as string

export const subscriptionAbi = [
  {
    inputs: [{ internalType: "uint256", name: "_monthlyPriceWei", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  { inputs: [], name: "monthlyPriceWei", outputs: [{ internalType: "uint256", name: "", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ internalType: "uint256", name: "months", type: "uint256" }], name: "subscribe", outputs: [], stateMutability: "payable", type: "function" },
  { inputs: [{ internalType: "address", name: "listener", type: "address" }], name: "hasAccess", outputs: [{ internalType: "bool", name: "", type: "bool" }], stateMutability: "view", type: "function" },
  { inputs: [{ internalType: "address", name: "artist", type: "address" }, { internalType: "uint256", name: "amountWei", type: "uint256" }], name: "creditArtist", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ internalType: "uint256", name: "amountWei", type: "uint256" }], name: "withdrawEarnings", outputs: [], stateMutability: "nonpayable", type: "function" },
]

export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL),
})


