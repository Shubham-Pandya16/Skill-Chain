const SkillCredential = artifacts.require("SkillCredential");

module.exports = async function (deployer, _network, accounts) {
  await deployer.deploy(SkillCredential);

  const skillCredential = await SkillCredential.deployed();
  const owner = accounts[0];

  // In local development, authorize the default test accounts so any imported
  // Ganache account can issue credentials without manual setup.
  for (const account of accounts.slice(1, 10)) {
    await skillCredential.addIssuer(account, { from: owner });
  }
};
