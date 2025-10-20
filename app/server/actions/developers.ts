"use server";

import { addNewDeveloperTask } from "@/app/data";
import { Developer, TaskStatus } from "../../@types";
import { toWebUrl } from "@/app/utils/utils";

export type NewTask = {
  description: string;
  customer: string;
  priority: string;
  status: TaskStatus;
  assignedSgTicket?: string;
};
type Args = {
  dev: Developer;
  formData: NewTask;
};

export async function createNewTaks(data: Args) {
  const { formData } = data;
  const sgTicketData = { assignedSgTicketId: "", assignedSgTicketUrl: "" };
  const { assignedSgTicket, ...rest } = formData;
  if (assignedSgTicket) {
    const ticketId = assignedSgTicket.split(" - ")[0].replace("#", "");
    const foundTicket = data.dev.sgTickets?.find(
      (t) => t.id.toString() === ticketId,
    );

    if (foundTicket) {
      sgTicketData["assignedSgTicketId"] = String(foundTicket.id);
      sgTicketData["assignedSgTicketUrl"] = toWebUrl(foundTicket.url);
    }
  }
  await addNewDeveloperTask(data.dev.id, rest, sgTicketData);
}
