import type { UseFormRegisterReturn } from 'react-hook-form'

/** MUI's TextField puts `ref` on the root <div>; react-hook-form needs the real <input>. */
export function rhf({ ref, ...rest }: UseFormRegisterReturn) {
  return { ...rest, inputRef: ref }
}
