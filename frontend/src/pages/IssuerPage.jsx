import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

function IssuerPage({ account, contract, onConnect, onAddLocalCredential, designSystem, shortAddr, formatDate, showToast }) {
  const [recipientAddr, setRecipientAddr] = useState('');
  const [skillName, setSkillName] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [issuedCredentials, setIssuedCredentials] = useState([]);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [issuedCount, setIssuedCount] = useState(0);
  const [validCount, setValidCount] = useState(0);

  const [editCredId, setEditCredId] = useState('');
  const [editSkillName, setEditSkillName] = useState('');
  const [editInstitutionName, setEditInstitutionName] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const parseErrorMessage = useCallback((error, fallbackMessage) => {
    const message =
      error?.reason ||
      error?.shortMessage ||
      error?.message ||
      fallbackMessage;

    return String(message).replace('execution reverted: ', '');
  }, []);

  const refreshIssuerDashboard = useCallback(async () => {
    if (!contract || !account) {
      setIssuedCredentials([]);
      setIssuedCount(0);
      setValidCount(0);
      setIsAuthorized(false);
      return;
    }

    try {
      const [authorized, count] = await Promise.all([
        contract.authorizedIssuers(account),
        contract.credentialCount(),
      ]);

      setIsAuthorized(authorized);

      const creds = [];
      let issued = 0;
      let valid = 0;

      for (let i = 1; i <= Number(count); i++) {
        try {
          const cred = await contract.credentials(i);
          if (cred[3] === account) {
            const credObj = {
              id: cred[0],
              skillName: cred[1],
              issuerName: cred[2],
              recipient: cred[4],
              issuedAt: cred[5],
              isValid: cred[6],
            };

            creds.push(credObj);
            issued += 1;
            if (cred[6]) {
              valid += 1;
            }
          }
        } catch (_ignoredReadError) {
          // Skip deleted or unreadable slots.
        }
      }

      setIssuedCredentials(creds);
      setIssuedCount(issued);
      setValidCount(valid);
    } catch (error) {
      console.error('Error loading issuer dashboard:', error);
    }
  }, [account, contract]);

  useEffect(() => {
    refreshIssuerDashboard();
  }, [refreshIssuerDashboard]);

  const handleIssueCredential = async (e) => {
    e.preventDefault();

    const trimmedRecipient = recipientAddr.trim();
    const trimmedSkill = skillName.trim();
    const trimmedInstitution = institutionName.trim();

    if (!trimmedRecipient || !trimmedSkill || !trimmedInstitution) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    if (!ethers.isAddress(trimmedRecipient)) {
      showToast('Please enter a valid recipient wallet address', 'error');
      return;
    }

    if (!contract) {
      if (typeof onAddLocalCredential !== 'function') {
        showToast('Issuing is temporarily unavailable', 'error');
        return;
      }

      const created = onAddLocalCredential({
        recipient: trimmedRecipient,
        skillName: trimmedSkill,
        issuerName: trimmedInstitution,
        issuer: account || 'Institution Demo',
      });

      showToast(`Credential issued successfully! ID: ${created?.id || 'new'}`, 'success');
      setRecipientAddr('');
      setSkillName('');
      setInstitutionName('');
      return;
    }

    if (!account) {
      showToast('Please connect your wallet first', 'error');
      return;
    }

    setIsLoading(true);
    try {
      let authorized = isAuthorized;

      // Auto-authorize before issuing so first-time institutions can issue in one flow.
      if (!authorized) {
        setIsAuthorizing(true);
        const authorizeTx = await contract.authorizeSelf();
        await authorizeTx.wait();
        setIsAuthorized(true);
        authorized = true;
        showToast('Wallet authorized. Issuing credential...', 'success');
      }

      if (!authorized) {
        showToast('Wallet authorization failed', 'error');
        return;
      }

      const tx = await contract.issueCredential(trimmedRecipient, trimmedSkill, trimmedInstitution);
      await tx.wait();

      showToast('Credential issued successfully!', 'success');
      setRecipientAddr('');
      setSkillName('');
      setInstitutionName('');
      await refreshIssuerDashboard();
    } catch (error) {
      console.error('Error issuing credential:', error);
      showToast(parseErrorMessage(error, 'Failed to issue credential'), 'error');
    } finally {
      setIsAuthorizing(false);
      setIsLoading(false);
    }
  };

  const handleAuthorizeSelf = async () => {
    if (!account || !contract) {
      showToast('Please connect your wallet first', 'error');
      return;
    }

    setIsAuthorizing(true);
    try {
      const tx = await contract.authorizeSelf();
      await tx.wait();
      await refreshIssuerDashboard();
      showToast('Wallet authorized successfully. You can now issue credentials.', 'success');
    } catch (error) {
      console.error('Error authorizing wallet:', error);
      showToast(parseErrorMessage(error, 'Failed to authorize wallet'), 'error');
    } finally {
      setIsAuthorizing(false);
    }
  };

  const handleReissueCredential = async (e) => {
    e.preventDefault();

    if (!account) {
      showToast('Please connect your wallet first', 'error');
      return;
    }

    if (!contract) {
      showToast('Contract is not connected. Reconnect wallet and try again.', 'error');
      return;
    }

    if (!editCredId || !editSkillName || !editInstitutionName) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    setEditLoading(true);
    try {
      const oldCred = issuedCredentials.find((c) => Number(c.id) === Number(editCredId));
      if (!oldCred) {
        showToast('Credential not found', 'error');
        return;
      }

      const tx = await contract.reissueCredential(
        Number(editCredId),
        oldCred.recipient,
        editSkillName,
        editInstitutionName
      );
      await tx.wait();
      showToast('Credential reissued successfully!', 'success');
      setEditCredId('');
      setEditSkillName('');
      setEditInstitutionName('');
      await refreshIssuerDashboard();
    } catch (error) {
      console.error('Error reissuing credential:', error);
      showToast(parseErrorMessage(error, 'Failed to reissue credential'), 'error');
    } finally {
      setEditLoading(false);
    }
  };

  const handleRevoke = async (id) => {
    if (!window.confirm('Are you sure you want to revoke this credential?')) return;

    if (!contract) {
      showToast('Contract is not connected. Reconnect wallet and try again.', 'error');
      return;
    }

    try {
      const tx = await contract.revokeCredential(Number(id));
      await tx.wait();
      showToast('Credential revoked successfully', 'success');
      await refreshIssuerDashboard();
    } catch (error) {
      console.error('Error revoking credential:', error);
      showToast(parseErrorMessage(error, 'Failed to revoke credential'), 'error');
    }
  };

  const headerStyle = {
    marginBottom: '40px',
  };

  const titleStyle = {
    fontSize: '32px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    marginBottom: '8px',
    color: designSystem.colors.goldLight,
  };

  const subtitleStyle = {
    fontSize: '16px',
    color: designSystem.colors.muted,
  };

  const notConnectedStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '40px',
    textAlign: 'center',
    marginBottom: '40px',
  };

  const warningBannerStyle = {
    background: 'rgba(224, 85, 85, 0.15)',
    border: `1px solid ${designSystem.colors.danger}`,
    borderRadius: '8px',
    padding: '16px 20px',
    marginBottom: '40px',
    color: designSystem.colors.danger,
    fontSize: '14px',
    fontWeight: 500,
  };

  const layoutStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
    marginBottom: '40px',
  };

  const cardStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '28px',
  };

  const formGroupStyle = {
    marginBottom: '16px',
  };

  const formGroupLastStyle = {
    marginBottom: '0',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 700,
    color: designSystem.colors.muted,
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  const inputStyle = {
    width: '100%',
    background: designSystem.colors.navyMid,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '8px',
    color: designSystem.colors.white,
    padding: '12px 16px',
    fontSize: '14px',
    fontFamily: "'DM Sans', sans-serif",
    boxSizing: 'border-box',
  };

  const buttonStyle = {
    width: '100%',
    background: `linear-gradient(135deg, ${designSystem.colors.gold}, #A87C28)`,
    color: designSystem.colors.navy,
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.3s ease',
    marginTop: '16px',
  };

  const cardTitleStyle = {
    fontSize: '16px',
    fontWeight: 700,
    color: designSystem.colors.goldLight,
    marginBottom: '20px',
  };

  const walletInfoStyle = {
    background: designSystem.colors.navyMid,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '16px',
  };

  const walletLabelStyle = {
    fontSize: '11px',
    fontWeight: 700,
    color: designSystem.colors.muted,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '6px',
  };

  const walletAddressStyle = {
    fontSize: '14px',
    fontFamily: "'DM Mono', monospace",
    color: designSystem.colors.gold,
    wordBreak: 'break-all',
  };

  const badgeStyle = {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: 700,
    marginTop: '8px',
  };

  const authBadgeStyle = {
    ...badgeStyle,
    background: 'rgba(46, 204, 143, 0.2)',
    color: designSystem.colors.success,
  };

  const statCardStyle = {
    textAlign: 'center',
    padding: '12px',
  };

  const statNumberStyle = {
    fontSize: '28px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    color: designSystem.colors.gold,
    marginBottom: '4px',
  };

  const statLabelStyle = {
    fontSize: '12px',
    color: designSystem.colors.muted,
    fontWeight: 500,
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
  };

  const thStyle = {
    textAlign: 'left',
    padding: '12px',
    borderBottom: `1px solid ${designSystem.colors.border}`,
    fontSize: '11px',
    fontWeight: 700,
    color: designSystem.colors.muted,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  const tdStyle = {
    padding: '12px',
    borderBottom: `1px solid ${designSystem.colors.border}`,
    fontSize: '14px',
  };

  const statusBadgeStyle = (isValid) => ({
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: 700,
    background: isValid ? 'rgba(46, 204, 143, 0.2)' : 'rgba(224, 85, 85, 0.2)',
    color: isValid ? designSystem.colors.success : designSystem.colors.danger,
  });

  const revokeBtnStyle = {
    background: 'transparent',
    border: `1px solid ${designSystem.colors.danger}`,
    color: designSystem.colors.danger,
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 600,
    transition: 'all 0.3s ease',
  };

  return (
    <div>
      <div style={headerStyle}>
        <h1 style={titleStyle}>🏛️ Institution Dashboard</h1>
        <p style={subtitleStyle}>Issue and manage blockchain credentials for your students</p>
      </div>

      {!account && (
        <div style={notConnectedStyle}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔌</div>
          <h3 style={titleStyle}>Connect Your Wallet</h3>
          <p style={{ color: designSystem.colors.muted, marginBottom: '20px' }}>
            Connect your MetaMask wallet to start issuing credentials
          </p>
          <button
            style={buttonStyle}
            onClick={onConnect}
            onMouseEnter={(e) => {
              e.target.style.opacity = '0.9';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.opacity = '1';
              e.target.style.transform = 'scale(1)';
            }}
          >
            Connect MetaMask
          </button>
        </div>
      )}

      {account && contract && !isAuthorized && (
        <div style={warningBannerStyle}>
          <div style={{ marginBottom: '12px' }}>
            Authorize your wallet to start issuing credentials.
          </div>
          <button
            style={{
              ...buttonStyle,
              width: 'auto',
              marginTop: 0,
              padding: '10px 16px',
              opacity: isAuthorizing ? 0.7 : 1,
              cursor: isAuthorizing ? 'not-allowed' : 'pointer',
            }}
            onClick={handleAuthorizeSelf}
            disabled={isAuthorizing}
          >
            {isAuthorizing ? 'Authorizing...' : 'Authorize My Wallet'}
          </button>
        </div>
      )}

      {account && (
        <>
          {/* Two Column Layout */}
          <div style={layoutStyle}>
            {/* Left: Issue Form */}
            <div style={cardStyle}>
              <h3 style={cardTitleStyle}>🎓 Issue New Credential</h3>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Recipient Wallet Address</label>
                <input
                  type="text"
                  style={inputStyle}
                  placeholder="0x..."
                  value={recipientAddr}
                  onChange={(e) => setRecipientAddr(e.target.value)}
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Skill / Course Name</label>
                <input
                  type="text"
                  style={inputStyle}
                  placeholder="e.g. Solidity Smart Contract Development"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                />
              </div>

              <div style={formGroupLastStyle}>
                <label style={labelStyle}>Institution Name</label>
                <input
                  type="text"
                  style={inputStyle}
                  placeholder="e.g. MIT, IIT Bombay"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                />
              </div>

              <button
                style={{
                  ...buttonStyle,
                  opacity: isLoading ? 0.6 : 1,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                }}
                onClick={handleIssueCredential}
                disabled={isLoading}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'scale(1.02)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'scale(1)';
                  }
                }}
              >
                {isLoading ? '⏳ Processing...' : '✨ Issue Credential'}
              </button>
            </div>

            {/* Right: Wallet Info & Stats */}
            <div>
              <div style={cardStyle}>
                <h3 style={cardTitleStyle}>YOUR WALLET</h3>
                <div style={walletInfoStyle}>
                  <div style={walletLabelStyle}>Wallet Address</div>
                  <div style={walletAddressStyle}>{account}</div>
                  <div style={authBadgeStyle}>
                    {!contract ? 'Contract Unavailable' : (isAuthorized ? '✓ Authorized Issuer' : 'Not Authorized')}
                  </div>
                </div>
              </div>

              <div style={cardStyle}>
                <h3 style={cardTitleStyle}>STATS</h3>
                <div style={statCardStyle}>
                  <div style={statNumberStyle}>{issuedCount}</div>
                  <div style={statLabelStyle}>Total Issued</div>
                </div>
                <div style={{ ...statCardStyle, borderTop: `1px solid ${designSystem.colors.border}`, marginTop: '12px', paddingTop: '12px' }}>
                  <div style={statNumberStyle}>{validCount}</div>
                  <div style={statLabelStyle}>Currently Valid</div>
                </div>
              </div>
            </div>
          </div>

          {/* Edit / Reissue Section */}
          <div style={cardStyle}>
            <h3 style={cardTitleStyle}>✏️ Edit / Correct a Credential</h3>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Credential ID to Correct</label>
              <input
                type="number"
                style={inputStyle}
                placeholder="e.g. 1"
                value={editCredId}
                onChange={(e) => setEditCredId(e.target.value)}
              />
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Corrected Skill Name</label>
              <input
                type="text"
                style={inputStyle}
                placeholder="e.g. Advanced Solidity Development"
                value={editSkillName}
                onChange={(e) => setEditSkillName(e.target.value)}
              />
            </div>

            <div style={formGroupLastStyle}>
              <label style={labelStyle}>Corrected Institution Name</label>
              <input
                type="text"
                style={inputStyle}
                placeholder="e.g. MIT Advanced"
                value={editInstitutionName}
                onChange={(e) => setEditInstitutionName(e.target.value)}
              />
            </div>

            <button
              style={{
                ...buttonStyle,
                opacity: editLoading ? 0.6 : 1,
                cursor: editLoading ? 'not-allowed' : 'pointer',
              }}
              onClick={handleReissueCredential}
              disabled={editLoading}
              onMouseEnter={(e) => {
                if (!editLoading) {
                  e.target.style.opacity = '0.9';
                  e.target.style.transform = 'scale(1.02)';
                }
              }}
              onMouseLeave={(e) => {
                if (!editLoading) {
                  e.target.style.opacity = '1';
                  e.target.style.transform = 'scale(1)';
                }
              }}
            >
              {editLoading ? '⏳ Processing...' : '🔄 Revoke Old & Issue Corrected Credential'}
            </button>
          </div>

          {/* Issued Credentials Table */}
          <div style={cardStyle}>
            <h3 style={cardTitleStyle}>📋 Credentials You've Issued</h3>

            {issuedCredentials.length === 0 ? (
              <p style={{ color: designSystem.colors.muted, textAlign: 'center', padding: '30px 0' }}>
                No credentials issued yet
              </p>
            ) : (
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>ID</th>
                    <th style={thStyle}>Skill Name</th>
                    <th style={thStyle}>Recipient</th>
                    <th style={thStyle}>Date</th>
                    <th style={thStyle}>Status</th>
                    <th style={thStyle}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {issuedCredentials.map((cred) => (
                    <tr key={Number(cred.id)}>
                      <td style={tdStyle}>#{Number(cred.id)}</td>
                      <td style={tdStyle}>{cred.skillName}</td>
                      <td style={tdStyle}>{shortAddr(cred.recipient)}</td>
                      <td style={tdStyle}>{formatDate(cred.issuedAt)}</td>
                      <td style={tdStyle}>
                        <span style={statusBadgeStyle(cred.isValid)}>
                          {cred.isValid ? '✓ Valid' : '✗ Revoked'}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        {cred.isValid && (
                          <button
                            style={revokeBtnStyle}
                            onClick={() => handleRevoke(cred.id)}
                            onMouseEnter={(e) => {
                              e.target.style.background = 'rgba(224, 85, 85, 0.2)';
                              e.target.style.borderColor = designSystem.colors.danger;
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = 'transparent';
                              e.target.style.borderColor = designSystem.colors.danger;
                            }}
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default IssuerPage;
