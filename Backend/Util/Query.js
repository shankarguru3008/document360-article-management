// Queries: Manage Client
export const manageClientQueries = {
  checkIfEmailExists: `
    SELECT manageClientId 
    FROM manageClient 
    WHERE email = :email;
  `,

  insertClientDetails: `
    INSERT INTO manageClient
    (
      name,
      email,
      userId,
      password,
      passkey,
      authenticationType,
      accessToken,
      createdDate,
      modifiedDate
    )
    VALUES
    (
      :name,
      :email,
      :userId,
      ENCRYPTBYPASSPHRASE(:pp, CONVERT(VARCHAR(200), :password)),
      :passkey,
      'email',
      ENCRYPTBYPASSPHRASE(:pp, CONVERT(VARCHAR(500), :accessToken)),
      GETDATE(),
      GETDATE()
    );
  `,

  checkIfEmailExistsWithPassword: `
    SELECT 
      manageClientId,
      name,
      email,
      userId,
      passkey,
      CAST(DECRYPTBYPASSPHRASE(:pp, password) AS VARCHAR(200)) AS decryptedPassword,
      CAST(DECRYPTBYPASSPHRASE(:pp, accessToken) AS VARCHAR(500)) AS accessToken
    FROM manageClient
    WHERE email = :email;
  `,
  updateAccessToken: `
    UPDATE manageClient
    SET 
        accessToken = ENCRYPTBYPASSPHRASE(:pp, CONVERT(VARCHAR(500), :newToken)),
        modifiedDate = GETDATE()
    WHERE manageClientId = :manageClientId;
`
};


// Queries: Common
export const commonQueries = {
  insertErrorLogs: `
    INSERT INTO errorLogs
    (
      manageClientId,
      origin,
      issueFaced,
      method,
      route,
      requestPayload,
      ipAddress,
      createdDate,
      modifiedDate
    )
    VALUES
    (
      :manageClientId,
      :origin,
      :issueFaced,
      :method,
      :route,
      :requestPayload,
      :ipAddress,
      GETDATE(),
      GETDATE()
    );
  `
};
