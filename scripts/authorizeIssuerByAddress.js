const SkillCredential = artifacts.require("SkillCredential");

module.exports = async function (callback) {
  try {
    const issuerAddress = process.argv[4];

    if (!issuerAddress || !web3.utils.isAddress(issuerAddress)) {
      throw new Error("Usage: npx truffle exec ./scripts/authorizeIssuerByAddress.js <WALLET_ADDRESS> --network development");
    }

    const instance = await SkillCredential.deployed();
    const owner = await instance.owner();

    const alreadyAuthorized = await instance.authorizedIssuers(issuerAddress);
    if (alreadyAuthorized) {
      console.log(`Already authorized: ${issuerAddress}`);
      callback();
      return;
    }

    await instance.addIssuer(issuerAddress, { from: owner });
    const authorizedNow = await instance.authorizedIssuers(issuerAddress);

    console.log(`Contract: ${instance.address}`);
    console.log(`Owner: ${owner}`);
    console.log(`Authorized issuer: ${issuerAddress}`);
    console.log(`Verification: ${authorizedNow}`);

    callback();
  } catch (error) {
    console.error(error.message || error);
    callback(error);
  }
};
