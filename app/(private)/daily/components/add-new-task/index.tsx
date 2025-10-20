/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/lib/shadcdn/components/ui/dialog";
import React, { useState } from "react";
import { Input } from "@/app/lib/shadcdn/components/ui/input";
import { Developer } from "@/app/@types";
import { Button } from "@/app/lib/shadcdn/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createNewTaks } from "@/app/server/actions/developers";
import { AppSelect } from "@/app/components/select/app-select";
import { InputPicker } from "@/app/components/picker";

type Props = {
  isOpen: boolean;
  closeDialog: () => void;
  developer: Developer;
};

type Form = {
  customer: string;
  priority: string;
  description: string;
  deadline: string;
  assignedSgTicket?: string;
};

export const NewPendecy = ({ isOpen, closeDialog, developer }: Props) => {
  return (
    <Dialog onOpenChange={closeDialog} open={isOpen}>
      <DialogContent className="min-h-[300px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold mb-8">
            Nova pendência
          </DialogTitle>
          <DialogDescription
            asChild
            className="text-sm flex items-center justify-center text-gray-400 mb-6"
          >
            <PendencyForm closeDialog={closeDialog} dev={developer} />
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

const PendencyForm = ({
  dev,
  closeDialog,
}: {
  dev: Developer;
  closeDialog: any;
}) => {
  const queryClient = useQueryClient();
  const [formState, setFormState] = useState<Form>({
    description: "",
    customer: "",
    priority: "",
    deadline: "",
    assignedSgTicket: "",
  });

  const submitForm = async (dev: Developer, formState: Form) => {
    await createNewTaks({
      dev: dev,
      formData: { ...formState, status: "Pending" },
    });

    await queryClient.invalidateQueries({ queryKey: ["developers"] });

    closeDialog();
    toast.success("Pendência criada com sucesso!", {
      position: "top-right",
      duration: 5000,
      richColors: true,
    });
  };

  const handleAnyChange = ({
    target: { name, value },
  }: React.ChangeEvent<HTMLInputElement>) => {
    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePickerChange = (selectedDate: Date) => {
    const formatted = selectedDate.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    setFormState((prev) => ({
      ...prev,
      deadline: formatted,
    }));
  };

  const sgAssignedTicketOptions = dev.sgTickets
    ? dev.sgTickets?.map((ticket) => ({
        value: `#${ticket.id} - ${ticket.subject}`,
        label:
          `#${ticket.id} - ${ticket.subject}`.length > 70
            ? `#${ticket.id} - ${ticket.subject}`.substring(0, 50) + "..."
            : `#${ticket.id} - ${ticket.subject}`,
      }))
    : [];

  return (
    <form className="flex max-w-[100%] flex-col gap-8">
      <div>
        <label htmlFor="description" className="text-sm font-medium">
          Desenvolvedor
        </label>
        <AppSelect
          name="devId"
          options={[{ label: dev.name, value: String(dev.id) }]}
          disabled
          defaultValue={String(dev.id)}
          groupLabel="Desenvolvedores"
        />
      </div>
      <div>
        <label htmlFor="description" className="text-sm font-medium">
          Descrição
        </label>
        <Input
          name="description"
          onChange={handleAnyChange}
          className="mt-3"
          placeholder="Configuração de VPN do cliente..."
        />
      </div>
      <div>
        <InputPicker change={handlePickerChange} />
      </div>
      <div className="flex gap-3">
        <div className="w-[50%]">
          <label htmlFor="description" className="text-sm font-medium">
            Cliente de Impacto (Opcional)
          </label>
          <Input
            name="customer"
            className="mt-3"
            onChange={handleAnyChange}
            placeholder="Icatu, Magalu..."
          />
        </div>
        <div className="w-[50%]">
          <label htmlFor="description" className="text-sm font-medium">
            Prioridade
          </label>
          <AppSelect
            name="priority"
            groupLabel="Prioridade"
            placeholder="Prioridade"
            onChange={(value: string) => {
              setFormState({ ...formState, priority: value });
            }}
            options={[
              { value: "low", label: "Baixo" },
              { value: "high", label: "Alto" },
              { value: "medium", label: "Médio" },
            ]}
          />
        </div>
      </div>
      <div>
        <label htmlFor="assignedSgTicket" className="text-sm font-medium">
          Ticket do SG relacionado (Opcional)
        </label>
        <AppSelect
          name="assignedSgTicket"
          groupLabel="Tickets do SG"
          placeholder="Tickets do SG"
          onChange={(value: string) => {
            setFormState({ ...formState, assignedSgTicket: value });
          }}
          options={sgAssignedTicketOptions}
        />
      </div>

      <Button
        onClick={(e) => {
          e.preventDefault();
          submitForm(dev, formState);
        }}
        /* Customer is optional */
        disabled={Object.values({
          description: formState.description,
          priority: formState.priority,
          deadline: formState.deadline,
        }).some((value) => !value)}
        className="md:w-[50%] self-end cursor-pointer"
      >
        Adicionar
      </Button>
    </form>
  );
};
