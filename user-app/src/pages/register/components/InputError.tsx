import type { InputErrorProp } from "../../../types/component-props.types"

const InputError = ({ message }: InputErrorProp) => {
    return (
        <span className="block mt-2 max-md:mt-1 text-red-500 font-medium max-md:font-light text-xs max-md:text-[10px]">{message}</span>
    )
}

export default InputError