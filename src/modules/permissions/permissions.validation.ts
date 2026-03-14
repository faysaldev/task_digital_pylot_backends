import { z } from "zod";

export const updateUserPermissionsSchema = z.object({
  permissionIds: z.array(z.string().uuid()),
});

export type UpdateUserPermissionsInput = z.infer<typeof updateUserPermissionsSchema>;
