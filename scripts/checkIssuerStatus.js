const SkillCredential = artifacts.require("SkillCredential");

module.exports = async function (callback) {
  try {
    const instance = await SkillCredential.deployed();
    const owner = await instance.owner();
    const accounts = await web3.eth.getAccounts();

    console.log(`Contract: ${instance.address}`);
    console.log(`Owner: ${owner}`);
    console.log("Authorized status:");

    for (const account of accounts) {
      const authorized = await instance.authorizedIssuers(account);
      console.log(`${account} => ${authorized}`);
    }

    callback();
  } catch (err) {
    console.error(err);
    callback(err);
  }
};
