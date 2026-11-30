
import AppError from "./AppError.js";

const validateId = (id: string | string[]): number => {
  if (typeof id !== "string") {
    throw new AppError("Invalid ID", 400);
  }

  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError("Invalid ID", 400);
  }

  return parsedId;
};

export default validateId;
