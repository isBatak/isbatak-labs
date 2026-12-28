/** The props of a styled root whose machine takes a collection of `T`. */
export type WithCollectionProps<Props, MachineProps> = Omit<Props, keyof MachineProps> &
  Omit<MachineProps, "id"> & { id?: string | undefined }

/** A group's label takes its id from the group around it. */
export const labelFromGroup = (own: { htmlFor: string; id?: string | undefined }) => ({
  htmlFor: own.htmlFor ?? own.id ?? "",
})
