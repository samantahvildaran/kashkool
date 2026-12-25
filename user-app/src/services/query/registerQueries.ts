import type { Inputs } from "../../pages/register/components/RegisterForm"
import { useMutation } from "@tanstack/react-query"
import { confirmRegister, register } from "../auth/authService"
import type { ConfirmRegisterRequest } from "../auth/auth.types"

export const useRegisterMutation = () => {
    return useMutation({
        mutationKey: ['register'],
        mutationFn: (data: Inputs) => register(data),
    })
}

export const useConfirmRegisterMutation = () => {
    return useMutation({
        mutationKey: ['confirm_register'],
        mutationFn: (data: ConfirmRegisterRequest) => confirmRegister(data),
    })
}

