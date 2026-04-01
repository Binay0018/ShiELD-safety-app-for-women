import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("SOSEvidenceModule", (m) => {
  const sosEvidence = m.contract("SOSEvidence");
  return { sosEvidence };
});
