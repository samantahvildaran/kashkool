import type { LogoProps } from "../types/component-props.types"
import clsx from 'clsx'

const Logo = ({ logoCustomClass, logoParentCustomClass, src }: LogoProps) => {
    return (
        <div className={clsx('flex justify-center', logoParentCustomClass)}>
            <img src={src} alt="Logo Component" className={clsx("object-cover", logoCustomClass)} />
        </div>
    )
}

export default Logo