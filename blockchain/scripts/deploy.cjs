const hre = require("hardhat");

async function main() {
  const SOSEvidence = await hre.ethers.getContractFactory("SOSEvidence");
  const sos = await SOSEvidence.deploy();

  await sos.waitForDeployment(); // ✅ correct for v6

  const address = await sos.getAddress(); // ✅ correct way

  console.log("SOSEvidence deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});