import { Radio } from "@heroui/react";

function AvailableTarget({ target }: Readonly<{ target: string }>) {
    return (
        <Radio
            value={target}
            classNames={{
                label: `
          text-left text-sm font-medium text-foreground-600
          group-data-[selected=true]:text-info-700
        
        `,
            }}
        >
            {target}
        </Radio>
    );
}

export default AvailableTarget;
