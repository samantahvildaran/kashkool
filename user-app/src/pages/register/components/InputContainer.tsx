import clsx from "clsx"
import type { InputContainerProps } from "../../../types/component-props.types"
import InputError from "./InputError"

const InputContainer = ({ children, error, name, className }: InputContainerProps) => {
    return (
        <div className="grow flex flex-col">
            <div className={clsx("flex items-center justify-center", className)}>
                {children}
            </div>
            {name && error?.[name]?.message && <InputError message={error[name].message} />}
        </div>
    )
}

export default InputContainer