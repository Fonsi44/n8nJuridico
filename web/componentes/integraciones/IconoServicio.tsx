import {
  BookUser,
  CalendarArrowDown,
  CalendarDays,
  CalendarRange,
  Cable,
  Cloud,
  ContactRound,
  FilePenLine,
  FileText,
  FolderOpen,
  HardDrive,
  Inbox,
  ListChecks,
  ListTodo,
  Mail,
  UserRoundPen,
  UsersRound,
  Video,
  type LucideIcon,
} from "lucide-react";

// La misma silueta acompaña al nombre en Conexiones y en la elección del
// origen o destino. Las marcas oficiales se reservan para sus acciones.
const simbolos: Readonly<Record<string, LucideIcon>> = {
  drive: FolderOpen,
  onedrive: Cloud,
  calendar: CalendarDays,
  calendario: CalendarRange,
  gmail: Mail,
  outlook: Inbox,
  people: ContactRound,
  contactos: BookUser,
  docs: FileText,
  word: FilePenLine,
  tasks: ListChecks,
  todo: ListTodo,
  meet: Video,
  teams: UsersRound,
  archivo: CalendarArrowDown,
  manual: UserRoundPen,
  local: HardDrive,
};

export function IconoServicio({ servicio, tamano = 18 }: { servicio: string; tamano?: number }) {
  const Icono = Object.hasOwn(simbolos, servicio) ? simbolos[servicio] : Cable;
  return <Icono aria-hidden="true" size={tamano} />;
}
