import React, { useState, useEffect, useMemo } from 'react';
import QRCode from 'qrcode.react';

function StudentPage({ account, contract, onConnect, designSystem, shortAddr, formatDate, showToast }) {
  const [credentials, setCredentials] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedCred, setSelectedCred] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const mockStudentCreds = [
    {
      id: 1n,
      skillName: 'Solidity Smart Contract Development',
      issuerName: 'MIT OpenCourseWare',
      issuer: '0xABC1230000000000000000000000000000000001',
      recipient: account || '0xDEF4560000000000000000000000000000000001',
      issuedAt: 1700000000n,
      isValid: true,
    },
    {
      id: 3n,
      skillName: 'Python for Data Science',
      issuerName: 'Coursera',
      issuer: '0xABC1230000000000000000000000000000000002',
      recipient: account || '0xDEF4560000000000000000000000000000000001',
      issuedAt: 1720000000n,
      isValid: true,
    },
    {
      id: 5n,
      skillName: 'Machine Learning Fundamentals',
      issuerName: 'Stanford Online',
      issuer: '0xABC1230000000000000000000000000000000003',
      recipient: account || '0xDEF4560000000000000000000000000000000001',
      issuedAt: 1730000000n,
      isValid: false,
    },
    {
      id: 6n,
      skillName: 'Web3 Frontend Development',
      issuerName: 'IIT Bombay',
      issuer: '0xABC1230000000000000000000000000000000001',
      recipient: account || '0xDEF4560000000000000000000000000000000001',
      issuedAt: 1740000000n,
      isValid: true,
    },
    {
      id: 7n,
      skillName: 'Blockchain Architecture',
      issuerName: 'MIT OpenCourseWare',
      issuer: '0xABC1230000000000000000000000000000000001',
      recipient: account || '0xDEF4560000000000000000000000000000000001',
      issuedAt: 1750000000n,
      isValid: true,
    },
  ];

  useEffect(() => {
    if (!contract || !account) {
      setCredentials(mockStudentCreds);
      return;
    }

    const loadCredentials = async () => {
      try {
        const credIds = await contract.getCredentials(account);
        const creds = [];

        for (const id of credIds) {
          try {
            const cred = await contract.credentials(id);
            creds.push({
              id: cred[0],
              skillName: cred[1],
              issuerName: cred[2],
              issuer: cred[3],
              recipient: cred[4],
              issuedAt: cred[5],
              isValid: cred[6],
            });
          } catch (error) {
            console.error('Error loading credential:', error);
          }
        }

        setCredentials(creds);
      } catch (error) {
        console.error('Error loading credentials:', error);
      }
    };

    loadCredentials();
  }, [contract, account]);

  const filteredAndSortedCreds = useMemo(() => {
    let filtered = credentials.filter((cred) => {
      const matchesSearch =
        cred.skillName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cred.issuerName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesFilter =
        filterType === 'all' ||
        (filterType === 'valid' && cred.isValid) ||
        (filterType === 'revoked' && !cred.isValid);

      return matchesSearch && matchesFilter;
    });

    if (sortBy === 'newest') {
      filtered.sort((a, b) => Number(b.issuedAt) - Number(a.issuedAt));
    } else if (sortBy === 'oldest') {
      filtered.sort((a, b) => Number(a.issuedAt) - Number(b.issuedAt));
    } else if (sortBy === 'a-z') {
      filtered.sort((a, b) => a.skillName.localeCompare(b.skillName));
    }

    return filtered;
  }, [credentials, searchTerm, filterType, sortBy]);

  const handleCopyId = (id) => {
    navigator.clipboard.writeText(String(id));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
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

  const accentLineStyle = {
    width: '60px',
    height: '3px',
    background: designSystem.colors.gold,
    marginTop: '16px',
  };

  const notConnectedStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '60px 40px',
    textAlign: 'center',
    marginBottom: '40px',
  };

  const connectButtonStyle = {
    background: `linear-gradient(135deg, ${designSystem.colors.gold}, #A87C28)`,
    color: designSystem.colors.navy,
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '14px',
    marginTop: '16px',
  };

  const walletStripStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '8px',
    padding: '12px 16px',
    marginBottom: '24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const walletLabelStyle = {
    fontSize: '11px',
    fontWeight: 700,
    color: designSystem.colors.muted,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  const walletAddressStyle = {
    fontSize: '14px',
    fontFamily: "'DM Mono', monospace",
    color: designSystem.colors.gold,
  };

  const statsBarStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '16px',
    marginBottom: '32px',
  };

  const statCardStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '8px',
    padding: '20px 16px',
    textAlign: 'center',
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

  const controlsStyle = {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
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

  const sortSelectStyle = {
    background: designSystem.colors.navyMid,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '6px',
    color: designSystem.colors.white,
    padding: '8px 12px',
    fontSize: '13px',
    cursor: 'pointer',
  };

  const resultsCountStyle = {
    color: designSystem.colors.muted,
    fontSize: '13px',
    fontWeight: 500,
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  };

  const credentialCardStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  };

  const accentBarStyle = (isValid) => ({
    height: '4px',
    background: isValid
      ? `linear-gradient(90deg, ${designSystem.colors.gold}, transparent)`
      : designSystem.colors.danger,
  });

  const cardContentStyle = {
    padding: '20px',
  };

  const cardTopRowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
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

  const credIdStyle = {
    fontSize: '12px',
    fontFamily: "'DM Mono', monospace",
    color: designSystem.colors.muted,
  };

  const skillNameStyle = {
    fontSize: '18px',
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    color: designSystem.colors.white,
    marginBottom: '8px',
  };

  const issuerNameStyle = {
    fontSize: '14px',
    color: designSystem.colors.gold,
    fontWeight: 500,
    marginBottom: '8px',
  };

  const issuerAddrStyle = {
    fontSize: '12px',
    color: designSystem.colors.muted,
    fontFamily: "'DM Mono', monospace",
    marginBottom: '6px',
  };

  const dateStyle = {
    fontSize: '12px',
    color: designSystem.colors.muted,
    marginBottom: '12px',
  };

  const qrcodeContainerStyle = {
    textAlign: 'center',
    margin: '12px 0',
    padding: '12px 0',
    borderTop: `1px solid ${designSystem.colors.border}`,
    borderBottom: `1px solid ${designSystem.colors.border}`,
  };

  const qrcodeTooltipStyle = {
    fontSize: '11px',
    color: designSystem.colors.muted,
    marginTop: '6px',
  };

  const copyButtonStyle = {
    width: '100%',
    background: 'transparent',
    border: `1px solid ${designSystem.colors.border}`,
    color: designSystem.colors.muted,
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 600,
    transition: 'all 0.3s ease',
  };

  const emptyStateStyle = {
    textAlign: 'center',
    padding: '60px 20px',
    color: designSystem.colors.muted,
  };

  const emptyEmojiStyle = {
    fontSize: '48px',
    marginBottom: '16px',
  };

  const modalOverlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  };

  const modalStyle = {
    background: designSystem.colors.navyLight,
    border: `1px solid ${designSystem.colors.border}`,
    borderRadius: '12px',
    padding: '40px',
    maxWidth: '520px',
    maxHeight: '80vh',
    overflowY: 'auto',
    position: 'relative',
  };

  const closeButtonStyle = {
    position: 'absolute',
    top: '20px',
    right: '20px',
    background: 'transparent',
    border: 'none',
    color: designSystem.colors.muted,
    fontSize: '24px',
    cursor: 'pointer',
  };

  const modalQRCodeStyle = {
    textAlign: 'center',
    marginBottom: '24px',
  };

  const modalDetailRowStyle = {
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
    fontSize: '13px',
    color: designSystem.colors.white,
    fontFamily: "'DM Mono', monospace",
    wordBreak: 'break-all',
  };

  const getUniqueIssuers = () => {
    const issuers = new Set();
    credentials.forEach((cred) => {
      issuers.add(cred.issuerName);
    });
    return issuers.size;
  };

  return (
    <div>
      <div style={headerStyle}>
        <h1 style={titleStyle}>My Certificate Portfolio</h1>
        <p style={subtitleStyle}>All credentials issued to your wallet — verified on the Ethereum blockchain</p>
        <div style={accentLineStyle} />
      </div>

      {!account ? (
        <div style={notConnectedStyle}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔌</div>
          <h3 style={titleStyle}>Connect Your Wallet</h3>
          <p style={{ color: designSystem.colors.muted, marginBottom: '20px' }}>
            Connect your MetaMask wallet to view all certificates issued to you
          </p>
          <button
            style={connectButtonStyle}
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
      ) : (
        <>
          {/* Wallet Strip */}
          <div style={walletStripStyle}>
            <div>
              <div style={walletLabelStyle}>Your Wallet</div>
              <div style={walletAddressStyle}>{account}</div>
            </div>
            <div style={{ fontSize: '12px', color: designSystem.colors.muted }}>
              Updated just now
            </div>
          </div>

          {/* Stats Bar */}
          <div style={statsBarStyle}>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{credentials.length}</div>
              <div style={statLabelStyle}>Total Certificates</div>
            </div>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{credentials.filter((c) => c.isValid).length}</div>
              <div style={statLabelStyle}>Valid</div>
            </div>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{credentials.filter((c) => !c.isValid).length}</div>
              <div style={statLabelStyle}>Revoked</div>
            </div>
            <div style={statCardStyle}>
              <div style={statNumberStyle}>{getUniqueIssuers()}</div>
              <div style={statLabelStyle}>Institutions</div>
            </div>
          </div>

          {/* Controls */}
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
              Valid
            </button>
            <button
              style={filterButtonStyle(filterType === 'revoked')}
              onClick={() => setFilterType('revoked')}
            >
              Revoked
            </button>
            <select
              style={sortSelectStyle}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="a-z">A-Z by Skill</option>
            </select>
          </div>

          <div style={resultsCountStyle}>
            Showing {filteredAndSortedCreds.length} of {credentials.length} certificates
          </div>

          {/* Credentials Grid */}
          {filteredAndSortedCreds.length === 0 ? (
            <div style={emptyStateStyle}>
              <div style={emptyEmojiStyle}>📭</div>
              <h3 style={{ color: designSystem.colors.white, marginBottom: '8px' }}>
                {searchTerm ? 'No certificates match your search' : 'No certificates yet'}
              </h3>
              {!searchTerm && (
                <p style={{ fontSize: '14px' }}>
                  Once institutions issue credentials to your wallet, they'll appear here.
                </p>
              )}
            </div>
          ) : (
            <div style={gridStyle}>
              {filteredAndSortedCreds.map((cred) => (
                <div
                  key={Number(cred.id)}
                  style={credentialCardStyle}
                  onClick={() => setSelectedCred(cred)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = `0 8px 24px rgba(201, 168, 76, 0.1)`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={accentBarStyle(cred.isValid)} />
                  <div style={cardContentStyle}>
                    <div style={cardTopRowStyle}>
                      <span style={statusBadgeStyle(cred.isValid)}>
                        {cred.isValid ? '✓ Valid' : '✗ Revoked'}
                      </span>
                      <span style={credIdStyle}>#{Number(cred.id)}</span>
                    </div>

                    <div style={skillNameStyle}>{cred.skillName}</div>
                    <div style={issuerNameStyle}>{cred.issuerName}</div>
                    <div style={issuerAddrStyle}>Issued by: {shortAddr(cred.issuer)}</div>
                    <div style={dateStyle}>Date: {formatDate(cred.issuedAt)}</div>

                    <div style={qrcodeContainerStyle}>
                      <QRCode
                        value={`http://localhost:3000/?id=${Number(cred.id)}`}
                        size={110}
                        bgColor={designSystem.colors.navyLight}
                        fgColor={designSystem.colors.gold}
                        level="H"
                        includeMargin={true}
                      />
                      <div style={qrcodeTooltipStyle}>Scan to verify</div>
                    </div>

                    <button
                      style={copyButtonStyle}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyId(cred.id);
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.borderColor = designSystem.colors.gold;
                        e.target.style.color = designSystem.colors.gold;
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.borderColor = designSystem.colors.border;
                        e.target.style.color = designSystem.colors.muted;
                      }}
                    >
                      {copiedId === cred.id ? '✓ Copied!' : 'Copy Certificate ID'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Modal */}
          {selectedCred && (
            <div style={modalOverlayStyle} onClick={() => setSelectedCred(null)}>
              <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
                <button
                  style={closeButtonStyle}
                  onClick={() => setSelectedCred(null)}
                  onMouseEnter={(e) => {
                    e.target.style.color = designSystem.colors.gold;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = designSystem.colors.muted;
                  }}
                >
                  ×
                </button>

                <div style={modalQRCodeStyle}>
                  <QRCode
                    value={`http://localhost:3000/?id=${Number(selectedCred.id)}`}
                    size={200}
                    bgColor={designSystem.colors.navyMid}
                    fgColor={designSystem.colors.gold}
                    level="H"
                    includeMargin={true}
                  />
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <div style={{ ...modalDetailRowStyle, fontWeight: 700 }}>
                    <span style={detailLabelStyle}>Certificate ID</span>
                    <span style={detailValueStyle}>{Number(selectedCred.id)}</span>
                  </div>
                  <div style={modalDetailRowStyle}>
                    <span style={detailLabelStyle}>Skill / Course</span>
                    <span style={detailValueStyle}>{selectedCred.skillName}</span>
                  </div>
                  <div style={modalDetailRowStyle}>
                    <span style={detailLabelStyle}>Institution</span>
                    <span style={detailValueStyle}>{selectedCred.issuerName}</span>
                  </div>
                  <div style={modalDetailRowStyle}>
                    <span style={detailLabelStyle}>Issuer Wallet</span>
                    <span style={detailValueStyle}>{shortAddr(selectedCred.issuer)}</span>
                  </div>
                  <div style={modalDetailRowStyle}>
                    <span style={detailLabelStyle}>Your Wallet</span>
                    <span style={detailValueStyle}>{shortAddr(selectedCred.recipient)}</span>
                  </div>
                  <div style={modalDetailRowStyle}>
                    <span style={detailLabelStyle}>Date Issued</span>
                    <span style={detailValueStyle}>{formatDate(selectedCred.issuedAt)}</span>
                  </div>
                  <div style={modalDetailRowStyle}>
                    <span style={detailLabelStyle}>Blockchain Status</span>
                    <span style={detailValueStyle}>
                      {selectedCred.isValid ? (
                        <span style={{ color: designSystem.colors.success }}>✓ Active & Valid</span>
                      ) : (
                        <span style={{ color: designSystem.colors.danger }}>✗ Revoked by Issuer</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default StudentPage;
