import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"
import { Text } from "@modules/common/components/ui"

type LineItemOptionsProps = {
  variant: HttpTypes.StoreProductVariant | undefined
  className?: string
  "data-testid"?: string
  "data-value"?: HttpTypes.StoreProductVariant
}

const LineItemOptions = ({
  variant,
  className,
  "data-testid": dataTestid,
  "data-value": dataValue,
}: LineItemOptionsProps) => {
  return (
    <Text
      data-testid={dataTestid}
      data-value={dataValue}
      className={clx(
        "inline-block w-full overflow-hidden text-ellipsis txt-medium text-ui-fg-subtle",
        className
      )}
    >
      Variant: {variant?.title}
    </Text>
  )
}

export default LineItemOptions
