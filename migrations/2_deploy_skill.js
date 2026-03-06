const SkillCredential = artifacts.require("SkillCredential");

module.exports = function(deployer) {
  deployer.deploy(SkillCredential);
};
