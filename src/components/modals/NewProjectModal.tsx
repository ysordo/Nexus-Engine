import { useState } from "react";
import { z } from "zod";
import { logger } from "@/utils/logger";
import { projectNameSchema } from "@/utils/validators";

type Template = "empty" | "platformer" | "fps";

interface NewProjectForm {
  name: string;
  description?: string;
  location: string;
  template: Template;
}

const NewProjectModal = ({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (_form: NewProjectForm) => void;
}) => {
  const [form, setForm] = useState<NewProjectForm>({
    name: "",
    location: "",
    template: "empty",
  });
  const [errors, setErrors] = useState<Partial<NewProjectForm>>({});
  const [state, setState] = useState<
    "idle" | "validating" | "creating" | "success" | "error"
  >("idle");

  const validateForm = () => {
    const schema = z.object({
      name: projectNameSchema,
      location: z.string().min(1, "Selecciona una ubicación"),
      template: z.enum(["empty", "platformer", "fps"]),
      description: z.string().optional(),
    });
    const result = schema.safeParse(form);
    if (!result.success) {
      const errorMap = z.treeifyError(result.error);
      setErrors({
        name: errorMap.properties?.name?.errors[0],
        location: errorMap.properties?.location?.errors[0],
      });
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSelectLocation = async () => {
    try {
      const response = await window.electronAPI.invoke("fs:selectDirectory");
      if (response.success) {
        setForm({ ...form, location: response.data as string });
      }
    } catch (error) {
      logger.error("Error seleccionando directorio", error as Error);
      setErrors({ location: "Error al seleccionar ubicación" });
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setState("creating");
    try {
      const response = await window.electronAPI.invoke("project:create", form);
      if (response.success) {
        setState("success");
        onCreate(form);
      } else {
        setState("error");
        setErrors({ name: response.error });
      }
    } catch (error) {
      setState("error");
      logger.error("Error creando proyecto", error as Error);
      setErrors({ name: "Error inesperado" });
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded-lg w-96">
        <h2 className="text-2xl font-bold mb-4">Nuevo Proyecto</h2>
        <input
          type="text"
          placeholder="Nombre del proyecto"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full p-2 mb-2 border"
        />
        {errors.name && <p className="text-red-500 mb-2">{errors.name}</p>}
        <textarea
          placeholder="Descripción (opcional)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full p-2 mb-2 border"
        />
        <div className="flex mb-2">
          <input
            type="text"
            placeholder="Ubicación"
            value={form.location}
            readOnly
            className="w-full p-2 border"
          />
          <button
            onClick={handleSelectLocation}
            className="ml-2 p-2 bg-blue-500 text-white">
            Seleccionar
          </button>
        </div>
        {errors.location && (
          <p className="text-red-500 mb-2">{errors.location}</p>
        )}
        <select
          value={form.template}
          onChange={(e) =>
            setForm({ ...form, template: e.target.value as Template })
          }
          className="w-full p-2 mb-4 border">
          <option value="empty">Vacío</option>
          <option value="platformer">Platformer 3D</option>
          <option value="fps">FPS</option>
        </select>
        <div className="flex justify-end">
          <button onClick={onClose} className="mr-2 p-2 bg-gray-500 text-white">
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={state === "creating"}
            className="p-2 bg-green-500 text-white">
            Crear
          </button>
        </div>
        {state === "error" && (
          <p className="text-red-500 mt-2">Error al crear proyecto</p>
        )}
        {state === "success" && (
          <p className="text-green-500 mt-2">Proyecto creado exitosamente</p>
        )}
      </div>
    </div>
  );
};

export default NewProjectModal;
