/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { getZendeskConfig } from "../utils/auth";

type Params = {
  devZendeskUserId: string;
};
export const getTickets = async ({ devZendeskUserId }: Params) => {
  if (!devZendeskUserId) return null;
  try {
    const { encodedToken } = getZendeskConfig();
    const response = await fetch(
      `${process.env.ZENDESK_URL}/users/${devZendeskUserId}/tickets/assigned`,
      {
        method: "GET",
        headers: {
          Authorization: `Basic ${encodedToken}`,
          "Content-Type": "application/json",
        },
      },
    );
    if (!response.ok) return null;

    const data = await response.json();
    const { tickets } = data;

    return { id: devZendeskUserId, tickets };
  } catch (err: any) {
    return { id: devZendeskUserId, tickets: [] };
  }
};
