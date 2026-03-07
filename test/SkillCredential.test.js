const SkillCredential = artifacts.require("SkillCredential");

contract("SkillCredential", (accounts) => {
  let skillCredential;
  const owner = accounts[0];
  const issuer1 = accounts[1];
  const issuer2 = accounts[2];
  const student1 = accounts[3];
  const student2 = accounts[4];

  beforeEach(async () => {
    skillCredential = await SkillCredential.new();
  });

  it("should deploy the contract", async () => {
    assert.ok(skillCredential.address);
  });

  it("owner should be automatically an authorized issuer", async () => {
    const isAuthorized = await skillCredential.authorizedIssuers(owner);
    assert.equal(isAuthorized, true, "Owner should be authorized issuer");
  });

  it("should add a new authorized issuer", async () => {
    await skillCredential.addIssuer(issuer1, { from: owner });
    const isAuthorized = await skillCredential.authorizedIssuers(issuer1);
    assert.equal(isAuthorized, true, "Issuer1 should be authorized");
  });

  it("should issue a credential successfully", async () => {
    await skillCredential.addIssuer(issuer1, { from: owner });
    const tx = await skillCredential.issueCredential(
      student1,
      "Solidity Development",
      "MIT",
      { from: issuer1 }
    );
    
    assert.ok(tx.receipt.transactionHash);
    const credentialCount = await skillCredential.credentialCount();
    assert.equal(credentialCount, 1, "Credential count should be 1");
  });

  it("should verify a valid credential", async () => {
    await skillCredential.addIssuer(issuer1, { from: owner });
    await skillCredential.issueCredential(
      student1,
      "Solidity Development",
      "MIT",
      { from: issuer1 }
    );
    
    const verification = await skillCredential.verifyCredential(1);
    assert.equal(verification[0], true, "Credential should be valid");
    assert.equal(verification[1], "Solidity Development", "Skill name should match");
    assert.equal(verification[2], student1, "Recipient should match");
  });

  it("should get credentials for a recipient", async () => {
    await skillCredential.addIssuer(issuer1, { from: owner });
    await skillCredential.issueCredential(
      student1,
      "Solidity Development",
      "MIT",
      { from: issuer1 }
    );
    await skillCredential.issueCredential(
      student1,
      "Web3 Frontend",
      "Coursera",
      { from: issuer1 }
    );
    
    const credentials = await skillCredential.getCredentials(student1);
    assert.equal(credentials.length, 2, "Student should have 2 credentials");
  });

  it("should revoke a credential", async () => {
    await skillCredential.addIssuer(issuer1, { from: owner });
    await skillCredential.issueCredential(
      student1,
      "Solidity Development",
      "MIT",
      { from: issuer1 }
    );
    
    await skillCredential.revokeCredential(1, { from: issuer1 });
    const verification = await skillCredential.verifyCredential(1);
    assert.equal(verification[0], false, "Credential should be revoked");
  });

  it("should reissue a credential", async () => {
    await skillCredential.addIssuer(issuer1, { from: owner });
    await skillCredential.issueCredential(
      student1,
      "Solidity Development",
      "MIT",
      { from: issuer1 }
    );
    
    const tx = await skillCredential.reissueCredential(
      1,
      student1,
      "Advanced Solidity",
      "MIT Advanced",
      { from: issuer1 }
    );
    
    assert.ok(tx.receipt.transactionHash);
    
    const oldVerification = await skillCredential.verifyCredential(1);
    const newVerification = await skillCredential.verifyCredential(2);

    assert.equal(oldVerification[0], false, "Old credential should be revoked");
    assert.equal(newVerification[0], true, "New credential should be valid");
    assert.equal(newVerification[1], "Advanced Solidity", "New skill name should be updated");
  });

  it("unauthorized wallet cannot issue credentials", async () => {
    try {
      await skillCredential.issueCredential(
        student1,
        "Solidity Development",
        "MIT",
        { from: student2 }
      );
      assert.fail("Should have thrown an error");
    } catch (error) {
      assert.include(error.message, "Only authorized issuers", "Should reject unauthorized issuer");
    }
  });

  it("only original issuer can revoke a credential", async () => {
    await skillCredential.addIssuer(issuer1, { from: owner });
    await skillCredential.addIssuer(issuer2, { from: owner });
    await skillCredential.issueCredential(
      student1,
      "Solidity Development",
      "MIT",
      { from: issuer1 }
    );
    
    try {
      await skillCredential.revokeCredential(1, { from: issuer2 });
      assert.fail("Should have thrown an error");
    } catch (error) {
      assert.include(error.message, "Only the original issuer", "Only issuer can revoke");
    }
  });
});
