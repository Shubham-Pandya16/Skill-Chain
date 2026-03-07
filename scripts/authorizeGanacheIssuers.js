const SkillCredential = artifacts.require("SkillCredential");

module.exports = async function (callback) {
  try {
    const instance = await SkillCredential.deployed();
    const accounts = await web3.eth.getAccounts();
    const owner = await instance.owner();

    console.log(`Contract: ${instance.address}`);
    console.log(`Owner: ${owner}`);

    for (const account of accounts) {
      const isAuthorized = await instance.authorizedIssuers(account);
      if (!isAuthorized) {
        await instance.addIssuer(account, { from: owner });
        console.log(`Authorized issuer: ${account}`);
      }
    }

    console.log("Done authorizing Ganache accounts.");
    callback();
  } catch (error) {
    console.error(error);
    callback(error);
  }
};
