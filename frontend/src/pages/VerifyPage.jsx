import React, { useState, useEffect, useMemo, useCallback } from 'react';

function VerifyPage({ contract, allCredentials, onVerificationComplete, designSystem, shortAddr, formatDate, showToast }) {
  const [verifyId, setVerifyId] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const displayCredentials = allCredentials;

  const setVerificationFromCredential = useCallback((cred, id) => {
    const verifiedCredential = {
      id: Number(id),
      isValid: cred.isValid,
      skillName: cred.skillName,
      recipient: cred.recipient,
      issuerName: cred.issuerName,
      issuer: cred.issuer,
      issuedAt: cred.issuedAt,
    };

    setVerificationResult({
      isValid: cred.isValid,
      skillName: cred.skillName,
      recipient: cred.recipient,
      issuerName: cred.issuerName,
      issuer: cred.issuer,
      issuedAt: cred.issuedAt,
    });

    if (typeof onVerificationComplete === 'function') {
      onVerificationComplete(verifiedCredential);
    }

    setVerifyId(String(id));
  }, [onVerificationComplete]);

  const handleVerify = useCallback(async (id) => {
    if (!id) {
      showToast('Please enter a credential ID', 'error');
      return;
    }

    const localMatch = displayCredentials.find((c) => Number(c.id) === Number(id));

    setIsLoading(true);
    try {
      // Local records can be verified without chain calls.
      if (!contract || localMatch?.source === 'local') {
        if (localMatch) {
          setVerificationFromCredential(localMatch, id);
          return;
        }

        setVerificationResult(null);
        showToast('Credential not found', 'error');
        return;
      }

      if (contract) {
        const [isValid, skillName, recipient] = await contract.verifyCredential(id);
        const fullCred = await contract.credentials(id);

        const verifiedCredential = {
          id: Number(id),
          isValid,
          skillName,
          recipient,
          issuerName: fullCred[2],
          issuer: fullCred[3],
          issuedAt: fullCred[5],
        };

        setVerificationResult({
          isValid,
          skillName,
          recipient,
          issuerName: fullCred[2],
          issuer: fullCred[3],
          issuedAt: fullCred[5],
        });

        if (typeof onVerificationComplete === 'function') {
          onVerificationComplete(verifiedCredential);
        }
      }
    } catch (error) {
      console.error('Error verifying credential:', error);

      if (localMatch) {
        setVerificationFromCredential(localMatch, id);
      } else {
        setVerificationResult(null);
        showToast('Credential not found or invalid ID', 'error');
      }
    } finally {
      setIsLoading(false);
    }
  }, [contract, displayCredentials, onVerificationComplete, setVerificationFromCredential, showToast]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const credId = params.get('id');
    if (credId) {
      setVerifyId(credId);
      handleVerify(credId);
    }
  }, [handleVerify]);

  const filteredResults = useMemo(() => {
    let filtered = displayCredentials.filter((cred) => {
      const matchesSearch =
        cred.skillName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cred.issuerName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesFilter =
        filterType === 'all' ||
        (filterType === 'valid' && cred.isValid) ||
        (filterType === 'revoked' && !cred.isValid);

      return matchesSearch && matchesFilter;
    });

    return filtered;
  }, [displayCredentials, searchTerm, filterType]);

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

  const verifyCardStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '28px',
    marginBottom: '40px',
  };

  const cardTitleStyle = {
    fontSize: '16px',
    fontWeight: 700,
    color: designSystem.colors.goldLight,
    marginBottom: '20px',
  };

  const inputContainerStyle = {
    display: 'flex',
    gap: '12px',
  };

  const inputStyle = {
    flex: 1,
    background: designSystem.colors.navyMid,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '8px',
    color: designSystem.colors.white,
    padding: '12px 16px',
    fontSize: '14px',
  };

  const verifyButtonStyle = {
    background: `linear-gradient(135deg, ${designSystem.colors.gold}, #A87C28)`,
    color: designSystem.colors.navy,
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '14px',
    whiteSpace: 'nowrap',
  };

  const resultCardStyle = (isValid) => ({
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '28px',
    marginBottom: '40px',
  });

  const resultHeaderStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '20px',
  };

  const emojiStyle = {
    fontSize: '48px',
  };

  const resultTitleStyle = (isValid) => ({
    fontSize: '24px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    color: isValid ? designSystem.colors.success : designSystem.colors.danger,
  });

  const detailRowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: `1px solid ${designSystem.colors.border}`,
  };

  const detailLabelStyle = {
    fontSize: '12px',
    fontWeight: 700,
    color: designSystem.colors.muted,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  const detailValueStyle = {
    fontSize: '14px',
    color: designSystem.colors.white,
    fontFamily: "'DM Mono', monospace",
    wordBreak: 'break-all',
    textAlign: 'right',
  };

  const searchSectionStyle = {
    marginTop: '40px',
  };

  const sectionTitleStyle = {
    fontSize: '20px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    color: designSystem.colors.goldLight,
    marginBottom: '20px',
  };

  const controlsStyle = {
    display: 'flex',
    gap: '12px',
    marginBottom: '20px',
    flexWrap: 'wrap',
    alignItems: 'center',
  };

  const searchInputStyle = {
    flex: 1,
    minWidth: '250px',
    background: designSystem.colors.navyMid,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '8px',
    color: designSystem.colors.white,
    padding: '10px 14px',
    fontSize: '14px',
  };

  const filterButtonStyle = (isActive) => ({
    padding: '8px 16px',
    borderRadius: '6px',
    border: isActive ? `2px solid ${designSystem.colors.gold}` : `1px solid ${designSystem.colors.border}`,
    background: isActive ? 'rgba(201, 168, 76, 0.15)' : 'transparent',
    color: isActive ? designSystem.colors.gold : designSystem.colors.muted,
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 600,
    transition: 'all 0.3s ease',
  });

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  };

  const resultCardSmallStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '8px',
    padding: '16px',
  };

  const badgeStyle = (isValid) => ({
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: 700,
    background: isValid ? 'rgba(46, 204, 143, 0.2)' : 'rgba(224, 85, 85, 0.2)',
    color: isValid ? designSystem.colors.success : designSystem.colors.danger,
  });

  const emptyStateStyle = {
    textAlign: 'center',
    padding: '40px 20px',
    color: designSystem.colors.muted,
  };

  return (
    <div>
      <div style={headerStyle}>
        <h1 style={titleStyle}>🔍 Verify a Credential</h1>
        <p style={subtitleStyle}>
          Instantly verify any certificate on the blockchain. No wallet needed.
        </p>
      </div>

      {/* Verify by ID Card */}
      <div style={verifyCardStyle}>
        <h3 style={cardTitleStyle}>Enter Credential ID</h3>
        <div style={inputContainerStyle}>
          <input
            type="number"
            style={inputStyle}
            placeholder="Enter credential ID..."
            value={verifyId}
            onChange={(e) => setVerifyId(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleVerify(verifyId);
              }
            }}
          />
          <button
            style={{
              ...verifyButtonStyle,
              opacity: isLoading ? 0.6 : 1,
              cursor: isLoading ? 'not-allowed' : 'pointer',
            }}
            onClick={() => handleVerify(verifyId)}
            disabled={isLoading}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.opacity = '0.9';
                e.target.style.transform = 'scale(1.05)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.target.style.opacity = '1';
                e.target.style.transform = 'scale(1)';
              }
            }}
          >
            {isLoading ? '⏳' : '✓'} Verify
          </button>
        </div>
        {!contract && (
          <p style={{ fontSize: '12px', color: designSystem.colors.muted, marginTop: '12px' }}>
            💡 Tip: Connect your wallet for live blockchain verification
          </p>
        )}
      </div>

      {/* Verification Result */}
      {verificationResult && (
        <div style={resultCardStyle(verificationResult.isValid)}>
          <div style={resultHeaderStyle}>
            <span style={emojiStyle}>{verificationResult.isValid ? '✅' : '❌'}</span>
            <div>
              <h2 style={resultTitleStyle(verificationResult.isValid)}>
                {verificationResult.isValid ? 'CREDENTIAL VALID' : 'CREDENTIAL REVOKED'}
              </h2>
            </div>
          </div>

          <div style={{ marginTop: '24px' }}>
            <div style={detailRowStyle}>
              <span style={detailLabelStyle}>Credential ID</span>
              <span style={detailValueStyle}>{verifyId}</span>
            </div>
            <div style={detailRowStyle}>
              <span style={detailLabelStyle}>Skill / Course</span>
              <span style={detailValueStyle}>{verificationResult.skillName}</span>
            </div>
            <div style={detailRowStyle}>
              <span style={detailLabelStyle}>Issued By</span>
              <span style={detailValueStyle}>{verificationResult.issuerName}</span>
            </div>
            <div style={detailRowStyle}>
              <span style={detailLabelStyle}>Issuer Wallet</span>
              <span style={detailValueStyle}>{shortAddr(verificationResult.issuer)}</span>
            </div>
            <div style={detailRowStyle}>
              <span style={detailLabelStyle}>Recipient Wallet</span>
              <span style={detailValueStyle}>{shortAddr(verificationResult.recipient)}</span>
            </div>
            <div style={detailRowStyle}>
              <span style={detailLabelStyle}>Issue Date</span>
              <span style={detailValueStyle}>{formatDate(verificationResult.issuedAt)}</span>
            </div>
            <div style={detailRowStyle}>
              <span style={detailLabelStyle}>Blockchain Status</span>
              <span style={detailValueStyle}>
                {verificationResult.isValid ? (
                  <span style={{ color: designSystem.colors.success }}>✓ Active & Immutable</span>
                ) : (
                  <span style={{ color: designSystem.colors.danger }}>✗ Revoked</span>
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Search All Credentials */}
      <div style={searchSectionStyle}>
        <h2 style={sectionTitleStyle}>🔍 Search All Credentials</h2>

        <div style={controlsStyle}>
          <input
            type="text"
            style={searchInputStyle}
            placeholder="Search by skill or institution..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button
            style={filterButtonStyle(filterType === 'all')}
            onClick={() => setFilterType('all')}
          >
            All
          </button>
          <button
            style={filterButtonStyle(filterType === 'valid')}
            onClick={() => setFilterType('valid')}
          >
            Valid Only
          </button>
          <button
            style={filterButtonStyle(filterType === 'revoked')}
            onClick={() => setFilterType('revoked')}
          >
            Revoked Only
          </button>
        </div>

        <div style={{ marginBottom: '16px', fontSize: '13px', color: designSystem.colors.muted }}>
          Showing {filteredResults.length} of {displayCredentials.length} credentials
        </div>

        {filteredResults.length === 0 ? (
          <div style={emptyStateStyle}>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>🔎</div>
            <p>{searchTerm ? 'No credentials match your search' : 'No credentials found'}</p>
          </div>
        ) : (
          <div style={gridStyle}>
            {filteredResults.map((cred) => (
              <div key={Number(cred.id)} style={resultCardSmallStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={badgeStyle(cred.isValid)}>
                    {cred.isValid ? '✓ Valid' : '✗ Revoked'}
                  </span>
                  <span style={{ fontSize: '12px', fontFamily: "'DM Mono', monospace", color: designSystem.colors.muted }}>
                    #{Number(cred.id)}
                  </span>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: designSystem.colors.white, marginBottom: '6px' }}>
                  {cred.skillName}
                </div>
                <div style={{ fontSize: '12px', color: designSystem.colors.gold, marginBottom: '6px' }}>
                  {cred.issuerName}
                </div>
                <div style={{ fontSize: '12px', color: designSystem.colors.muted }}>
                  {formatDate(cred.issuedAt)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default VerifyPage;
