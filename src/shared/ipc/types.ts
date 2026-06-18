/** Standard IPC success envelope. */
export type IpcSuccess<T> = {
  success: true
  data: T
}

/** Standard IPC failure envelope. */
export type IpcFailure = {
  success: false
  error: string
  code:
    | 'VALIDATION_ERROR'
    | 'EMAIL_EXISTS'
    | 'USERNAME_EXISTS'
    | 'PHONE_EXISTS'
    | 'NAME_EXISTS'
    | 'SKU_EXISTS'
    | 'NOT_FOUND'
    | 'INVALID_CREDENTIALS'
    | 'INVALID_MFA_CODE'
    | 'SESSION_EXPIRED'
    | 'UNAUTHENTICATED'
    | 'UNKNOWN'
}

export type IpcResult<T> = IpcSuccess<T> | IpcFailure
