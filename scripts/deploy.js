import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("Deploying BlockHealth system...");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Deploy the main BlockHealth contract
  const BlockHealth = await hre.ethers.getContractFactory("BlockHealth");
  const blockHealth = await BlockHealth.deploy();
  
  await blockHealth.waitForDeployment();
  const blockHealthAddress = await blockHealth.getAddress();
  
  console.log("BlockHealth deployed to:", blockHealthAddress);

  // Get the addresses of the deployed sub-contracts
  const patientRegistryAddress = await blockHealth.patientRegistry();
  const doctorRegistryAddress = await blockHealth.doctorRegistry();
  const healthRecordAddress = await blockHealth.healthRecord();

  console.log("PatientRegistry deployed to:", patientRegistryAddress);
  console.log("DoctorRegistry deployed to:", doctorRegistryAddress);
  console.log("HealthRecord deployed to:", healthRecordAddress);

  // Verify contracts on Etherscan (if deploying to testnet/mainnet)
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("Waiting for block confirmations...");
    await blockHealth.deploymentTransaction().wait(6);

    console.log("Verifying contract on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: blockHealthAddress,
        constructorArguments: [],
      });
    } catch (error) {
      console.log("Verification failed:", error);
    }
  }

  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    blockHealth: blockHealthAddress,
    patientRegistry: patientRegistryAddress,
    doctorRegistry: doctorRegistryAddress,
    healthRecord: healthRecordAddress,
    deployer: deployer.address,
    deploymentBlock: await hre.ethers.provider.getBlockNumber(),
    timestamp: new Date().toISOString()
  };

  console.log("\n=== Deployment Summary ===");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  
  // Save to file
  
  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }
  
  fs.writeFileSync(
    path.join(deploymentsDir, `${hre.network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log(`Deployment info saved to deployments/${hre.network.name}.json`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
