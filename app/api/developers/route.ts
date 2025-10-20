import { list } from "@/app/data";
import { getTickets } from "@/app/data/zendesk";

export async function GET(request: Request) {
  const url = new URL(request.url);

  const taskStatus = url.searchParams.get("taskStatus") as
    | "Pending"
    | "Completed"
    | undefined;
  const data = await list({ bringTasks: true, taskStatus });
  const zendeskIds = data.map((dev) => dev.zendeskUserId);
  const promises = zendeskIds.map((id) => getTickets({ devZendeskUserId: id }));

  const ticketsResults = await Promise.all(promises);

  const finalResult = data.map((dev) => {
    const zendeskData = ticketsResults.find(
      (res) => res?.id === dev.zendeskUserId,
    );

    return {
      ...dev,
      sgTickets: zendeskData ? zendeskData.tickets : [],
    };
  });

  return new Response(JSON.stringify(finalResult), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}
