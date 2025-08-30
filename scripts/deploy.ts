import { ethers } from "hardhat"

async function main() {
  const monthlyPriceEth = process.env.SUBSCRIPTION_PRICE_ETH || "0.01"
  const monthlyPriceWei = ethers.parseEther(monthlyPriceEth)

  const Subscription = await ethers.getContractFactory("Subscription")
  const contract = await Subscription.deploy(monthlyPriceWei)
  await contract.waitForDeployment()

  const address = await contract.getAddress()
  console.log("Subscription deployed to:", address)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})


