export const getZendeskConfig = () => {
  const zendeskToken = `${process.env.ZENDESK_EMAIL}/token:${process.env.ZENDESK_TOKEN}`;
  const encodedToken = Buffer.from(zendeskToken).toString("base64");

  return { encodedToken };
};
